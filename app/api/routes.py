import json
import logging
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pydantic import BaseModel

from ..models.schemas import (
    HealthResponse, CapabilitiesResponse, CommunicationProfile,
    ComparisonResult, EndpointingConfig, Language,
)
from ..speech.asr import transcribe_audio, is_model_loaded, get_whisper_model
from ..speech.vad import is_vad_loaded
from ..profiles.manager import get_profile, save_profile, update_profile, delete_profile, calibrate_profile
from ..conversation.engine import ConversationSession
from ..actions.executor import execute_action, get_messages
from ..documents.processor import get_sample_bill, query_document
from ..evaluation.comparator import compare_endpointing
from ..core.config import settings

logger = logging.getLogger(__name__)
router = APIRouter()

_sessions: dict[str, ConversationSession] = {}

FIXTURES_DIR = Path(__file__).parent.parent.parent.parent / "fixtures"


@router.get("/health", response_model=HealthResponse)
async def health():
    return HealthResponse(
        status="healthy",
        asr_model_loaded=is_model_loaded(),
        vad_model_loaded=is_vad_loaded(),
        database_connected=True,
    )


@router.get("/capabilities", response_model=CapabilitiesResponse)
async def capabilities():
    features = ["messaging", "forms", "documents", "comparison", "adaptive_endpointing"]
    return CapabilitiesResponse(
        asr_model=settings.whisper_model_size,
        features=features,
        requires_api_key=False,
    )


@router.get("/profile")
async def get_user_profile():
    return get_profile()


class ProfileUpdate(BaseModel):
    preferred_language: str | None = None
    response_language: str | None = None
    speaking_pace: str | None = None
    pause_tolerance_ms: int | None = None
    response_speed: float | None = None
    response_volume: float | None = None
    text_size: str | None = None
    high_contrast: bool | None = None
    reduced_motion: bool | None = None
    custom_vocabulary: list[str] | None = None


@router.put("/profile")
async def update_user_profile(updates: ProfileUpdate):
    data = {k: v for k, v in updates.model_dump().items() if v is not None}
    return update_profile(data)


@router.delete("/profile")
async def delete_user_profile():
    delete_profile()
    return {"status": "deleted"}


@router.post("/speech/transcribe")
async def transcribe(
    audio: UploadFile = File(...),
    language: str | None = Form(None),
    sample_rate: int = Form(16000),
):
    content = await audio.read()
    if len(content) > settings.max_audio_size_mb * 1024 * 1024:
        raise HTTPException(413, "Audio file too large")

    result = await transcribe_audio(content, sample_rate, language)
    return result


@router.post("/speech/calibrate")
async def calibrate(audio: UploadFile = File(...), sample_rate: int = Form(16000)):
    content = await audio.read()

    from ..speech.vad import detect_speech_probability
    import numpy as np

    audio_array = np.frombuffer(content, dtype=np.int16).astype(np.float32) / 32768.0
    chunk_size = int(16000 * 0.03)  # 30ms chunks

    pauses = []
    in_pause = False
    pause_start = 0.0

    for i in range(0, len(audio_array), chunk_size):
        chunk = audio_array[i:i + chunk_size]
        if len(chunk) < chunk_size:
            break
        timestamp = i / sample_rate
        prob = detect_speech_probability(chunk, sample_rate)

        if prob < 0.5:
            if not in_pause:
                in_pause = True
                pause_start = timestamp
        else:
            if in_pause:
                pause_ms = (timestamp - pause_start) * 1000
                if pause_ms > 200:
                    pauses.append(pause_ms)
                in_pause = False

    profile = calibrate_profile(pauses)
    return {
        "profile": profile,
        "detected_pauses": pauses,
        "computed_threshold_ms": profile.pause_tolerance_ms,
    }


class ConversationStartRequest(BaseModel):
    language: str = "hi-en"


@router.post("/conversation/session")
async def create_session(req: ConversationStartRequest):
    lang = Language(req.language) if req.language in [l.value for l in Language] else Language.HINGLISH
    session = ConversationSession(language=lang)
    _sessions[session.session_id] = session
    return {
        "session_id": session.session_id,
        "state": session.state.value,
        "greeting": "Namaste! Main Swayam hoon. Aap kya karna chahte hain?",
    }


class TurnRequest(BaseModel):
    session_id: str
    transcript: str


@router.post("/conversation/turn")
async def process_turn(req: TurnRequest):
    session = _sessions.get(req.session_id)
    if not session:
        session = ConversationSession(session_id=req.session_id)
        _sessions[req.session_id] = session

    result = session.process_user_input(req.transcript)

    if result.get("execute"):
        action = session.current_action
        if action:
            exec_result = await execute_action(action)
            completion = session.complete_execution(exec_result)
            return completion

    return result


