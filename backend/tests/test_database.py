import asyncio
from types import SimpleNamespace
import httpx
from app import database


def test_reservation_errors_are_specific_without_leaking_database_details():
    path = "/rest/v1/rpc/reserve_seat"
    duplicate = httpx.Response(409, json={"code": "23505", "message": 'duplicate key value violates unique constraint "one_confirmed_reservation"', "details": "private user details"})
    assert database.safe_error_detail(duplicate, path) == "You already have a reservation for this trip."
    full = httpx.Response(409, json={"code": "23505", "message": "Trip is full"})
    assert database.safe_error_detail(full, path) == "This trip is full. Please choose another trip."
    unknown = httpx.Response(409, json={"code": "23505", "message": "private internal error"})
    assert database.safe_error_detail(unknown, path) == "Conflict"
    assert database.safe_error_detail(duplicate, "/rest/v1/buses") == "Conflict"
    assert database.safe_error_detail(httpx.Response(502, text="internal error"), path) == "Database request failed"


def test_connection_pool_lifecycle_keeps_user_headers_separate(monkeypatch):
    seen = []
    def handle(request):
        seen.append(request.headers.get("authorization"))
        return httpx.Response(200, json=[])

    async def scenario():
        client = httpx.AsyncClient(transport=httpx.MockTransport(handle))
        monkeypatch.setattr(database.httpx, "AsyncClient", lambda **kwargs: client)
        monkeypatch.setattr(database, "get_settings", lambda: SimpleNamespace(
            supabase_url="https://example.test", supabase_publishable_key="test-key"))
        async with database.database_lifespan(None):
            await database.supabase_request("GET", "/rest/v1/reservations", "student-one")
            await database.supabase_request("GET", "/rest/v1/reservations", "student-two")
            await database.supabase_request("GET", "/rest/v1/reservations")
        assert client.is_closed
        assert database._client is None

    asyncio.run(scenario())
    assert seen == ["Bearer student-one", "Bearer student-two", None]
