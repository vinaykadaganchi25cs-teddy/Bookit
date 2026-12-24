import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useBookIt } from "../../context/BookItContext";
import { SEED_HALLS } from "../../data/seedData";
import { HERO_FRAMES } from "../../data/heroFrames";
import {
  QUICK_PINCODES,
  estimateCo2SavedKg,
  haversineDistanceKm,
  resolveBengaluruPincode,
} from "../../data/bengaluruPincodes";
import {
  addDaysToDateKey,
  formatReadableDate,
  getBookingPurposeLabel,
  getDayHallStatus,
  toDateKey,
} from "../../utils/bookingLogic";
import {
  MdArrowForward,
  MdBuild,
  MdChair,
  MdCheckCircle,
  MdClose,
  MdDirectionsTransit,
  MdEco,
  MdGroups,
  MdLocationOn,
  MdMyLocation,
  MdSearch,
  MdSolarPower,
  MdTune,
  MdVerified,
} from "react-icons/md";

const CARD_VISUALS = [
  HERO_FRAMES[0] || "/hero-frames/ezgif-frame-001.jpg",
  HERO_FRAMES[Math.floor(HERO_FRAMES.length * 0.35)] || "/hero-frames/ezgif-frame-065.jpg",
  HERO_FRAMES[Math.floor(HERO_FRAMES.length * 0.65)] || "/hero-frames/ezgif-frame-125.jpg",
  HERO_FRAMES[HERO_FRAMES.length - 1] || "/hero-frames/ezgif-frame-190.jpg",
];

const SEED_IMAGE_MAP = Object.fromEntries(
  SEED_HALLS.filter((h) => h.imageUrl).map((h) => [h._id, h.imageUrl])
);

