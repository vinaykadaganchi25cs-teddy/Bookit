import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useBookIt } from "../../context/BookItContext";
import { HERO_FRAMES } from "../../data/heroFrames";
import MaintenanceManager from "./MaintenanceManager";
import {
  MdAdd,
  MdBuild,
  MdChair,
  MdDeleteOutline,
  MdDirectionsTransit,
  MdEdit,
  MdGroups,
  MdLocationOn,
  MdSearch,
  MdSolarPower,
} from "react-icons/md";

const CARD_VISUALS = [
  HERO_FRAMES[0] || "/hero-frames/ezgif-frame-001.jpg",
  HERO_FRAMES[Math.floor(HERO_FRAMES.length * 0.35)] || "/hero-frames/ezgif-frame-065.jpg",
  HERO_FRAMES[Math.floor(HERO_FRAMES.length * 0.65)] || "/hero-frames/ezgif-frame-125.jpg",
  HERO_FRAMES[HERO_FRAMES.length - 1] || "/hero-frames/ezgif-frame-190.jpg",
];

const HallsAdmin = () => {
  const { halls, maintenanceBlocks, deleteHall } = useBookIt();
  const navigate = useNavigate();
  const [tab, setTab] = useState("halls");
  const [query, setQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredHalls = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return halls;
    return halls.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        h.location.toLowerCase().includes(q) ||
        (h.pincode || "").includes(q)
    );
  }, [halls, query]);

  return (
    <div className="min-h-screen text-slate-100">
      {/* Space-Black Silver Glass Header */}
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono-code text-[11px] font-bold uppercase tracking-wider text-slate-200 backdrop-blur-md">
                Admin Infrastructure Directory
              </span>
              <h1 className="mt-2.5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Bengaluru Halls &amp;{" "}
                <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                  Maintenance
                </span>
              </h1>
              <p className="mt-1.5 text-sm text-slate-300">
                Manage all {halls.length} Bengaluru venues, edit capacities &amp; solar telemetry,
                or schedule maintenance windows.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 p-1 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setTab("halls")}
                  className={`rounded-lg px-4 py-2 text-xs font-extrabold transition ${
                    tab === "halls"
                      ? "apple-silver-btn"
                      : "text-slate-200 hover:text-white"
                  }`}
                >
                  Halls Directory ({halls.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab("maintenance")}
                  className={`inline-flex items-center gap-1 rounded-lg px-4 py-2 text-xs font-extrabold transition ${
                    tab === "maintenance"
                      ? "bg-amber-400 text-slate-950"
                      : "text-slate-200 hover:text-white"
                  }`}
                >
                  <MdBuild className="h-3.5 w-3.5" /> Maintenance ({maintenanceBlocks.length})
                </button>
              </div>

              <Link
                to="/hallForm"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-sm transition hover:bg-emerald-300"
              >
                <MdAdd className="h-4 w-4" /> Add Community Hall
              </Link>
            </div>
          </div>

          {tab === "halls" && (
            <div className="relative mt-6 max-w-md">
              <MdSearch className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by hall name, ward, or pin code..."
                className="w-full rounded-xl border border-white/15 bg-white/10 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-400 focus:border-white/40 focus:outline-none"
              />
            </div>
          )}
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {tab === "maintenance" ? (
          <MaintenanceManager />
        ) : (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
            {filteredHalls.map((hall, idx) => {
              const hallMaint = maintenanceBlocks.filter((m) => m.hallId === hall._id);
              const visualImg = CARD_VISUALS[idx % CARD_VISUALS.length];

              return (
                <div
                  key={hall._id}
                  className="apple-glass-card apple-spring flex flex-col justify-between overflow-hidden rounded-3xl"
                >
                  <div>
                    <div className="relative h-40 w-full overflow-hidden bg-slate-900">
                      <img
                        src={visualImg}
                        alt={hall.name}
                        className="h-full w-full object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/20"
                      />
                      <div className="absolute inset-x-4 top-3.5 flex items-center justify-between gap-2">
                        <span className="rounded-full border border-white/20 bg-slate-950/70 px-3 py-1 font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-200">
                          {hall.ward || "Bengaluru Ward"} • {hall.pincode || "560001"}
                        </span>
                        <span className="rounded-full bg-emerald-400/90 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-950">
                          SDG {hall.sdgRating || 92}/100
                        </span>
                      </div>
                      <div className="absolute inset-x-4 bottom-3.5">
                        <h2 className="font-display text-xl font-extrabold text-white">
                          {hall.name}
                        </h2>
                      </div>
                    </div>

                    <div className="p-6">
                      <p className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                        <MdLocationOn className="h-4 w-4 text-slate-300" />
                        {hall.location}
                      </p>
                      <p className="mt-2 text-sm text-slate-300">{hall.description}</p>

                      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-bold text-slate-200">
                        <span className="inline-flex items-center gap-1">
                          <MdGroups className="h-4 w-4 text-slate-400" /> {hall.capacity} Chairs
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 ${
                            Number(hall.solarCapacityKw) > 0 ? "text-emerald-400" : "text-slate-300"
                          }`}
                        >
                          <MdSolarPower className="h-4 w-4" />
                          {Number(hall.solarCapacityKw) > 0
                            ? `${hall.solarCapacityKw} kW Solar`
                            : hall.energyProfile || "BESCOM Grid"}
                        </span>
                        {hall.nearestMetro && (
                          <span className="inline-flex items-center gap-1 text-slate-300">
                            <MdDirectionsTransit className="h-4 w-4 text-emerald-400" />{" "}
                            {hall.nearestMetro}
                          </span>
                        )}
                      </div>

                      {hallMaint.length > 0 && (
                        <div className="mt-3 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200">
                          {hallMaint.length} Maintenance Block(s) — {hallMaint[0].reason}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-white/10 bg-white/[0.03] px-6 py-4">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/bookingForm/${hall._id}/${encodeURIComponent(hall.name)}`)
                      }
                      className="apple-silver-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold"
                    >
                      <MdChair className="h-3.5 w-3.5" /> Inspect 3D
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/halls/${hall._id}/${encodeURIComponent(hall.name)}`)
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20"
                    >
                      <MdEdit className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(hall)}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-400/30 bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-200 hover:bg-rose-500/25"
                    >
                      <MdDeleteOutline className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
          <div className="apple-glass-card w-full max-w-md rounded-3xl p-6 shadow-2xl">
            <h3 className="font-display text-lg font-extrabold text-white">
              Delete {deleteTarget.name}?
            </h3>
            <p className="mt-1 text-xs text-slate-300">
              This removes the hall from the active Bengaluru directory.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!(await deleteHall(deleteTarget._id)).ok) return;
                  setDeleteTarget(null);
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
              >
                Delete Hall
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HallsAdmin;
