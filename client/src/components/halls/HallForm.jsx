import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useBookIt } from "../../context/BookItContext";
import { MdArrowBack } from "react-icons/md";

const HallForm = () => {
  const navigate = useNavigate();
  const { createHall } = useBookIt();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    ward: "Bengaluru Ward",
    pincode: "560001",
    nearestMetro: "Namma Metro Connected",
    location: "",
    capacity: 400,
    solarCapacityKw: 30,
    amenities: "Solar Rooftop Grid, Rainwater Harvesting, Accessible Ramp, Water Refill Station",
    description: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const res = await createHall(form);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate("/halls");
  };

  return (
    <div className="min-h-screen py-10 text-slate-100">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <button
          type="button"
          onClick={() => navigate("/halls")}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white"
        >
          <MdArrowBack className="h-4 w-4" /> Back to Halls
        </button>

        <div className="apple-glass-card rounded-2xl p-6">
          <h1 className="font-display text-2xl font-extrabold text-white">
            Add Community Hall
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Register a new SDG 11 compliant civic venue in the Bengaluru network.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Hall Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Malleswaram Civic Sabha"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Ward / Zone
                </label>
                <input
                  type="text"
                  value={form.ward}
                  onChange={(e) => setForm({ ...form, ward: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Capacity *
                </label>
                <input
                  type="number"
                  required
                  min={50}
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Solar Grid (kW)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.solarCapacityKw}
                  onChange={(e) => setForm({ ...form, solarCapacityKw: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Location *
                </label>
                <input
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Bengaluru"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Pin Code (Bengaluru)
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={form.pincode}
                  onChange={(e) =>
                    setForm({ ...form, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })
                  }
                  placeholder="560001"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Nearest Metro
                </label>
                <input
                  type="text"
                  value={form.nearestMetro}
                  onChange={(e) => setForm({ ...form, nearestMetro: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Amenities (comma-separated) *
              </label>
              <input
                type="text"
                required
                value={form.amenities}
                onChange={(e) => setForm({ ...form, amenities: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Description
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe civic hall facilities & sustainability features..."
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            {error && (
              <p className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-200">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="rounded-xl bg-emerald-400 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-300"
            >
              Create Community Hall
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default HallForm;
