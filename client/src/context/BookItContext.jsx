import { createActions } from "../utils/actions.mjs";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "react-toastify";
import {
  DEMO_USERS,
  SEED_HALLS,
  createSeedBookings,
  createSeedMaintenance,
} from "../data/seedData";
import {
  calculateSdgScore,
  findCompetingPendingRequests,
  isApprovedStatus,
  isPendingStatus,
} from "../utils/bookingLogic";

const STORAGE_KEYS = {
  auth: "bookit_civic_auth_v1",
  role: "bookit_civic_role_v1",
  customEmail: "bookit_civic_user_email_v1",
  halls: "bookit_civic_halls_v9",
  bookings: "bookit_civic_bookings_v2",
  maintenance: "bookit_civic_maintenance_v2",
};

const readSessionValue = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const readStorage = (key, fallbackFactory) => {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.warn(`Failed reading ${key} from localStorage:`, err);
  }
  const initial =
    typeof fallbackFactory === "function" ? fallbackFactory() : fallbackFactory;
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

const DemoProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return readSessionValue(STORAGE_KEYS.auth) === "true";
  });

  const [role, setRole] = useState(() => {
    const saved = readSessionValue(STORAGE_KEYS.role);
    return saved === "admin" || saved === "customer" ? saved : "customer";
  });
  const [signedInEmail, setSignedInEmail] = useState(() => {
    return readSessionValue(STORAGE_KEYS.customEmail) || "";
  });

  const [halls, setHalls] = useState(() =>
    readStorage(STORAGE_KEYS.halls, () => SEED_HALLS),
  );
  const [bookings, setBookings] = useState(() =>
    readStorage(STORAGE_KEYS.bookings, createSeedBookings),
  );
  const [maintenanceBlocks, setMaintenanceBlocks] = useState(() =>
    readStorage(STORAGE_KEYS.maintenance, createSeedMaintenance),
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
      localStorage.setItem(
        STORAGE_KEYS.maintenance,
        JSON.stringify(maintenanceBlocks),
      );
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
        error:
          "Please enter a valid email/username and demo code (at least 4 characters).",
      };
    }

    if (targetRole === "admin") {
      const allowedAdmins = [
        "vinaykadaganchi@gmail.com",
        "admin@bookit-civic.in",
      ];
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
      nextRole === "admin"
        ? "Signed in to Admin Portal"
        : "Signed in to Customer Portal",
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
      { toastId: `role-${target}` },
    );
  };

  const {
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
  } = createActions({
    halls,
    bookings,
    maintenanceBlocks,
    currentUser,
    setHalls,
    setBookings,
    setMaintenanceBlocks,
    toast,
  });
  const resetDemoData = () => {
    const freshHalls = SEED_HALLS;
    const freshBookings = createSeedBookings();
    const freshMaint = createSeedMaintenance();
    setHalls(freshHalls);
    setBookings(freshBookings);
    setMaintenanceBlocks(freshMaint);
    toast.info("Demo data reset to fresh Bengaluru civic state.");
  };

  const sdgMetrics = useMemo(
    () => metrics({ bookings, halls, maintenanceBlocks }),
    [bookings, halls, maintenanceBlocks],
  );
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

  return (
    <BookItContext.Provider value={value}>{children}</BookItContext.Provider>
  );
};

function metrics({ bookings, halls, maintenanceBlocks }) {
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
            0,
          ) / approved.length,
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
}

export const shared = import.meta.env.VITE_SHARED === "true";
export const BookItProvider = shared ? SharedProvider : DemoProvider;

async function request(path, body) {
  try {
    const response = await fetch(
      "/api/" + path,
      body
        ? {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          }
        : {},
    );
    const data = await response.json();
    return { ...data, ok: response.ok, status: response.status };
  } catch {
    return { ok: false, error: "Cannot reach the booking server." };
  }
}

function SharedProvider({ children }) {
  const [snapshot, setSnapshot] = useState();
  useEffect(() => {
    let active = true;
    async function refresh() {
      const data = await request("state");
      if (!active) return;
      if (data.ok)
        setSnapshot((old) =>
          old?.user?._id === data.user._id &&
          old.user.role === data.user.role &&
          old.state.version >= data.state.version
            ? old
            : data,
        );
      else if (data.status === 401) setSnapshot(null);
      else setSnapshot((old) => (old === undefined ? null : old));
    }
    refresh();
    const timer = setInterval(refresh, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);
  if (snapshot === undefined) return <div role="status">Loading…</div>;
  const currentUser = snapshot?.user;
  const state = snapshot?.state || {
    bookings: [],
    maintenanceBlocks: [],
    halls: [],
  };
  async function loginWithCredentials(role, email, code) {
    const result = await request("auth/email", { role, email, code });
    if (!result.ok || result.sent) return result;
    const data = await request("state");
    if (data.ok) setSnapshot(data);
    return { ...data, role };
  }
  async function logout() {
    const result = await request("logout", {});
    if (result.ok) setSnapshot(null);
    else toast.error(result.error);
  }
  const actions = {};
  for (const action of [
    "createHall",
    "updateHall",
    "deleteHall",
    "addMaintenanceBlock",
    "removeMaintenanceBlock",
    "createBooking",
    "approveBooking",
    "rejectBooking",
    "updateBookingSustainability",
  ]) {
    actions[action] = async (...args) => {
      const result = await request("action", { action, args });
      if (result.ok) {
        setSnapshot((old) =>
          old?.user?._id === currentUser._id &&
          old.state.version < result.state.version
            ? { ...old, state: result.state }
            : old,
        );
        toast.success("Saved.");
      } else {
        if (result.status === 401) setSnapshot(null);
        toast.error(result.error);
      }
      return result;
    };
  }
  return (
    <BookItContext.Provider
      value={{
        ...state,
        ...actions,
        role: currentUser?.role,
        isAuthenticated: !!currentUser,
        currentUser,
        sdgMetrics: metrics(state),
        loginWithCredentials,
        logout,
      }}
    >
      {children}
    </BookItContext.Provider>
  );
}
