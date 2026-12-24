import React from "react";
import {
  MdAutoAwesome,
  MdCalendarToday,
  MdCheckCircle,
  MdSwapHoriz,
} from "react-icons/md";
import { formatReadableDate } from "../../utils/bookingLogic";

const SmartRecommenderCard = ({
  reasonTitle,
  reasonDetail,
  recommendations,
  onSelectDate,
  onSelectHall,
}) => {
  if (!recommendations) return null;
  const { nextAvailableDate, matchingHalls } = recommendations;
  const topHalls = (matchingHalls || []).slice(0, 2);

  return (
    <div className="mt-4 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 backdrop-blur-md">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-slate-950 shadow-sm">
          <MdAutoAwesome className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-amber-400/30 bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-200">
              Smart Slot &amp; Hall Recommender
            </span>
          </div>
          <h4 className="mt-1 font-display text-sm font-extrabold text-white">
            {reasonTitle}
          </h4>
          {reasonDetail && (
            <p className="mt-0.5 text-xs font-medium text-slate-300">{reasonDetail}</p>
          )}

          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {/* Option 1: Next Available Date for same hall */}
            {nextAvailableDate && (
              <div className="flex flex-col justify-between rounded-xl border border-emerald-400/30 bg-white/[0.06] p-3">
                <div>
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    <MdCalendarToday className="h-3.5 w-3.5" /> Next Free Date (Same Hall)
                  </p>
                  <p className="mt-1 font-display text-sm font-extrabold text-white">
                    {formatReadableDate(nextAvailableDate)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    100% conflict-free &amp; maintenance-clear
                  </p>
                </div>
                {onSelectDate && (
                  <button
                    type="button"
                    onClick={() => onSelectDate(nextAvailableDate)}
                    className="mt-2.5 inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
                  >
                    <MdCheckCircle className="h-3.5 w-3.5" /> Use This Date
                  </button>
                )}
              </div>
            )}

            {/* Option 2: Matching Alternative Hall(s) on the SAME date */}
            {topHalls.length > 0 ? (
              topHalls.map(({ hall, sharedAmenities, dayStatus }) => (
                <div
                  key={hall._id}
                  className="flex flex-col justify-between rounded-xl border border-emerald-400/30 bg-white/[0.06] p-3"
                >
                  <div>
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                      <MdSwapHoriz className="h-3.5 w-3.5" />{" "}
                      {dayStatus === "AVAILABLE" ? "Available Same Day" : "Open for Request"}
                    </p>
                    <p className="mt-1 font-display text-sm font-extrabold text-white">
                      {hall.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-300">
                      Capacity: <span className="font-bold text-white">{hall.capacity}</span> •{" "}
                      {hall.ward || hall.location}
                    </p>
                    {sharedAmenities.length > 0 && (
                      <p className="mt-1 text-[10px] font-semibold text-emerald-300">
                        Matching: {sharedAmenities.slice(0, 3).join(", ")}
                      </p>
                    )}
                  </div>
                  {onSelectHall && (
                    <button
                      type="button"
                      onClick={() => onSelectHall(hall)}
                      className="apple-silver-btn mt-2.5 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold"
                    >
                      <MdSwapHoriz className="h-3.5 w-3.5" /> Switch to This Hall
                    </button>
                  )}
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-xs text-slate-300">
                All other Bengaluru halls are also busy on this date — try the recommended next free date.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartRecommenderCard;
