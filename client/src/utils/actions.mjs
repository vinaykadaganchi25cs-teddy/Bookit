import { DEFAULT_SUSTAINABILITY } from "../data/seedData.js";
import {
  getBookingDateRange,
  findMaintenanceConflicts,
  findApprovedBookingConflicts,
  toDateKey,
  isPendingStatus,
  findCompetingPendingRequests,
} from "./bookingLogic.js";
export function createActions({
  halls,
  bookings,
  maintenanceBlocks,
  currentUser,
  setHalls,
  setBookings,
  setMaintenanceBlocks,
  toast,
}) {
  // --- HALL CRUD ---
  const createHall = (hallInput) => {
    const trimmedName = (hallInput.name || "").trim();
    if (
      !trimmedName ||
      !hallInput.location ||
      !Number.isInteger(Number(hallInput.capacity)) ||
      Number(hallInput.capacity) < 1
    ) {
      return {
        ok: false,
        error: "Please fill Hall Name, Location, and Capacity.",
      };
    }
    const duplicate = halls.find(
      (h) => h.name.toLowerCase() === trimmedName.toLowerCase(),
    );
    if (duplicate) {
      return {
        ok: false,
        error: "A community hall with this name already exists.",
      };
    }
    const newHall = {
      _id: `hall-${crypto.randomUUID()}`,
      name: trimmedName,
      pincode: hallInput.pincode,
      nearestMetro: hallInput.nearestMetro,
      ward: hallInput.ward || "Bengaluru Civic Zone",
      location: hallInput.location.trim(),
      capacity: Number(hallInput.capacity),
      amenities:
        hallInput.amenities || "Solar Rooftop, Accessible Ramp, Water Refill",
      amenityTags: (hallInput.amenities || "Solar Rooftop, Accessible Ramp")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 6),
      description:
        hallInput.description ||
        "SDG 11 compliant Bengaluru civic community hall with sustainable operations.",
      sdgRating: Number(hallInput.sdgRating) || 90,
      solarCapacityKw: Number(hallInput.solarCapacityKw) || 25,
      baseRatePerDay: hallInput.baseRatePerDay || "₹5,000 (Civic Subsidized)",
      hallCreater: currentUser.email,
    };
    setHalls((prev) => [newHall, ...prev]);
    toast.success(`Created "${newHall.name}"`);
    return { ok: true, hall: newHall };
  };

  const updateHall = (hallId, updates) => {
    setHalls((prev) =>
      prev.map((h) =>
        h._id === hallId
          ? {
              ...h,
              ...updates,
              capacity: Number(updates.capacity ?? h.capacity),
              amenityTags:
                typeof updates.amenities === "string"
                  ? updates.amenities
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .slice(0, 6)
                  : h.amenityTags,
            }
          : h,
      ),
    );
    toast.success("Community hall updated.");
    return { ok: true };
  };

  const deleteHall = (hallId) => {
    setHalls((prev) => prev.filter((h) => h._id !== hallId));
    toast.success("Community hall removed.");
    return { ok: true };
  };

  // --- MAINTENANCE BLOCKING ---
  const addMaintenanceBlock = ({
    hallId,
    startDate,
    endDate,
    reason,
    technician,
  }) => {
    const start = toDateKey(startDate);
    const end = toDateKey(endDate) || start;
    const hall = halls.find((h) => h._id === hallId);
    if (!hall) {
      return { ok: false, error: "Please select a valid community hall." };
    }
    if (!start) {
      return {
        ok: false,
        error: "Please select a start date for maintenance.",
      };
    }
    if (end < start) {
      return {
        ok: false,
        error: "Maintenance end date cannot be before start date.",
      };
    }
    if (!reason || !reason.trim()) {
      return {
        ok: false,
        error:
          "Please enter a maintenance reason (e.g., AC & Electrical Servicing).",
      };
    }

    const newBlock = {
      _id: `maint-${crypto.randomUUID()}`,
      hallId: hall._id,
      hallName: hall.name,
      startDate: start,
      endDate: end,
      reason: reason.trim(),
      technician: (technician || "BBMP Civic Engineering Wing").trim(),
      createdAt: new Date().toISOString(),
    };
    setMaintenanceBlocks((prev) => [newBlock, ...prev]);
    toast.warn(`Maintenance scheduled for ${hall.name}: ${newBlock.reason}`);
    return { ok: true, block: newBlock };
  };

  const removeMaintenanceBlock = (blockId) => {
    setMaintenanceBlocks((prev) => prev.filter((b) => b._id !== blockId));
    toast.success("Maintenance block cleared.");
    return { ok: true };
  };

  // --- BOOKINGS + DOUBLE-CHECK CONFLICT PREVENTION ---
  const createBooking = (input) => {
    const hall = halls.find((h) => h._id === input.bookedHallId);
    if (!hall) {
      return { ok: false, error: "Selected community hall not found." };
    }

    if (input.isTheatreBooking) {
      if (
        !Array.isArray(input.selectedSeats) ||
        input.selectedSeats.length === 0
      ) {
        return {
          ok: false,
          error: "Please select at least 1 seat in the 3D Theatre Explorer.",
        };
      }
      if (!input.eventDate) {
        return { ok: false, error: "Please select a Show Date." };
      }
    } else if (
      !input.eventName?.trim() ||
      !input.eventManager?.trim() ||
      !input.organizingClub?.trim()
    ) {
      return {
        ok: false,
        error:
          "Please fill Event Name, Coordinator Name, and Organizing Group.",
      };
    }

    const phoneDigits = String(input.phoneNumber || "").replace(/\D/g, "");
    if (phoneDigits.length !== 10) {
      return {
        ok: false,
        error: "Please enter a valid 10-digit mobile number.",
      };
    }

    if (!input.eventDateType) {
      return {
        ok: false,
        error:
          "Please select Event Duration Type (Half Day, Full Day, or Multiple Days).",
      };
    }

    if (input.eventDateType === "multiple") {
      if (!input.eventStartDate || !input.eventEndDate) {
        return { ok: false, error: "Please select both start and end dates." };
      }
      if (toDateKey(input.eventEndDate) < toDateKey(input.eventStartDate)) {
        return { ok: false, error: "End date must be on or after start date." };
      }
    } else if (!input.eventDate) {
      return { ok: false, error: "Please select an Event Date." };
    }

    if (input.eventDateType === "half") {
      if (!input.startTime || !input.endTime) {
        return {
          ok: false,
          error: "Please specify Start Time and End Time for a half-day slot.",
        };
      }
      if (input.endTime <= input.startTime) {
        return { ok: false, error: "End time must be later than start time." };
      }
    }

    const isTheatreBkg = Boolean(input.isTheatreBooking);
    const guestCount = isTheatreBkg
      ? input.selectedSeats.length
      : Number(input.guestCount) || 100;
    if (guestCount > hall.capacity) {
      return {
        ok: false,
        error: `Guest count (${guestCount}) exceeds ${hall.name} capacity (${hall.capacity}).`,
      };
    }

    const candidate = {
      _id: `bkg-${crypto.randomUUID()}`,
      userId: currentUser._id,
      requesterName: currentUser.name,
      eventManager: (input.eventManager || currentUser.name || "Guest").trim(),
      email: input.email || currentUser.email,
      institution:
        input.institution ||
        currentUser.institution ||
        "Bengaluru Civic Community",
      department:
        input.department || currentUser.department || "Civic Engagement",
      organizingClub: (input.organizingClub || "Book It Cinema").trim(),
      eventName: isTheatreBkg
        ? `${input.movieTitle || "Movie Screening"} • ${input.showtime || "6:30 PM"}`
        : input.eventName.trim(),
      eventDateType: isTheatreBkg ? "full" : input.eventDateType,
      eventDate:
        input.eventDateType === "multiple" && !isTheatreBkg
          ? ""
          : toDateKey(input.eventDate),
      eventStartDate:
        input.eventDateType === "multiple" && !isTheatreBkg
          ? toDateKey(input.eventStartDate)
          : "",
      eventEndDate:
        input.eventDateType === "multiple" && !isTheatreBkg
          ? toDateKey(input.eventEndDate)
          : "",
      startTime: input.eventDateType === "half" ? input.startTime : "",
      endTime: input.eventDateType === "half" ? input.endTime : "",
      guestCount,
      layoutMode: input.layoutMode || "theater",
      bookedHallId: hall._id,
      bookedHallName: hall.name,
      bookedHall: hall,
      phoneNumber: phoneDigits,
      altNumber: input.altNumber || "",
      status: isTheatreBkg ? "APPROVED" : "PENDING",
      isApproved: isTheatreBkg ? "Approved" : "Request Sent",
      rejectionReason: "",
      gatePassCode: isTheatreBkg ? `TKT-${crypto.randomUUID()}` : "",
      isTheatreBooking: isTheatreBkg,
      selectedSeats: isTheatreBkg ? input.selectedSeats : [],
      movieTitle: isTheatreBkg ? input.movieTitle || "" : "",
      moviePoster: isTheatreBkg ? input.moviePoster || "" : "",
      showtime: isTheatreBkg ? input.showtime || "" : "",
      snackCombo: isTheatreBkg ? Boolean(input.snackCombo) : false,
      ticketTotal: isTheatreBkg ? Number(input.ticketTotal) || 0 : 0,
      sustainability: {
        ...DEFAULT_SUSTAINABILITY,
        zeroPlasticVerified: Boolean(input.zeroPlasticPledge ?? true),
      },
      createdAt: new Date().toISOString(),
    };

    const range = getBookingDateRange(candidate);

    // 1. Block Maintenance dates
    const maintConflicts = findMaintenanceConflicts(
      hall._id,
      range.start,
      range.end,
      maintenanceBlocks,
    );
    if (maintConflicts.length > 0) {
      const m = maintConflicts[0];
      return {
        ok: false,
        type: "MAINTENANCE",
        maintenance: m,
        error: `Blocked: ${hall.name} is Under Maintenance (${m.startDate} to ${m.endDate}) — ${m.reason}.`,
      };
    }

    // 2. For Theatre per-seat bookings, block only if any chosen seat is already taken for that showtime
    if (isTheatreBkg) {
      if (findApprovedBookingConflicts(candidate, bookings).length)
        return {
          ok: false,
          error: "This slot or seat has already been booked.",
        };
      const takenSet = new Set();
      bookings.forEach((b) => {
        if (
          b.isTheatreBooking &&
          b.status === "APPROVED" &&
          b.bookedHallId === hall._id &&
          b.eventDate === candidate.eventDate &&
          b.showtime === candidate.showtime
        ) {
          (b.selectedSeats || []).forEach((s) =>
            takenSet.add(s.label || `${s.rowLabel}${s.seatNum}`),
          );
        }
      });
      const clash = candidate.selectedSeats.find((s) => takenSet.has(s.label));
      if (clash) {
        return {
          ok: false,
          type: "BOOKED",
          error: `Seat ${clash.label} is already booked for ${candidate.showtime}. Please pick another seat.`,
        };
      }
      setBookings((prev) => [candidate, ...prev]);
      toast.success(
        `Movie Ticket Confirmed! Seats: ${candidate.selectedSeats.map((s) => s.label).join(", ")}`,
      );
      return { ok: true, booking: candidate, competingCount: 0 };
    }

    // 2b. Block already-APPROVED slots for whole-venue Community Hall bookings
    const approvedConflicts = findApprovedBookingConflicts(candidate, bookings);
    if (approvedConflicts.length > 0) {
      return {
        ok: false,
        type: "BOOKED",
        conflictingBooking: approvedConflicts[0],
        error: `Slot already booked for "${approvedConflicts[0].eventName}". Pick a recommended alternative below.`,
      };
    }

    // 3. Allow multiple PENDING requests for the same date/slot!
    const existingPending = bookings.filter(
      (b) =>
        isPendingStatus(b) &&
        b.bookedHallId === hall._id &&
        findCompetingPendingRequests(candidate, [b]).length > 0,
    );

    setBookings((prev) => [candidate, ...prev]);
    if (existingPending.length > 0) {
      toast.warn(
        `Request submitted! Note: ${existingPending.length} competing PENDING request(s) exist for this slot and will be reviewed by Admin.`,
      );
    } else {
      toast.success("Booking request submitted for Admin approval!");
    }
    return {
      ok: true,
      booking: candidate,
      competingCount: existingPending.length,
    };
  };

  // CORE SYNOPSIS REQUIREMENT: Double-Check Conflict Prevention right inside approveBooking
  const approveBooking = (bookingId) => {
    const target = bookings.find((b) => b._id === bookingId);
    if (!target) {
      toast.error("Booking not found.");
      return { ok: false, error: "Booking not found." };
    }

    const range = getBookingDateRange(target);

    // Re-check 1: Maintenance window conflict
    const maintConflicts = findMaintenanceConflicts(
      target.bookedHallId,
      range.start,
      range.end,
      maintenanceBlocks,
    );
    if (maintConflicts.length > 0) {
      const block = maintConflicts[0];
      const msg = `Approval blocked: ${target.bookedHallName} is Under Maintenance (${block.startDate} to ${block.endDate}) for "${block.reason}".`;
      toast.error(msg);
      return { ok: false, error: msg, maintenanceBlock: block };
    }

    // Re-check 2: Overlapping APPROVED booking conflict
    const approvedConflicts = findApprovedBookingConflicts(
      target,
      bookings,
      bookingId,
    );
    if (approvedConflicts.length > 0) {
      const clash = approvedConflicts[0];
      const msg = `Conflict prevented: Overlaps with already approved "${clash.eventName}" (${clash.bookedHallName}). Two bookings cannot overlap.`;
      toast.error(msg);
      return { ok: false, error: msg, conflictingBooking: clash };
    }

    const code = `BLR-SDG11-${crypto.randomUUID()}`;
    let updatedBooking = null;

    setBookings((prev) =>
      prev.map((b) => {
        if (b._id !== bookingId) return b;
        updatedBooking = {
          ...b,
          status: "APPROVED",
          isApproved: "Approved By Admin",
          rejectionReason: "",
          gatePassCode: b.gatePassCode || code,
        };
        return updatedBooking;
      }),
    );

    toast.success(
      `Approved "${target.eventName}"! Verifiable QR Gate Pass issued.`,
    );
    return { ok: true, booking: updatedBooking };
  };

  const rejectBooking = (bookingId, reason) => {
    const trimmed = (reason || "").trim();
    if (!trimmed) {
      toast.error("Please provide a reason for rejection.");
      return { ok: false, error: "Rejection reason is required." };
    }
    setBookings((prev) =>
      prev.map((b) =>
        b._id === bookingId
          ? {
              ...b,
              status: "REJECTED",
              isApproved: "Rejected By Admin",
              rejectionReason: trimmed,
            }
          : b,
      ),
    );
    toast.info("Booking request rejected.");
    return { ok: true };
  };

  const updateBooking = (bookingId, updates) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b._id !== bookingId) return b;
        const nextStatus =
          updates.status ||
          (updates.isApproved === "Approved By Admin"
            ? "APPROVED"
            : updates.isApproved === "Rejected By Admin"
              ? "REJECTED"
              : "PENDING");
        return {
          ...b,
          ...updates,
          status: nextStatus,
        };
      }),
    );
    toast.success("Booking updated.");
    return { ok: true };
  };

  const updateBookingSustainability = (bookingId, sustainabilityPatch) => {
    setBookings((prev) =>
      prev.map((b) =>
        b._id === bookingId
          ? {
              ...b,
              sustainability: {
                ...(b.sustainability || DEFAULT_SUSTAINABILITY),
                ...sustainabilityPatch,
              },
            }
          : b,
      ),
    );
    toast.success("SDG 11 Sustainability & Inspection log saved.");
    return { ok: true };
  };

  return {
    createHall,
    updateHall,
    deleteHall,
    addMaintenanceBlock,
    removeMaintenanceBlock,
    createBooking,
    approveBooking,
    rejectBooking,
    updateBooking,
    updateBookingSustainability,
  };
}
