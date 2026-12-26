import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useBookIt } from "../../context/BookItContext";
import { MdArrowBack } from "react-icons/md";

const HallsEdit = () => {
  const { hallId } = useParams();
  const navigate = useNavigate();
  const { halls, updateHall } = useBookIt();
  const existing = halls.find((h) => h._id === hallId);

  const [form, setForm] = useState(
    existing || {
      name: "",
      location: "",
      capacity: 400,
      amenities: "",
      description: "",
    }
  );

  if (!existing) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 text-center text-slate-100">
        <p className="font-display text-xl font-bold text-white">Hall not found.</p>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!(await updateHall(hallId, form)).ok) return;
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
            Update {existing.name}
          </h1>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Hall Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-white/40 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Capacity
                </label>
                <input
                  type="number"
                  required
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-white/40 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Location
              </label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-white/40 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Amenities
              </label>
              <input
                type="text"
                required
                value={form.amenities}
                onChange={(e) => setForm({ ...form, amenities: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-white/40 focus:outline-none"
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
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-white/40 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="apple-silver-btn rounded-xl px-6 py-3 text-sm font-bold"
            >
              Save Changes
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default HallsEdit;
