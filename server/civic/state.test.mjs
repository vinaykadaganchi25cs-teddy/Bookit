import { test } from "node:test";
import assert from "node:assert/strict";
import { apply, initialState, visibleState } from "./state.mjs";
const customer = {
  _id: "c",
  role: "customer",
  email: "guest@example.com",
  name: "guest",
};
const admin = { ...customer, role: "admin", _id: "a" };
const hall = {
  bookedHallId: "hall-town-hall",
  eventName: "Event",
  eventManager: "Guest",
  organizingClub: "Group",
  eventDateType: "full",
  eventDate: "2030-02-01",
  phoneNumber: "1234567890",
};
for (const [name, fields] of Object.entries({
  "impossible date": { eventDate: "2030-02-30" },
  "malformed time": {
    eventDateType: "half",
    startTime: "10:70",
    endTime: "12:00",
  },
  "reversed interval": {
    eventDateType: "half",
    startTime: "12:00",
    endTime: "11:00",
  },
  "invalid venue": { bookedHallId: "missing" },
  "excess capacity": { guestCount: 500000 },
  "negative attendance": { guestCount: -1 },
  "wrong booking type": { isTheatreBooking: true },
  "missing name": { eventName: "" },
  "invalid contact": { phoneNumber: "1" },
}))
  test("rejects " + name, () =>
    assert.equal(
      apply(initialState(), customer, "createBooking", [{ ...hall, ...fields }])
        .ok,
      false,
    ),
  );
for (const operation of [
  "approveBooking",
  "deleteHall",
  "rejectBooking",
  "createHall",
  "updateHall",
  "addMaintenanceBlock",
  "removeMaintenanceBlock",
  "updateBookingSustainability",
])
  test("customer cannot " + operation, () =>
    assert.equal(
      apply(initialState(), customer, operation, []).error,
      "Admin access required.",
    ),
  );
test("identity and status come from server and pass is private", () => {
  const state = initialState();
  const { booking } = apply(state, customer, "createBooking", [
    {
      ...hall,
      userId: "someone",
      email: "other@example.com",
      status: "APPROVED",
    },
  ]);
  assert.equal(booking.email, customer.email);
  assert.equal(booking.status, "PENDING");
  assert.ok(apply(state, admin, "approveBooking", [booking._id]).ok);
  const publicBooking = visibleState(state, { _id: "other" }).bookings[0];
  for (const key of ["email", "phoneNumber", "userId", "gatePassCode"])
    assert.equal(publicBooking[key], undefined);
  assert.equal(
    apply(state, admin, "addMaintenanceBlock", [
      {
        hallId: hall.bookedHallId,
        startDate: hall.eventDate,
        reason: "Repairs",
      },
    ]).ok,
    false,
  );
});
test("two customers cannot reserve the same seat", () => {
  const state = initialState();
  const movie = {
    ...hall,
    bookedHallId: state.halls.find((h) => h.category === "PVR INOX")._id,
    isTheatreBooking: true,
    showtime: "6:30 PM Evening",
    selectedSeats: [{ label: "A1" }],
  };
  assert.ok(apply(state, customer, "createBooking", [movie]).ok);
  assert.equal(
    apply(state, { ...customer, _id: "d" }, "createBooking", [movie]).ok,
    false,
  );
});
