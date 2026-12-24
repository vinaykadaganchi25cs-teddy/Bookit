import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  add,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isEqual,
  isSameMonth,
  isToday,
  parse,
  startOfToday,
} from "date-fns";
import {
  MdArrowForward,
  MdBuild,
  MdChair,
  MdChevronLeft,
  MdChevronRight,
  MdLocationOn,
  MdQrCode2,
  MdSchedule,
} from "react-icons/md";
import { useBookIt } from "../context/BookItContext";
import {
  doDateRangesOverlap,
  formatReadableDate,
  getBookingDateRange,
  getBookingPurposeLabel,
  getDayHallStatus,
  isApprovedStatus,
  isPendingStatus,
  isRejectedStatus,
  recommendAlternatives,
  toDateKey,
} from "../utils/bookingLogic";
import SmartRecommenderCard from "./bookings/SmartRecommenderCard";

const colStartClasses = [
  "",
  "col-start-2",
  "col-start-3",
  "col-start-4",
  "col-start-5",
  "col-start-6",
  "col-start-7",
];

export const CalendarView = () => {
  const { halls, bookings, maintenanceBlocks } = useBookIt();
  const navigate = useNavigate();

  const today = startOfToday();
  const [selectedDay, setSelectedDay] = useState(today);
  const [currentMonth, setCurrentMonth] = useState(format(today, "MMM-yyyy"));
  const [selectedHallId, setSelectedHallId] = useState("all");

  const firstDayCurrentMonth = parse(currentMonth, "MMM-yyyy", new Date());
  const days = eachDayOfInterval({
    start: firstDayCurrentMonth,
    end: endOfMonth(firstDayCurrentMonth),
  });

  const selectedDayKey = toDateKey(selectedDay);
  const activeHall = useMemo(
    () => (selectedHallId === "all" ? null : halls.find((h) => h._id === selectedHallId)),
    [halls, selectedHallId]
  );

  const previousMonth = () => {
    const prev = add(firstDayCurrentMonth, { months: -1 });
    setCurrentMonth(format(prev, "MMM-yyyy"));
  };

  const nextMonth = () => {
    const next = add(firstDayCurrentMonth, { months: 1 });
    setCurrentMonth(format(next, "MMM-yyyy"));
  };

  const getDayIndicators = (dayKey) => {
    const relevantMaint = maintenanceBlocks.filter(
      (m) =>
        (selectedHallId === "all" || m.hallId === selectedHallId) &&
        doDateRangesOverlap(dayKey, dayKey, toDateKey(m.startDate), toDateKey(m.endDate))
    );

    const relevantBookings = bookings.filter((b) => {
      if (isRejectedStatus(b)) return false;
      if (selectedHallId !== "all" && b.bookedHallId !== selectedHallId) return false;
      const r = getBookingDateRange(b);
      return doDateRangesOverlap(dayKey, dayKey, r.start, r.end);
    });

    const hasApproved = relevantBookings.some((b) => !b.isTheatreBooking && isApprovedStatus(b));
    const hasPending = relevantBookings.some((b) => !b.isTheatreBooking && isPendingStatus(b));
    const hasMaint = relevantMaint.length > 0;

    return { relevantMaint, relevantBookings, hasApproved, hasPending, hasMaint };
  };

  // Monthly Occupancy Summary
  const monthSummary = useMemo(() => {
    let openDays = 0;
    let bookedDays = 0;
    let pendingDays = 0;
    let maintDays = 0;
    days.forEach((d) => {
      const info = getDayIndicators(toDateKey(d));
      if (info.hasMaint) maintDays += 1;
      if (info.hasApproved) bookedDays += 1;
      else if (info.hasPending) pendingDays += 1;
      else if (!info.hasMaint) openDays += 1;
    });
    return { openDays, bookedDays, pendingDays, maintDays };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days, selectedHallId, bookings, maintenanceBlocks]);

  const selectedDayInfo = useMemo(
    () => getDayIndicators(selectedDayKey),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedDayKey, selectedHallId, bookings, maintenanceBlocks]
  );

  // Smart Recommender when filtered hall is BOOKED or MAINTENANCE
  const smartRecommendations = useMemo(() => {
    if (!activeHall) return null;
    const status = getDayHallStatus(
      activeHall._id,
      selectedDayKey,
      bookings,
      maintenanceBlocks
    );
    if (status.status !== "BOOKED" && status.status !== "MAINTENANCE") return null;
    return {
      statusInfo: status,
      recs: recommendAlternatives({
        hallId: activeHall._id,
        dateStr: selectedDayKey,
        halls,
        bookings,
        maintenanceBlocks,
      }),
    };
  }, [activeHall, selectedDayKey, halls, bookings, maintenanceBlocks]);

  // Quick list of open halls on selected day when "all" is selected
  const openHallsOnSelectedDay = useMemo(() => {
    if (activeHall) return [];
    return halls.filter(
      (h) =>
        getDayHallStatus(h._id, selectedDayKey, bookings, maintenanceBlocks).status ===
        "AVAILABLE"
    );
  }, [activeHall, halls, selectedDayKey, bookings, maintenanceBlocks]);

  return (
    <div className="min-h-screen text-slate-100">
      {/* Space-Black Glass Header */}
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono-code text-[11px] font-bold uppercase tracking-wider text-slate-200 backdrop-blur-md">
                Live Civic Schedule &amp; Maintenance Transparency
              </span>
              <h1 className="mt-2.5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Hall{" "}
                <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                  Availability
                </span>{" "}
                Calendar
              </h1>
              <p className="mt-1.5 text-sm text-slate-300">
                Inspect real-time bookings, scheduled maintenance blocks, and jump straight into 3D
                seat previews for any open date.
              </p>
            </div>

            {/* Clean Hall Selector Dropdown */}
            <div className="apple-glass-card w-full max-w-md rounded-2xl p-3">
              <label
                htmlFor="calendar-hall-select"
                className="block font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-300"
              >
                Filter by Bengaluru Venue
              </label>
              <select
                id="calendar-hall-select"
                value={selectedHallId}
                onChange={(e) => setSelectedHallId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950/90 px-3.5 py-2.5 text-sm font-bold text-white focus:border-white/40 focus:outline-none"
              >
                <option value="all" className="bg-slate-950 text-white">
                  All {halls.length} Bengaluru Venues
                </option>
                {halls.map((h) => (
                  <option key={h._id} value={h._id} className="bg-slate-950 text-white">
                    {h.name} ({h.pincode || "BLR"} • {h.capacity} seats)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Monthly Occupancy Summary Strip */}
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="apple-glass-card rounded-2xl p-3.5">
              <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Open Days ({format(firstDayCurrentMonth, "MMM")})
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-emerald-400">
                {monthSummary.openDays}
              </p>
            </div>
            <div className="apple-glass-card rounded-2xl p-3.5">
              <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Booked Days
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-rose-400">
                {monthSummary.bookedDays}
              </p>
            </div>
            <div className="apple-glass-card rounded-2xl p-3.5">
              <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Pending Requests
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-slate-200">
                {monthSummary.pendingDays}
              </p>
            </div>
            <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-3.5 backdrop-blur-xl">
              <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Maintenance Days
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-amber-200">
                {monthSummary.maintDays}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Calendar + Day Schedule Grid */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Calendar Matrix */}
          <div className="apple-glass-card rounded-3xl p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-extrabold text-white">
                {format(firstDayCurrentMonth, "MMMM yyyy")}
              </h2>

              <div className="flex items-center gap-3">
                <div className="hidden items-center gap-3 text-[11px] font-semibold text-slate-300 sm:flex">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" /> Free
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-rose-400" /> Booked
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-amber-400" /> Pending/Maint
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={previousMonth}
                    className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-200 transition hover:bg-white/15 hover:text-white"
                    aria-label="Previous month"
                  >
                    <MdChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={nextMonth}
                    className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-200 transition hover:bg-white/15 hover:text-white"
                    aria-label="Next month"
                  >
                    <MdChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-7 text-center text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <div>Sun</div>
              <div>Mon</div>
              <div>Tue</div>
              <div>Wed</div>
              <div>Thu</div>
              <div>Fri</div>
              <div>Sat</div>
            </div>

            <div className="mt-3 grid grid-cols-7 gap-2">
              {days.map((day, dayIdx) => {
                const dayKey = toDateKey(day);
                const { hasApproved, hasPending, hasMaint } = getDayIndicators(dayKey);
                const selected = isEqual(day, selectedDay);
                const todayFlag = isToday(day);

                let cellStyle = "border-white/10 bg-white/[0.04] hover:bg-white/10";
                if (hasMaint) {
                  cellStyle = "border-amber-400/40 bg-amber-500/15 hover:bg-amber-500/25";
                } else if (hasApproved && selectedHallId !== "all") {
                  cellStyle = "border-rose-400/40 bg-rose-500/15 hover:bg-rose-500/25";
                }

                return (
                  <div
                    key={day.toString()}
                    className={`${dayIdx === 0 ? colStartClasses[getDay(day)] : ""}`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      className={`apple-spring flex h-14 w-full flex-col items-center justify-between rounded-xl border p-1.5 ${cellStyle} ${
                        selected ? "ring-2 ring-white/80 bg-white/15" : ""
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          selected
                            ? "bg-white text-slate-950"
                            : todayFlag
                            ? "bg-emerald-500 text-slate-950"
                            : isSameMonth(day, firstDayCurrentMonth)
                            ? "text-white"
                            : "text-slate-500"
                        }`}
                      >
                        {format(day, "d")}
                      </span>

                      <div className="flex items-center gap-1">
                        {hasMaint && (
                          <span className="rounded bg-amber-400 px-1 text-[8px] font-extrabold uppercase text-slate-950">
                            MAINT
                          </span>
                        )}
                        {!hasMaint && !hasApproved && !hasPending && (
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        )}
                        {hasApproved && <span className="h-2 w-2 rounded-full bg-rose-400" />}
                        {hasPending && <span className="h-2 w-2 rounded-full bg-amber-400" />}
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Panel: Day Schedule, Maintenance, Recommender & Quick 3D Book */}
          <div className="space-y-4 lg:col-span-5">
            <div className="apple-glass-card rounded-3xl p-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Selected Date Schedule
                  </p>
                  <h2 className="mt-0.5 font-display text-lg font-extrabold text-white">
                    {formatReadableDate(selectedDayKey)}
                  </h2>
                </div>
                {activeHall && !smartRecommendations && (
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/bookingForm/${activeHall._id}/${encodeURIComponent(
                          activeHall.name
                        )}?date=${selectedDayKey}`
                      )
                    }
                    className="apple-silver-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold"
                  >
                    <MdChair className="h-3.5 w-3.5" /> Book This Date
                  </button>
                )}
              </div>

              {/* Maintenance Blocks */}
              {selectedDayInfo.relevantMaint.length > 0 && (
                <div className="mt-4 space-y-2.5">
                  {selectedDayInfo.relevantMaint.map((m) => (
                    <div
                      key={m._id}
                      className="rounded-2xl border border-amber-400/35 bg-amber-500/15 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-950">
                          <MdBuild className="h-3 w-3" /> Under Maintenance
                        </span>
                        <span className="text-[11px] font-semibold text-amber-200">
                          {m.startDate} → {m.endDate}
                        </span>
                      </div>
                      <p className="mt-2 font-display text-sm font-extrabold text-white">
                        {m.hallName}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-amber-100">
                        Reason: {m.reason}
                      </p>
                      <p className="mt-0.5 text-[11px] text-amber-200/80">Crew: {m.technician}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Smart Alternative Recommender */}
              {smartRecommendations && (
                <SmartRecommenderCard
                  reasonTitle={
                    smartRecommendations.statusInfo.status === "MAINTENANCE"
                      ? `${activeHall.name} is Under Maintenance`
                      : `${activeHall.name} is Already Booked`
                  }
                  reasonDetail={
                    smartRecommendations.statusInfo.status === "MAINTENANCE"
                      ? `Reason: ${smartRecommendations.statusInfo.maintenance.reason}. Choose an open date or matching hall:`
                      : `An approved event already holds this date. Choose an open date or matching hall:`
                  }
                  recommendations={smartRecommendations.recs}
                  onSelectDate={(nextDate) => {
                    const [y, m, d] = nextDate.split("-").map(Number);
                    const nextObj = new Date(y, m - 1, d);
                    setSelectedDay(nextObj);
                    setCurrentMonth(format(nextObj, "MMM-yyyy"));
                  }}
                  onSelectHall={(altHall) =>
                    navigate(
                      `/bookingForm/${altHall._id}/${encodeURIComponent(
                        altHall.name
                      )}?date=${selectedDayKey}`
                    )
                  }
                />
              )}

              {/* Bookings on Selected Day */}
              <div className="mt-4 space-y-3">
                {selectedDayInfo.relevantBookings.map((ev) => {
                  const approved = isApprovedStatus(ev);
                  const isTheatreEv = Boolean(ev.isTheatreBooking);
                  const seatLabels = (ev.selectedSeats || []).map((s) => s.label).join(", ");
                  return (
                    <div
                      key={ev._id}
                      className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                            isTheatreEv
                              ? "border border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
                              : approved
                              ? "border border-rose-400/30 bg-rose-500/20 text-rose-200"
                              : "border border-amber-400/30 bg-amber-500/20 text-amber-200"
                          }`}
                        >
                          {isTheatreEv
                            ? seatLabels
                              ? `Movie Show • Seats: ${seatLabels}`
                              : `Movie Show • ${ev.guestCount || 1} Seat(s)`
                            : approved
                            ? `Booked for ${getBookingPurposeLabel(ev.layoutMode)}`
                            : `Pending • ${getBookingPurposeLabel(ev.layoutMode)}`}
                        </span>
                        <span className="text-[11px] font-semibold capitalize text-slate-400">
                          {isTheatreEv ? ev.showtime || "Showtime" : `${ev.eventDateType} day`}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-base font-extrabold text-white">
                        {ev.eventName}
                      </h3>
                      <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-slate-300">
                        <MdLocationOn className="h-3.5 w-3.5 text-slate-300" />
                        {ev.bookedHallName}
                      </p>
                      {ev.eventDateType === "half" && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-300">
                          <MdSchedule className="h-3.5 w-3.5" />
                          {ev.startTime} – {ev.endTime}
                        </p>
                      )}
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-[11px] font-medium text-slate-400">
                          {ev.organizingClub}
                        </span>
                        <button
                          type="button"
                          onClick={() => navigate(`/bookingsView/${ev._id}`)}
                          className="apple-silver-btn inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold"
                        >
                          {approved && <MdQrCode2 className="h-3.5 w-3.5" />}
                          {approved ? "Gate Pass" : "View"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Open Halls Quick-Book List when viewing All Halls */}
              {!activeHall && openHallsOnSelectedDay.length > 0 && (
                <div className="mt-4 border-t border-white/10 pt-4">
                  <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                    {openHallsOnSelectedDay.length} Open Venues on{" "}
                    {formatReadableDate(selectedDayKey)}
                  </p>
                  <div className="mt-2.5 max-h-60 space-y-2 overflow-y-auto pr-1">
                    {openHallsOnSelectedDay.slice(0, 5).map((h) => (
                      <div
                        key={h._id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-extrabold text-white">
                            {h.name}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {h.pincode} • {h.capacity} chairs
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              `/bookingForm/${h._id}/${encodeURIComponent(
                                h.name
                              )}?date=${selectedDayKey}`
                            )
                          }
                          className="apple-silver-btn inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold"
                        >
                          Book <MdArrowForward className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CalendarView;
