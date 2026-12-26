import React from "react";
import { Link } from "react-router-dom";
import { MdLocationOn } from "react-icons/md";

const Footer = () => {
  return (
    <footer className="no-print mt-16 border-t border-white/10 bg-black/30 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
        <div className="flex items-center gap-3.5">
          <div className="flex items-center rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/20">
            <img
              src="/bookit-logo.png"
              alt="Book It"
              className="h-6 w-auto object-contain"
            />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-white">
              Bengaluru Community Hall System
            </p>
            <p className="flex items-center gap-1 text-xs text-slate-400">
              <MdLocationOn className="h-3.5 w-3.5 text-emerald-400" />
              Aligned with UN SDG 11: Sustainable Cities &amp; Communities
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-slate-400">
          <Link to="/halls" className="hover:text-white transition">
            Bengaluru Halls
          </Link>
          <Link to="/theatres" className="hover:text-white transition">
            Theatres
          </Link>
          <Link to="/pvr-inox" className="hover:text-white transition">
            PVR INOX
          </Link>
          <Link to="/calendar" className="hover:text-white transition">
            Availability Calendar
          </Link>
          <Link to="/contact" className="hover:text-white transition">
            Ward Coordinators
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
