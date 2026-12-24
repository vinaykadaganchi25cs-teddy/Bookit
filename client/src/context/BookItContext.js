import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import {
  DEMO_USERS,
  SEED_HALLS,
  DEFAULT_SUSTAINABILITY,
  createSeedBookings,
  createSeedMaintenance,
} from "../data/seedData";
import {
  calculateSdgScore,
  findApprovedBookingConflicts,
  findCompetingPendingRequests,
  findMaintenanceConflicts,
  getBookingDateRange,
  isApprovedStatus,
  isPendingStatus,
  toDateKey,
} from "../utils/bookingLogic";

const STORAGE_KEYS = {
  auth: "bookit_civic_auth_v1",
  role: "bookit_civic_role_v1",
  customEmail: "bookit_civic_user_email_v1",
  halls: "bookit_civic_halls_v9",
  bookings: "bookit_civic_bookings_v2",
  maintenance: "bookit_civic_maintenance_v2",
};

const readStorage = (key, fallbackFactory) => {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed !== null && parsed !== undefined) return parsed;
    }
  } catch (err) {
    console.warn(`Failed reading ${key} from localStorage:`, err);
  }
  const initial = typeof fallbackFactory === "function" ? fallbackFactory() : fallbackFactory;
  try {
    localStorage.setItem(key, JSON.stringify(initial));
  } catch (err) {
    console.warn(`Failed seeding ${key} in localStorage:`, err);
  }
  return initial;
};

export const BookItContext = createContext(null);

export const useBookIt = () => {
  const ctx = useContext(BookItContext);
  if (!ctx) {
    throw new Error("useBookIt must be used inside BookItProvider");
  }
  return ctx;
};

