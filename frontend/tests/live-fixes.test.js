import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { localizeMessage, reservationStatus } from "../src/services/messages.js";
import { applyBooking } from "../src/services/bookings.js";

test("visible notifications switch languages in either direction", () => {
  const arabic = localizeMessage("Reservation confirmed.", "ar");
  assert.equal(arabic, "تم تأكيد الحجز.");
  assert.equal(localizeMessage(arabic, "en"), "Reservation confirmed.");
  assert.equal(reservationStatus("confirmed", "ar"), "مؤكد");
  assert.equal(reservationStatus("cancelled", "ar"), "ملغى");
  assert.equal(localizeMessage("You already have a reservation for this trip.", "ar"), "لديك حجز لهذه الرحلة بالفعل.");
});

test("committed booking and cancellation update one record and release one seat", () => {
  const original = { routes: [{ id: "r" }], bookings: [], availability: [{ trip_id: "t", available: 3 }] };
  const booking = { id: "b", trip_id: "t", status: "confirmed" };
  const booked = applyBooking(original, booking);
  assert.equal(booked.availability[0].available, 2);
  assert.equal(booked.routes, original.routes);
  assert.equal(original.availability[0].available, 3);
  const repeated = applyBooking(booked, booking);
  assert.equal(repeated.bookings.length, 1);
  assert.equal(repeated.availability[0].available, 2);
  const cancelled = applyBooking(repeated, { ...booking, status: "cancelled" });
  assert.equal(cancelled.availability[0].available, 3);
  assert.equal(cancelled.bookings[0].status, "cancelled");
  assert.equal(applyBooking(cancelled, cancelled.bookings[0]).availability[0].available, 3);
});

test("map layout keeps Leaflet canvas independent of page direction", () => {
  const css = fs.readFileSync(new URL("../src/styles/app.css", import.meta.url), "utf8");
  assert.match(css, /\.map-panel[\s\S]*direction:\s*ltr/);
});
