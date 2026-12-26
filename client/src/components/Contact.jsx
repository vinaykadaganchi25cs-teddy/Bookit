import React, { useState } from "react";
import { toast } from "react-toastify";
import { useBookIt } from "../context/BookItContext";
import {
  MdDirectionsTransit,
  MdEmail,
  MdLocationOn,
  MdPhone,
  MdSend,
  MdSupportAgent,
} from "react-icons/md";

const Contact = () => {
  const { halls, currentUser } = useBookIt();
  const [callbackForm, setCallbackForm] = useState({
    hallId: halls[0]?._id || "",
    topic: "Booking / Competing Slot Inquiry",
    contact: currentUser.phone || currentUser.email || "",
    message: "",
  });

  const handleRequestCallback = (e) => {
    e.preventDefault();
    if (!callbackForm.message.trim()) {
      toast.error("Please enter a short note so our ward coordinator can assist.");
      return;
    }
    toast.success("Callback logged! Your Bengaluru Ward Nodal Officer will respond shortly.");
    setCallbackForm((prev) => ({ ...prev, message: "" }));
  };

  return (
    <div className="min-h-screen text-slate-100">
      {/* Space-Black Silver Glass 24x7 Customer Care Header */}
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono-code text-[11px] font-bold uppercase tracking-wider text-slate-200 backdrop-blur-md">
                <MdSupportAgent className="h-3.5 w-3.5" /> 24×7 Bengaluru Civic Care
              </span>
              <h1 className="mt-2.5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Ward Coordinators &amp;{" "}
                <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                  Customer Care
                </span>
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
                Reach any of our {halls.length} Bengaluru venue nodal desks directly for
                accessibility setups, solar AV support, or expedited civic permits.
              </p>
            </div>

            <div className="apple-glass-card flex flex-col gap-2 rounded-2xl p-4 sm:flex-row sm:items-center sm:gap-6">
              <div>
                <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Central Helpline
                </p>
                <a
                  href="tel:+918022447788"
                  className="mt-0.5 flex items-center gap-1.5 font-display text-lg font-extrabold text-white hover:underline"
                >
                  <MdPhone className="h-4 w-4 text-slate-300" /> +91 80 2244 7788
                </a>
              </div>
              <div className="hidden h-8 w-px bg-white/15 sm:block" />
              <div>
                <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Civic Care Email
                </p>
                <a
                  href="mailto:care@bookit-civic.in"
                  className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-white hover:underline"
                >
                  <MdEmail className="h-4 w-4 text-emerald-400" /> care@bookit-civic.in
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Quick Callback Request Banner Form */}
        <div className="apple-glass-card rounded-3xl p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-lg font-extrabold text-white">
                Request Instant Ward Callback
              </h2>
              <p className="text-xs text-slate-400">
                Need help picking a hall or resolving a competing booking? Send a direct note to
                the nodal desk.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleRequestCallback}
            className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-12"
          >
            <select
              value={callbackForm.hallId}
              onChange={(e) => setCallbackForm({ ...callbackForm, hallId: e.target.value })}
              className="rounded-xl border border-white/15 bg-[#0F172A] px-3 py-2.5 text-xs font-bold text-white focus:border-white/40 focus:outline-none md:col-span-3"
            >
              {halls.map((h) => (
                <option key={h._id} value={h._id} className="bg-slate-950 text-white">
                  {h.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={callbackForm.contact}
              onChange={(e) => setCallbackForm({ ...callbackForm, contact: e.target.value })}
              placeholder="Your Phone or Email"
              className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-white placeholder-slate-400 focus:border-white/40 focus:outline-none md:col-span-3"
            />

            <input
              type="text"
              value={callbackForm.message}
              onChange={(e) => setCallbackForm({ ...callbackForm, message: e.target.value })}
              placeholder="How can our coordinator help?"
              className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-white placeholder-slate-400 focus:border-white/40 focus:outline-none md:col-span-4"
            />

            <button
              type="submit"
              className="apple-silver-btn inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold md:col-span-2"
            >
              <MdSend className="h-3.5 w-3.5" /> Send Note
            </button>
          </form>
        </div>

        {/* All Bengaluru Hall Nodal Coordinators */}
        <h2 className="mt-10 font-display text-xl font-extrabold text-white">
          All {halls.length} Bengaluru Venue Desks &amp; Customer Care
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
          {halls.map((hall) => {
            const info = {
              officer: hall.contactDesk || "Bengaluru Venue Booking Desk",
              phone: hall.contactPhone || "+91 80 2244 7788",
              email: hall.contactEmail || "care@bookit-civic.in",
            };

            return (
              <div
                key={hall._id}
                className="apple-glass-card apple-spring flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-white/15 bg-white/10 px-3 py-0.5 font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-200">
                      {hall.ward || "Bengaluru Ward"} • {hall.pincode || "560001"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                      <MdDirectionsTransit className="h-3.5 w-3.5" />
                      {hall.nearestMetro || "Metro Connected"}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-lg font-extrabold text-white">
                    {hall.name}
                  </h3>
                  <p className="mt-0.5 text-xs font-bold text-emerald-400">{info.officer}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-300">
                    <MdLocationOn className="h-4 w-4 shrink-0 text-slate-400" />
                    {hall.location}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-4">
                  <a
                    href={`tel:${info.phone.replace(/\s+/g, "")}`}
                    className="apple-silver-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
                  >
                    <MdPhone className="h-3.5 w-3.5" /> {info.phone}
                  </a>
                  <a
                    href={`mailto:${info.email}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:bg-white/20 hover:text-white"
                  >
                    <MdEmail className="h-3.5 w-3.5 text-emerald-400" /> {info.email}
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default Contact;