@router.get("/conversation/session/{session_id}")
async def get_session(session_id: str):
    session = _sessions.get(session_id)
    if not session:
        raise HTTPException(404, "Session not found")
    return {
        "session_id": session.session_id,
        "state": session.state.value,
        "turns": [t.model_dump() for t in session.turns],
        "current_action": session.current_action.model_dump() if session.current_action else None,
    }


class ActionConfirmRequest(BaseModel):
    session_id: str


@router.post("/actions/{action_id}/confirm")
async def confirm_action(action_id: str, req: ActionConfirmRequest):
    session = _sessions.get(req.session_id)
    if not session:
        raise HTTPException(404, "Session not found")

    result = session.process_user_input("haan, confirm")
    if result.get("execute"):
        action = session.current_action
        if action:
            exec_result = await execute_action(action)
            return session.complete_execution(exec_result)
    return result


@router.post("/actions/{action_id}/cancel")
async def cancel_action(action_id: str, req: ActionConfirmRequest):
    session = _sessions.get(req.session_id)
    if not session:
        raise HTTPException(404, "Session not found")
    return session.process_user_input("cancel karo")


@router.get("/contacts")
async def list_contacts():
    contacts_file = FIXTURES_DIR / "contacts" / "default_contacts.json"
    if contacts_file.exists():
        return json.loads(contacts_file.read_text(encoding="utf-8"))
    return []


class ContactCreate(BaseModel):
    name: str
    aliases: list[str] = []
    relation: str = ""


@router.post("/contacts")
async def add_contact(contact: ContactCreate):
    return {"id": contact.name.lower(), **contact.model_dump()}


@router.get("/messages")
async def list_messages():
    return get_messages()


@router.get("/forms/templates")
async def list_form_templates():
    templates = []
    forms_dir = FIXTURES_DIR / "forms"
    if forms_dir.exists():
        for f in forms_dir.glob("*.json"):
            data = json.loads(f.read_text(encoding="utf-8"))
            templates.append({
                "id": data["id"],
                "name": data["name"],
                "name_hi": data.get("name_hi", ""),
                "description": data.get("description", ""),
                "field_count": len(data.get("fields", [])),
            })
    return templates


@router.get("/forms/{template_id}")
async def get_form_template(template_id: str):
    forms_dir = FIXTURES_DIR / "forms"
    template_file = forms_dir / f"{template_id}_template.json"
    if not template_file.exists():
        raise HTTPException(404, "Template not found")
    return json.loads(template_file.read_text(encoding="utf-8"))


@router.get("/documents/sample-bill")
async def get_sample_bill_endpoint():
    return get_sample_bill()


class DocumentQueryRequest(BaseModel):
    query: str


@router.post("/documents/{doc_id}/query")
async def query_doc(doc_id: str, req: DocumentQueryRequest):
    if doc_id == "sample-electricity-bill":
        doc = get_sample_bill()
        answer = query_document(doc, req.query)
        return {"answer": answer, "document_id": doc_id}
    raise HTTPException(404, "Document not found")


@router.post("/documents/upload")
async def upload_document(file: UploadFile = File(...)):
    if file.size and file.size > settings.max_document_size_mb * 1024 * 1024:
        raise HTTPException(413, "File too large")

    allowed = [".pdf", ".txt", ".png", ".jpg", ".jpeg"]
    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in allowed:
        raise HTTPException(400, f"File type not allowed. Supported: {allowed}")

    content = await file.read()
    upload_dir = Path("./uploads")
    upload_dir.mkdir(exist_ok=True)
    dest = upload_dir / (file.filename or "uploaded_file")
    dest.write_bytes(content)

    extracted = ""
    if suffix == ".pdf":
        from ..documents.processor import extract_pdf_text
        extracted = await extract_pdf_text(str(dest))
    elif suffix == ".txt":
        extracted = content.decode("utf-8", errors="replace")

    from ..models.schemas import DocumentInfo
    doc = DocumentInfo(
        filename=file.filename or "uploaded_file",
        doc_type=suffix.lstrip("."),
        extracted_text=extracted,
    )
    return doc


@router.post("/evaluation/compare")
async def run_comparison(
    audio: UploadFile = File(...),
    baseline_silence_ms: float = Form(2000),
    sample_rate: int = Form(16000),
):
    content = await audio.read()
    profile = get_profile()
    result = await compare_endpointing(content, sample_rate, baseline_silence_ms, profile)
    return result
