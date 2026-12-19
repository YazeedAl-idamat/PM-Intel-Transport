# Intel Transport API

FastAPI service for CampusFlow. It uses Supabase Auth and the Supabase REST API with the signed-in user's bearer token.

## Run locally

From the backend folder

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Set SUPABASE_PUBLISHABLE_KEY in .env using the Intel Transport Asia project's publishable key. Keep .env private. Then run

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Open http://localhost:8000/docs for the API reference. Check http://localhost:8000/health for process health.

## Tests

```powershell
.\.venv\Scripts\python.exe -m pytest
```

Tests use mocked upstream calls. They do not verify the live database.

## API and database contract

The API exposes registration, login, current user, routes, stops, trips, reservations, GPS updates, and bus and route creation. Protected endpoints require an Authorization Bearer access token from Supabase Auth.

The database must provide public tables routes, route_stops, stops, trips, buses and reservations. The RPC functions reserve_seat, cancel_reservation, record_location and create_route must accept the named fields in app/schemas/api.py and app/routers/api.py.

Enable RLS and enforce student ownership, driver assignment and administrator permissions in database policies and RPCs. Reservation creation must lock the trip and check capacity atomically. These database objects have not yet been deployed. Endpoints that use them require the schema and policies before they can work.

The frontend still uses demo data. Connect it to these endpoints after database verification. Never put a Supabase secret or service-role key in frontend code.
