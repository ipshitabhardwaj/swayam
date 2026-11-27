import logging
import uuid
from datetime import datetime

from ..models.schemas import (
    ConversationState, ConversationTurn, ActionObject, ActionType,
    ActionStatus, Language,
)
from ..intent.extractor import extract_intent

logger = logging.getLogger(__name__)


class ConversationSession:
    def __init__(self, session_id: str | None = None, language: Language = Language.HINGLISH):
        self.session_id = session_id or str(uuid.uuid4())
        self.state = ConversationState.IDLE
        self.language = language
        self.turns: list[ConversationTurn] = []
        self.current_action: ActionObject | None = None
        self.pending_field: str | None = None
        self.created_at = datetime.utcnow()

    def process_user_input(self, transcript: str) -> dict:
        turn = ConversationTurn(
            session_id=self.session_id,
            role="user",
            transcript=transcript,
            state=ConversationState.INTERPRETING,
        )
        self.turns.append(turn)

        context = {
            "current_action": self.current_action.model_dump() if self.current_action else None,
            "current_field": self.pending_field,
            "session_language": self.language.value,
        }

        action = extract_intent(transcript, context)
        return self._handle_action(action)

    def _handle_action(self, action: ActionObject) -> dict:
        if action.action_type == ActionType.CANCEL_ACTION:
            return self._handle_cancel(action)

        if action.action_type == ActionType.CONFIRM_ACTION:
            return self._handle_confirm(action)

        if action.action_type == ActionType.REPEAT_RESPONSE:
            return self._handle_repeat()

        if action.action_type == ActionType.NAVIGATE:
            return self._handle_navigate(action)

        if action.action_type == ActionType.SEND_MESSAGE:
            return self._handle_send_message(action)

        if action.action_type == ActionType.UPDATE_MESSAGE:
            return self._handle_update_message(action)

        if action.action_type == ActionType.FILL_FORM:
            return self._handle_fill_form(action)

        if action.action_type == ActionType.UPDATE_FORM_FIELD:
            return self._handle_form_field_update(action)

        if action.action_type == ActionType.READ_DOCUMENT:
            return self._handle_read_document(action)

        if action.action_type == ActionType.QUERY_DOCUMENT:
            return self._handle_query_document(action)

        return self._respond(
            "Main samajh nahi paaya. Kya aap dobara bata sakte hain?",
            ConversationState.CLARIFYING,
            action=action,
        )

    def _handle_send_message(self, action: ActionObject) -> dict:
        self.current_action = action

        if "recipient_id" in action.missing_fields:
            self.state = ConversationState.CLARIFYING
            self.pending_field = "recipient"
            return self._respond(
                "Kisko message bhejna hai?",
                ConversationState.CLARIFYING,
                action=action,
            )

        if "message_content" in action.missing_fields:
            self.state = ConversationState.CLARIFYING
            self.pending_field = "message_content"
            name = action.parameters.get("recipient_name", "")
            return self._respond(
                f"{name} ko kya message bhejna hai?",
                ConversationState.CLARIFYING,
                action=action,
            )

        action.status = ActionStatus.PENDING_CONFIRMATION
        name = action.parameters.get("recipient_name", "")
        msg = action.parameters.get("message_content", "")
        return self._respond(
            f"{name} ko message bhejna hai: {msg}. Bhej doon?",
            ConversationState.CONFIRMING,
            action=action,
        )

    def _handle_update_message(self, action: ActionObject) -> dict:
        if self.current_action:
            for k, v in action.parameters.items():
                if v:
                    self.current_action.parameters[k] = v
            self.current_action.version += 1
            self.current_action.status = ActionStatus.PENDING_CONFIRMATION
            self.current_action.confirmation_status = False
            self.current_action.missing_fields = [
                k for k in ["recipient_id", "message_content"]
                if not self.current_action.parameters.get(k)
            ]

            if self.current_action.missing_fields:
                field = self.current_action.missing_fields[0]
                if field == "recipient_id":
                    return self._respond("Kisko bhejna hai?", ConversationState.CLARIFYING, action=self.current_action)
                return self._respond("Kya message bhejna hai?", ConversationState.CLARIFYING, action=self.current_action)

            name = self.current_action.parameters.get("recipient_name", "")
            msg = self.current_action.parameters.get("message_content", "")
            return self._respond(
                f"{name} ko naya message hai: {msg}. Kya ab bhej doon?",
                ConversationState.CONFIRMING,
                action=self.current_action,
            )

        return self._respond(
            "Koi message abhi pending nahi hai. Naya message bhejein?",
            ConversationState.IDLE,
        )

    def _handle_confirm(self, action: ActionObject) -> dict:
        if self.current_action and self.current_action.status == ActionStatus.PENDING_CONFIRMATION:
            self.current_action.confirmation_status = True
            self.current_action.status = ActionStatus.CONFIRMED
            self.state = ConversationState.EXECUTING
            return self._respond(
                "__EXECUTE__",
                ConversationState.EXECUTING,
                action=self.current_action,
                execute=True,
            )

        return self._respond(
            "Koi pending action confirm karne ke liye nahi hai.",
            ConversationState.IDLE,
        )

    def _handle_cancel(self, action: ActionObject) -> dict:
        if self.current_action:
            self.current_action.status = ActionStatus.CANCELLED
            self.current_action = None
            self.pending_field = None
            return self._respond(
                "Action cancel kar diya gaya hai. Aap kya karna chahte hain?",
                ConversationState.IDLE,
            )
        return self._respond(
            "Koi action cancel karne ke liye nahi hai.",
            ConversationState.IDLE,
        )

    def _handle_repeat(self) -> dict:
        if self.turns:
            for t in reversed(self.turns):
                if t.role == "assistant":
                    return self._respond(t.transcript, self.state)
        return self._respond("Koi pichla response repeat karne ke liye nahi hai.", self.state)

    def _handle_navigate(self, action: ActionObject) -> dict:
        target = action.parameters.get("target", "home")
        self.current_action = None
        self.pending_field = None
        return self._respond(
            f"__NAVIGATE__{target}",
            ConversationState.IDLE,
            action=action,
            navigate=target,
        )

    def _handle_fill_form(self, action: ActionObject) -> dict:
        self.current_action = action
        template_id = action.parameters.get("template_id", "pension")
        return self._respond(
            f"__FORM_START__{template_id}",
            ConversationState.CLARIFYING,
            action=action,
            form_start=template_id,
        )

    def _handle_form_field_update(self, action: ActionObject) -> dict:
        if self.current_action:
            updates = action.parameters.get("field_updates", {})
            existing = self.current_action.parameters.get("fields", {})
            existing.update(updates)
            self.current_action.parameters["fields"] = existing
            self.current_action.version += 1
            self.current_action.confirmation_status = False
            self.current_action.status = ActionStatus.DRAFT

        return self._respond(
            "__FORM_FIELD_UPDATED__",
            ConversationState.CLARIFYING,
            action=self.current_action,
            form_updated=True,
        )

    def _handle_read_document(self, action: ActionObject) -> dict:
        self.current_action = action
        return self._respond(
            "__DOCUMENT_READ__",
            ConversationState.INTERPRETING,
            action=action,
            document_read=True,
        )

    def _handle_query_document(self, action: ActionObject) -> dict:
        return self._respond(
            "__DOCUMENT_QUERY__",
            ConversationState.INTERPRETING,
            action=action,
            document_query=action.parameters.get("query", ""),
        )

    def _respond(self, text: str, state: ConversationState, **kwargs) -> dict:
        self.state = state
        action = kwargs.get("action")
        turn = ConversationTurn(
            session_id=self.session_id,
            role="assistant",
            transcript=text,
            state=state,
            action=action,
        )
        self.turns.append(turn)

        return {
            "session_id": self.session_id,
            "state": state.value,
            "response_text": text,
            "action": action.model_dump() if action else None,
            **{k: v for k, v in kwargs.items() if k != "action"},
        }

    def complete_execution(self, result: dict) -> dict:
        if self.current_action:
            self.current_action.status = ActionStatus.COMPLETED
            self.current_action.execution_result = result
            completed = self.current_action
            self.current_action = None
            self.pending_field = None

            if completed.action_type == ActionType.SEND_MESSAGE:
                name = completed.parameters.get("recipient_name", "")
                return self._respond(
                    f"Aapka message {name} ko demo inbox mein bhej diya gaya hai.",
                    ConversationState.COMPLETED,
                    action=completed,
                )

            return self._respond(
                "Action complete ho gaya hai.",
                ConversationState.COMPLETED,
                action=completed,
            )

        return self._respond("Koi action execute karne ke liye nahi tha.", ConversationState.IDLE)
