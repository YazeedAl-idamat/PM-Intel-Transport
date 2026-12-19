from datetime import datetime, timezone
from app.services.eta import distance_km, estimate_arrival


def test_distance():
    assert distance_km(31.98, 35.87, 31.98, 35.87) == 0
    assert 0.99 < distance_km(0, 0, 0, 0.009) < 1.01


def test_eta_and_stale_location():
    now = datetime(2026, 1, 1, tzinfo=timezone.utc)
    location = {"latitude": 0, "longitude": 0, "recorded_at": now.isoformat()}
    stop = {"latitude": 0, "longitude": 0.009}
    assert estimate_arrival(location, stop, now=now)["minutes"] == 2
    location["recorded_at"] = "2025-12-31T23:58:00Z"
    assert estimate_arrival(location, stop, now=now) is None
    assert estimate_arrival(None, stop, now=now) is None