export const BookItProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.auth) === "true";
  });

  const [role, setRole] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.role);
    return saved === "admin" || saved === "customer" ? saved : "customer";
  });
  const [signedInEmail, setSignedInEmail] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.customEmail) || "";
  });

  const [halls, setHalls] = useState(() => readStorage(STORAGE_KEYS.halls, () => SEED_HALLS));
  const [bookings, setBookings] = useState(() =>
    readStorage(STORAGE_KEYS.bookings, createSeedBookings)
  );
  const [maintenanceBlocks, setMaintenanceBlocks] = useState(() =>
    readStorage(STORAGE_KEYS.maintenance, createSeedMaintenance)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.auth, String(isAuthenticated));
    } catch (e) {
      console.warn(e);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.role, role);
    } catch (e) {
      console.warn(e);
    }
  }, [role]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.halls, JSON.stringify(halls));
    } catch (e) {
      console.warn(e);
    }
  }, [halls]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
    } catch (e) {
      console.warn(e);
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.maintenance, JSON.stringify(maintenanceBlocks));
    } catch (e) {
      console.warn(e);
    }
  }, [maintenanceBlocks]);

  const currentUser = useMemo(() => {
    const base = role === "admin" ? DEMO_USERS.admin : DEMO_USERS.customer;
    if (!signedInEmail) return base;
    const rawName = signedInEmail.split("@")[0].replace(/[._-]+/g, " ");
    const formattedName = rawName
      .split(" ")
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
    return {
      ...base,
      email: signedInEmail,
      name: formattedName || base.name,
    };
  }, [role, signedInEmail]);

  const loginWithCredentials = (targetRole, identifier, password) => {
    const cleanId = (identifier || "").trim().toLowerCase();
    const cleanPass = (password || "").trim();
    if (!cleanId || cleanPass.length < 4) {
      return {
        ok: false,
        error: "Please enter a valid email/username and password (at least 4 characters).",
      };
    }

    if (targetRole === "admin") {
      const allowedAdmins = ["vinaykadaganchi@gmail.com", "admin@bookit-civic.in"];
      if (!allowedAdmins.includes(cleanId) || cleanPass !== "BookIt@2026") {
        return {
          ok: false,
          error:
            "Restricted: Only the authorized Book It Administrator can access the Admin Portal. Please use Customer Login.",
        };
      }
    }

    const nextRole = targetRole === "admin" ? "admin" : "customer";
    setRole(nextRole);
    setSignedInEmail(identifier.trim());
    try {
      localStorage.setItem(STORAGE_KEYS.customEmail, cleanId);
    } catch (e) {
      console.warn(e);
    }
    setIsAuthenticated(true);
    toast.success(
      nextRole === "admin" ? "Signed in to Admin Portal" : "Signed in to Customer Portal"
    );
    return { ok: true, role: nextRole };
  };

  const logout = () => {
    setIsAuthenticated(false);
    setSignedInEmail("");
    try {
      localStorage.removeItem(STORAGE_KEYS.customEmail);
    } catch (e) {
      console.warn(e);
    }
    toast.info("Logged out of Book It.");
  };

  const switchRole = (nextRole) => {
    const target = nextRole === "admin" ? "admin" : "customer";
    setRole(target);
    setIsAuthenticated(true);
    toast.info(
      target === "admin"
        ? "Switched to Admin View (Civic Directorate)"
        : "Switched to Customer View (Citizen Organizer)",
      { toastId: `role-${target}` }
    );
  };

  // --- HALL CRUD ---
  const createHall = (hallInput) => {
    const trimmedName = (hallInput.name || "").trim();
    if (!trimmedName || !hallInput.location || !hallInput.capacity) {
      return { ok: false, error: "Please fill Hall Name, Location, and Capacity." };
    }
    const duplicate = halls.find(
      (h) => h.name.toLowerCase() === trimmedName.toLowerCase()
    );
    if (duplicate) {
      return { ok: false, error: "A community hall with this name already exists." };
    }
    const newHall = {
      _id: `hall-${Date.now()}`,
      name: trimmedName,
      ward: hallInput.ward || "Bengaluru Civic Zone",
      location: hallInput.location.trim(),
      capacity: Number(hallInput.capacity),
      amenities: hallInput.amenities || "Solar Rooftop, Accessible Ramp, Water Refill",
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
          : h
      )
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
  const addMaintenanceBlock = ({ hallId, startDate, endDate, reason, technician }) => {
    const start = toDateKey(startDate);
    const end = toDateKey(endDate) || start;
    const hall = halls.find((h) => h._id === hallId);
    if (!hall) {
      return { ok: false, error: "Please select a valid community hall." };
    }
    if (!start) {
      return { ok: false, error: "Please select a start date for maintenance." };
    }
    if (end < start) {
      return { ok: false, error: "Maintenance end date cannot be before start date." };
    }
    if (!reason || !reason.trim()) {
      return { ok: false, error: "Please enter a maintenance reason (e.g., AC & Electrical Servicing)." };
    }

    const newBlock = {
      _id: `maint-${Date.now()}`,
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
      if (!Array.isArray(input.selectedSeats) || input.selectedSeats.length === 0) {
        return { ok: false, error: "Please select at least 1 seat in the 3D Theatre Explorer." };
      }
      if (!input.eventDate) {
        return { ok: false, error: "Please select a Show Date." };
      }
    } else if (!input.eventName?.trim() || !input.eventManager?.trim() || !input.organizingClub?.trim()) {
      return { ok: false, error: "Please fill Event Name, Coordinator Name, and Organizing Group." };
    }

    const phoneDigits = String(input.phoneNumber || "").replace(/\D/g, "");
    if (phoneDigits.length !== 10) {
      return { ok: false, error: "Please enter a valid 10-digit mobile number." };
    }

    if (!input.eventDateType) {
      return { ok: false, error: "Please select Event Duration Type (Half Day, Full Day, or Multiple Days)." };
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
        return { ok: false, error: "Please specify Start Time and End Time for a half-day slot." };
      }
      if (input.endTime <= input.startTime) {
        return { ok: false, error: "End time must be later than start time." };
      }
    }

    const isTheatreBkg = Boolean(input.isTheatreBooking);
    const guestCount = isTheatreBkg ? input.selectedSeats.length : Number(input.guestCount) || 100;
    if (guestCount > hall.capacity) {
      return {
        ok: false,
        error: `Guest count (${guestCount}) exceeds ${hall.name} capacity (${hall.capacity}).`,
      };
    }

    const candidate = {
      _id: `bkg-${Date.now()}`,
      userId: currentUser._id,
      requesterName: currentUser.name,
      eventManager: (input.eventManager || currentUser.name || "Guest").trim(),
      email: input.email || currentUser.email,
      institution: input.institution || currentUser.institution || "Bengaluru Civic Community",
      department: input.department || currentUser.department || "Civic Engagement",
      organizingClub: (input.organizingClub || "Book It Cinema").trim(),
      eventName: isTheatreBkg
        ? `${input.movieTitle || "Movie Screening"} • ${input.showtime || "6:30 PM"}`
        : input.eventName.trim(),
      eventDateType: isTheatreBkg ? "full" : input.eventDateType,
      eventDate: input.eventDateType === "multiple" && !isTheatreBkg ? "" : toDateKey(input.eventDate),
      eventStartDate: input.eventDateType === "multiple" && !isTheatreBkg ? toDateKey(input.eventStartDate) : "",
      eventEndDate: input.eventDateType === "multiple" && !isTheatreBkg ? toDateKey(input.eventEndDate) : "",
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
      gatePassCode: isTheatreBkg
        ? `TKT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
        : "",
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
      maintenanceBlocks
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
      const takenSet = new Set();
      bookings.forEach((b) => {
        if (
          b.isTheatreBooking &&
          b.status === "APPROVED" &&
          b.bookedHallId === hall._id &&
          b.eventDate === candidate.eventDate &&
          b.showtime === candidate.showtime
        ) {
          (b.selectedSeats || []).forEach((s) => takenSet.add(s.label || `${s.rowLabel}${s.seatNum}`));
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
      toast.success(`Movie Ticket Confirmed! Seats: ${candidate.selectedSeats.map((s) => s.label).join(", ")}`);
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
        findCompetingPendingRequests(candidate, [b]).length > 0
    );

    setBookings((prev) => [candidate, ...prev]);
    if (existingPending.length > 0) {
      toast.warn(
        `Request submitted! Note: ${existingPending.length} competing PENDING request(s) exist for this slot and will be reviewed by Admin.`
      );
    } else {
      toast.success("Booking request submitted for Admin approval!");
    }
    return { ok: true, booking: candidate, competingCount: existingPending.length };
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
      maintenanceBlocks
    );
    if (maintConflicts.length > 0) {
      const block = maintConflicts[0];
      const msg = `Approval blocked: ${target.bookedHallName} is Under Maintenance (${block.startDate} to ${block.endDate}) for "${block.reason}".`;
      toast.error(msg);
      return { ok: false, error: msg, maintenanceBlock: block };
    }

    // Re-check 2: Overlapping APPROVED booking conflict
    const approvedConflicts = findApprovedBookingConflicts(target, bookings, bookingId);
    if (approvedConflicts.length > 0) {
      const clash = approvedConflicts[0];
      const msg = `Conflict prevented: Overlaps with already approved "${clash.eventName}" (${clash.bookedHallName}). Two bookings cannot overlap.`;
      toast.error(msg);
      return { ok: false, error: msg, conflictingBooking: clash };
    }

    const code = `BLR-SDG11-${String(Math.floor(1000 + Math.random() * 9000))}`;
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
      })
    );

    toast.success(`Approved "${target.eventName}"! Verifiable QR Gate Pass issued.`);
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
          : b
      )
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
      })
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
          : b
      )
    );
    toast.success("SDG 11 Sustainability & Inspection log saved.");
    return { ok: true };
  };

  const resetDemoData = () => {
    const freshHalls = SEED_HALLS;
    const freshBookings = createSeedBookings();
    const freshMaint = createSeedMaintenance();
    setHalls(freshHalls);
    setBookings(freshBookings);
    setMaintenanceBlocks(freshMaint);
    toast.info("Demo data reset to fresh Bengaluru civic state.");
  };

  const sdgMetrics = useMemo(() => {
    const approved = bookings.filter(isApprovedStatus);
    const pending = bookings.filter(isPendingStatus);
    const competingIds = new Set();
    pending.forEach((p) => {
      if (findCompetingPendingRequests(p, bookings).length > 0) {
        competingIds.add(p._id);
      }
    });
    const scores = approved.map((b) => calculateSdgScore(b.sustainability));
    const avgSdgScore =
      scores.length > 0
        ? Math.round(scores.reduce((a, c) => a + c, 0) / scores.length)
        : 92;
    const avgSolarPct =
      approved.length > 0
        ? Math.round(
            approved.reduce(
              (a, b) => a + (Number(b.sustainability?.solarPercentage) || 80),
              0
            ) / approved.length
          )
        : 86;

    return {
      totalHalls: halls.length,
      approvedCount: approved.length,
      pendingCount: pending.length,
      competingCount: competingIds.size,
      maintenanceCount: maintenanceBlocks.length,
      avgSdgScore,
      avgSolarPct,
    };
  }, [halls, bookings, maintenanceBlocks]);

  const value = {
    isAuthenticated,
    role,
    loginWithCredentials,
    logout,
    switchRole,
    currentUser,
    halls,
    bookings,
    maintenanceBlocks,
    sdgMetrics,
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
    resetDemoData,
  };

  return <BookItContext.Provider value={value}>{children}</BookItContext.Provider>;
};
