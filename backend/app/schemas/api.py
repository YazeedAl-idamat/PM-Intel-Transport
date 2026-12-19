from datetime import datetime
from uuid import UUID
from pydantic import BaseModel, EmailStr, Field


class Credentials(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class ReservationCreate(BaseModel):
    trip_id: UUID
    boarding_stop_id: UUID


class LocationUpdate(BaseModel):
    trip_id: UUID
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    recorded_at: datetime


class BusCreate(BaseModel):
    bus_number: str = Field(min_length=1, max_length=30)
    capacity: int = Field(ge=1, le=200)


class RouteCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    stop_ids: list[UUID] = Field(min_length=2)

class StopCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


class TripCreate(BaseModel):
    route_id: UUID
    bus_id: UUID
    driver_id: UUID | None = None
    departure_at: datetime
    status: str = Field(default="planned", pattern="^(planned|active|completed|cancelled)$")

class TripUpdate(BaseModel):
    driver_id: UUID | None = None
    departure_at: datetime
    status: str = Field(pattern="^(planned|active|completed|cancelled)$")
