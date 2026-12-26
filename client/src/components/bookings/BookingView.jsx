import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useBookIt } from "../../context/BookItContext";
import {
  findCompetingPendingRequests,
  formatReadableDate,
  isApprovedStatus,
  isPendingStatus,
  isRejectedStatus,
} from "../../utils/bookingLogic";
import GatePassSlip from "./GatePassSlip";
import Hall3DExplorer from "../halls/Hall3DExplorer";
import {
  MdArrowBack,
  MdCheckCircle,
  MdWarningAmber,
} from "react-icons/md";

const BookingView = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { bookings, halls, role, approveBooking, rejectBooking } = useBookIt();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [conflictMsg, setConflictMsg] = useState("");

  const booking = useMemo(
    () => bookings.find((b) => b._id === bookingId),
    [bookings, bookingId]
  );

  const hallObj = useMemo(
    () =>
      halls.find((h) => h._id === booking?.bookedHallId) ||
      booking?.bookedHall || {
        _id: booking?.bookedHallId,
        name: booking?.bookedHallName,
        capacity: 500,
        solarCapacityKw: 30,
      },
    [halls, booking]
  );

  if (!booking || (role !== "admin" && !booking.userId)) {
    return (
      <div className="min-h-screen py-16 text-center text-slate-100">
        <h2 className="font-display text-2xl font-extrabold text-white">
          Booking record not found
        </h2>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="apple-silver-btn mt-4 rounded-xl px-5 py-2.5 text-xs font-bold"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const approved = isApprovedStatus(booking);
  const pending = isPendingStatus(booking);
  const rejected = isRejectedStatus(booking);
  const competing = pending ? findCompetingPendingRequests(booking, bookings) : [];

  const handleApprove = async () => {
    setConflictMsg("");
    const res = await approveBooking(booking._id);
    if (!res.ok) setConflictMsg(res.error);
  };

  const handleReject = async () => {
    const res = await rejectBooking(booking._id, rejectionReason);
    if (res.ok) {
      setRejectOpen(false);
      setRejectionReason("");
    }
  };

  return (
    <div className="min-h-screen py-8 text-slate-100">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="no-print mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white"
        >
          <MdArrowBack className="h-4 w-4" /> Back
        </button>

        {/* Summary Header Card */}
        <div className="apple-glass-card rounded-2xl p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {approved && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
                    <MdCheckCircle className="h-4 w-4" /> Approved • Gate Pass Issued
                  </span>
                )}
                {pending && (
                  <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-200">
                    Pending Admin Review
                  </span>
                )}
                {rejected && (
                  <span className="rounded-full border border-rose-400/30 bg-rose-500/15 px-3 py-1 text-xs font-bold text-rose-300">
                    Rejected
                  </span>
                )}
                {competing.length > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-200">
                    <MdWarningAmber className="h-4 w-4" /> Competing Request ({competing.length}{" "}
                    overlap)
                  </span>
                )}
              </div>

              <h1 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
                {booking.eventName}
              </h1>
              <p className="mt-1 text-sm font-semibold text-slate-300">
                {booking.bookedHallName} •{" "}
                {booking.eventDateType === "multiple"
                  ? `${formatReadableDate(booking.eventStartDate)} → ${formatReadableDate(
                      booking.eventEndDate
                    )}`
                  : formatReadableDate(booking.eventDate)}
                {booking.eventDateType === "half" && ` (${booking.startTime} – ${booking.endTime})`}
              </p>
            </div>

            {role === "admin" && (
              <div className="no-print flex items-center gap-2">
                {!approved && (
                  <button
                    type="button"
                    onClick={handleApprove}
                    className="rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    Approve Request
                  </button>
                )}
                {!rejected && (
                  <button
                    type="button"
                    onClick={() => setRejectOpen(true)}
                    className="rounded-xl border border-rose-400/40 bg-rose-500/20 px-4 py-2.5 text-xs font-bold text-rose-200 hover:bg-rose-500/30"
                  >
                    Reject
                  </button>
                )}
              </div>
            )}
          </div>

          {conflictMsg && (
            <div className="mt-4 rounded-xl border border-rose-400/30 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200">
              {conflictMsg}
            </div>
          )}

          {booking.rejectionReason && (
            <div className="mt-4 rounded-xl border border-rose-400/30 bg-rose-500/15 px-4 py-3 text-xs font-semibold text-rose-200">
              <strong>Rejection Reason:</strong> {booking.rejectionReason}
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-white/10 pt-5 text-xs sm:grid-cols-3">
            <div>
              <p className="font-bold uppercase tracking-wider text-slate-400">Coordinator</p>
              <p className="mt-0.5 font-bold text-white">{booking.eventManager}</p>
              <p className="text-slate-400">{booking.phoneNumber}</p>
            </div>
            <div>
              <p className="font-bold uppercase tracking-wider text-slate-400">Organizing Group</p>
              <p className="mt-0.5 font-bold text-white">{booking.organizingClub}</p>
              <p className="text-slate-400">{booking.institution}</p>
            </div>
            <div>
              <p className="font-bold uppercase tracking-wider text-slate-400">
                {booking.isTheatreBooking ? "Movie Ticket Details" : "Layout Plan"}
              </p>
              <p className="mt-0.5 font-bold capitalize text-white">
                {booking.isTheatreBooking
                  ? `${booking.movieTitle || "Screening"} • ${booking.showtime || ""}`
                  : `${booking.layoutMode || "theater"} Seating`}
              </p>
              <p className="text-slate-300">
                {booking.isTheatreBooking && (booking.selectedSeats || []).length > 0
                  ? `Seats: ${booking.selectedSeats.map((s) => s.label).join(", ")}${
                      booking.snackCombo ? " • +Popcorn & Coke" : ""
                    }`
                  : `${booking.guestCount || 200} expected guests`}
              </p>
            </div>
          </div>
        </div>

        {/* Approved: Verifiable QR Gate Pass & SDG 11 Sustainability Tracker */}
        {approved && <GatePassSlip booking={booking} />}

        {/* Interactive 3D Planned Layout Preview */}
        <div className="no-print mt-6">
          <Hall3DExplorer
            embedded
            readOnly
            hall={hallObj}
            guestCount={booking.guestCount || 200}
            layoutMode={booking.layoutMode || "theater"}
            selectedSeats={booking.selectedSeats || []}
          />
        </div>
      </div>

      {rejectOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
          <div className="apple-glass-card w-full max-w-md rounded-2xl p-6 shadow-xl">
            <h3 className="font-display text-lg font-extrabold text-white">
              Reject Booking Request
            </h3>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter reason for rejection..."
              className="mt-3 w-full rounded-xl border border-white/15 bg-white/5 p-3 text-sm text-white placeholder-slate-400 focus:border-white/40 focus:outline-none"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectOpen(false)}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReject}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingView;
