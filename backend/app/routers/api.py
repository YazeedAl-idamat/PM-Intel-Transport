from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from app.database import supabase_request, current_user
from app.schemas.api import Credentials, ReservationCreate, LocationUpdate, BusCreate, RouteCreate

router = APIRouter(prefix="/api")
bearer = HTTPBearer(auto_error=False)


async def access_token(credentials: HTTPAuthorizationCredentials | None = Depends(bearer)):
    if not credentials:
        raise HTTPException(401, "Authentication required")
    await current_user(credentials.credentials)
    return credentials.credentials


@router.post("/auth/register")
async def register(body: Credentials):
    return await supabase_request("POST", "/auth/v1/signup", json=body.model_dump(mode="json"))


@router.post("/auth/login")
async def login(body: Credentials):
    return await supabase_request("POST", "/auth/v1/token", params={"grant_type": "password"},
                                  json=body.model_dump(mode="json"))


@router.get("/auth/me")
async def me(token: str = Depends(access_token)):
    return await current_user(token)


@router.get("/routes")
async def routes(token: str = Depends(access_token)):
    return await supabase_request("GET", "/rest/v1/routes", token,
                                  params={"select": "*,route_stops(*,stops(*))"})


@router.get("/stops")
async def stops(token: str = Depends(access_token)):
    return await supabase_request("GET", "/rest/v1/stops", token)


@router.get("/trips")
async def trips(token: str = Depends(access_token)):
    return await supabase_request("GET", "/rest/v1/trips", token, params={"select": "*,buses(*)"})


@router.get("/reservations")
async def reservations(token: str = Depends(access_token)):
    return await supabase_request("GET", "/rest/v1/reservations", token)


@router.post("/reservations", status_code=201)
async def reserve(body: ReservationCreate, token: str = Depends(access_token)):
    return await supabase_request("POST", "/rest/v1/rpc/reserve_seat", token,
                                  json=body.model_dump(mode="json"))


@router.delete("/reservations/{reservation_id}")
async def cancel(reservation_id: UUID, token: str = Depends(access_token)):
    return await supabase_request("POST", "/rest/v1/rpc/cancel_reservation", token,
                                  json={"reservation_id": str(reservation_id)})


@router.post("/locations", status_code=201)
async def location(body: LocationUpdate, token: str = Depends(access_token)):
    return await supabase_request("POST", "/rest/v1/rpc/record_location", token,
                                  json=body.model_dump(mode="json"))


@router.post("/buses", status_code=201)
async def create_bus(body: BusCreate, token: str = Depends(access_token)):
    return await supabase_request("POST", "/rest/v1/buses", token,
                                  json=body.model_dump(mode="json"), headers={"Prefer": "return=representation"})


@router.post("/routes", status_code=201)
async def create_route(body: RouteCreate, token: str = Depends(access_token)):
    return await supabase_request("POST", "/rest/v1/rpc/create_route", token,
                                  json=body.model_dump(mode="json"))

@router.get("/profile")
async def profile(token: str = Depends(access_token)):
    user = await current_user(token)
    rows = await supabase_request("GET", "/rest/v1/profiles", token,
                                  params={"id": "eq." + user["id"], "select": "id,role"})
    if not rows:
        raise HTTPException(404, "Profile unavailable")
    return rows[0]


@router.post("/auth/refresh")
async def refresh(body: dict):
    token = body.get("refresh_token")
    if not isinstance(token, str) or not token:
        raise HTTPException(422, "Refresh token required")
    return await supabase_request("POST", "/auth/v1/token",
                                  params={"grant_type": "refresh_token"},
                                  json={"refresh_token": token})


@router.get("/availability")
async def availability(token: str = Depends(access_token)):
    return await supabase_request("POST", "/rest/v1/rpc/trip_availability", token, json={})


@router.get("/trips/{trip_id}/location")
async def latest_location(trip_id: UUID, token: str = Depends(access_token)):
    rows = await supabase_request("GET", "/rest/v1/gps_locations", token, params={
        "trip_id": "eq." + str(trip_id), "order": "recorded_at.desc", "limit": "1"
    })
    return rows[0] if rows else None


