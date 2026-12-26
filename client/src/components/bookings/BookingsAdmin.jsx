import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useBookIt } from "../../context/BookItContext";
import {
  findApprovedBookingConflicts,
  findCompetingPendingRequests,
  findMaintenanceConflicts,
  formatReadableDate,
  getBookingDateRange,
  isApprovedStatus,
  isPendingStatus,
  isRejectedStatus,
} from "../../utils/bookingLogic";
import {
  MdBuild,
  MdCheckCircle,
  MdClose,
  MdQrCode2,
  MdVisibility,
  MdWarningAmber,
} from "react-icons/md";

const BookingsAdmin = () => {
  const navigate = useNavigate();
  const { bookings, maintenanceBlocks, approveBooking, rejectBooking } = useBookIt();

  const [filterValue, setFilterValue] = useState("PENDING");
  const [rejectModalBooking, setRejectModalBooking] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [lastConflictError, setLastConflictError] = useState("");

  const enrichedBookings = useMemo(() => {
    return bookings
      .map((b) => {
        const competing = findCompetingPendingRequests(b, bookings);
        const range = getBookingDateRange(b);
        const maint = isPendingStatus(b)
          ? findMaintenanceConflicts(b.bookedHallId, range.start, range.end, maintenanceBlocks)
          : [];
        const approvedClashes = isPendingStatus(b)
          ? findApprovedBookingConflicts(b, bookings, b._id)
          : [];

        return {
          ...b,
          competingCount: competing.length,
          hasMaintConflict: maint.length > 0,
          maintReason: maint[0]?.reason,
          hasApprovedClash: approvedClashes.length > 0,
          clashEventName: approvedClashes[0]?.eventName,
        };
      })
      .sort((a, b) => {
        const aDate = a.eventStartDate || a.eventDate || "";
        const bDate = b.eventStartDate || b.eventDate || "";
        return aDate.localeCompare(bDate);
      });
  }, [bookings, maintenanceBlocks]);

  const filteredBookings = useMemo(() => {
    return enrichedBookings.filter((b) => {
      if (filterValue === "PENDING") return isPendingStatus(b);
      if (filterValue === "COMPETING") return isPendingStatus(b) && b.competingCount > 0;
      if (filterValue === "APPROVED") return isApprovedStatus(b);
      if (filterValue === "REJECTED") return isRejectedStatus(b);
      return true;
    });
  }, [enrichedBookings, filterValue]);

  const counts = useMemo(() => {
    return {
      all: enrichedBookings.length,
      pending: enrichedBookings.filter(isPendingStatus).length,
      competing: enrichedBookings.filter((b) => isPendingStatus(b) && b.competingCount > 0)
        .length,
      approved: enrichedBookings.filter(isApprovedStatus).length,
      rejected: enrichedBookings.filter(isRejectedStatus).length,
    };
  }, [enrichedBookings]);

  const handleApprove = async (bookingId) => {
    setLastConflictError("");
    const result = await approveBooking(bookingId);
    if (!result.ok) {
      setLastConflictError(result.error);
    }
  };

  const handleRejectConfirm = async () => {
    if (!rejectModalBooking) return;
    const res = await rejectBooking(rejectModalBooking._id, rejectionReason);
    if (res.ok) {
      setRejectModalBooking(null);
      setRejectionReason("");
    }
  };

  return (
    <div>
      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: "PENDING", label: `Pending Queue (${counts.pending})` },
          { key: "COMPETING", label: `Competing Requests (${counts.competing})` },
          { key: "APPROVED", label: `Approved (${counts.approved})` },
          { key: "REJECTED", label: `Rejected (${counts.rejected})` },
          { key: "ALL", label: `All (${counts.all})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilterValue(tab.key)}
            className={`apple-spring rounded-full px-4 py-2 text-xs font-bold ${
              filterValue === tab.key
                ? tab.key === "COMPETING"
                  ? "bg-amber-400 text-slate-950 shadow-sm"
                  : "apple-silver-btn"
                : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Double-Check Conflict Prevention Alert Banner */}
      {lastConflictError && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-rose-400/35 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200 backdrop-blur-md">
          <span className="flex items-center gap-2">
            <MdWarningAmber className="h-5 w-5 shrink-0 text-rose-400" />
            {lastConflictError}
          </span>
          <button
            type="button"
            onClick={() => setLastConflictError("")}
            className="rounded-lg p-1 hover:bg-rose-500/20"
          >
            <MdClose className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Table Container */}
      <div className="apple-glass-card mt-5 overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/10 text-left text-sm">
            <thead className="bg-white/[0.04] font-mono-code text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-4">Event &amp; Organizer</th>
                <th className="px-5 py-4">Community Hall</th>
                <th className="px-5 py-4">Date &amp; Slot</th>
                <th className="px-5 py-4">Status &amp; Conflict Guard</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-12 text-center text-sm font-semibold text-slate-400"
                  >
                    No booking requests match this filter.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => {
                  const approved = isApprovedStatus(booking);
                  const pending = isPendingStatus(booking);

                  return (
                    <tr key={booking._id} className="transition hover:bg-white/[0.04]">
                      <td className="px-5 py-4">
                        <p className="font-display font-extrabold text-white">
                          {booking.eventName}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-300">
                          {booking.eventManager} • {booking.organizingClub}
                        </p>
                        <p className="mt-0.5 text-[11px] font-semibold text-slate-400">
                          {booking.guestCount || 200} guests •{" "}
                          <span className="capitalize">{booking.layoutMode || "theater"}</span>
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-100">{booking.bookedHallName}</p>
                        <p className="text-xs text-slate-400">{booking.phoneNumber}</p>
                      </td>

                      <td className="px-5 py-4">
                        {booking.eventDateType === "multiple" ? (
                          <p className="text-xs font-bold text-slate-100">
                            {formatReadableDate(booking.eventStartDate)}
                            <br />→ {formatReadableDate(booking.eventEndDate)}
                          </p>
                        ) : (
                          <p className="text-xs font-bold text-slate-100">
                            {formatReadableDate(booking.eventDate)}
                          </p>
                        )}
                        <p className="mt-0.5 text-[11px] capitalize text-slate-400">
                          {booking.eventDateType === "half"
                            ? `Half Day (${booking.startTime} – ${booking.endTime})`
                            : `${booking.eventDateType} Day`}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-col items-start gap-1.5">
                          {approved && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                              <MdCheckCircle className="h-3.5 w-3.5" /> Approved
                            </span>
                          )}
                          {pending && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-200">
                              Pending Review
                            </span>
                          )}
                          {isRejectedStatus(booking) && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/30 bg-rose-500/15 px-2.5 py-0.5 text-xs font-bold text-rose-300">
                              Rejected
                            </span>
                          )}

                          {pending && booking.competingCount > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-200">
                              <MdWarningAmber className="h-3.5 w-3.5 text-amber-300" />
                              Competing Request ({booking.competingCount} overlap)
                            </span>
                          )}

                          {pending && booking.hasApprovedClash && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/40 bg-rose-500/20 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-200">
                              <MdWarningAmber className="h-3.5 w-3.5" />
                              Clashes w/ &quot;{booking.clashEventName}&quot;
                            </span>
                          )}

                          {pending && booking.hasMaintConflict && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-200">
                              <MdBuild className="h-3.5 w-3.5" />
                              Maint: {booking.maintReason}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="flex flex-wrap justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => navigate(`/bookingsView/${booking._id}`)}
                            className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/20"
                          >
                            {approved ? (
                              <>
                                <MdQrCode2 className="h-4 w-4 text-emerald-400" /> Gate Pass
                              </>
                            ) : (
                              <>
                                <MdVisibility className="h-4 w-4" /> View
                              </>
                            )}
                          </button>

                          {!approved && (
                            <button
                              type="button"
                              onClick={() => handleApprove(booking._id)}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
                            >
                              Approve
                            </button>
                          )}

                          {!isRejectedStatus(booking) && (
                            <button
                              type="button"
                              onClick={() => {
                                setRejectModalBooking(booking);
                                setRejectionReason("");
                              }}
                              className="inline-flex items-center gap-1 rounded-xl border border-rose-400/35 bg-rose-500/20 px-3.5 py-1.5 text-xs font-bold text-rose-200 transition hover:bg-rose-500/30"
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rejection Reason Modal */}
      {rejectModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
          <div className="apple-glass-card w-full max-w-md rounded-3xl p-6 shadow-2xl">
            <h3 className="font-display text-lg font-extrabold text-white">
              Reject Booking Request
            </h3>
            <p className="mt-1 text-xs text-slate-300">
              Event: <strong className="text-white">{rejectModalBooking.eventName}</strong> (
              {rejectModalBooking.bookedHallName})
            </p>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter transparent civic reason (e.g., Slot assigned to competing community event)"
              className="mt-4 w-full rounded-xl border border-white/15 bg-white/5 p-3 text-sm text-white placeholder-slate-400 focus:border-rose-400 focus:outline-none"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModalBooking(null)}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRejectConfirm}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingsAdmin;
