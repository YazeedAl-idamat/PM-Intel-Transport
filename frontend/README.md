# CampusFlow frontend

React, Vite and Leaflet interface connected to the FastAPI backend.

## Run

From the frontend folder

```powershell
npm ci
Copy-Item .env.example .env
npm run dev
```

Keep the backend running on http://127.0.0.1:8000. Override VITE_API_BASE_URL in .env if needed. Open http://localhost:5173.

Register a student account and confirm the email if Supabase requires confirmation. Sign in to view trips and reserve seats. The database starts empty. A trusted administrator must assign an admin role in profiles before using the management screen to create buses, stops, routes and trips. Driver roles and trip assignments are also managed by a trusted administrator.

GPS is shared only when an assigned driver starts sharing for an active trip. Browser geolocation requires permission and a secure context or localhost. The map polls the latest location every ten seconds. ETA calculation remains pending.

## Verification

```powershell
npm run build
npm test
```

The previous local prototype remains in src/pages/App.jsx for design reference. The application entry point uses LiveApp.jsx.
