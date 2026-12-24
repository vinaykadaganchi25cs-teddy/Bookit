import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useBookIt } from "../../context/BookItContext";
import { HERO_FRAMES } from "../../data/heroFrames";
import {
  calculateSdgScore,
  formatReadableDate,
  isApprovedStatus,
} from "../../utils/bookingLogic";
import {
  MdChair,
  MdEco,
  MdGroups,
  MdLocationOn,
  MdQrCode2,
  MdSchedule,
  MdSolarPower,
} from "react-icons/md";

const EVENT_COVERS = [
  HERO_FRAMES[0] || "/hero-frames/ezgif-frame-001.jpg",
  HERO_FRAMES[HERO_FRAMES.length - 1] || "/hero-frames/ezgif-frame-190.jpg",
  HERO_FRAMES[Math.floor(HERO_FRAMES.length * 0.45)] || "/hero-frames/ezgif-frame-085.jpg",
];

const Events = () => {
  const { bookings } = useBookIt();
  const navigate = useNavigate();

  const approvedEvents = useMemo(() => {
    return bookings
      .filter(isApprovedStatus)
      .sort((a, b) =>
        (a.eventStartDate || a.eventDate).localeCompare(b.eventStartDate || b.eventDate)
      );
  }, [bookings]);

  const impactStats = useMemo(() => {
    const totalGuests = approvedEvents.reduce(
      (sum, ev) => sum + (Number(ev.guestCount) || 200),
      0
    );
    const avgSolar =
      approvedEvents.length > 0
        ? Math.round(
            approvedEvents.reduce(
              (sum, ev) => sum + (Number(ev.sustainability?.solarPercentage) || 85),
              0
            ) / approvedEvents.length
          )
        : 89;
    const avgSdg =
      approvedEvents.length > 0
        ? Math.round(
            approvedEvents.reduce((sum, ev) => sum + calculateSdgScore(ev.sustainability), 0) /
              approvedEvents.length
          )
        : 93;
    return { totalGuests, avgSolar, avgSdg };
  }, [approvedEvents]);

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      {/* Dark Architectural Header */}
      <section className="bg-[#0D1117] text-white">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#D4AF37]">
            Verified Civic Schedule
          </span>
          <h1 className="mt-2.5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Upcoming Bengaluru <span className="text-[#D4AF37]">Civic Events</span>
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
            Confirmed zero-plastic community gatherings with live SDG 11 sustainability scores,
            solar offset tracking, and verifiable QR Gate Passes.
          </p>

          {/* Citizen Impact Strip */}
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Verified Events
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-white">
                {approvedEvents.length}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Total Attendees
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-[#D4AF37]">
                {impactStats.totalGuests.toLocaleString()}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Avg Solar Offset
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-emerald-400">
                {impactStats.avgSolar}%
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Avg SDG 11 Score
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-emerald-400">
                {impactStats.avgSdg}/100
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Event Cards Grid */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {approvedEvents.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-sm font-semibold text-slate-500 shadow-sm">
            No upcoming approved events yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
            {approvedEvents.map((ev, idx) => {
              const score = calculateSdgScore(ev.sustainability);
              const solarPct = ev.sustainability?.solarPercentage ?? 85;
              const cover = EVENT_COVERS[idx % EVENT_COVERS.length];

              return (
                <article
                  key={ev._id}
                  className="flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#D4AF37]/60 hover:shadow-lg"
                >
                  <div>
                    <div className="relative h-44 w-full overflow-hidden bg-slate-900">
                      <img
                        src={cover}
                        alt={ev.eventName}
                        className="h-full w-full object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/20"
                      />

                      <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                        <span className="rounded-full bg-emerald-500/90 px-3 py-1 text-[11px] font-extrabold text-slate-950">
                          Verified Civic Event
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/40 bg-slate-950/80 px-3 py-1 font-mono-code text-xs font-extrabold text-[#D4AF37] backdrop-blur-md">
                          <MdEco className="h-3.5 w-3.5" /> SDG {score}/100
                        </span>
                      </div>

                      <div className="absolute inset-x-4 bottom-4">
                        <p className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#E6C79C]">
                          {ev.organizingClub}
                        </p>
                        <h2 className="mt-0.5 font-display text-xl font-extrabold text-white sm:text-2xl">
                          {ev.eventName}
                        </h2>
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-700">
                        <span className="inline-flex items-center gap-1">
                          <MdLocationOn className="h-4 w-4 text-[#B8860B]" />
                          {ev.bookedHallName}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MdSchedule className="h-4 w-4 text-slate-500" />
                          {ev.eventDateType === "multiple"
                            ? `${formatReadableDate(ev.eventStartDate)} → ${formatReadableDate(
                                ev.eventEndDate
                              )}`
                            : formatReadableDate(ev.eventDate)}
                          {ev.eventDateType === "half" && ` (${ev.startTime} – ${ev.endTime})`}
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-slate-100 bg-[#FAF9F6] p-3 text-center">
                        <div>
                          <p className="text-[10px] font-bold uppercase text-slate-400">
                            Expected
                          </p>
                          <p className="mt-0.5 flex items-center justify-center gap-1 text-sm font-extrabold text-slate-900">
                            <MdGroups className="h-4 w-4 text-slate-600" />{" "}
                            {ev.guestCount || 200}
                          </p>
                        </div>
                        <div className="border-x border-slate-200/70">
                          <p className="text-[10px] font-bold uppercase text-slate-400">
                            Solar Offset
                          </p>
                          <p className="mt-0.5 flex items-center justify-center gap-1 text-sm font-extrabold text-emerald-700">
                            <MdSolarPower className="h-4 w-4" /> {solarPct}%
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase text-slate-400">Layout</p>
                          <p className="mt-0.5 text-sm font-extrabold capitalize text-slate-900">
                            {ev.layoutMode || "theater"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-100 bg-[#FAF9F6]/70 px-6 py-4">
                    <button
                      type="button"
                      onClick={() => navigate(`/bookingsView/${ev._id}`)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-[#D4AF37] transition hover:bg-slate-800"
                    >
                      <MdQrCode2 className="h-4 w-4" /> QR Gate Pass &amp; Impact
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/bookingForm/${ev.bookedHallId}/${encodeURIComponent(
                            ev.bookedHallName
                          )}`
                        )
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100"
                    >
                      <MdChair className="h-4 w-4" /> View Hall in 3D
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

export default Events;
