# Intel Transport · Student interface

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

- The student flow uses advance reservations for this draft. The team still needs to resolve queue registration and RFID before implementing boarding. Driver GPS and administration are separate design tasks.
- English and Arabic use the same navigation and trip data. The preview starts in Arabic for an Arabic browser locale and English otherwise. The language control changes the layout without losing reservations. The interactive map keeps the same geography and clock values in both directions.
- Pine green marks primary actions. The amber map marker identifies the bus. Each capacity state has a text label. Route numbers identify the lines independently of color.
- The three SVG illustrations in `art/` come from the Stitch screens. The preview uses local HTML, CSS and JavaScript to connect the designs. It models the student flow across FR-1 to FR-7. Real authentication, GPS, ETA calculation, concurrency protection and persistent reservations still require implementation.
- These exports are UI drafts. Use screenshots of the running implementation for course submission evidence.

## Preview checks

Five local Chromium walkthroughs covered the stop picker, map zoom, bilingual search, full buses, reservation review and confirmation, language switching, duplicate booking prevention in one page, cancellation, and mock account forms. The phone sizes were 320 × 640, 390 × 844 and 414 × 896. The desktop sizes were 1280 × 800 and 1440 × 900.

A separate check compared the bounds of stop labels, the bus marker, the data labels and zoom controls at the starting zoom across 14 viewport sizes, 3 routes and 2 languages. After spacing corrections, all 84 combinations passed. Student usability testing, live integration tests and cross-browser checks remain open.
