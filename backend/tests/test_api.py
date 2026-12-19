from fastapi.testclient import TestClient
from app.main import app
from app.routers import api

client = TestClient(app)


def test_health():
    assert client.get("/health").json() == {"status": "ok"}


def test_private_endpoints_require_bearer():
    assert client.get("/api/routes").status_code == 401
    assert client.post("/api/reservations", json={}).status_code == 401


def test_invalid_reservation_payload():
    async def token():
        return "test-token"
    app.dependency_overrides[api.access_token] = token
    try:
        assert client.post("/api/reservations", json={"trip_id": "invalid"}).status_code == 422
    finally:
        app.dependency_overrides.clear()


def test_reservation_calls_atomic_rpc(monkeypatch):
    async def token():
        return "test-token"

    async def request(method, path, bearer=None, **kwargs):
        assert method == "POST"
        assert path == "/rest/v1/rpc/reserve_seat"
        assert bearer == "test-token"
        return {"status": "confirmed"}

    monkeypatch.setattr(api, "supabase_request", request)
    app.dependency_overrides[api.access_token] = token
    try:
        response = client.post("/api/reservations", json={
            "trip_id": "00000000-0000-0000-0000-000000000001",
            "boarding_stop_id": "00000000-0000-0000-0000-000000000002"
        })
        assert response.status_code == 201
        assert response.json()["status"] == "confirmed"
    finally:
        app.dependency_overrides.clear()
