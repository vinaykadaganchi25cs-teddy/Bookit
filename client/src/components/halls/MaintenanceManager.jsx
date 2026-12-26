import React, { useState } from "react";
import { useBookIt } from "../../context/BookItContext";
import { formatReadableDate, toDateKey } from "../../utils/bookingLogic";
import { MdBuild, MdDeleteOutline, MdEngineering } from "react-icons/md";

const MaintenanceManager = () => {
  const { halls, maintenanceBlocks, addMaintenanceBlock, removeMaintenanceBlock } =
    useBookIt();

  const todayKey = toDateKey(new Date());
  const [form, setForm] = useState({
    hallId: halls[0]?._id || "",
    startDate: todayKey,
    endDate: todayKey,
    reason: "",
    technician: "BESCOM & Civic HVAC Team",
  });
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    const res = await addMaintenanceBlock(form);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setForm((prev) => ({ ...prev, reason: "" }));
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Add Maintenance Window Form */}
      <div className="apple-glass-card rounded-2xl p-6 lg:col-span-5">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/20 text-amber-300">
            <MdBuild className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-extrabold text-white">
              Schedule Maintenance Block
            </h2>
            <p className="text-xs text-slate-400">
              Blocked dates automatically disable customer booking &amp; show on calendar.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              Community Hall *
            </label>
            <select
              value={form.hallId}
              onChange={(e) => setForm({ ...form, hallId: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-sm font-semibold text-white focus:border-amber-400 focus:outline-none"
            >
              {halls.map((h) => (
                <option key={h._id} value={h._id} className="bg-slate-950 text-white">
                  {h.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Start Date *
              </label>
              <input
                type="date"
                value={form.startDate}
                min={todayKey}
                onChange={(e) =>
                  setForm({
                    ...form,
                    startDate: e.target.value,
                    endDate: form.endDate < e.target.value ? e.target.value : form.endDate,
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm font-semibold text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                End Date *
              </label>
              <input
                type="date"
                value={form.endDate}
                min={form.startDate || todayKey}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm font-semibold text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              Maintenance Reason *
            </label>
            <input
              type="text"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="e.g., AC & Electrical Servicing"
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              Assigned Engineering Team
            </label>
            <input
              type="text"
              value={form.technician}
              onChange={(e) => setForm({ ...form, technician: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-200">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-300"
          >
            Block Dates for Maintenance
          </button>
        </form>
      </div>

      {/* Active Maintenance Windows List */}
      <div className="apple-glass-card rounded-2xl p-6 lg:col-span-7">
        <h2 className="font-display text-lg font-extrabold text-white">
          Active &amp; Upcoming Maintenance Schedule ({maintenanceBlocks.length})
        </h2>
        <p className="mt-0.5 text-xs text-slate-400">
          Customers see an &quot;Under Maintenance&quot; badge + reason and receive smart
          alternative hall suggestions.
        </p>

        <div className="mt-4 space-y-3">
          {maintenanceBlocks.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-8 text-center text-sm font-semibold text-slate-400">
              No active maintenance blocks scheduled.
            </div>
          ) : (
            maintenanceBlocks.map((block) => (
              <div
                key={block._id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-950">
                      <MdBuild className="h-3 w-3" /> Under Maintenance
                    </span>
                    <span className="text-xs font-bold text-amber-200">
                      {formatReadableDate(block.startDate)}
                      {block.endDate && block.endDate !== block.startDate
                        ? ` → ${formatReadableDate(block.endDate)}`
                        : ""}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-extrabold text-white">
                    {block.hallName}
                  </h3>
                  <p className="text-xs font-semibold text-amber-100">
                    Reason: {block.reason}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-300">
                    <MdEngineering className="h-3.5 w-3.5" /> {block.technician}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeMaintenanceBlock(block._id)}
                  className="inline-flex items-center gap-1 self-start rounded-xl border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-200 transition hover:bg-rose-500/25 sm:self-center"
                >
                  <MdDeleteOutline className="h-4 w-4" /> Clear Block
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MaintenanceManager;
