import time
import logging
from dataclasses import dataclass, field

from ..models.schemas import EndpointingConfig, SpeechState, CommunicationProfile

logger = logging.getLogger(__name__)


@dataclass
class EndpointDecision:
    should_endpoint: bool
    reason: str
    silence_duration_ms: float
    threshold_used_ms: float
    mode: str  # "fixed" or "adaptive"
    speech_state: SpeechState | None = None


class FixedEndpointer:
    """Baseline endpointer with a fixed silence threshold."""

    def __init__(self, silence_threshold_ms: float = 2000):
        self.silence_threshold_ms = silence_threshold_ms
        self.state = SpeechState()
        self._speech_started = False

    def reset(self):
        self.state = SpeechState()
        self._speech_started = False

    def update(self, is_speech: bool, timestamp: float) -> EndpointDecision:
        now_ms = timestamp * 1000

        if is_speech:
            if self.state.speech_start_ts is None:
                self.state.speech_start_ts = now_ms
                self._speech_started = True
            self.state.last_speech_ts = now_ms
            self.state.current_silence_ms = 0
            self.state.speech_confidence = 1.0
        elif self._speech_started:
            silence = now_ms - (self.state.last_speech_ts or now_ms)
            self.state.current_silence_ms = silence

        if self.state.speech_start_ts is not None:
            self.state.total_utterance_ms = now_ms - self.state.speech_start_ts

        should_endpoint = (
            self._speech_started
            and self.state.current_silence_ms >= self.silence_threshold_ms
        )

        if should_endpoint:
            self.state.is_complete = True
            self.state.endpoint_reason = f"fixed_silence_{self.silence_threshold_ms}ms"

        return EndpointDecision(
            should_endpoint=should_endpoint,
            reason=self.state.endpoint_reason or "listening",
            silence_duration_ms=self.state.current_silence_ms,
            threshold_used_ms=self.silence_threshold_ms,
            mode="fixed",
            speech_state=self.state,
        )


class AdaptiveEndpointer:
    """
    Adaptive endpointer that adjusts silence thresholds based on the user's
    communication profile and observed pause patterns.
    """

    def __init__(self, config: EndpointingConfig, profile: CommunicationProfile | None = None):
        self.config = config
        self.profile = profile
        self.state = SpeechState()
        self._speech_started = False
        self._pause_started_at: float | None = None
        self._effective_threshold_ms = config.default_silence_ms

        if profile and profile.calibrated and profile.pause_tolerance_ms:
            self._effective_threshold_ms = min(
                max(profile.pause_tolerance_ms, config.min_silence_ms),
                config.max_silence_ms,
            )

    def reset(self):
        self.state = SpeechState()
        self._speech_started = False
        self._pause_started_at = None

    @property
    def effective_threshold_ms(self) -> float:
        return self._effective_threshold_ms

    def update(self, is_speech: bool, timestamp: float) -> EndpointDecision:
        now_ms = timestamp * 1000

        if is_speech:
            if self.state.speech_start_ts is None:
                self.state.speech_start_ts = now_ms
                self._speech_started = True

            if self._pause_started_at is not None:
                pause_dur = now_ms - self._pause_started_at
                if pause_dur > 200:
                    self.state.pause_durations.append(pause_dur)
                    self._adapt_threshold()
                self._pause_started_at = None

            self.state.last_speech_ts = now_ms
            self.state.current_silence_ms = 0
            self.state.speech_confidence = 1.0

        elif self._speech_started:
            if self._pause_started_at is None:
                self._pause_started_at = now_ms
            self.state.current_silence_ms = now_ms - self._pause_started_at
            self.state.speech_confidence = max(
                0.0,
                1.0 - (self.state.current_silence_ms / self._effective_threshold_ms)
            )

        if self.state.speech_start_ts is not None:
            self.state.total_utterance_ms = now_ms - self.state.speech_start_ts

        max_reached = self.state.total_utterance_ms >= self.config.max_utterance_ms
        silence_reached = (
            self._speech_started
            and self.state.current_silence_ms >= self._effective_threshold_ms
        )

        should_endpoint = silence_reached or max_reached

        if should_endpoint:
            self.state.is_complete = True
            if max_reached:
                self.state.endpoint_reason = "max_utterance_reached"
            else:
                self.state.endpoint_reason = f"adaptive_silence_{self._effective_threshold_ms:.0f}ms"

        return EndpointDecision(
            should_endpoint=should_endpoint,
            reason=self.state.endpoint_reason or "listening",
            silence_duration_ms=self.state.current_silence_ms,
            threshold_used_ms=self._effective_threshold_ms,
            mode="adaptive",
            speech_state=self.state,
        )

    def _adapt_threshold(self):
        if len(self.state.pause_durations) < 2:
            return

        recent = self.state.pause_durations[-10:]
        avg_pause = sum(recent) / len(recent)
        max_recent = max(recent)

        new_threshold = max(
            avg_pause * 2.5,
            max_recent * 1.5,
            self.config.min_silence_ms,
        )
        new_threshold = min(new_threshold, self.config.max_silence_ms)

        alpha = 0.3
        self._effective_threshold_ms = (
            alpha * new_threshold + (1 - alpha) * self._effective_threshold_ms
        )

        logger.debug(
            "Adapted threshold to %.0fms (avg_pause=%.0f, max=%.0f)",
            self._effective_threshold_ms, avg_pause, max_recent,
        )

    def get_stats(self) -> dict:
        pauses = self.state.pause_durations
        return {
            "effective_threshold_ms": round(self._effective_threshold_ms),
            "pause_count": len(pauses),
            "avg_pause_ms": round(sum(pauses) / len(pauses)) if pauses else 0,
            "max_pause_ms": round(max(pauses)) if pauses else 0,
            "total_utterance_ms": round(self.state.total_utterance_ms),
        }


def calibrate_from_pauses(pause_durations: list[float]) -> int:
    if not pause_durations:
        return 4000
    avg = sum(pause_durations) / len(pause_durations)
    mx = max(pause_durations)
    threshold = max(avg * 2.5, mx * 1.5, 2000)
    return int(min(threshold, 8000))
