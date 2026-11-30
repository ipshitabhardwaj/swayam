import logging
import numpy as np

logger = logging.getLogger(__name__)

_vad_model = None


def get_vad_model():
    global _vad_model
    if _vad_model is not None:
        return _vad_model
    try:
        import torch
        torch.hub.set_dir(str(__import__('pathlib').Path(__file__).resolve().parent.parent.parent / 'models_cache' / 'torch_hub'))
        model, utils = torch.hub.load(
            repo_or_dir="snakers4/silero-vad",
            model="silero_vad",
            force_reload=False,
            onnx=True,
            trust_repo=True,
        )
        _vad_model = model
        logger.info("Silero VAD model loaded")
        return _vad_model
    except Exception as e:
        logger.error("Failed to load VAD model: %s", e)
        return None


def is_vad_loaded() -> bool:
    return _vad_model is not None


def detect_speech_probability(audio_chunk: np.ndarray, sample_rate: int = 16000) -> float:
    model = get_vad_model()
    if model is None:
        return energy_based_vad(audio_chunk)

    try:
        import torch
        if audio_chunk.dtype != np.float32:
            audio_chunk = audio_chunk.astype(np.float32)
        if np.abs(audio_chunk).max() > 1.0:
            audio_chunk = audio_chunk / 32768.0

        tensor = torch.from_numpy(audio_chunk)
        prob = model(tensor, sample_rate).item()
        return prob
    except Exception as e:
        logger.warning("VAD inference failed: %s, using energy fallback", e)
        return energy_based_vad(audio_chunk)


def energy_based_vad(audio_chunk: np.ndarray, threshold: float = 0.01) -> float:
    if len(audio_chunk) == 0:
        return 0.0
    if audio_chunk.dtype == np.int16:
        audio_chunk = audio_chunk.astype(np.float32) / 32768.0
    rms = np.sqrt(np.mean(audio_chunk ** 2))
    return min(1.0, rms / threshold) if rms > threshold * 0.1 else 0.0


def reset_vad_state():
    model = get_vad_model()
    if model is not None:
        try:
            model.reset_states()
        except Exception:
            pass