@router.post("/stops", status_code=201)
async def create_stop(body: dict, token: str = Depends(access_token)):
    from app.schemas.api import StopCreate
    try:
        stop = StopCreate.model_validate(body)
    except ValueError:
        raise HTTPException(422, "Invalid stop")
    return await supabase_request("POST", "/rest/v1/stops", token,
                                  json=stop.model_dump(mode="json"), headers={"Prefer": "return=representation"})


@router.post("/trips", status_code=201)
async def create_trip(body: dict, token: str = Depends(access_token)):
    from app.schemas.api import TripCreate
    try:
        trip = TripCreate.model_validate(body)
    except ValueError:
        raise HTTPException(422, "Invalid trip")
    return await supabase_request("POST", "/rest/v1/trips", token,
                                  json=trip.model_dump(mode="json"), headers={"Prefer": "return=representation"})

@router.get("/buses")
async def buses(token: str = Depends(access_token)):
    return await supabase_request("GET", "/rest/v1/buses", token)

@router.get("/trips/{trip_id}/eta/{stop_id}")
async def eta(trip_id: UUID, stop_id: UUID, token: str = Depends(access_token)):
    from app.services.eta import estimate_arrival
    trip = await supabase_request("GET", "/rest/v1/trips", token, params={
        "id": "eq." + str(trip_id), "select": "route_id"
    })
    if not trip:
        raise HTTPException(404, "Trip not found")
    stops = await supabase_request("GET", "/rest/v1/route_stops", token, params={
        "route_id": "eq." + trip[0]["route_id"], "stop_id": "eq." + str(stop_id), "select": "stops(*)"
    })
    if not stops:
        raise HTTPException(404, "Stop is not on this route")
    location = await latest_location(trip_id, token)
    return estimate_arrival(location, stops[0]["stops"])

@router.patch("/buses/{bus_id}")
async def update_bus(bus_id: UUID, body: BusCreate, token: str = Depends(access_token)):
    return await supabase_request("PATCH", "/rest/v1/buses", token,
                                  params={"id": "eq." + str(bus_id)}, json=body.model_dump(mode="json"),
                                  headers={"Prefer": "return=representation"})


@router.patch("/stops/{stop_id}")
async def update_stop(stop_id: UUID, body: dict, token: str = Depends(access_token)):
    from app.schemas.api import StopCreate
    try:
        stop = StopCreate.model_validate(body)
    except ValueError:
        raise HTTPException(422, "Invalid stop")
    return await supabase_request("PATCH", "/rest/v1/stops", token,
                                  params={"id": "eq." + str(stop_id)}, json=stop.model_dump(mode="json"),
                                  headers={"Prefer": "return=representation"})


@router.patch("/routes/{route_id}")
async def update_route(route_id: UUID, body: dict, token: str = Depends(access_token)):
    name = body.get("name")
    if not isinstance(name, str) or not 1 <= len(name.strip()) <= 120:
        raise HTTPException(422, "Invalid route name")
    return await supabase_request("PATCH", "/rest/v1/routes", token,
                                  params={"id": "eq." + str(route_id)}, json={"name": name.strip()},
                                  headers={"Prefer": "return=representation"})

@router.get("/drivers")
async def drivers(token: str = Depends(access_token)):
    return await supabase_request("GET", "/rest/v1/profiles", token,
                                  params={"role": "eq.driver", "select": "id,role"})


@router.patch("/trips/{trip_id}")
async def update_trip(trip_id: UUID, body: dict, token: str = Depends(access_token)):
    from app.schemas.api import TripUpdate
    try:
        trip = TripUpdate.model_validate(body)
    except ValueError:
        raise HTTPException(422, "Invalid trip")
    return await supabase_request("PATCH", "/rest/v1/trips", token,
                                  params={"id": "eq." + str(trip_id)}, json=trip.model_dump(mode="json"),
                                  headers={"Prefer": "return=representation"})
