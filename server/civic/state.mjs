import { z } from "zod";
import { SEED_HALLS } from "../../client/src/data/seedData.js";
import { createActions } from "../../client/src/utils/actions.mjs";
import { findApprovedBookingConflicts } from "../../client/src/utils/bookingLogic.js";

export function initialState() {
  return {
    _id: "portal",
    version: 0,
    halls: SEED_HALLS,
    bookings: [],
    maintenanceBlocks: [],
  };
}
const text = z.string().trim().max(250);
const id = text.min(1);
const date = z.iso.date();
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const hall = z.object({
  name: id,
  location: id,
  capacity: z.coerce.number().int().positive().max(50000),
  solarCapacityKw: z.coerce.number().nonnegative().optional(),
  nearestMetro: text.optional(),
  pincode: text.optional(),
  amenities: text.optional(),
  description: z.string().max(3000).optional(),
  ward: text.optional(),
  baseRatePerDay: text.optional(),
});
const booking = z.object({
  bookedHallId: id,
  eventName: text.optional(),
  eventManager: text.optional(),
  organizingClub: text.optional(),
  phoneNumber: id,
  altNumber: text.optional(),
  institution: text.optional(),
  department: text.optional(),
  guestCount: z.coerce.number().int().positive().optional(),
  eventDateType: z.enum(["full", "half", "multiple"]),
  eventDate: text.optional(),
  eventStartDate: text.optional(),
  eventEndDate: text.optional(),
  startTime: text.optional(),
  endTime: text.optional(),
  layoutMode: text.optional(),
  zeroPlasticPledge: z.boolean().optional(),
  isTheatreBooking: z.boolean().default(false),
  selectedSeats: z
    .array(
      z.object({
        label: z.string().regex(/^[A-Z]{1,3}[1-9]\d{0,2}$/),
        price: z.number().nonnegative().optional(),
        rowLabel: text.optional(),
        seatNum: z.number().optional(),
        tier: text.optional(),
      }),
    )
    .max(100)
    .optional(),
  movieTitle: text.optional(),
  showtime: text.optional(),
  snackCombo: z.boolean().optional(),
  ticketTotal: z.number().nonnegative().optional(),
});
const operations = new Map(
  Object.entries({
    createBooking: z.tuple([booking]),
    approveBooking: z.tuple([id]),
    rejectBooking: z.tuple([id, id]),
    createHall: z.tuple([hall]),
    updateHall: z.tuple([id, hall]),
    deleteHall: z.tuple([id]),
    addMaintenanceBlock: z.tuple([
      z.object({
        hallId: id,
        startDate: date,
        endDate: date.or(z.literal("")).optional(),
        reason: id,
        technician: text.optional(),
      }),
    ]),
    removeMaintenanceBlock: z.tuple([id]),
    updateBookingSustainability: z.tuple([
      id,
      z.record(
        z.string().regex(/^[a-zA-Z]\w*$/),
        z.union([text, z.boolean(), z.number()]),
      ),
    ]),
  }),
);
export function visibleState(state, user) {
  if (user.role === "admin") return state;
  return {
    ...state,
    halls: state.halls.map(({ hallCreater, ...h }) => h),
    maintenanceBlocks: state.maintenanceBlocks.map(
      ({ technician, ...block }) => block,
    ),
    bookings: state.bookings
      .filter((b) => b.userId === user._id || b.status !== "REJECTED")
      .map((b) => {
        if (b.userId === user._id) return b;
        const {
          _id,
          bookedHallId,
          bookedHallName,
          eventDate,
          eventDateType,
          eventStartDate,
          eventEndDate,
          startTime,
          endTime,
          status,
          isTheatreBooking,
          showtime,
          selectedSeats,
        } = b;
        return {
          _id,
          bookedHallId,
          bookedHallName,
          eventDate,
          eventDateType,
          eventStartDate,
          eventEndDate,
          startTime,
          endTime,
          status,
          isTheatreBooking,
          showtime,
          selectedSeats: selectedSeats.map(({ label }) => ({ label })),
          eventName: "Reserved",
        };
      }),
  };
}
const fail = (error) => ({ ok: false, error });
export function apply(state, user, action, input) {
  if (action !== "createBooking" && user.role !== "admin")
    return fail("Admin access required.");
  const parsed = operations.get(action)?.safeParse(input);
  if (!parsed?.success) return fail("Invalid request fields.");
  const args = parsed.data,
    [first] = args;
  if (action === "createBooking") {
    const h = state.halls.find((h) => h._id === first.bookedHallId);
    if (!h) return fail("Unknown venue.");
    const theatre =
      ["Theatre & Arts", "PVR INOX"].includes(h.category) ||
      /cinema|film|theatre|pvr|inox/i.test(h.name);
    if (theatre !== first.isTheatreBooking) return fail("Wrong booking type.");
    const multi = first.eventDateType === "multiple";
    if (
      multi
        ? !date.safeParse(first.eventStartDate).success ||
          !date.safeParse(first.eventEndDate).success
        : !date.safeParse(first.eventDate).success
    )
      return fail("Invalid date.");
    if (
      first.eventDateType === "half" &&
      (!time.safeParse(first.startTime).success ||
        !time.safeParse(first.endTime).success)
    )
      return fail("Invalid time.");
    if (theatre) {
      const seats = first.selectedSeats || [];
      if (
        first.eventDateType !== "full" ||
        ![
          "10:30 AM Morning",
          "2:15 PM Matinee",
          "6:30 PM Evening",
          "9:45 PM Night",
        ].includes(first.showtime) ||
        new Set(seats.map((s) => s.label)).size !== seats.length
      )
        return fail("Invalid show or duplicate seat.");
    }
  }
  if (
    ["approveBooking", "rejectBooking"].includes(action) &&
    !state.bookings.some((b) => b._id === first && b.status === "PENDING")
  )
    return fail("Request is no longer pending.");
  if (
    action === "deleteHall" &&
    (state.bookings.some((b) => b.bookedHallId === first) ||
      state.maintenanceBlocks.some((b) => b.hallId === first))
  )
    return fail("This venue still has bookings or maintenance.");
  if (
    action === "addMaintenanceBlock" &&
    findApprovedBookingConflicts(
      {
        bookedHallId: first.hallId,
        eventDateType: "multiple",
        eventStartDate: first.startDate,
        eventEndDate: first.endDate || first.startDate,
      },
      state.bookings,
    ).length
  )
    return fail("Maintenance overlaps a confirmed booking.");
  const set = (key) => (change) => {
    state[key] = change(state[key]);
  };
  const silent = () => {};
  const actions = createActions({
    ...state,
    currentUser: user,
    setHalls: set("halls"),
    setBookings: set("bookings"),
    setMaintenanceBlocks: set("maintenanceBlocks"),
    toast: { success: silent, warn: silent, error: silent, info: silent },
  });
  const result = actions[action](...args);
  if (action === "createBooking" && result.ok) {
    const { hallCreater, ...venue } = result.booking.bookedHall;
    result.booking.bookedHall = venue;
    result.booking.paymentStatus = "SIMULATED";
  }
  return result;
}
export async function mutate(collection, user, action, args) {
  // A single compare-and-swap commits the conflict check and write together.
  for (let attempt = 0; attempt < 5; attempt++) {
    const state = await collection.findOne({ _id: "portal" });
    const result = apply(state, user, action, args);
    if (!result.ok)
      return fail(
        result.conflictingBooking
          ? "That time is already reserved."
          : result.error,
      );
    const version = state.version++;
    const saved = await collection.replaceOne(
      { _id: "portal", version },
      state,
    );
    if (saved.modifiedCount)
      return {
        ok: true,
        booking: result.booking,
        state: visibleState(state, user),
      };
  }
  return fail("The calendar changed. Refresh and retry.");
}
