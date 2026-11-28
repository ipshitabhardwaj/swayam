import re
import logging
from ..models.schemas import ActionType, ActionObject, Language

logger = logging.getLogger(__name__)

CONTACT_PATTERNS = {
    "mummy": ["mummy", "mummy ko", "mom", "mother", "maa", "ma ko", "माँ", "मम्मी"],
    "papa": ["papa", "papa ko", "dad", "father", "pitaji", "पापा", "पिताजी"],
    "bhai": ["bhai", "brother", "bhaiya", "भाई", "भैया"],
    "behen": ["behen", "sister", "didi", "बहन", "दीदी"],
    "dost": ["dost", "friend", "yaar", "दोस्त", "यार"],
    "teacher": ["teacher", "sir", "maam", "madam", "guruji", "टीचर", "सर", "मैम"],
}

NAVIGATION_COMMANDS = {
    "home": ["home", "ghar", "main page", "home par jao", "शुरू"],
    "messages": ["message", "messages", "inbox", "sandesh", "संदेश"],
    "forms": ["form", "forms", "pension", "फॉर्म", "pension ka form"],
    "documents": ["document", "bill", "dastavez", "दस्तावेज़", "बिल"],
    "settings": ["settings", "preferences", "setting", "सेटिंग"],
    "help": ["help", "madad", "sahayata", "मदद", "सहायता"],
    "lab": ["lab", "comparison", "tulna", "तुलना", "laboratory"],
}

CONTROL_COMMANDS = {
    "cancel": ["cancel", "band karo", "nahi", "ruko", "cancel karo", "रद्द"],
    "confirm": ["haan", "yes", "theek hai", "bhej do", "confirm", "हाँ", "ठीक है"],
    "repeat": ["dobara bolo", "repeat", "phir se bolo", "दोबारा", "फिर से"],
    "slow": ["dheere bolo", "slow", "aahista", "धीरे"],
    "back": ["pichla", "back", "go back", "pichla step", "पीछे"],
    "done": ["ho gaya", "done", "maine bolna khatam kiya", "bas", "बस"],
}

FORM_TRIGGERS = ["pension", "form", "bharna", "फॉर्म", "pension ka form", "scholarship", "ration"]
DOCUMENT_TRIGGERS = ["bill", "document", "samjhao", "padho", "बिल", "दस्तावेज़", "electricity", "unit", "units", "due date", "kitni", "kitna"]


def extract_intent(transcript: str, context: dict | None = None) -> ActionObject:
    text = transcript.strip().lower()
    ctx = context or {}
    current_action = ctx.get("current_action")

    if current_action and current_action.get("action_type") == "send_message":
        correction = _extract_message_correction(transcript, text, ctx)
        if correction.action_type == ActionType.UPDATE_MESSAGE:
            has_correction = bool(correction.parameters.get("message_content") or
                any(correction.parameters.get("recipient_id") != current_action.get("parameters", {}).get("recipient_id")
                    for _ in [1] if correction.parameters.get("recipient_id")))
            if has_correction:
                return correction

    if _is_control_command(text, "cancel") and not current_action:
        return ActionObject(
            action_type=ActionType.CANCEL_ACTION,
            original_transcript=transcript,
        )

    if _is_control_command(text, "cancel") and current_action:
        if not any(marker in text for marker in ["likho", "nahi", "instead", "badlo", "jagah", "change"]):
            return ActionObject(
                action_type=ActionType.CANCEL_ACTION,
                original_transcript=transcript,
            )

    if _is_control_command(text, "confirm"):
        return ActionObject(
            action_type=ActionType.CONFIRM_ACTION,
            original_transcript=transcript,
        )

    if _is_control_command(text, "repeat"):
        return ActionObject(
            action_type=ActionType.REPEAT_RESPONSE,
            original_transcript=transcript,
        )

    nav = _extract_navigation(text)
    if nav and not current_action:
        return ActionObject(
            action_type=ActionType.NAVIGATE,
            original_transcript=transcript,
            parameters={"target": nav},
        )

    if _is_control_command(text, "done"):
        return ActionObject(
            action_type=ActionType.CONFIRM_ACTION,
            original_transcript=transcript,
            parameters={"explicit_done": True},
        )

    if _is_control_command(text, "back"):
        return ActionObject(
            action_type=ActionType.NAVIGATE,
            original_transcript=transcript,
            parameters={"target": "back"},
        )

    if any(t in text for t in FORM_TRIGGERS):
        return _extract_form_intent(transcript, text, ctx)

    if any(t in text for t in DOCUMENT_TRIGGERS):
        return _extract_document_intent(transcript, text, ctx)

    if current_action and current_action.get("action_type") == "fill_form":
        return _extract_form_field_update(transcript, text, ctx)

    msg_intent = _extract_message_intent(transcript, text, ctx)
    if msg_intent:
        return msg_intent

    return ActionObject(
        action_type=ActionType.REQUEST_HELP,
        original_transcript=transcript,
        parameters={"raw_text": transcript},
    )


def _is_control_command(text: str, cmd_type: str) -> bool:
    patterns = CONTROL_COMMANDS.get(cmd_type, [])
    return any(p in text for p in patterns)


def _extract_navigation(text: str) -> str | None:
    for target, patterns in NAVIGATION_COMMANDS.items():
        for p in patterns:
            if p in text and ("kholo" in text or "jao" in text or "dikhao" in text or "open" in text):
                return target
    if "help" in text or "madad" in text:
        return "help"
    return None


