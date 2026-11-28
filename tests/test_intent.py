import pytest
from app.intent.extractor import extract_intent
from app.models.schemas import ActionType


def test_message_intent_hindi():
    action = extract_intent("mummy ko message bhejo ki main ghar aa raha hoon")
    assert action.action_type == ActionType.SEND_MESSAGE
    assert action.parameters.get("recipient_id") == "mummy"
    assert "ghar" in action.parameters.get("message_content", "")


def test_message_intent_english():
    action = extract_intent("send message to papa")
    assert action.action_type == ActionType.SEND_MESSAGE
    assert action.parameters.get("recipient_id") == "papa"


def test_message_missing_content():
    action = extract_intent("mummy ko message bhejo")
    assert action.action_type == ActionType.SEND_MESSAGE
    assert action.parameters.get("recipient_id") == "mummy"
    assert "message_content" in action.missing_fields


def test_message_missing_recipient():
    action = extract_intent("message bhejo ki main aa raha hoon")
    assert action.action_type == ActionType.SEND_MESSAGE
    assert "recipient" in action.missing_fields


def test_cancel_command():
    action = extract_intent("cancel karo")
    assert action.action_type == ActionType.CANCEL_ACTION


def test_confirm_command():
    action = extract_intent("haan bhej do")
    assert action.action_type == ActionType.CONFIRM_ACTION


def test_repeat_command():
    action = extract_intent("dobara bolo")
    assert action.action_type == ActionType.REPEAT_RESPONSE


def test_form_intent():
    action = extract_intent("pension ka form bharna hai")
    assert action.action_type == ActionType.FILL_FORM
    assert action.parameters.get("template_id") == "pension"


def test_document_intent():
    action = extract_intent("mera electricity bill samjhao")
    assert action.action_type == ActionType.READ_DOCUMENT


def test_document_query():
    action = extract_intent("kitni units use hui hain")
    assert action.action_type == ActionType.QUERY_DOCUMENT


def test_navigate_help():
    action = extract_intent("help")
    assert action.action_type == ActionType.NAVIGATE
    assert action.parameters.get("target") == "help"


def test_correction_with_context():
    context = {
        "current_action": {
            "action_type": "send_message",
            "parameters": {
                "recipient_id": "mummy",
                "recipient_name": "Mummy",
                "message_content": "main ghar aa raha hoon",
            },
        },
    }
    action = extract_intent("nahi likho main saat baje ghar aaunga", context)
    assert action.action_type == ActionType.UPDATE_MESSAGE
    assert "saat baje" in action.parameters.get("message_content", "")


def test_recipient_correction():
    context = {
        "current_action": {
            "action_type": "send_message",
            "parameters": {
                "recipient_id": "mummy",
                "recipient_name": "Mummy",
                "message_content": "main saat baje ghar aaunga",
            },
        },
    }
    action = extract_intent("papa ko bhejo instead", context)
    assert action.action_type == ActionType.UPDATE_MESSAGE
    assert action.parameters.get("recipient_id") == "papa"


def test_hinglish_message():
    action = extract_intent("bhai ko message bhejo ki I will come at 7")
    assert action.action_type == ActionType.SEND_MESSAGE
    assert action.parameters.get("recipient_id") == "bhai"
