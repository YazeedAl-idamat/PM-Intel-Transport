# CampusFlow frontend

React and Vite implementation of the Intel Transport Phase 2 interface.

## Run locally

Install Node.js 20.19+ or 22.12+, then run the following from this folder.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. For a production build run `npm run build`, then `npm run preview` to preview it.

## Features

- English and Arabic with right-to-left layout
- Responsive student map, route search, stop selection, estimated arrival and seat availability
- Local demonstration sign-in, reservation confirmation and cancellation
- Driver location permission and browser GPS controls
- Demo fleet capacity and route-stop management
- Leaflet street map with OpenStreetMap attribution and an offline diagram view

## Integration status

The application currently uses sample routes, stops, ETAs and capacities. The map coordinates and bus position are illustrative. Street tiles require internet access. Reservations and language preference are saved in browser local storage. Demo sign-in provides no authentication or authorization. Driver coordinates stay in browser memory and are not transmitted.

Connect these screens to the FastAPI service before deployment. Server-side authentication, role authorization, atomic capacity checks and reservation persistence are required. GPS updates and ETA calculations must also come from the backend. The admin edits currently last for the current page session.

No Supabase credentials belong in the frontend. The FastAPI service should own database access.


Run the local unit tests with `npm test`. These cover sample seat counts, duplicate reservations and invalid boarding stops. Browser and end-to-end tests remain to be completed.