def _extract_message_intent(transcript: str, text: str, ctx: dict) -> ActionObject | None:
    message_triggers = [
        "message bhejo", "message karo", "msg bhejo",
        "send message", "send a message", "bolo ki",
        "batao ki", "likho ki", "kehdo ki",
        "ko bhejo", "ko message",
        "संदेश भेजो", "मैसेज भेजो",
    ]

    has_trigger = any(t in text for t in message_triggers)
    has_recipient = False
    recipient_name = None
    recipient_id = None

    for cid, aliases in CONTACT_PATTERNS.items():
        for alias in aliases:
            if alias in text:
                has_recipient = True
                recipient_name = alias.replace(" ko", "").capitalize()
                recipient_id = cid
                break
        if has_recipient:
            break

    if not has_trigger and not has_recipient:
        return None

    message_content = _extract_message_body(text, recipient_name)

    missing = []
    if not recipient_id:
        missing.append("recipient")
    if not message_content:
        missing.append("message_content")

    return ActionObject(
        action_type=ActionType.SEND_MESSAGE,
        original_transcript=transcript,
        parameters={
            "recipient_id": recipient_id,
            "recipient_name": recipient_name,
            "message_content": message_content,
        },
        missing_fields=missing,
    )


def _extract_message_body(text: str, recipient: str | None) -> str:
    body_markers = ["ki ", "that ", "likho ", "bolo ", "kehdo ", "batao "]
    for marker in body_markers:
        idx = text.rfind(marker)
        if idx >= 0:
            body = text[idx + len(marker):].strip()
            body = re.sub(r'\s*(bhej do|bhejo|send|confirm|haan)\s*$', '', body).strip()
            if body:
                return body

    if recipient:
        parts = text.split(recipient.lower())
        if len(parts) > 1:
            after = parts[-1].strip()
            after = re.sub(r'^(ko\s+)?(message\s+)?(bhejo\s+)?', '', after).strip()
            after = re.sub(r'\s*(bhej do|bhejo|send|confirm|haan)\s*$', '', after).strip()
            if after and len(after) > 3:
                return after

    return ""


def _extract_message_correction(transcript: str, text: str, ctx: dict) -> ActionObject:
    current = ctx.get("current_action", {})
    params = dict(current.get("parameters", {}))

    recipient_change = False
    for cid, aliases in CONTACT_PATTERNS.items():
        for alias in aliases:
            if alias in text and ("instead" in text or "ko bhejo" in text or "jagah" in text or "badlo" in text or "ko" in text):
                if cid != params.get("recipient_id"):
                    params["recipient_id"] = cid
                    params["recipient_name"] = alias.replace(" ko", "").capitalize()
                    recipient_change = True
                    break
        if recipient_change:
            break

    if not recipient_change:
        new_body = _extract_correction_body(text)
        if new_body:
            params["message_content"] = new_body
            return ActionObject(
                action_type=ActionType.UPDATE_MESSAGE,
                original_transcript=transcript,
                parameters=params,
                missing_fields=[k for k in ["recipient_id", "message_content"] if not params.get(k)],
            )
        return ActionObject(
            action_type=ActionType.REQUEST_HELP,
            original_transcript=transcript,
            parameters={"raw_text": transcript},
        )

    return ActionObject(
        action_type=ActionType.UPDATE_MESSAGE,
        original_transcript=transcript,
        parameters=params,
        missing_fields=[k for k in ["recipient_id", "message_content"] if not params.get(k)],
    )


def _extract_correction_body(text: str) -> str:
    correction_markers = ["likho ", "nahi ", "change ", "badlo ", "instead "]
    for marker in correction_markers:
        idx = text.find(marker)
        if idx >= 0:
            body = text[idx + len(marker):].strip()
            body = re.sub(r'^(ki\s+)?', '', body).strip()
            body = re.sub(r'\s*(bhej do|bhejo|send|kar do)\s*$', '', body).strip()
            if body:
                return body
    return ""


def _extract_form_intent(transcript: str, text: str, ctx: dict) -> ActionObject:
    template_id = "pension"
    if "scholarship" in text:
        template_id = "scholarship"
    elif "ration" in text:
        template_id = "ration"

    return ActionObject(
        action_type=ActionType.FILL_FORM,
        original_transcript=transcript,
        parameters={"template_id": template_id},
    )


def _extract_form_field_update(transcript: str, text: str, ctx: dict) -> ActionObject:
    current = ctx.get("current_action", {})
    current_field = ctx.get("current_field")

    field_corrections = {}
    if "umar" in text or "age" in text:
        numbers = re.findall(r'\d+', text)
        num_words = {
            "sixty": 60, "seventy": 70, "eighty": 80,
            "one": 1, "two": 2, "three": 3, "four": 4, "five": 5,
        }
        value = None
        if numbers:
            value = numbers[0]
        else:
            for word, num in num_words.items():
                if word in text:
                    value = str(num)
                    break
        if value:
            field_corrections["age"] = value

    if "district" in text or "zila" in text:
        words = text.split()
        for i, w in enumerate(words):
            if w in ("district", "zila", "jagah"):
                if i + 1 < len(words):
                    field_corrections["district"] = " ".join(words[i+1:]).strip().title()
                    break

    if "badlo" in text or "change" in text or "kar do" in text:
        pass

    if not field_corrections and current_field:
        field_corrections[current_field] = transcript.strip()

    return ActionObject(
        action_type=ActionType.UPDATE_FORM_FIELD,
        original_transcript=transcript,
        parameters={"field_updates": field_corrections},
    )


def _extract_document_intent(transcript: str, text: str, ctx: dict) -> ActionObject:
    if "samjhao" in text or "explain" in text or "padho" in text or "read" in text:
        return ActionObject(
            action_type=ActionType.READ_DOCUMENT,
            original_transcript=transcript,
            parameters={"query": "summary"},
        )

    return ActionObject(
        action_type=ActionType.QUERY_DOCUMENT,
        original_transcript=transcript,
        parameters={"query": transcript},
    )
