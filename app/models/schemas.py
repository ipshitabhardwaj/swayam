from pydantic import BaseModel, Field
from enum import Enum
from datetime import datetime
import uuid


class Language(str, Enum):
    HINDI = "hi"
    ENGLISH = "en"
    HINGLISH = "hi-en"


class ConversationState(str, Enum):
    IDLE = "idle"
    LISTENING = "listening"
    WAITING_THROUGH_PAUSE = "waiting_through_pause"
    TRANSCRIBING = "transcribing"
    INTERPRETING = "interpreting"
    CLARIFYING = "clarifying"
    CONFIRMING = "confirming"
    EXECUTING = "executing"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    ERROR = "error"


class ActionType(str, Enum):
    SEND_MESSAGE = "send_message"
    UPDATE_MESSAGE = "update_message"
    SELECT_CONTACT = "select_contact"
    FILL_FORM = "fill_form"
    UPDATE_FORM_FIELD = "update_form_field"
    SAVE_FORM = "save_form"
    READ_DOCUMENT = "read_document"
    QUERY_DOCUMENT = "query_document"
    REPEAT_RESPONSE = "repeat_response"
    CANCEL_ACTION = "cancel_action"
    CONFIRM_ACTION = "confirm_action"
    UPDATE_PREFERENCE = "update_preference"
    NAVIGATE = "navigate"
    REQUEST_HELP = "request_help"


class ActionStatus(str, Enum):
    DRAFT = "draft"
    PENDING_CONFIRMATION = "pending_confirmation"
    CONFIRMED = "confirmed"
    EXECUTING = "executing"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    FAILED = "failed"


class CommunicationProfile(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    preferred_language: Language = Language.HINGLISH
    response_language: Language = Language.HINGLISH
    speaking_pace: str = "normal"
    pause_tolerance_ms: int = 4000
    response_speed: float = 1.0
    response_volume: float = 0.8
    text_size: str = "medium"
    high_contrast: bool = False
    reduced_motion: bool = False
    custom_vocabulary: list[str] = Field(default_factory=list)
    calibrated: bool = False
    calibration_data: dict | None = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class EndpointingConfig(BaseModel):
    default_silence_ms: int = 4000
    min_silence_ms: int = 2000
    max_silence_ms: int = 8000
    max_utterance_ms: int = 30000
    vad_threshold: float = 0.5
    adaptive_enabled: bool = True


class SpeechState(BaseModel):
    speech_start_ts: float | None = None
    last_speech_ts: float | None = None
    current_silence_ms: float = 0
    total_utterance_ms: float = 0
    speech_confidence: float = 0.0
    pause_durations: list[float] = Field(default_factory=list)
    is_complete: bool = False
    endpoint_reason: str | None = None


class TranscriptionResult(BaseModel):
    text: str
    language: Language = Language.HINGLISH
    segments: list[dict] = Field(default_factory=list)
    duration_ms: float = 0
    processing_ms: float = 0
    model_used: str = ""
    is_partial: bool = False


class ActionObject(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    action_type: ActionType
    original_transcript: str = ""
    parameters: dict = Field(default_factory=dict)
    missing_fields: list[str] = Field(default_factory=list)
    uncertain_fields: list[str] = Field(default_factory=list)
    status: ActionStatus = ActionStatus.DRAFT
    confirmation_status: bool = False
    version: int = 1
    created_at: datetime = Field(default_factory=datetime.utcnow)
    execution_result: dict | None = None


class Contact(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    aliases: list[str] = Field(default_factory=list)
    relation: str = ""
    language: Language = Language.HINGLISH


class Message(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    recipient_id: str
    recipient_name: str
    content: str
    language: Language = Language.HINGLISH
    status: str = "sent"
    created_at: datetime = Field(default_factory=datetime.utcnow)


class FormTemplate(BaseModel):
    id: str
    name: str
    name_hi: str
    description: str
    fields: list[dict]


class FormEntry(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    template_id: str
    fields: dict = Field(default_factory=dict)
    status: str = "draft"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class DocumentInfo(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    filename: str
    doc_type: str = "unknown"
    extracted_text: str = ""
    structured_data: dict = Field(default_factory=dict)
    uploaded_at: datetime = Field(default_factory=datetime.utcnow)


class ConversationTurn(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    role: str  # "user" or "assistant"
    transcript: str = ""
    action: ActionObject | None = None
    state: ConversationState = ConversationState.IDLE
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class ComparisonResult(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    audio_duration_ms: float = 0
    baseline_config: dict = Field(default_factory=dict)
    adaptive_config: dict = Field(default_factory=dict)
    baseline_endpoint_ms: float = 0
    adaptive_endpoint_ms: float = 0
    baseline_transcript: str = ""
    adaptive_transcript: str = ""
    baseline_intent: dict | None = None
    adaptive_intent: dict | None = None
    baseline_complete: bool = False
    adaptive_complete: bool = False
    processing_latency_ms: float = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)


class HealthResponse(BaseModel):
    status: str = "healthy"
    version: str = "0.1.0"
    asr_model_loaded: bool = False
    vad_model_loaded: bool = False
    database_connected: bool = False


class CapabilitiesResponse(BaseModel):
    languages: list[str] = ["hi", "en", "hi-en"]
    asr_provider: str = "faster-whisper"
    asr_model: str = ""
    vad_provider: str = "silero"
    features: list[str] = []
    requires_api_key: bool = False
