import React from "react";
import { useNavigate } from "react-router-dom";
import { useBookIt } from "../context/BookItContext";
import { MdEmail, MdLocationOn, MdLogout, MdPhone, MdVerified } from "react-icons/md";

const About = () => {
  const { currentUser, role, logout } = useBookIt();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen py-12 text-slate-100">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="apple-glass-card rounded-3xl p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
                <MdVerified className="h-4 w-4" /> Zero-Config Demo Profile
              </span>
              <h1 className="mt-2 font-display text-2xl font-extrabold text-white">
                {currentUser.name}
              </h1>
              <p className="text-sm font-semibold text-slate-300">
                {role === "admin" ? "Civic Directorate Admin" : "Citizen Event Organizer"} •{" "}
                {currentUser.ward}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                logout();
                navigate("/login");
              }}
              className="apple-spring inline-flex items-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/15 px-4 py-2 text-xs font-bold text-rose-200 hover:bg-rose-500/25"
            >
              <MdLogout className="h-4 w-4" /> Logout &amp; Switch Account
            </button>
          </div>

          <div className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm text-slate-200">
            <p className="flex items-center gap-2">
              <MdEmail className="h-4 w-4 text-emerald-400" /> {currentUser.email}
            </p>
            <p className="flex items-center gap-2">
              <MdPhone className="h-4 w-4 text-emerald-400" /> {currentUser.phone}
            </p>
            <p className="flex items-center gap-2">
              <MdLocationOn className="h-4 w-4 text-emerald-400" /> {currentUser.organization} (
              {currentUser.department})
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
