import test from "node:test";
import assert from "node:assert/strict";
import {
  initialRoutes,
  availableSeats,
  canReserve,
} from "../src/services/demo.js";

test("seat count decreases for reservations on the same route", () => {
  assert.equal(
    availableSeats(initialRoutes[0], [{ routeId: 1 }, { routeId: 2 }]),
    7,
  );
});
test("full routes cannot be reserved", () => {
  assert.equal(canReserve(initialRoutes[2], 0, []), false);
});
test("duplicate bookings and invalid boarding stops are rejected", () => {
  const route = initialRoutes[0];
  assert.equal(canReserve(route, 0, []), true);
  assert.equal(canReserve(route, 0, [{ routeId: 1 }]), false);
  assert.equal(canReserve(route, 3, []), false);
  assert.equal(canReserve(route, 9, []), false);
});
