import {
  addDaysToDateKey, doBookingsOverlap, findApprovedBookingConflicts,
  findCompetingPendingRequests, findMaintenanceConflicts,
} from "./bookingLogic";

const hall = { bookedHallId: "A", eventDate: "2028-02-29" };

test("calendar arithmetic respects leap days", () => {
  expect(addDaysToDateKey(hall.eventDate, 1)).toBe("2028-03-01");
});

test("a multi-day booking includes the last day and is scoped to one hall", () => {
  const range = { bookedHallId: "A", eventDateType: "multiple",
    eventStartDate: "2028-02-27", eventEndDate: hall.eventDate };
  expect(doBookingsOverlap(hall, range)).toBe(true);
  expect(doBookingsOverlap(hall, { ...range, bookedHallId: "B" })).toBe(false);
});

test("adjacent half-day times are allowed but overlapping times conflict", () => {
  const early = { ...hall, eventDateType: "half", startTime: "09:00", endTime: "11:00" };
  const late = { ...early, startTime: "11:00", endTime: "12:00" };
  expect(doBookingsOverlap(early, late)).toBe(false);
  expect(doBookingsOverlap(early, { ...late, startTime: "10:59" })).toBe(true);
});

test("theatre conflicts depend on showtime and shared seat labels", () => {
  const show = { ...hall, isTheatreBooking: true, showtime: "16:00", selectedSeats: ["C4"] };
  expect(doBookingsOverlap(show, { ...show, selectedSeats: [{ label: "C4" }] })).toBe(true);
  expect(doBookingsOverlap(show, { ...show, selectedSeats: ["C5"] })).toBe(false);
  expect(doBookingsOverlap(show, { ...show, showtime: "19:00" })).toBe(false);
});

test("pending competitors are distinct from confirmed conflicts and exclude self", () => {
  const request = { ...hall, _id: "1", status: "PENDING" };
  const approved = { ...hall, _id: "2", status: "APPROVED" };
  const list = [request, approved, { ...hall, _id: "3", status: "REJECTED" }];
  expect(findCompetingPendingRequests(request, list)).toEqual([approved]);
  expect(findApprovedBookingConflicts(hall, list)).toEqual([approved]);
  expect(findApprovedBookingConflicts(hall, list, "2")).toEqual([]);
});

test("maintenance includes its end date", () => {
  const block = { hallId: "A", startDate: "2028-02-28", endDate: hall.eventDate };
  expect(findMaintenanceConflicts("A", hall.eventDate, null, [block])).toEqual([block]);
  expect(findMaintenanceConflicts("A", "2028-03-01", null, [block])).toEqual([]);
});
