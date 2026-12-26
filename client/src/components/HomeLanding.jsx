import React, { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import HeroScroll3D from "./HeroScroll3D";
import { useBookIt } from "../context/BookItContext";
import {
  formatReadableDate,
  getDayHallStatus,
  isApprovedStatus,
  toDateKey,
} from "../utils/bookingLogic";
import {
  MdArrowForward,
  MdBuild,
  MdCheckCircle,
  MdGroups,
  MdLocationOn,
  MdQrCode2,
  MdSearch,
  MdSolarPower,
  MdVerified,
} from "react-icons/md";

const HomeLanding = () => {
  const { halls, bookings, maintenanceBlocks, sdgMetrics } = useBookIt();
  const [searchQuery, setSearchQuery] = useState("");
  const [minCapacity, setMinCapacity] = useState("all");
  const hallsSectionRef = useRef(null);
  const navigate = useNavigate();

  const scrollToHalls = () => {
    hallsSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const todayKey = toDateKey(new Date());

  const filteredHalls = useMemo(() => {
    return halls.filter((hall) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesText =
        !q ||
        hall.name.toLowerCase().includes(q) ||
        hall.location.toLowerCase().includes(q) ||
        hall.amenities.toLowerCase().includes(q);
      const matchesCap =
        minCapacity === "all" || Number(hall.capacity) >= Number(minCapacity);
      return matchesText && matchesCap;
    });
  }, [halls, searchQuery, minCapacity]);

  const upcomingEvents = useMemo(() => {
    return bookings
      .filter((b) => isApprovedStatus(b))
      .sort((a, b) => (a.eventDate || a.eventStartDate).localeCompare(b.eventDate || b.eventStartDate))
      .slice(0, 3);
  }, [bookings]);

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      {/* Apple-style 3D Scroll-Driven Canvas Hero */}
      <HeroScroll3D onSkipToHalls={scrollToHalls} />

      {/* Live Civic Telemetry Strip */}
      <section className="border-b border-slate-200 bg-slate-900 py-6 text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 sm:px-6 lg:grid-cols-4">
          <div className="rounded-xl bg-white/5 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Civic Halls Active
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-white">
              {sdgMetrics.totalHalls}
            </p>
            <p className="mt-0.5 text-[11px] text-emerald-300">Bengaluru Ward Network</p>
          </div>
          <div className="rounded-xl bg-white/5 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              SDG 11 Score
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-emerald-400">
              {sdgMetrics.avgSdgScore}/100
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">
              {sdgMetrics.avgSolarPct}% solar offset
            </p>
          </div>
          <div className="rounded-xl bg-white/5 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Verified Passes
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-white">
              {sdgMetrics.approvedCount}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">QR Gate Pass ready</p>
          </div>
          <div className="rounded-xl bg-white/5 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Maint. Windows
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-amber-300">
              {sdgMetrics.maintenanceCount}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">Auto-blocked slots</p>
          </div>
        </div>
      </section>

      {/* Main Civic Discovery Section */}
      <main ref={hallsSectionRef} className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Search & Filter Bar */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              Bengaluru Community Halls
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Click any hall to inspect its 3D seating layout, live calendar, and smart alternatives.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative">
              <MdSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search RR Nagar, Kengeri, Solar..."
                className="w-full rounded-xl border border-slate-200 bg-[#FAF9F6] py-2 pl-9 pr-3 text-sm text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none sm:w-64"
              />
            </div>
            <select
              value={minCapacity}
              onChange={(e) => setMinCapacity(e.target.value)}
              className="rounded-xl border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm font-semibold text-slate-700 focus:border-emerald-600 focus:outline-none"
            >
              <option value="all">All Capacities</option>
              <option value="300">300+ Guests</option>
              <option value="450">450+ Guests</option>
              <option value="650">650+ Guests</option>
            </select>
          </div>
        </div>

        {/* Status Legend */}
        <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Available Today
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> Booked
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Pending / Under Maintenance
          </span>
        </div>

        {/* Halls Grid */}
        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredHalls.map((hall) => {
            const todayStatus = getDayHallStatus(hall._id, todayKey, bookings, maintenanceBlocks);
            const hallMaint = maintenanceBlocks.filter((m) => m.hallId === hall._id);

            return (
              <div
                key={hall._id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {hall.ward || "Bengaluru Ward"}
                      </span>
                      <h3 className="mt-0.5 font-display text-xl font-extrabold text-slate-900">
                        {hall.name}
                      </h3>
                    </div>
                    {todayStatus.status === "AVAILABLE" && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                        <MdCheckCircle className="h-3.5 w-3.5" /> Available Today
                      </span>
                    )}
                    {todayStatus.status === "BOOKED" && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">
                        Booked Today
                      </span>
                    )}
                    {todayStatus.status === "PENDING" && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                        Pending Request
                      </span>
                    )}
                    {todayStatus.status === "MAINTENANCE" && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">
                        <MdBuild className="h-3.5 w-3.5" /> Under Maintenance
                      </span>
                    )}
                  </div>

                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <MdLocationOn className="h-4 w-4 shrink-0 text-emerald-600" />
                    {hall.location}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {hall.description}
                  </p>

                  {/* Metrics Row */}
                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-slate-100 bg-[#FAF9F6] p-3 text-center">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-500">Capacity</p>
                      <p className="mt-0.5 flex items-center justify-center gap-1 text-sm font-extrabold text-slate-900">
                        <MdGroups className="h-4 w-4 text-slate-600" /> {hall.capacity}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-500">Solar Grid</p>
                      <p className="mt-0.5 flex items-center justify-center gap-1 text-sm font-extrabold text-emerald-700">
                        <MdSolarPower className="h-4 w-4" /> {hall.solarCapacityKw || 30} kW
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-500">SDG Rating</p>
                      <p className="mt-0.5 flex items-center justify-center gap-1 text-sm font-extrabold text-slate-900">
                        <MdVerified className="h-4 w-4 text-emerald-600" /> {hall.sdgRating || 92}%
                      </p>
                    </div>
                  </div>

                  {/* Amenity Tags */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(hall.amenityTags || hall.amenities.split(",").slice(0, 5)).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                      >
                        {tag.trim()}
                      </span>
                    ))}
                  </div>

                  {hallMaint.length > 0 && (
                    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                      <span className="font-extrabold">Scheduled Maintenance:</span>{" "}
                      {formatReadableDate(hallMaint[0].startDate)} — {hallMaint[0].reason}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <span className="text-xs font-bold text-slate-500">
                    {hall.baseRatePerDay || "Civic Subsidized"}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/bookingForm/${hall._id}/${encodeURIComponent(hall.name)}`)
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600"
                  >
                    Inspect Layout &amp; Book <MdArrowForward className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Upcoming Approved Civic Events Strip */}
        <section className="mt-12">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                Upcoming Verified Civic Events
              </h2>
              <p className="text-xs font-medium text-slate-500">
                Approved bookings with active QR Gate Passes &amp; SDG 11 tracking
              </p>
            </div>
            <Link
              to="/events"
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              View All Events →
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {upcomingEvents.map((ev) => (
              <div
                key={ev._id}
                onClick={() => navigate(`/bookingsView/${ev._id}`)}
                className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    Approved • QR Issued
                  </span>
                  <MdQrCode2 className="h-5 w-5 text-slate-700" />
                </div>
                <h3 className="mt-2 font-display text-base font-extrabold text-slate-900">
                  {ev.eventName}
                </h3>
                <p className="mt-1 text-xs font-semibold text-slate-600">{ev.bookedHallName}</p>
                <p className="mt-2 text-xs text-slate-500">
                  {formatReadableDate(ev.eventDate || ev.eventStartDate)} • {ev.guestCount || 200} guests
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default HomeLanding;
