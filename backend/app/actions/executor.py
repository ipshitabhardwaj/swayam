import logging
from datetime import datetime

from ..models.schemas import ActionObject, ActionType, ActionStatus

logger = logging.getLogger(__name__)

_message_store: list[dict] = []
_form_store: dict[str, dict] = {}
_execution_ids: set[str] = set()


def get_messages() -> list[dict]:
    return list(_message_store)


def get_forms() -> dict[str, dict]:
    return dict(_form_store)


async def execute_action(action: ActionObject) -> dict:
    if not action.confirmation_status:
        return {"success": False, "error": "Action not confirmed"}

    if action.id in _execution_ids:
        return {"success": False, "error": "Duplicate execution prevented", "duplicate": True}

    _execution_ids.add(action.id)

    try:
        if action.action_type == ActionType.SEND_MESSAGE:
            return await _execute_send_message(action)
        elif action.action_type == ActionType.FILL_FORM:
            return await _execute_save_form(action)
        elif action.action_type == ActionType.SAVE_FORM:
            return await _execute_save_form(action)
        else:
            return {"success": False, "error": f"Unsupported action type: {action.action_type}"}
    except Exception as e:
        logger.error("Action execution failed: %s", e)
        _execution_ids.discard(action.id)
        return {"success": False, "error": str(e)}


async def _execute_send_message(action: ActionObject) -> dict:
    params = action.parameters
    recipient_id = params.get("recipient_id")
    recipient_name = params.get("recipient_name", "Unknown")
    content = params.get("message_content", "")

    if not recipient_id or not content:
        return {"success": False, "error": "Missing recipient or content"}

    message = {
        "id": action.id,
        "recipient_id": recipient_id,
        "recipient_name": recipient_name,
        "content": content,
        "status": "sent",
        "created_at": datetime.utcnow().isoformat(),
    }
    _message_store.append(message)

    logger.info("Message sent to %s: %s", recipient_name, content[:50])
    return {"success": True, "message": message}


async def _execute_save_form(action: ActionObject) -> dict:
    params = action.parameters
    template_id = params.get("template_id", "unknown")
    fields = params.get("fields", {})

    form_entry = {
        "id": action.id,
        "template_id": template_id,
        "fields": fields,
        "status": "saved",
        "created_at": datetime.utcnow().isoformat(),
    }
    _form_store[action.id] = form_entry

    logger.info("Form saved: %s with %d fields", template_id, len(fields))
    return {"success": True, "form": form_entry}
