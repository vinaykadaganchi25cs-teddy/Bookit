import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useBookIt } from "../../context/BookItContext";
import {
  calculateSdgScore,
  findCompetingPendingRequests,
  formatReadableDate,
  isApprovedStatus,
  isPendingStatus,
  isRejectedStatus,
  toDateKey,
} from "../../utils/bookingLogic";
import {
  MdAdd,
  MdArrowForward,
  MdCalendarToday,
  MdChair,
  MdCheckCircle,
  MdEco,
  MdLocationOn,
  MdQrCode2,
  MdSwapHoriz,
  MdVisibility,
  MdWarningAmber,
} from "react-icons/md";

const getCountdownLabel = (dateStr) => {
  const targetKey = toDateKey(dateStr);
  const todayKey = toDateKey(new Date());
  if (!targetKey || !todayKey) return null;
  const diffMs = new Date(`${targetKey}T12:00:00`) - new Date(`${todayKey}T12:00:00`);
  const days = Math.round(diffMs / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days > 1) return `In ${days} days`;
  return `${Math.abs(days)}d ago`;
};

const BookingsFaculty = () => {
  const { bookings, currentUser } = useBookIt();
  const [filterValue, setFilterValue] = useState("ALL");
  const navigate = useNavigate();

  const myBookings = useMemo(() => {
    return bookings
      .filter((b) => b.email === currentUser.email || b.userId === currentUser._id)
      .sort((a, b) =>
        (a.eventStartDate || a.eventDate).localeCompare(b.eventStartDate || b.eventDate)
      );
  }, [bookings, currentUser]);

  const stats = useMemo(() => {
    const approved = myBookings.filter(isApprovedStatus);
    const pending = myBookings.filter(isPendingStatus);
    const competing = pending.filter(
      (b) => findCompetingPendingRequests(b, bookings).length > 0
    );
    const avgSdg =
      approved.length > 0
        ? Math.round(
            approved.reduce((acc, b) => acc + calculateSdgScore(b.sustainability), 0) /
              approved.length
          )
        : 95;
    return {
      total: myBookings.length,
      approved: approved.length,
      pending: pending.length,
      competing: competing.length,
      avgSdg,
    };
  }, [myBookings, bookings]);

  const filtered = useMemo(() => {
    return myBookings.filter((b) => {
      if (filterValue === "PENDING") return isPendingStatus(b);
      if (filterValue === "APPROVED") return isApprovedStatus(b);
      if (filterValue === "REJECTED") return isRejectedStatus(b);
      return true;
    });
  }, [myBookings, filterValue]);

  return (
    <div className="min-h-screen text-slate-100">
      {/* Space-Black Silver Glass Header */}
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono-code text-[11px] font-bold uppercase tracking-wider text-slate-200 backdrop-blur-md">
                Citizen Organizer Portal
              </span>
              <h1 className="mt-2.5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                My Reservations &amp;{" "}
                <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                  QR Gate Passes
                </span>
              </h1>
              <p className="mt-1.5 text-sm text-slate-300">
                Manage hall requests, monitor competing queue alerts, and download verified entry
                passes.
              </p>
            </div>

            <Link
              to="/halls"
              className="apple-silver-btn inline-flex items-center gap-2 self-start rounded-xl px-5 py-3 text-xs font-extrabold md:self-auto"
            >
              <MdAdd className="h-4 w-4" /> New Hall Request
            </Link>
          </div>

          {/* Summary KPI Strip */}
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="apple-glass-card rounded-2xl p-4">
              <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                QR Passes Ready
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-emerald-400">
                {stats.approved}
              </p>
            </div>
            <div className="apple-glass-card rounded-2xl p-4">
              <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Pending Review
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-white">
                {stats.pending}
              </p>
            </div>
            <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 backdrop-blur-xl">
              <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Competing Alerts
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-amber-200">
                {stats.competing}
              </p>
            </div>
            <div className="apple-glass-card rounded-2xl p-4">
              <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Your SDG 11 Avg
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-slate-200">
                {stats.avgSdg}/100
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Ticket Cards List */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: "ALL", label: `All (${myBookings.length})` },
            { key: "APPROVED", label: `Approved & QR Ready (${stats.approved})` },
            { key: "PENDING", label: `Pending (${stats.pending})` },
            { key: "REJECTED", label: "Rejected" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilterValue(tab.key)}
              className={`apple-spring rounded-full px-4 py-2 text-xs font-bold ${
                filterValue === tab.key
                  ? "apple-silver-btn"
                  : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-5">
          {filtered.length === 0 ? (
            <div className="apple-glass-card rounded-3xl p-12 text-center">
              <p className="font-display text-lg font-extrabold text-white">
                No reservations in this view.
              </p>
              <Link
                to="/halls"
                className="apple-silver-btn mt-4 inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold"
              >
                Explore Bengaluru Halls <MdArrowForward className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            filtered.map((booking) => {
              const approved = isApprovedStatus(booking);
              const pending = isPendingStatus(booking);
              const competing = pending
                ? findCompetingPendingRequests(booking, bookings)
                : [];
              const primaryDate = booking.eventStartDate || booking.eventDate;
              const countdown = getCountdownLabel(primaryDate);
              const sdgScore = calculateSdgScore(booking.sustainability);

              return (
                <div
                  key={booking._id}
                  className="apple-glass-card apple-spring flex flex-col overflow-hidden rounded-3xl lg:flex-row"
                >
                  {/* Left Ticket Body */}
                  <div className="flex-1 p-6">
                    <div className="flex flex-wrap items-center gap-2">
                      {approved && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-300">
                          <MdCheckCircle className="h-3.5 w-3.5" /> Approved •{" "}
                          <span className="font-mono-code">{booking.gatePassCode}</span>
                        </span>
                      )}
                      {pending && (
                        <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-200">
                          Pending Admin Review
                        </span>
                      )}
                      {isRejectedStatus(booking) && (
                        <span className="rounded-full border border-rose-400/30 bg-rose-500/15 px-3 py-1 text-xs font-extrabold text-rose-300">
                          Rejected
                        </span>
                      )}
                      {countdown && (
                        <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 font-mono-code text-[11px] font-bold text-slate-200">
                          {countdown}
                        </span>
                      )}
                      {booking.paymentId && (
                        <span className="rounded-full border border-blue-400/35 bg-blue-500/15 px-2.5 py-1 font-mono-code text-[11px] font-bold text-blue-200">
                          Paid ₹{Number(booking.paymentAmount || booking.ticketTotal || 0).toLocaleString("en-IN")} • {booking.paymentId}
                        </span>
                      )}
                      {competing.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/20 px-3 py-1 text-[11px] font-extrabold text-amber-200">
                          <MdWarningAmber className="h-3.5 w-3.5" /> Competing Request (
                          {competing.length} overlap)
                        </span>
                      )}
                    </div>

                    <h2 className="mt-3 font-display text-xl font-extrabold text-white">
                      {booking.eventName}
                    </h2>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-semibold text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <MdLocationOn className="h-4 w-4 text-slate-300" />
                        {booking.bookedHallName}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MdCalendarToday className="h-3.5 w-3.5 text-slate-400" />
                        {booking.eventDateType === "multiple"
                          ? `${formatReadableDate(booking.eventStartDate)} → ${formatReadableDate(
                              booking.eventEndDate
                            )}`
                          : formatReadableDate(booking.eventDate)}
                      </span>
                      <span className="inline-flex items-center gap-1 capitalize">
                        <MdChair className="h-4 w-4 text-slate-400" />
                        {booking.isTheatreBooking
                          ? `${booking.showtime || "Movie Show"} • ${
                              (booking.selectedSeats || []).length > 0
                                ? `Seats: ${booking.selectedSeats.map((s) => s.label).join(", ")}`
                                : `${booking.guestCount || 1} Seat(s)`
                            }`
                          : `${booking.guestCount || 200} guests • ${booking.layoutMode || "theater"}`}
                      </span>
                    </div>

                    {booking.rejectionReason && (
                      <p className="mt-3 rounded-xl border border-rose-400/30 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200">
                        Reason: {booking.rejectionReason}
                      </p>
                    )}

                    {competing.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-100">
                        <span>
                          Another organizer also requested this slot. You can browse open halls as a
                          backup.
                        </span>
                        <button
                          type="button"
                          onClick={() => navigate("/halls")}
                          className="inline-flex items-center gap-1 font-extrabold text-amber-200 underline hover:text-white"
                        >
                          <MdSwapHoriz className="h-4 w-4" /> Find Alternative Hall
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Right Perforated Boarding-Pass Stub */}
                  <div className="flex flex-row items-center justify-between gap-4 border-t border-dashed border-white/15 bg-white/[0.03] p-5 lg:w-64 lg:flex-col lg:justify-center lg:border-l lg:border-t-0">
                    {approved ? (
                      <>
                        <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                          <MdEco className="h-4 w-4" /> SDG Score: {sdgScore}/100
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate(`/bookingsView/${booking._id}`)}
                          className="apple-silver-btn inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-extrabold lg:w-full"
                        >
                          <MdQrCode2 className="h-4 w-4" /> QR Gate Pass
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => navigate(`/bookingsView/${booking._id}`)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20 lg:w-full"
                      >
                        <MdVisibility className="h-4 w-4" /> View Status
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
};

export default BookingsFaculty;
