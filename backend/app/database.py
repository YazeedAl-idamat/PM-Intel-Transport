import httpx
from fastapi import HTTPException
from app.core.config import get_settings


async def supabase_request(method: str, path: str, token: str | None = None, **kwargs):
    settings = get_settings()
    if not settings.supabase_url or not settings.supabase_publishable_key:
        raise HTTPException(503, "Supabase is not configured")
    headers = {"apikey": settings.supabase_publishable_key}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    headers.update(kwargs.pop("headers", {}))
    try:
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.request(
                method, settings.supabase_url.rstrip("/") + path, headers=headers, **kwargs
            )
    except httpx.RequestError as exc:
        raise HTTPException(503, "Database service unavailable") from exc
    if response.is_error:
        # Avoid exposing upstream internals or credentials.
        status = response.status_code
        detail = {400: "Invalid request", 401: "Authentication required",
                  403: "Access denied", 404: "Resource not found",
                  409: "Conflict"}.get(status, "Database request failed")
        raise HTTPException(status if status < 500 else 502, detail)
    return response.json() if response.content else None


async def current_user(token: str):
    return await supabase_request("GET", "/auth/v1/user", token)
