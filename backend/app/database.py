import httpx
from contextlib import asynccontextmanager
from fastapi import HTTPException
from app.core.config import get_settings

_client: httpx.AsyncClient | None = None


@asynccontextmanager
async def database_lifespan(app):
    """Reuse connections; user credentials are supplied on each request only."""
    global _client
    async with httpx.AsyncClient(timeout=15) as client:
        _client = client
        try:
            yield
        finally:
            _client = None


def safe_error_detail(response: httpx.Response, path: str) -> str:
    # Only known application errors may cross the API boundary.
    try:
        error = response.json()
    except ValueError:
        error = {}
    if not isinstance(error, dict):
        error = {}
    if path == "/rest/v1/rpc/reserve_seat":
        message = error.get("message", "")
        if message == "Trip is full":
            return "This trip is full. Please choose another trip."
        if error.get("code") == "23505" and '"one_confirmed_reservation"' in message:
            return "You already have a reservation for this trip."
        if message == "Trip unavailable":
            return "This trip is no longer available."
        if message == "Invalid boarding stop":
            return "Choose a boarding stop before the last stop."
    return {400: "Invalid request", 401: "Authentication required",
            403: "Access denied", 404: "Resource not found",
            409: "Conflict"}.get(response.status_code, "Database request failed")


async def supabase_request(method: str, path: str, token: str | None = None, **kwargs):
    settings = get_settings()
    if not settings.supabase_url or not settings.supabase_publishable_key:
        raise HTTPException(503, "Supabase is not configured")
    headers = {"apikey": settings.supabase_publishable_key}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    headers.update(kwargs.pop("headers", {}))
    try:
        if _client is not None:
            response = await _client.request(
                method, settings.supabase_url.rstrip("/") + path, headers=headers, **kwargs
            )
        else:
            # Support isolated scripts/tests without the FastAPI lifespan.
            async with httpx.AsyncClient(timeout=15) as client:
                response = await client.request(
                    method, settings.supabase_url.rstrip("/") + path, headers=headers, **kwargs
                )
    except httpx.RequestError as exc:
        raise HTTPException(503, "Database service unavailable") from exc
    if response.is_error:
        # Avoid exposing upstream internals or credentials.
        status = response.status_code
        detail = safe_error_detail(response, path)
        raise HTTPException(status if status < 500 else 502, detail)
    return response.json() if response.content else None


async def current_user(token: str):
    return await supabase_request("GET", "/auth/v1/user", token)
