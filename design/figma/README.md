# Intel Transport · CampusFlow

## Phase 2 design review

[Open the bilingual screen review](review.html) · [Figma design](https://www.figma.com/design/guImxCREh0VsMTuZeR4N5x) · [Stitch canvas](https://stitch.withgoogle.com/projects/6714028946282779382)

Choose a role, device size, screen and language in the preview toolbar. Focus or point at a linked control to see its outline. The toolbar is for design review only. It does not grant access to a role. The separate [student simulation](index.html) lets you try route search, stop selection and seat changes.

- **Student** — Start at [sign-in](review.html#m-en-signin), choose Routes and North Gate, confirm one seat and follow the bus. The ticket has two paths for cancellation. Keeping the reservation returns to the ticket. Releasing it shows the empty state. The map shows seven remaining seats after confirmation and eight before booking.
- **Driver** — Start at [today’s trip](review.html#m-en-ready) and try starting or stopping sharing. The [blocked permission](review.html#m-ar-blocked) example demonstrates recovery without requesting real location access.
- **Administrator** — Start at the [overview](review.html#w-en-overview). Inspect bus numbers, seat capacity, route order and stop locations. Add and edit forms are design examples. They do not write data.
- **Status examples** — The [desktop board](review.html#w-en-states) links to loading, connection failure, missing live location and a full bus. When GPS is unavailable the stop list omits predicted times.

### Scope decisions

The CampusFlow Phase 1 objectives and scope on pages 2–4 describe advance reservations. FR-5, FR-6 and FR-7 on pages 20–22 test available seats, capacity protection and cancellation. The design follows those criteria. The queue described on pages 8–10 and 16 uses a different boarding process. A card tap is not required for this review. The Phase 1 database diagram centers on QueueEntry and must be reconciled with reservations before database work.

Pages 8 and 16 include timetable management. The design defers the separate editor to avoid schedule conflicts, persistence and validation work this semester. The trip departure and estimated stop times are sample values. The driver pages model the smartphone GPS option described on pages 3 and 22. These scope choices should be recorded in the Phase 2 report.

### New Stitch sources

The second pass adds these designs after the original ten. The browser review adapts the source screens for English, Arabic, mobile and desktop. It uses system font fallbacks and schematic maps.

| No. | Design |
| --- | --- |
| 11 | [Sign in / EN](screens/sign-in-mobile-en.png) |
| 12 | [Track reserved bus / EN](screens/tracked-mobile-en.png) |
| 13 | [Cancel reservation / EN](screens/cancel-mobile-en.png) |
| 14 | [لا توجد حجوزات / AR](screens/empty-mobile-ar.png) |
| 15 | [Service states / EN](screens/exceptions-desktop-en.png) |
| 16 | [Routes / EN](screens/routes-desktop-en.png) |
| 17 | [Confirm reservation / EN](screens/confirm-desktop-en.png) |
| 18 | [حجوزاتي / AR](screens/reservations-desktop-ar.png) |
| 19 | [Driver • Ready / EN](screens/driver-ready-mobile-en.png) |
| 20 | [مشاركة الموقع / AR](screens/driver-sharing-mobile-ar.png) |
| 21 | [Location blocked / EN](screens/driver-permission-mobile-en.png) |
| 22 | [Driver • Sharing / EN](screens/driver-desktop-en.png) |
| 23 | [Admin • Overview / EN](screens/overview-desktop-en.png) |
| 24 | [نظرة عامة على النقل / AR](screens/overview-desktop-ar.png) |
| 25 | [إدارة الحافلات / AR](screens/fleet-mobile-ar.png) |
| 26 | [Manage buses / EN](screens/buses-desktop-en.png) |
| 27 | [Manage routes / EN](screens/routes-admin-desktop-en.png) |
| 28 | [Manage stops / EN](screens/stops-desktop-en.png) |

### Figma handoff

The original file contains 34 verified design frames, including the initial ten. The connector stopped at its Starter plan limit. The remaining 70 frame variants and prototype wiring are prepared locally. They have not been verified in the cloud file.

The optional **CampusFlow • Complete design** development plugin is specific to the original Figma file. Open the original student journeys page in Figma Desktop, use **Plugins → Development → Import plugin from manifest**, select [handoff/manifest.json](handoff/manifest.json), then run the plugin from the Development menu. It verifies the original frames, component IDs and color variables first. It places the additional frames without deleting existing content and preserves existing click triggers. It requests no network access. The desktop import is untested in Figma Desktop.

### Checks

A local Chromium review checked 104 layouts at their design dimensions and found no frame overflow after correcting the map labels. Across both languages and both sizes, 28 walkthroughs exercised 130 clicks, plus the loading transition and language switching. They finished without browser script errors. These checks cover navigation and layout only. Student usability tests, authentication, location telemetry, seat allocation and live persistence still require implementation and evaluation.

## Initial student prototype

[Open the private Stitch canvas](https://stitch.withgoogle.com/projects/6714028946282779382) · [Open the interactive prototype](index.html)

![Four phone screens showing route search, tracking, booking and the confirmed reservation](student-journey.png)

Open `index.html` in a browser. It runs offline without an installation step. This is a design review with sample trips, a fixed demo clock and a schematic campus map. All seat changes live in the open page. Reload to reset.

## Review the journey

1. The preview starts on the live map as a demo student. To review sign-in or registration, select **YA → Sign out → Create an account**. Use the example values. Both forms are simulated and send nothing to a server.
2. Choose **Routes**. Search for Library or المكتبة, then try the Main Gate stop selector. On the map, select a stop marker to inspect it or change the boarding stop.
3. Select **01 North Gate**. On a phone, open **View route stops**. On a computer, the stops appear beside the map.
4. Select **Reserve a seat** and review the boarding time and destination. Confirm the trip, switch language, then track the bus. The displayed seat count falls from 8 to 7.
5. Under **Reservations**, try keeping a reservation and then cancelling it. The map should show 8 available seats again. **02 South Gate** has only two seats. **03 Sports Complex** is full and directs the student to other routes.

## Stitch screens

The top row follows the mobile journey. The second row shows desktop layouts. Select any preview below to see the full export. The clickable version adapts the same student tasks to both screen sizes and both languages.

| Mobile | Language | Design |
| --- | --- | --- |
| 01 | English | [Create an account](screens/register-mobile-en.png) with university email and password confirmation |
| 02 | English | [Find a route](screens/routes-mobile-en.png) with departure estimates and available, limited and full states |
| 03 | Arabic | [تفاصيل المسار](screens/route-stops-mobile-ar.png) with a right-aligned timeline and boarding stop |
| 04 | English | [Live map](screens/live-map-mobile-en.png) with a boarding summary and reservation action |
| 05 | Arabic | [الخريطة](screens/live-map-mobile-ar.png) with right-to-left controls and arrival information |
| 06 | Arabic | [تأكيد الحجز](screens/confirm-mobile-ar.png) with one seat, pickup and destination times |
| 07 | English | [Reservations](screens/reservations-mobile-en.png) with a confirmed trip, tracking and cancellation |

| Desktop | Language | Design |
| --- | --- | --- |
| 08 | Arabic | [تسجيل الدخول](screens/sign-in-desktop-ar.png) with a campus shuttle illustration |
| 09 | English | [Live map](screens/live-map-desktop-en.png) with stop selection, arrival estimate, capacity and route timeline |
| 10 | Arabic | [الخريطة](screens/live-map-desktop-ar.png) with the trip panel on the right |

## Design decisions to review

- The student flow uses advance reservations. The scope notes above describe how the team should reconcile the Phase 1 queue model with the selected flow.
- English and Arabic use the same navigation and trip data. The preview starts in Arabic for an Arabic browser locale and English otherwise. The language control changes the layout without losing reservations. The interactive map keeps the same geography and clock values in both directions.
- Pine green marks primary actions. The amber map marker identifies the bus. Each capacity state has a text label. Route numbers identify the lines independently of color.
- The three SVG illustrations in `art/` come from the Stitch screens. The preview uses local HTML, CSS and JavaScript to connect the designs. It models the student flow across FR-1 to FR-7. Real authentication, GPS, ETA calculation, concurrency protection and persistent reservations still require implementation.
- These exports are UI drafts. Use screenshots of the running implementation for course submission evidence.

## Preview checks

Five local Chromium walkthroughs covered the stop picker, map zoom, bilingual search, full buses, reservation review and confirmation, language switching, duplicate booking prevention in one page, cancellation, and mock account forms. The phone sizes were 320 × 640, 390 × 844 and 414 × 896. The desktop sizes were 1280 × 800 and 1440 × 900.

A separate check compared the bounds of stop labels, the bus marker, the data labels and zoom controls at the starting zoom across 14 viewport sizes, 3 routes and 2 languages. After spacing corrections, all 84 combinations passed. Student usability testing, live integration tests and cross-browser checks remain open.
