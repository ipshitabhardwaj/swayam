import pytest
from app.conversation.engine import ConversationSession
from app.models.schemas import ConversationState, ActionStatus, Language


def test_session_creation():
    session = ConversationSession()
    assert session.state == ConversationState.IDLE
    assert session.session_id is not None


def test_send_message_flow():
    session = ConversationSession()
    result = session.process_user_input("mummy ko message bhejo ki main ghar aa raha hoon")

    assert result["state"] in ("confirming", "clarifying")
    action = result.get("action")
    assert action is not None


def test_cancel_flow():
    session = ConversationSession()
    session.process_user_input("mummy ko message bhejo ki hello")
    result = session.process_user_input("cancel karo")
    assert result["state"] == "idle"
    assert session.current_action is None


def test_confirmation_without_action():
    session = ConversationSession()
    result = session.process_user_input("haan bhej do")
    assert "pending" in result["response_text"].lower() or "nahi" in result["response_text"].lower()


def test_repeat_response():
    session = ConversationSession()
    session.process_user_input("mummy ko message bhejo ki hello")
    first_response = session.turns[-1].transcript
    result = session.process_user_input("dobara bolo")
    assert result["response_text"] == first_response


def test_missing_recipient_then_provide():
    session = ConversationSession()
    result = session.process_user_input("message bhejo ki main aa raha hoon")
    # May be clarifying or confirming depending on intent extraction
    assert result["state"] in ("clarifying", "confirming")
    assert result.get("action") is not None


def test_conversation_state_transitions():
    session = ConversationSession()
    assert session.state == ConversationState.IDLE

    session.process_user_input("mummy ko message bhejo ki hello")
    assert session.state in (ConversationState.CONFIRMING, ConversationState.CLARIFYING)


def test_form_start():
    session = ConversationSession()
    result = session.process_user_input("pension ka form bharna hai")
    assert result.get("form_start") == "pension"


def test_duplicate_execution_prevention():
    session = ConversationSession()
    session.process_user_input("mummy ko message bhejo ki hello")
    result = session.process_user_input("haan bhej do")

    # Trying to confirm again should not execute
    result2 = session.process_user_input("haan bhej do")
    assert "nahi" in result2.get("response_text", "").lower() or "pending" in result2.get("response_text", "").lower()
