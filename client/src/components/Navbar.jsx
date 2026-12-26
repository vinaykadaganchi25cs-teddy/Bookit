import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useBookIt } from "../context/BookItContext";
import {
  MdAdminPanelSettings,
  MdCalendarMonth,
  MdClose,
  MdLocalMovies,
  MdLocationCity,
  MdLogout,
  MdMenu,
  MdPerson,
  MdRefresh,
  MdSupportAgent,
  MdTheaters,
  MdVerifiedUser,
} from "react-icons/md";

const Navbar = () => {
  const { role, currentUser, sdgMetrics, resetDemoData, logout } = useBookIt();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate("/");
  };

  const navItems =
    role === "admin"
      ? [
          { to: "/", label: "Admin Queue", icon: MdAdminPanelSettings, badge: sdgMetrics.pendingCount },
          { to: "/halls", label: "Halls & Maintenance", icon: MdLocationCity },
          { to: "/calendar", label: "Calendar", icon: MdCalendarMonth },
        ]
      : [
          { to: "/halls", label: "Community Halls", icon: MdLocationCity },
          { to: "/theatres", label: "Theatres", icon: MdTheaters },
          { to: "/pvr-inox", label: "PVR INOX", icon: MdLocalMovies },
          { to: "/calendar", label: "Availability Calendar", icon: MdCalendarMonth },
          { to: "/bookings", label: "My Bookings", icon: MdVerifiedUser },
          { to: "/contact", label: "Customer Care", icon: MdSupportAgent },
        ];

  return (
    <header className="no-print sticky top-3 z-40 mx-auto max-w-7xl px-3 sm:px-6">
      <div className="apple-glass-pill flex items-center justify-between gap-2 rounded-full px-3.5 py-2 sm:px-4">
        <Link to={role === "admin" ? "/" : "/halls"} className="flex shrink-0 items-center gap-2.5 group">
          <div className="flex items-center rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/20 transition-transform group-hover:scale-[1.03]">
            <img
              src="/bookit-logo.png"
              alt="Book It"
              className="h-6 w-auto object-contain"
            />
          </div>
          <div className="hidden xl:block">
            <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-200">
              SDG 11
            </span>
          </div>
        </Link>

        {/* Role-specific Desktop Links (Single-Line Whitespace-Nowrap) */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `apple-spring flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-bold ${
                    isActive
                      ? "apple-silver-btn"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="ml-0.5 rounded-full bg-emerald-400 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Right Controls: Active Role Badge + Reset + Logout */}
        <div className="flex shrink-0 items-center gap-1.5">
          <Link
            to="/profile"
            className="apple-spring hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-slate-100 hover:bg-white/15 sm:inline-flex"
          >
            {role === "admin" ? (
              <MdAdminPanelSettings className="h-3.5 w-3.5 shrink-0 text-slate-200" />
            ) : (
              <MdPerson className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            )}
            <span className="max-w-[92px] truncate">{currentUser.name}</span>
          </Link>

          <button
            type="button"
            style={resetDemoData ? undefined : {display:"none"}} onClick={resetDemoData}
            title="Reset demo data"
            className="apple-spring hidden items-center gap-1 rounded-full border border-white/15 bg-white/10 p-2 text-xs font-semibold text-slate-300 hover:bg-white/20 hover:text-white sm:flex"
          >
            <MdRefresh className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="apple-spring inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-rose-400/30 bg-rose-500/15 px-2.5 py-1.5 text-[11px] font-bold text-rose-200 hover:bg-rose-500/25"
          >
            <MdLogout className="h-3.5 w-3.5 shrink-0" />
            <span>Logout</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <MdClose className="h-4 w-4" /> : <MdMenu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="apple-glass-card animate-apple-pop mt-2 rounded-3xl p-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-semibold ${
                      isActive ? "apple-silver-btn" : "text-slate-200 hover:bg-white/10"
                    }`
                  }
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="rounded-full bg-emerald-400 px-2 py-0.5 text-xs font-bold text-slate-950">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="mt-2 flex items-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-200"
            >
              <MdLogout className="h-4 w-4" /> Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
