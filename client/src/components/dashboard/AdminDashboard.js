import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useBookIt } from "../../context/BookItContext";
import BookingsAdmin from "../bookings/BookingsAdmin";
import MaintenanceManager from "../halls/MaintenanceManager";
import {
  MdAdminPanelSettings,
  MdBuild,
  MdEco,
  MdFactCheck,
  MdLocationCity,
  MdWarningAmber,
} from "react-icons/md";

const AdminDashboard = () => {
  const { sdgMetrics, currentUser } = useBookIt();
  const [activeTab, setActiveTab] = useState("queue");

  return (
    <div className="min-h-screen text-slate-100">
      {/* Space-Black Silver Glass Admin Header */}
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono-code text-[11px] font-bold uppercase tracking-wider text-slate-200 backdrop-blur-md">
                <MdAdminPanelSettings className="h-3.5 w-3.5" /> Civic Directorate •{" "}
                {currentUser.name}
              </span>
              <h1 className="mt-2.5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Operations,{" "}
                <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                  Conflict Guard
                </span>{" "}
                &amp; SDG 11
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
                Review competing hall requests with automated double-check conflict prevention and
                schedule maintenance blocks across all {sdgMetrics.totalHalls} Bengaluru venues.
              </p>
            </div>

            {/* Module Tabs + Quick Halls Link */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 p-1 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setActiveTab("queue")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-extrabold transition ${
                    activeTab === "queue"
                      ? "apple-silver-btn"
                      : "text-slate-200 hover:text-white"
                  }`}
                >
                  <MdFactCheck className="h-4 w-4" /> Approval Queue ({sdgMetrics.pendingCount})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("maintenance")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-extrabold transition ${
                    activeTab === "maintenance"
                      ? "bg-amber-400 text-slate-950 shadow-sm"
                      : "text-slate-200 hover:text-white"
                  }`}
                >
                  <MdBuild className="h-4 w-4" /> Maintenance ({sdgMetrics.maintenanceCount})
                </button>
              </div>

              <Link
                to="/halls"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/15"
              >
                <MdLocationCity className="h-4 w-4 text-slate-200" /> Manage {sdgMetrics.totalHalls}{" "}
                Halls
              </Link>
            </div>
          </div>

          {/* Dark Glassmorphic KPI Strip */}
          <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="apple-glass-card rounded-2xl p-4">
              <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Pending Requests
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-white">
                {sdgMetrics.pendingCount}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Double-checked before approval
              </p>
            </div>
            <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 backdrop-blur-xl">
              <p className="flex items-center gap-1 font-mono-code text-[10px] font-bold uppercase tracking-wider text-amber-300">
                <MdWarningAmber className="h-3.5 w-3.5" /> Competing Overlaps
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-amber-200">
                {sdgMetrics.competingCount}
              </p>
              <p className="mt-0.5 text-[11px] text-amber-200/80">
                Flagged in queue for exclusivity
              </p>
            </div>
            <div className="apple-glass-card rounded-2xl p-4">
              <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Maintenance Blocks
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-slate-200">
                {sdgMetrics.maintenanceCount}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Auto-blocked on customer calendar
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 backdrop-blur-xl">
              <p className="flex items-center gap-1 font-mono-code text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                <MdEco className="h-3.5 w-3.5" /> Avg SDG 11 Score
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-emerald-400">
                {sdgMetrics.avgSdgScore}/100
              </p>
              <p className="mt-0.5 text-[11px] text-emerald-200/80">
                {sdgMetrics.avgSolarPct}% average solar offset
              </p>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {activeTab === "queue" ? <BookingsAdmin /> : <MaintenanceManager />}
      </main>
    </div>
  );
};

export default AdminDashboard;
