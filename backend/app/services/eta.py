
from datetime import datetime, timezone
from math import atan2, cos, radians, sin, sqrt


def distance_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    a, b = radians(lat1), radians(lat2)
    dlat, dlng = b - a, radians(lng2 - lng1)
    h = sin(dlat / 2) ** 2 + cos(a) * cos(b) * sin(dlng / 2) ** 2
    return 6371 * 2 * atan2(sqrt(min(1, h)), sqrt(max(0, 1 - h)))


def estimate_arrival(location: dict | None, stop: dict, speed_kmh: float = 25,
                     now: datetime | None = None) -> dict | None:
    if not location or stop.get("latitude") is None or stop.get("longitude") is None:
        return None
    now = now or datetime.now(timezone.utc)
    recorded = datetime.fromisoformat(location["recorded_at"].replace("Z", "+00:00"))
    age = (now - recorded).total_seconds()
    if age < -30 or age > 60:
        return None
    distance = distance_km(location["latitude"], location["longitude"], stop["latitude"], stop["longitude"])
    return {"distance_km": round(distance, 2), "minutes": max(1, round(distance / speed_kmh * 60)),
            "method": "straight_line", "assumed_speed_kmh": speed_kmh}
