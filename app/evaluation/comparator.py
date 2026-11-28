import time
import logging
import numpy as np

from ..models.schemas import ComparisonResult, EndpointingConfig, CommunicationProfile
from ..endpointing.engine import FixedEndpointer, AdaptiveEndpointer
from ..speech.vad import detect_speech_probability
from ..speech.asr import transcribe_audio
from ..intent.extractor import extract_intent

logger = logging.getLogger(__name__)

CHUNK_DURATION_MS = 30
CHUNK_SAMPLES = int(16000 * CHUNK_DURATION_MS / 1000)


async def compare_endpointing(
    audio_data: bytes,
    sample_rate: int = 16000,
    baseline_silence_ms: float = 2000,
    profile: CommunicationProfile | None = None,
) -> ComparisonResult:
    start_time = time.time()

    audio_array = np.frombuffer(audio_data, dtype=np.int16).astype(np.float32) / 32768.0
    if sample_rate != 16000:
        import librosa
        audio_array = librosa.resample(audio_array, orig_sr=sample_rate, target_sr=16000)
        sample_rate = 16000

    total_samples = len(audio_array)
    total_duration_ms = (total_samples / sample_rate) * 1000

    fixed = FixedEndpointer(silence_threshold_ms=baseline_silence_ms)
    config = EndpointingConfig(
        default_silence_ms=profile.pause_tolerance_ms if profile else 4000,
    )
    adaptive = AdaptiveEndpointer(config, profile)

    baseline_endpoint_ms = total_duration_ms
    adaptive_endpoint_ms = total_duration_ms
    baseline_found = False
    adaptive_found = False

    for i in range(0, total_samples, CHUNK_SAMPLES):
        chunk = audio_array[i:i + CHUNK_SAMPLES]
        if len(chunk) < CHUNK_SAMPLES:
            chunk = np.pad(chunk, (0, CHUNK_SAMPLES - len(chunk)))

        timestamp = i / sample_rate
        prob = detect_speech_probability(chunk, sample_rate)
        is_speech = prob > 0.5

        if not baseline_found:
            decision = fixed.update(is_speech, timestamp)
            if decision.should_endpoint:
                baseline_endpoint_ms = timestamp * 1000
                baseline_found = True

        if not adaptive_found:
            decision = adaptive.update(is_speech, timestamp)
            if decision.should_endpoint:
                adaptive_endpoint_ms = timestamp * 1000
                adaptive_found = True

        if baseline_found and adaptive_found:
            break

    baseline_audio_end = int(min(baseline_endpoint_ms / 1000 * sample_rate, total_samples))
    adaptive_audio_end = int(min(adaptive_endpoint_ms / 1000 * sample_rate, total_samples))

    baseline_bytes = (audio_array[:baseline_audio_end] * 32768).astype(np.int16).tobytes()
    adaptive_bytes = (audio_array[:adaptive_audio_end] * 32768).astype(np.int16).tobytes()

    baseline_result = await transcribe_audio(baseline_bytes, sample_rate)
    adaptive_result = await transcribe_audio(adaptive_bytes, sample_rate)

    baseline_intent = extract_intent(baseline_result.text) if baseline_result.text else None
    adaptive_intent = extract_intent(adaptive_result.text) if adaptive_result.text else None

    baseline_complete = (
        baseline_intent is not None
        and len(baseline_intent.missing_fields) == 0
    ) if baseline_intent else False

    adaptive_complete = (
        adaptive_intent is not None
        and len(adaptive_intent.missing_fields) == 0
    ) if adaptive_intent else False

    processing_ms = (time.time() - start_time) * 1000

    return ComparisonResult(
        audio_duration_ms=total_duration_ms,
        baseline_config={"silence_threshold_ms": baseline_silence_ms, "mode": "fixed"},
        adaptive_config={
            "initial_threshold_ms": config.default_silence_ms,
            "effective_threshold_ms": adaptive.effective_threshold_ms,
            "mode": "adaptive",
        },
        baseline_endpoint_ms=baseline_endpoint_ms,
        adaptive_endpoint_ms=adaptive_endpoint_ms,
        baseline_transcript=baseline_result.text,
        adaptive_transcript=adaptive_result.text,
        baseline_intent=baseline_intent.model_dump() if baseline_intent else None,
        adaptive_intent=adaptive_intent.model_dump() if adaptive_intent else None,
        baseline_complete=baseline_complete,
        adaptive_complete=adaptive_complete,
        processing_latency_ms=processing_ms,
    )
