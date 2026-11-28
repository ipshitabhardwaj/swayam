import io
import time
import logging
import numpy as np
from pathlib import Path

from ..core.config import settings
from ..models.schemas import TranscriptionResult, Language

logger = logging.getLogger(__name__)

_whisper_model = None
_model_loading = False


def get_whisper_model():
    global _whisper_model, _model_loading
    if _whisper_model is not None:
        return _whisper_model
    if _model_loading:
        return None

    _model_loading = True
    try:
        from faster_whisper import WhisperModel
        cache_dir = str(settings.model_cache_path)
        logger.info(
            "Loading faster-whisper model '%s' on %s (compute=%s)...",
            settings.whisper_model_size,
            settings.whisper_device,
            settings.whisper_compute_type,
        )
        _whisper_model = WhisperModel(
            settings.whisper_model_size,
            device=settings.whisper_device,
            compute_type=settings.whisper_compute_type,
            download_root=cache_dir,
        )
        logger.info("ASR model loaded successfully")
        return _whisper_model
    except Exception as e:
        logger.error("Failed to load ASR model: %s", e)
        _model_loading = False
        return None


def is_model_loaded() -> bool:
    return _whisper_model is not None


async def transcribe_audio(
    audio_data: bytes,
    sample_rate: int = 16000,
    language: str | None = None,
) -> TranscriptionResult:
    start_time = time.time()

    model = get_whisper_model()
    if model is None:
        return TranscriptionResult(
            text="[ASR model not loaded]",
            language=Language.HINGLISH,
            processing_ms=0,
            model_used="none",
        )

    try:
        audio_array = np.frombuffer(audio_data, dtype=np.int16).astype(np.float32) / 32768.0

        if sample_rate != 16000:
            import librosa
            audio_array = librosa.resample(audio_array, orig_sr=sample_rate, target_sr=16000)

        segments_gen, info = model.transcribe(
            audio_array,
            language=language if language and language != "hi-en" else None,
            task="transcribe",
            beam_size=5,
            best_of=5,
            vad_filter=True,
            vad_parameters=dict(
                min_silence_duration_ms=500,
                speech_pad_ms=200,
            ),
        )

        segments = []
        full_text = ""
        for seg in segments_gen:
            segments.append({
                "start": seg.start,
                "end": seg.end,
                "text": seg.text.strip(),
            })
            full_text += seg.text

        full_text = full_text.strip()
        duration_ms = (info.duration or 0) * 1000
        processing_ms = (time.time() - start_time) * 1000

        detected_lang = info.language or "hi"
        if detected_lang == "hi":
            lang = Language.HINDI
        elif detected_lang == "en":
            lang = Language.ENGLISH
        else:
            lang = Language.HINGLISH

        return TranscriptionResult(
            text=full_text,
            language=lang,
            segments=segments,
            duration_ms=duration_ms,
            processing_ms=processing_ms,
            model_used=f"faster-whisper-{settings.whisper_model_size}",
        )
    except Exception as e:
        logger.error("Transcription failed: %s", e)
        processing_ms = (time.time() - start_time) * 1000
        return TranscriptionResult(
            text=f"[Transcription error: {type(e).__name__}]",
            language=Language.HINGLISH,
            processing_ms=processing_ms,
            model_used=f"faster-whisper-{settings.whisper_model_size}",
        )


class ASRProvider:
    """Abstraction for swapping ASR backends."""

    async def transcribe(self, audio_data: bytes, sample_rate: int = 16000, language: str | None = None) -> TranscriptionResult:
        raise NotImplementedError


class LocalWhisperProvider(ASRProvider):
    async def transcribe(self, audio_data: bytes, sample_rate: int = 16000, language: str | None = None) -> TranscriptionResult:
        return await transcribe_audio(audio_data, sample_rate, language)


class SarvamProvider(ASRProvider):
    def __init__(self, api_key: str):
        self.api_key = api_key

    async def transcribe(self, audio_data: bytes, sample_rate: int = 16000, language: str | None = None) -> TranscriptionResult:
        logger.warning("Sarvam provider not yet integrated; falling back to local")
        return await transcribe_audio(audio_data, sample_rate, language)


def get_asr_provider() -> ASRProvider:
    if settings.sarvam_api_key:
        return SarvamProvider(settings.sarvam_api_key)
    return LocalWhisperProvider()
