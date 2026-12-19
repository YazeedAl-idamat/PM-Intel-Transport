# Intel Transport database

Target project is Intel Transport Asia in Mumbai. Project reference is `yhrlhzevcxzivtxhhrlz`.

## Schema

The migrations create profiles, buses, stops, routes, ordered route stops, trips, reservations and GPS locations. Supabase Auth creates a student profile automatically.

RLS limits reservation visibility to its owner and administrators. Admins can create buses, stops, trips and routes. Assigned drivers can record locations for active trips. Reservation creation locks the trip and checks capacity before inserting.

Privileged functions live in the private schema. Public API wrappers call them using the signed-in user's identity. Assign driver and admin roles through a trusted administrative process. No public role-changing endpoint is provided.

## Deployment

Both migrations have been applied to the Mumbai project. No sample student data was inserted. Create test accounts and transportation records before testing end-to-end.

The Supabase security advisor returned no findings after the follow-up migration. Live authorization, concurrent booking and GPS tests remain outstanding.
