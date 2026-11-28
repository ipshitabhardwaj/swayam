import json
import logging
from pathlib import Path

from ..models.schemas import CommunicationProfile
from ..endpointing.engine import calibrate_from_pauses

logger = logging.getLogger(__name__)

_PROFILE_FILE = Path("./data/profile.json")
_current_profile: CommunicationProfile | None = None


def _ensure_data_dir():
    _PROFILE_FILE.parent.mkdir(parents=True, exist_ok=True)


def get_profile() -> CommunicationProfile:
    global _current_profile
    if _current_profile:
        return _current_profile

    _ensure_data_dir()
    if _PROFILE_FILE.exists():
        try:
            data = json.loads(_PROFILE_FILE.read_text(encoding="utf-8"))
            _current_profile = CommunicationProfile(**data)
            return _current_profile
        except Exception as e:
            logger.warning("Failed to load profile: %s", e)

    _current_profile = CommunicationProfile()
    return _current_profile


def save_profile(profile: CommunicationProfile) -> CommunicationProfile:
    global _current_profile
    _ensure_data_dir()
    from datetime import datetime
    profile.updated_at = datetime.utcnow()
    _PROFILE_FILE.write_text(profile.model_dump_json(indent=2), encoding="utf-8")
    _current_profile = profile
    return profile


def update_profile(updates: dict) -> CommunicationProfile:
    profile = get_profile()
    for k, v in updates.items():
        if hasattr(profile, k):
            setattr(profile, k, v)
    return save_profile(profile)


def delete_profile() -> bool:
    global _current_profile
    _current_profile = None
    if _PROFILE_FILE.exists():
        _PROFILE_FILE.unlink()
    return True


def calibrate_profile(pause_durations: list[float]) -> CommunicationProfile:
    threshold = calibrate_from_pauses(pause_durations)
    profile = get_profile()
    profile.pause_tolerance_ms = threshold
    profile.calibrated = True
    profile.calibration_data = {
        "pause_durations_ms": pause_durations,
        "computed_threshold_ms": threshold,
    }
    return save_profile(profile)