const Halls = ({ mode = "halls" }) => {
  const { halls, bookings, maintenanceBlocks, currentUser } = useBookIt();
  const navigate = useNavigate();
  const isTheatresMode = mode === "theatres";
  const isPvrInoxMode = mode === "pvr-inox";

  const scopedHalls = useMemo(() => {
    return halls.filter((h) => {
      if (isPvrInoxMode) return h.category === "PVR INOX";
      if (isTheatresMode) return h.category === "Theatre & Arts";
      return h.category !== "Theatre & Arts" && h.category !== "PVR INOX";
    });
  }, [halls, isTheatresMode, isPvrInoxMode]);

  const [pincodeInput, setPincodeInput] = useState("");
  const [radiusKm, setRadiusKm] = useState(10); // 5 | 10 | 0 (0 = All Bengaluru)
  const [query, setQuery] = useState("");
  const [minCapacity, setMinCapacity] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [onlyAvailableToday, setOnlyAvailableToday] = useState(false);
  const [sortBy, setSortBy] = useState("recommended");

  const todayKey = toDateKey(new Date());
  const next5Days = useMemo(() => {
    return [0, 1, 2, 3, 4].map((offset) => addDaysToDateKey(todayKey, offset));
  }, [todayKey]);

  const resolvedPin = useMemo(
    () => resolveBengaluruPincode(pincodeInput),
    [pincodeInput]
  );

  const networkStats = useMemo(() => {
    const totalSeats = scopedHalls.reduce((sum, h) => sum + (Number(h.capacity) || 0), 0);
    const totalSolar = scopedHalls.reduce((sum, h) => sum + (Number(h.solarCapacityKw) || 0), 0);
    const avgSdg =
      scopedHalls.length > 0
        ? Math.round(
            scopedHalls.reduce((s, h) => s + (Number(h.sdgRating) || 90), 0) / scopedHalls.length
          )
        : 94;
    return { totalSeats, totalSolar, avgSdg };
  }, [scopedHalls]);

  const enrichedHalls = useMemo(() => {
    return scopedHalls.map((h) => {
      const hasCoords = typeof h.lat === "number" && typeof h.lng === "number";
      const distanceKm =
        resolvedPin && hasCoords
          ? haversineDistanceKm(resolvedPin.lat, resolvedPin.lng, h.lat, h.lng)
          : null;
      const co2SavedKg = distanceKm !== null ? estimateCo2SavedKg(distanceKm) : null;
      return { ...h, distanceKm, co2SavedKg };
    });
  }, [scopedHalls, resolvedPin]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = enrichedHalls.filter((h) => {
      const matchesText =
        !q ||
        h.name.toLowerCase().includes(q) ||
        h.location.toLowerCase().includes(q) ||
        (h.category || "").toLowerCase().includes(q) ||
        (h.ward || "").toLowerCase().includes(q) ||
        (h.pincode || "").includes(q) ||
        h.amenities.toLowerCase().includes(q);
      const matchesCap = Number(h.capacity) >= minCapacity;
      let matchesCat = categoryFilter === "All" || h.category === categoryFilter;
      if (isPvrInoxMode && categoryFilter !== "All") {
        const fmtStr = `${(h.formats || []).join(" ")} ${h.amenities || ""}`.toLowerCase();
        if (categoryFilter === "IMAX") matchesCat = fmtStr.includes("imax");
        else if (categoryFilter === "4DX") matchesCat = fmtStr.includes("4dx") || fmtStr.includes("mx4d");
        else if (categoryFilter === "Insignia / Gold Class")
          matchesCat = fmtStr.includes("insignia") || fmtStr.includes("gold class") || fmtStr.includes("luxe");
        else if (categoryFilter === "Dolby Atmos") matchesCat = fmtStr.includes("atmos");
      }
      if (!matchesText || !matchesCap || !matchesCat) return false;

      if (resolvedPin && radiusKm > 0 && h.distanceKm !== null && h.distanceKm > radiusKm) {
        return false;
      }

      if (onlyAvailableToday) {
        const st = getDayHallStatus(h._id, todayKey, bookings, maintenanceBlocks);
        return st.status === "AVAILABLE";
      }
      return true;
    });

    if (sortBy === "capacity-desc") {
      return [...list].sort((a, b) => b.capacity - a.capacity);
    }
    if (sortBy === "sdg-desc") {
      return [...list].sort((a, b) => (b.sdgRating || 90) - (a.sdgRating || 90));
    }
    if (resolvedPin) {
      return [...list].sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
    }
    return list;
  }, [
    enrichedHalls,
    query,
    minCapacity,
    categoryFilter,
    onlyAvailableToday,
    sortBy,
    todayKey,
    bookings,
    maintenanceBlocks,
    resolvedPin,
    radiusKm,
    isPvrInoxMode,
  ]);

  const isInvalidPin =
    pincodeInput.replace(/\D/g, "").length === 6 && !resolvedPin;

  return (
    <div className="min-h-screen text-white">
      {/* Seamless Apple Space-Black & Silver Titanium Mesh Hero */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-28 h-80 w-80 rounded-full bg-slate-300/10 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-80 w-96 rounded-full bg-white/[0.07] blur-[120px]"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
          {/* TOP-LEFT BENGALURU PIN CODE NEARBY FINDER + NETWORK TELEMETRY */}
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            {/* Top-Left Pin Code Finder Frosted Glass Card */}
            <div className="apple-glass-card w-full max-w-xl rounded-3xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="bengaluru-pincode-input"
                  className="inline-flex items-center gap-1.5 font-mono-code text-[11px] font-bold uppercase tracking-wider text-slate-200"
                >
                  <MdMyLocation className="h-4 w-4 text-slate-300" /> Bengaluru Pin Code Nearby Finder
                </label>

                {/* Radius Toggle */}
                <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 p-0.5 text-[11px] font-bold">
                  {[
                    { label: "5 km", val: 5 },
                    { label: "10 km", val: 10 },
                    { label: "All City", val: 0 },
                  ].map((r) => (
                    <button
                      key={r.val}
                      type="button"
                      onClick={() => setRadiusKm(r.val)}
                      className={`rounded-md px-2.5 py-1 transition ${
                        radiusKm === r.val
                          ? "apple-silver-btn"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-2.5 flex items-center gap-2">
                <div className="relative flex-1">
                  <MdLocationOn className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300" />
                  <input
                    id="bengaluru-pincode-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pincodeInput}
                    onChange={(e) =>
                      setPincodeInput(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="Enter 6-digit Bengaluru pin code (e.g. 560011)"
                    className="w-full rounded-xl border border-white/15 bg-white/10 py-2.5 pl-9 pr-9 font-mono-code text-sm font-bold text-white placeholder-slate-400 focus:border-white/40 focus:outline-none"
                  />
                  {pincodeInput && (
                    <button
                      type="button"
                      onClick={() => setPincodeInput("")}
                      aria-label="Clear pin code"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-white"
                    >
                      <MdClose className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Quick Sample Bengaluru Pin Chips */}
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Try:
                </span>
                {QUICK_PINCODES.map((qp) => (
                  <button
                    key={qp.pin}
                    type="button"
                    onClick={() => setPincodeInput(qp.pin)}
                    className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition ${
                      pincodeInput === qp.pin
                        ? "border-white/40 bg-white/20 text-white"
                        : "border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    {qp.pin} • {qp.label}
                  </button>
                ))}
              </div>

              {/* Live Pin Result Status */}
              {resolvedPin && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-300">
                  <span>
                    {resolvedPin.area} ({resolvedPin.pin})
                  </span>
                  <span>
                    {filtered.length} hall{filtered.length === 1 ? "" : "s"}{" "}
                    {radiusKm > 0 ? `within ${radiusKm} km` : "across Bengaluru"}
                  </span>
                </div>
              )}

              {isInvalidPin && (
                <p className="mt-2 text-xs font-semibold text-amber-300">
                  Please enter a valid Bengaluru pin code starting with 560 (e.g., 560001–560102).
                </p>
              )}
            </div>

            {/* Right: Welcome + Live Network Telemetry */}
            <div className="flex flex-1 flex-col justify-between lg:items-end lg:text-right">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono-code text-[11px] font-bold uppercase tracking-wider text-slate-200">
                  <MdEco className="h-3.5 w-3.5 text-emerald-400" /> Welcome, {currentUser.name}
                </div>
                <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  {isPvrInoxMode ? (
                    <>
                      PVR INOX Bengaluru in{" "}
                      <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                        Interactive 3D
                      </span>
                    </>
                  ) : isTheatresMode ? (
                    <>
                      Bengaluru Theatres in{" "}
                      <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                        Interactive 3D
                      </span>
                    </>
                  ) : (
                    <>
                      Bengaluru Halls in{" "}
                      <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                        Interactive 3D
                      </span>
                    </>
                  )}
                </h1>
                <p className="mt-1.5 max-w-lg text-sm text-slate-300 lg:ml-auto">
                  {isPvrInoxMode
                    ? `All ${scopedHalls.length} real Bengaluru PVR & INOX multiplexes with IMAX Laser, 4DX motion, Insignia recliners & Razorpay checkout.`
                    : `${scopedHalls.length} real Bengaluru ${
                        isTheatresMode ? "cultural theatres" : "community halls"
                      } with exact 3D seat sightlines, Metro transit links & conflict-free booking.`}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-md">
                <div className="px-2 text-left">
                  <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Total 3D Seats
                  </p>
                  <p className="mt-0.5 font-display text-xl font-extrabold text-white">
                    {networkStats.totalSeats.toLocaleString()}
                  </p>
                </div>
                <div className="border-l border-white/10 px-3 text-left">
                  <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Solar Grid
                  </p>
                  <p className="mt-0.5 font-display text-xl font-extrabold text-emerald-400">
                    {networkStats.totalSolar} kW
                  </p>
                </div>
                <div className="border-l border-white/10 px-3 text-left">
                  <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {isPvrInoxMode ? "Active Multiplexes" : isTheatresMode ? "Active Theatres" : "Active Halls"}
                  </p>
                  <p className="mt-0.5 font-display text-xl font-extrabold text-white">
                    {scopedHalls.length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Search + Capacity + Sort Controls */}
          <div className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-md lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <MdSearch className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by hall name, Malleswaram, Indiranagar, Dolby, Metro..."
                className="w-full rounded-xl border border-white/10 bg-slate-950/60 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-400 focus:border-white/40 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { label: "All Sizes", val: 0 },
                { label: "300+", val: 300 },
                { label: "450+", val: 450 },
                { label: "650+", val: 650 },
              ].map((chip) => (
                <button
                  key={chip.val}
                  type="button"
                  onClick={() => setMinCapacity(chip.val)}
                  className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                    minCapacity === chip.val
                      ? "apple-silver-btn"
                      : "border border-white/15 bg-white/5 text-slate-200 hover:bg-white/15"
                  }`}
                >
                  {chip.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setOnlyAvailableToday((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  onlyAvailableToday
                    ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                    : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/15"
                }`}
              >
                <MdCheckCircle className="h-3.5 w-3.5" /> Available Today
              </button>

              <div className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2 text-xs font-bold text-slate-200">
                <MdTune className="h-3.5 w-3.5 text-[#D4AF37]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent text-xs font-bold text-white focus:outline-none"
                >
                  <option value="recommended" className="bg-slate-900">
                    {resolvedPin ? "Nearest First" : "Recommended"}
                  </option>
                  <option value="capacity-desc" className="bg-slate-900">
                    Largest Capacity
                  </option>
                  <option value="sdg-desc" className="bg-slate-900">
                    Highest SDG Score
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Visual Cards Grid */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Venue Category Filter Pills */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(isPvrInoxMode
              ? ["All", "IMAX", "4DX", "Insignia / Gold Class", "Dolby Atmos"]
              : isTheatresMode
              ? ["All", "Theatre & Arts"]
              : ["All", "Civic Hall", "Cultural Sabha", "Convention"]
            ).map((cat) => {
              const count =
                cat === "All"
                  ? enrichedHalls.length
                  : isPvrInoxMode
                  ? enrichedHalls.filter((h) => {
                      const fmtStr = `${(h.formats || []).join(" ")} ${h.amenities || ""}`.toLowerCase();
                      if (cat === "IMAX") return fmtStr.includes("imax");
                      if (cat === "4DX") return fmtStr.includes("4dx") || fmtStr.includes("mx4d");
                      if (cat === "Insignia / Gold Class")
                        return fmtStr.includes("insignia") || fmtStr.includes("gold class") || fmtStr.includes("luxe");
                      if (cat === "Dolby Atmos") return fmtStr.includes("atmos");
                      return false;
                    }).length
                  : enrichedHalls.filter((h) => h.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`apple-spring rounded-full px-4 py-1.5 text-xs font-extrabold ${
                    categoryFilter === cat
                      ? "apple-silver-btn"
                      : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>
          <span className="font-mono-code text-[11px] font-bold text-slate-400">
            Showing {filtered.length} of {enrichedHalls.length} venues
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="apple-glass-card rounded-3xl p-12 text-center">
            <p className="font-display text-lg font-extrabold text-white">
              No halls found within {radiusKm} km of {resolvedPin?.pin || "this filter"}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Try expanding your radius to 10 km or All City to view all {scopedHalls.length} Bengaluru
              venues.
            </p>
            <div className="mt-4 flex justify-center gap-2">
              {radiusKm > 0 && resolvedPin && (
                <button
                  type="button"
                  onClick={() => setRadiusKm(0)}
                  className="apple-silver-btn rounded-full px-4 py-2 text-xs font-extrabold"
                >
                  Show All Bengaluru Venues
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setPincodeInput("");
                  setRadiusKm(10);
                  setQuery("");
                  setMinCapacity(0);
                  setCategoryFilter("All");
                  setOnlyAvailableToday(false);
                }}
                className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((hall, idx) => {
              const status = getDayHallStatus(hall._id, todayKey, bookings, maintenanceBlocks);
              const hallMaint = maintenanceBlocks.filter((m) => m.hallId === hall._id);
              const fallbackImg =
                hall.category === "PVR INOX"
                  ? "/pvr-photos/pvr-cinemas-real.jpg"
                  : CARD_VISUALS[idx % CARD_VISUALS.length];
              const visualImg = SEED_IMAGE_MAP[hall._id] || hall.imageUrl || fallbackImg;

              return (
                <article
                  key={hall._id}
                  onClick={() =>
                    navigate(`/bookingForm/${hall._id}/${encodeURIComponent(hall.name)}`)
                  }
                  className="apple-glass-card apple-spring group flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl hover:-translate-y-1.5 hover:border-white/30"
                >
                  <div>
                    {/* Visual Architectural Preview Header */}
                    <div className="relative h-48 w-full overflow-hidden bg-slate-900">
                      <img
                        src={visualImg}
                        alt={hall.name}
                        onError={(e) => {
                          if (e.currentTarget.src !== fallbackImg) {
                            e.currentTarget.src = fallbackImg;
                          }
                        }}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/20"
                      />

                      {/* Top Badges */}
                      <div className="absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full border border-white/20 bg-black/60 px-2.5 py-0.5 font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-200 backdrop-blur-md">
                            {hall.pincode || "560001"}
                          </span>
                          {hall.distanceKm !== null && (
                            <span className="apple-silver-btn rounded-full px-2.5 py-0.5 font-mono-code text-[10px] font-extrabold">
                              {hall.distanceKm} km
                            </span>
                          )}
                        </div>

                        {status.status === "AVAILABLE" && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300 backdrop-blur-md">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Available
                          </span>
                        )}
                        {status.status === "BOOKED" && (
                          <span className="rounded-full border border-rose-400/35 bg-rose-500/20 px-2.5 py-1 text-[11px] font-bold text-rose-200 backdrop-blur-md">
                            Booked for {getBookingPurposeLabel(status.approved?.[0]?.layoutMode)}
                          </span>
                        )}
                        {status.status === "PENDING" && (
                          <span className="rounded-full border border-amber-400/35 bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold text-amber-200 backdrop-blur-md">
                            Pending Slot
                          </span>
                        )}
                        {status.status === "MAINTENANCE" && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold text-amber-200 backdrop-blur-md">
                            <MdBuild className="h-3.5 w-3.5" /> Maintenance
                          </span>
                        )}
                      </div>

                      {/* Bottom Title Overlay + 3D Pill */}
                      <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
                        <div className="min-w-0">
                          <h2 className="truncate font-display text-lg font-extrabold text-white drop-shadow-sm">
                            {hall.name}
                          </h2>
                          <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] font-medium text-slate-300">
                            <MdLocationOn className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                            {hall.location}
                          </p>
                        </div>

                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/20 bg-black/60 px-2.5 py-1 font-mono-code text-[10px] font-bold text-slate-200 backdrop-blur-md">
                          <MdChair className="h-3 w-3" /> {hall.capacity}
                        </span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5">
                      <p className="line-clamp-2 text-xs leading-relaxed text-slate-300">
                        {hall.description}
                      </p>

                      {/* Nearest Metro & SDG 11 CO2 Transit Strip */}
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] font-semibold text-slate-200">
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <MdDirectionsTransit className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          {hall.nearestMetro || "Namma Metro Feeder Ready"}
                        </span>
                        {hall.co2SavedKg !== null && hall.co2SavedKg > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                            <MdEco className="h-3 w-3" /> ~{hall.co2SavedKg} kg CO₂
                          </span>
                        )}
                      </div>

                      {/* 3-Pillar Telemetry Strip */}
                      <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-2.5 text-center">
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                            {hall.category === "PVR INOX" ? "Seats / Audi" : "Chairs"}
                          </p>
                          <p className="mt-0.5 flex items-center justify-center gap-1 text-xs font-extrabold text-white">
                            <MdGroups className="h-3.5 w-3.5 text-slate-300" /> {hall.capacity}
                          </p>
                        </div>
                        <div className="border-x border-white/10 px-1">
                          <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                            Power / Eco
                          </p>
                          <p
                            className={`mt-0.5 flex items-center justify-center gap-1 text-[11px] font-extrabold ${
                              Number(hall.solarCapacityKw) > 0 ? "text-emerald-400" : "text-slate-300"
                            }`}
                          >
                            <MdSolarPower className="h-3 w-3 shrink-0" />
                            {Number(hall.solarCapacityKw) > 0
                              ? `${hall.solarCapacityKw} kW`
                              : "BESCOM"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                            SDG 11
                          </p>
                          <p className="mt-0.5 flex items-center justify-center gap-1 text-xs font-extrabold text-white">
                            <MdVerified className="h-3.5 w-3.5 text-slate-200" /> {hall.sdgRating || 92}
                          </p>
                        </div>
                      </div>

                      {/* Amenities + 5-Day Mini Pulse */}
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1">
                          {hall.amenities
                            .split(",")
                            .slice(0, 2)
                            .map((item) => (
                              <span
                                key={item}
                                className="rounded-lg border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-300"
                              >
                                {item.trim()}
                              </span>
                            ))}
                        </div>

                        <div
                          className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2 py-1"
                          title="Next 5 days availability"
                        >
                          <span className="text-[9px] font-bold uppercase text-slate-400">
                            5-Day:
                          </span>
                          {next5Days.map((dk) => {
                            const st = getDayHallStatus(
                              hall._id,
                              dk,
                              bookings,
                              maintenanceBlocks
                            );
                            const dotColor =
                              st.status === "AVAILABLE"
                                ? "bg-emerald-500"
                                : st.status === "BOOKED"
                                ? "bg-rose-500"
                                : "bg-amber-500";
                            return (
                              <span
                                key={dk}
                                title={
                                  st.status === "BOOKED"
                                    ? `${formatReadableDate(dk)}: Booked for ${getBookingPurposeLabel(
                                        st.approved?.[0]?.layoutMode
                                      )}`
                                    : `${formatReadableDate(dk)}: ${st.status}`
                                }
                                className={`h-2 w-2 rounded-full ${dotColor}`}
                              />
                            );
                          })}
                        </div>
                      </div>

                      {hallMaint.length > 0 && (
                        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                          Scheduled Maintenance: {formatReadableDate(hallMaint[0].startDate)} —{" "}
                          {hallMaint[0].reason}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="flex items-center justify-between border-t border-white/10 bg-white/[0.03] px-5 py-3.5">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        {isTheatresMode ? "Ticket Tier" : "Civic Tariff"}
                      </p>
                      <p className="text-xs font-extrabold text-slate-100">
                        {isTheatresMode
                          ? "From ₹160 / seat"
                          : hall.baseRatePerDay || "Civic Subsidized"}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/bookingForm/${hall._id}/${encodeURIComponent(hall.name)}`);
                      }}
                      className="apple-silver-btn apple-spring inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold"
                    >
                      Explore in 3D <MdArrowForward className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default Halls;
