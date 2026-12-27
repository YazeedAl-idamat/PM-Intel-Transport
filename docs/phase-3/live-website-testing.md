# Live website testing in Zen

Date: 26 December 2026. Website: https://intel-transport-campusflow.onrender.com/

Tests used Zen on Windows, the existing student account, and existing DEMO transport records. No account credentials or authorization headers are included in the evidence files. Measurements were read from the browser Network panel, with no throttling and cache enabled. These are small-sample observations, not a load test.

## Functional observations

| Test | Expected | Actual | Status |
|---|---|---|---|
| Existing student sign-in | Valid account reaches the student interface | Live map and reservations navigation appeared | PASS |
| Routes and stops | Selected trip displays route and ordered stops | DEMO-07 displayed four stops and a rendered map | PASS |
| Reservation list | Existing bookings and statuses are visible | Confirmed and cancelled demo bookings appeared | PASS |
| Duplicate booking | Second confirmed booking on the same trip is rejected | HTTP 409; no extra booking; UI displayed generic Conflict message | PASS, message improvement needed |
| Cancel demo reservation | Status becomes cancelled and capacity is released | HTTP 200; DEMO-07 seat count rose from 23 to 24 | PASS |
| Rebook released seat | Booking succeeds at selected boarding stop | Selected original Demo - Engineering stop; HTTP 201; Reservation confirmed message and confirmed list entry appeared | PASS |
| Arabic navigation | Arabic labels and right-to-left layout | Main labels and layout changed to Arabic/RTL | PARTIAL: statuses and success message remained English |
| Missing GPS state | Inform user rather than display an invented position or ETA | No GPS location available was shown | PASS for empty state only |
| Mobile layout | Usable narrow-screen navigation and content | Follow-up at 390 x 758: Arabic reservation cards fit; language switching and map navigation worked; scrolling exposed stops and booking button | PASS for sampled viewport |
| Empty email | Sign-in submission blocked | Form remained on sign-in and highlighted/focused empty email | PASS |
| Malformed email | Invalid email format rejected | `invalid-email` remained highlighted on sign-in; navigation did not proceed | PASS |
| Empty password | Registration submission blocked | With synthetic `validation@example.com`, form remained on registration and highlighted/focused blank password | PASS |
| Sign-out | Student interface is exited | Sign-in screen appeared | PASS |

The cancelled DEMO-07 booking was replaced with a new confirmed booking for the same trip and boarding stop. This preserves the intended booking but adds cancellation/rebooking history. The separate DEMO-12 confirmed booking was not changed.

## Performance observations

| Measurement | Actual | Evaluation |
|---|---|---|
| Warm sign-in page load event | 759, 425 and 422 ms; mean 535.3 ms | All three below the 3-second target |
| Cold service wake-up | Still loading at least 26 seconds after first Render interstitial timestamp | Exceeds the 3-second target; exact full cold-start duration was not captured |
| Successful reservation POST | 824 ms; HTTP 201 | Below the 2-second target for this single network request |
| Duplicate reservation rejection | 1.27 s; HTTP 409 | Recorded separately from successful bookings |
| Cancellation server wait | 869 ms; HTTP 200 | Informational single sample |
| Reservation-list refresh server wait | 7.81 s after cancellation; 1.10 s after rebooking | Slow refresh observed; investigate variability |

The page-load event is not the same as authenticated dashboard readiness. Reservation POST duration excludes subsequent data refresh and rendering. The observed 7.81-second refresh means these results cannot establish that the full user interaction always finishes within two seconds. Detailed values and method limitations are in `testing/results/phase3-zen-performance.csv`.

After deploying commit `0ff10ba` to Render, Zen confirmed the new bundle and `/favicon.svg` returned HTTP 200. A post-fix warm load was 698 ms, duplicate reservation was HTTP 409 in 882 ms with a specific message, cancellation was HTTP 200 in 714 ms, and rebooking was HTTP 201 in 1.03 seconds. Arabic confirmation, cancellation, duplicate-booking messages, and status labels were visible. These remain single samples.

## Defects and limitations to address

Local fixes and their tests are now recorded in [recorded-issue-fixes.md](recorded-issue-fixes.md). The observations below describe the tested deployment before those fixes; deployment and live retesting are still pending.

1. Render cold start exceeds the page-loading target. Evaluate hosting behavior and document the deployment limitation; no paid hosting change was made.
2. Reservation-list refresh showed a 7.81-second server wait. Investigate the API/database request path and repeat measurements before concluding a cause.
3. Resolved: Arabic reservation statuses and notifications are translated after commit `0ff10ba`.
4. Resolved: duplicate booking now explains that the student already has a reservation.
5. Resolved: `/favicon.svg` returns HTTP 200. The old `/favicon.ico` observation is superseded by the deployed icon link.

## Evidence and remaining tests

`evidence/zen-arabic-reservations.png` is the browser's full-page screenshot, downloaded using Zen's screenshot tool and copied without edits. It shows the Arabic layout and untranslated status/message text. Network measurements above are transcriptions of observed panel values, not a HAR export.

Follow-up on 27 December 2026 completed the focused mobile and basic input-validation checks. `evidence/zen-mobile-arabic-reservations.png` was downloaded using Zen's responsive viewport screenshot control. The 390 x 758 check used desktop browser emulation, not a physical phone; touch, keyboard overlap, and other device sizes were not tested. Invalid-field focus/highlighting and blocked navigation were observed, but native message text was obscured by the browser autofill popup. No network trace was captured for these validation attempts, so these results establish observed UI behavior only. Synthetic inputs were cleared and the browser was returned to desktop sign-in.

Remaining: broader session and server-side validation checks, real administrator and driver sessions, email-confirmation delivery, repeated booking/refresh timings, authenticated dashboard readiness, GPS update interval with real location transmission, and observed ETA error with a moving driver. Missing GPS data prevents meaningful live GPS and ETA measurements. Student usability/SUS evaluation remains a separate activity.
