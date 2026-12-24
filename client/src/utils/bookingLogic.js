// Pure date/time interval conflict detection, maintenance blocking, and smart recommender logic

export const toDateKey = (dateInput) => {
  if (!dateInput) return "";
  if (typeof dateInput === "string") {
    const trimmed = dateInput.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
    if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) return trimmed.slice(0, 10);
  }
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const formatReadableDate = (dateStr) => {
  const key = toDateKey(dateStr);
  if (!key) return "—";
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const addDaysToDateKey = (dateStr, days) => {
  const key = toDateKey(dateStr);
  if (!key) return "";
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return toDateKey(dt);
};

export const getBookingDateRange = (booking) => {
  if (!booking) return { start: "", end: "" };
  if (booking.eventDateType === "multiple") {
    const start = toDateKey(booking.eventStartDate);
    const end = toDateKey(booking.eventEndDate) || start;
    return { start, end: end < start ? start : end };
  }
  const single = toDateKey(booking.eventDate);
  return { start: single, end: single };
};

export const doDateRangesOverlap = (aStart, aEnd, bStart, bEnd) => {
  if (!aStart || !bStart) return false;
  const effAEnd = aEnd || aStart;
  const effBEnd = bEnd || bStart;
  return aStart <= effBEnd && bStart <= effAEnd;
};

const timeToMinutes = (timeStr) => {
  if (!timeStr) return null;
  const match = String(timeStr).match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
};

export const doBookingsOverlap = (bookingA, bookingB) => {
  if (!bookingA || !bookingB) return false;
  if (bookingA.bookedHallId !== bookingB.bookedHallId) return false;

  const rangeA = getBookingDateRange(bookingA);
  const rangeB = getBookingDateRange(bookingB);

  if (!doDateRangesOverlap(rangeA.start, rangeA.end, rangeB.start, rangeB.end)) {
    return false;
  }

  // Per-seat Theatre bookings only conflict if they share the same showtime AND at least one seat label
  if (bookingA.isTheatreBooking && bookingB.isTheatreBooking) {
    if (bookingA.showtime && bookingB.showtime && bookingA.showtime !== bookingB.showtime) {
      return false;
    }
    const seatsA = (bookingA.selectedSeats || []).map((s) => s.label || s);
    const seatsB = new Set((bookingB.selectedSeats || []).map((s) => s.label || s));
    if (seatsA.length > 0 && seatsB.size > 0) {
      return seatsA.some((label) => seatsB.has(label));
    }
    return false;
  }

  // If both are half-day bookings on the exact same date, check exact time windows
  if (
    bookingA.eventDateType === "half" &&
    bookingB.eventDateType === "half" &&
    rangeA.start === rangeB.start
  ) {
    const aStartMin = timeToMinutes(bookingA.startTime);
    const aEndMin = timeToMinutes(bookingA.endTime);
    const bStartMin = timeToMinutes(bookingB.startTime);
    const bEndMin = timeToMinutes(bookingB.endTime);

    if (
      aStartMin !== null &&
      aEndMin !== null &&
      bStartMin !== null &&
      bEndMin !== null
    ) {
      return aStartMin < bEndMin && bStartMin < aEndMin;
    }
  }

  return true;
};

export const isApprovedStatus = (booking) =>
  booking?.status === "APPROVED" || booking?.isApproved === "Approved By Admin";

export const isPendingStatus = (booking) =>
  booking?.status === "PENDING" ||
  booking?.isApproved === "Request Sent" ||
  booking?.isApproved === "Approved By HOD";

export const isRejectedStatus = (booking) =>
  booking?.status === "REJECTED" ||
  booking?.isApproved === "Rejected By Admin" ||
  booking?.isApproved === "Rejected By HOD";

export const getBookingPurposeLabel = (layoutMode) => {
  if (layoutMode === "banquet") return "Dining";
  if (layoutMode === "workshop") return "Workshop";
  return "Program";
};

export const findMaintenanceConflicts = (
  hallId,
  startDate,
  endDate,
  maintenanceBlocks = []
) => {
  const start = toDateKey(startDate);
  const end = toDateKey(endDate) || start;
  if (!hallId || !start) return [];

  return maintenanceBlocks.filter(
    (block) =>
      block.hallId === hallId &&
      doDateRangesOverlap(start, end, toDateKey(block.startDate), toDateKey(block.endDate))
  );
};

export const findApprovedBookingConflicts = (
  candidateBooking,
  allBookings = [],
  excludeBookingId = null
) => {
  return allBookings.filter(
    (b) =>
      b._id !== excludeBookingId &&
      isApprovedStatus(b) &&
      doBookingsOverlap(candidateBooking, b)
  );
};

export const findCompetingPendingRequests = (booking, allBookings = []) => {
  if (!booking || !isPendingStatus(booking)) return [];
  return allBookings.filter(
    (other) =>
      other._id !== booking._id &&
      (isPendingStatus(other) || isApprovedStatus(other)) &&
      doBookingsOverlap(booking, other)
  );
};

export const getDayHallStatus = (
  hallId,
  dateKey,
  bookings = [],
  maintenanceBlocks = []
) => {
  const maint = findMaintenanceConflicts(hallId, dateKey, dateKey, maintenanceBlocks);
  if (maint.length > 0) {
    return { status: "MAINTENANCE", maintenance: maint[0], bookings: [] };
  }

  const dayBookings = bookings.filter((b) => {
    if (b.bookedHallId !== hallId || isRejectedStatus(b)) return false;
    const range = getBookingDateRange(b);
    return doDateRangesOverlap(dateKey, dateKey, range.start, range.end);
  });

  // Theatre per-seat bookings never lock the whole venue for the full day
  const fullVenueBookings = dayBookings.filter((b) => !b.isTheatreBooking);
  const approved = fullVenueBookings.filter(isApprovedStatus);
  const pending = fullVenueBookings.filter(isPendingStatus);

  if (approved.length > 0) {
    return { status: "BOOKED", approved, pending, bookings: dayBookings };
  }
  if (pending.length > 0) {
    return { status: "PENDING", approved: [], pending, bookings: dayBookings };
  }
  return { status: "AVAILABLE", approved: [], pending: [], bookings: dayBookings };
};

export const recommendAlternatives = ({
  hallId,
  dateStr,
  halls = [],
  bookings = [],
  maintenanceBlocks = [],
  minCapacity = 0,
}) => {
  const targetDate = toDateKey(dateStr);
  const targetHall = halls.find((h) => h._id === hallId);
  if (!targetDate || !targetHall) {
    return { nextAvailableDate: null, matchingHalls: [] };
  }

  // 1. Scan up to 45 days forward for the next completely available date on the SAME hall
  let nextAvailableDate = null;
  for (let offset = 1; offset <= 45; offset++) {
    const candidateDate = addDaysToDateKey(targetDate, offset);
    const dayStatus = getDayHallStatus(hallId, candidateDate, bookings, maintenanceBlocks);
    if (dayStatus.status === "AVAILABLE") {
      nextAvailableDate = candidateDate;
      break;
    }
  }

  // 2. Find other halls available on the SAME date with matching capacity/amenities
  const requiredCap = Math.max(Number(minCapacity) || 0, Math.round(targetHall.capacity * 0.6));
  const targetTags = new Set(targetHall.amenityTags || []);

  const matchingHalls = halls
    .filter((h) => h._id !== hallId)
    .map((h) => {
      const status = getDayHallStatus(h._id, targetDate, bookings, maintenanceBlocks);
      const sharedAmenities = (h.amenityTags || []).filter((t) => targetTags.has(t));
      const capacityMatch = h.capacity >= requiredCap;
      return {
        hall: h,
        dayStatus: status.status,
        sharedAmenities,
        capacityMatch,
        score:
          (status.status === "AVAILABLE" ? 100 : status.status === "PENDING" ? 40 : -100) +
          (capacityMatch ? 30 : 0) +
          sharedAmenities.length * 10 -
          Math.abs(h.capacity - targetHall.capacity) / 50,
      };
    })
    .filter((item) => item.dayStatus === "AVAILABLE" || item.dayStatus === "PENDING")
    .sort((a, b) => b.score - a.score);

  return {
    nextAvailableDate,
    matchingHalls,
  };
};

export const calculateSdgScore = (sustainability = {}) => {
  let score = 0;
  // Energy & Solar tracking (up to 40 pts)
  const solar = Math.min(100, Math.max(0, Number(sustainability.solarPercentage) || 0));
  score += Math.round((solar / 100) * 25);
  const kwh = Number(sustainability.gridEnergyKwh) || 0;
  if (kwh <= 30) score += 10;
  else if (kwh <= 55) score += 6;
  else score += 2;
  if ((Number(sustainability.generatorMinutes) || 0) === 0) score += 5;

  // Zero-plastic compliance (up to 30 pts)
  if (sustainability.zeroPlasticVerified) score += 12;
  if (sustainability.reusableServeware) score += 10;
  if (sustainability.wasteSegregation) score += 8;

  // Post-event inspection (up to 30 pts)
  if (sustainability.postEventLightingShutdown) score += 10;
  if (sustainability.postEventWaterCheck) score += 10;
  if (sustainability.postEventZeroDamage) score += 10;

  return Math.min(100, Math.max(0, score));
};
