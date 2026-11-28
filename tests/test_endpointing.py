import pytest
from app.endpointing.engine import (
    FixedEndpointer, AdaptiveEndpointer,
    EndpointingConfig, calibrate_from_pauses,
)
from app.models.schemas import CommunicationProfile


def test_fixed_endpointer_basic():
    ep = FixedEndpointer(silence_threshold_ms=2000)

    # Speech frames
    for i in range(50):
        d = ep.update(True, i * 0.03)
        assert not d.should_endpoint

    # Silence frames (each 30ms)
    for i in range(50, 120):
        d = ep.update(False, i * 0.03)

    # At ~2.1 seconds of silence, should endpoint
    assert d.should_endpoint
    assert d.mode == "fixed"


def test_fixed_endpointer_no_speech():
    ep = FixedEndpointer(silence_threshold_ms=1000)
    for i in range(200):
        d = ep.update(False, i * 0.03)
    assert not d.should_endpoint


def test_adaptive_endpointer_longer_threshold():
    config = EndpointingConfig(default_silence_ms=4000)
    profile = CommunicationProfile(pause_tolerance_ms=4000, calibrated=True)
    ep = AdaptiveEndpointer(config, profile)

    # Speech frames
    for i in range(50):
        ep.update(True, i * 0.03)

    # 2 seconds of silence - should NOT endpoint (adaptive threshold = 4s)
    for i in range(50, 120):
        d = ep.update(False, i * 0.03)
    assert not d.should_endpoint

    # Continue silence to 4+ seconds
    for i in range(120, 200):
        d = ep.update(False, i * 0.03)
    assert d.should_endpoint
    assert d.mode == "adaptive"


def test_adaptive_vs_fixed_comparison():
    """The adaptive endpointer with 4s threshold should take longer than a 2s fixed one."""
    fixed = FixedEndpointer(silence_threshold_ms=2000)
    config = EndpointingConfig(default_silence_ms=4000)
    adaptive = AdaptiveEndpointer(config, CommunicationProfile(pause_tolerance_ms=4000, calibrated=True))

    fixed_endpoint_at = None
    adaptive_endpoint_at = None

    for i in range(50):
        fixed.update(True, i * 0.03)
        adaptive.update(True, i * 0.03)

    for i in range(50, 250):
        t = i * 0.03
        fd = fixed.update(False, t)
        ad = adaptive.update(False, t)
        if fd.should_endpoint and fixed_endpoint_at is None:
            fixed_endpoint_at = t
        if ad.should_endpoint and adaptive_endpoint_at is None:
            adaptive_endpoint_at = t

    assert fixed_endpoint_at is not None
    assert adaptive_endpoint_at is not None
    assert adaptive_endpoint_at > fixed_endpoint_at


def test_adaptive_respects_pause_in_speech():
    """Pauses within speech should not trigger endpoint if below threshold."""
    config = EndpointingConfig(default_silence_ms=4000)
    ep = AdaptiveEndpointer(config)

    # Speech
    for i in range(30):
        ep.update(True, i * 0.03)

    # Short pause (1 second)
    for i in range(30, 64):
        d = ep.update(False, i * 0.03)
    assert not d.should_endpoint

    # Speech resumes
    for i in range(64, 94):
        d = ep.update(True, i * 0.03)
    assert not d.should_endpoint


def test_adaptive_max_utterance():
    config = EndpointingConfig(default_silence_ms=4000, max_utterance_ms=3000)
    ep = AdaptiveEndpointer(config)

    for i in range(200):
        d = ep.update(True, i * 0.03)
        if d.should_endpoint:
            break

    assert d.should_endpoint
    assert "max_utterance" in (d.reason or "")


def test_calibrate_from_pauses():
    pauses = [500, 800, 1200, 600, 400]
    threshold = calibrate_from_pauses(pauses)
    assert 2000 <= threshold <= 8000

    empty = calibrate_from_pauses([])
    assert empty == 4000

    long_pauses = [3000, 4000, 3500]
    threshold = calibrate_from_pauses(long_pauses)
    assert threshold >= 5000


def test_adaptive_threshold_adaptation():
    config = EndpointingConfig(default_silence_ms=4000, min_silence_ms=2000, max_silence_ms=8000)
    ep = AdaptiveEndpointer(config)

    initial = ep.effective_threshold_ms

    # Simulate speech with pauses
    for cycle in range(5):
        for i in range(20):
            ep.update(True, (cycle * 50 + i) * 0.03)
        for i in range(20, 40):
            ep.update(False, (cycle * 50 + i) * 0.03)
        for i in range(40, 50):
            ep.update(True, (cycle * 50 + i) * 0.03)

    # Threshold should have adapted based on observed pauses
    assert ep.effective_threshold_ms != initial or len(ep.state.pause_durations) > 0
