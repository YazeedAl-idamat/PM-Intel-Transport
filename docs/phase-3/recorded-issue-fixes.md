# Recorded issue fixes

These fixes were deployed to Render from Yazeed commit `0ff10ba` and retested in Zen. Earlier pre-fix measurements remain in the evidence files for comparison.

| Recorded issue | Change | Verification |
|---|---|---|
| English reservation badges in Arabic | Translate confirmed/cancelled labels at render time | Frontend regression test passed |
| Notification stays in previous language | Translate visible notification at render time, including switching back to English | Bidirectional translation regression test passed |
| Generic Conflict for duplicate bookings | Backend maps the known reservation constraint to a safe duplicate-booking explanation; full trip, unavailable trip and invalid boarding stop have distinct messages | Backend mapping tests passed; unknown database details remain hidden |
| Slow post-booking refresh | Apply the committed reservation row immediately and refresh only capacity in the background; version guard ignores older capacity responses | Booking/cancellation state tests passed; live latency must be remeasured |
| Repeated connection setup | Reuse one asynchronous HTTP client during application lifespan, with request-specific authentication headers | Pool lifecycle and separate-user-header test passed |
| Favicon 404 | Add an SVG favicon and explicit icon link | Included in successful production build |
| Cold startup | Hosting limitation documented below | Not fixed by application changes |

Validation: backend 8 tests passed (one existing Starlette/httpx deprecation warning); frontend 5 tests passed; Vite production build passed; git whitespace check passed. No new dependencies or database migrations were added.

## Cold-start limitation and demonstration preparation

The deployment blueprint uses Render's free web service. Render documents that free web services sleep after 15 minutes without inbound traffic and can take about a minute to wake: https://render.com/docs/free . The current Docker deployment serves both the frontend and API from that sleeping service, so application code cannot run before the instance wakes.

For the demonstration, open the website and sign in shortly beforehand, verify the map and reservations have loaded, and retain backup screenshots. This reduces demo disruption but does not satisfy a guaranteed cold-load target. Do not report the warm-load results as cold-start performance.

Eliminating idle cold starts requires an always-on hosting environment (for example an available university server or a paid Render instance). No paid plan, new hosting service, or keep-alive automation was enabled. Moving only the frontend to static hosting could avoid the blank frontend wait but would leave API cold starts and needs a separate deployment decision.

## Deployment and retest

Deploy the frontend and backend fixes together. Confirm duplicate/full-trip errors remain distinct, switch Arabic/English with a visible notification, cancel/rebook demo data, verify seat availability, and measure the entire visible interaction as well as the POST request. Repeat reservation-list requests to assess whether connection reuse reduces the previously observed variable latency. Existing live evidence must remain labeled as pre-fix evidence.
