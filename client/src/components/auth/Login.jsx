import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useBookIt, shared } from "../../context/BookItContext";
import { HERO_FRAMES } from "../../data/heroFrames";
import {
  MdAdminPanelSettings,
  MdArrowBack,
  MdClose,
  MdLock,
  MdPerson,
} from "react-icons/md";

const GoogleIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

const Login = () => {
  const { loginWithCredentials } = useBookIt();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState("customer");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(new URLSearchParams(window.location.search).has("error") ? "Google sign-in unavailable. Use email instead." : "");

  // Google Sign-In Modal state
  const [googleOpen, setGoogleOpen] = useState(false);
  const [googleEmail, setGoogleEmail] = useState("");
  const [googlePassword, setGooglePassword] = useState("");
  const [googleError, setGoogleError] = useState("");

  const handleRoleTab = (nextRole) => {
    setSelectedRole(nextRole);
    setError("");
    setIdentifier("");
    setPassword("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const res = await loginWithCredentials(selectedRole, identifier, password);
    if (res.sent) {setError("Check your email for the one-time code.");return;}
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(res.role === "admin" ? "/" : "/halls");
  };

  const handleGoogleSubmit = (e) => {
    e.preventDefault();
    setGoogleError("");
    const cleanEmail = googleEmail.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setGoogleError("Enter a valid demo email address.");
      return;
    }
    if (googlePassword.trim().length < 4) {
      setGoogleError("Use a test code of at least four characters.");
      return;
    }
    const res = loginWithCredentials(selectedRole, cleanEmail, googlePassword);
    if (!res.ok) {
      setGoogleError(res.error);
      return;
    }
    setGoogleOpen(false);
    navigate(res.role === "admin" ? "/" : "/halls");
  };

  const backdropFrame = HERO_FRAMES[HERO_FRAMES.length - 1];

  return (
    <div className="grid min-h-screen w-full grid-cols-1 text-slate-100 lg:grid-cols-12">
      {/* Left Architectural Visual Panel */}
      <div className="relative hidden overflow-hidden bg-stone-950 lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <img
          src={backdropFrame}
          alt="Bengaluru Community Hall"
          className="absolute inset-0 h-full w-full scale-[1.02] object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/45 to-stone-950/60"
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center">
            <img
              src="/bookit-logo.png"
              alt="Book It"
              className="h-11 w-auto object-contain drop-shadow-[0_6px_16px_rgba(0,0,0,0.5)]"
            />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-stone-950/40 px-4 py-1.5 text-xs font-semibold text-[#FAF7F2] backdrop-blur-md transition hover:bg-stone-950/70"
          >
            <MdArrowBack className="h-3.5 w-3.5" /> Back to Showcase
          </Link>
        </div>

        <div className="relative z-10 max-w-md">
          <p className="font-mono-code text-[11px] font-semibold uppercase tracking-[0.24em] text-[#B8B2A8]">
            Bengaluru • UN SDG 11
          </p>
          <h2 className="cinematic-text mt-3 font-display text-4xl font-extrabold leading-tight text-[#F5F3EF]">
            Reserve civic spaces without conflict.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#DEDAD2]">
            Access live Bengaluru hall availability, 3D spatial capacity planning, and verifiable QR
            gate passes.
          </p>
        </div>
      </div>

      {/* Right Editorial Sign-In Surface */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 lg:px-20">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link
              to="/"
              className="inline-flex items-center rounded-xl bg-[#0D1117] px-3 py-1.5 shadow-sm"
            >
              <img
                src="/bookit-logo.png"
                alt="Book It"
                className="h-7 w-auto object-contain"
              />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-300 hover:text-white"
            >
              <MdArrowBack className="h-4 w-4" /> Showcase
            </Link>
          </div>

          <div>
            <p className="font-mono-code text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
              Portal Access
            </p>
            <h1 className="mt-2 flex flex-wrap items-center gap-2.5 font-display text-3xl font-extrabold tracking-tight text-white">
              <span>Sign in to</span>
              <span className="inline-flex items-center rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur-md">
                <img
                  src="/bookit-logo.png"
                  alt="Book It"
                  className="h-7 w-auto object-contain"
                />
              </span>
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              {shared ? "Leave the code blank to request a sign-in email." : "Demo only. Use a fictional email and a test code."}
            </p>
          </div>

          {/* Customer vs Admin Role Segmented Control */}
          <div className="mt-7 grid grid-cols-2 gap-1.5 rounded-xl border border-white/15 bg-white/5 p-1">
            <button
              type="button"
              onClick={() => handleRoleTab("customer")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-bold transition ${
                selectedRole === "customer"
                  ? "apple-silver-btn"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <MdPerson className="h-4 w-4" /> Customer Login
            </button>
            <button
              type="button"
              onClick={() => handleRoleTab("admin")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-bold transition ${
                selectedRole === "admin"
                  ? "apple-silver-btn"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <MdAdminPanelSettings className="h-4 w-4" /> Admin Login
            </button>
          </div>

          {/* Option 1: Google sign-in demo */}
          <button
            type="button"
            onClick={() => {
              setGoogleError("");
              if(shared) window.location.assign("/api/auth/google?role="+selectedRole); else setGoogleOpen(true);
            }}
            className="apple-glass-card mt-6 flex w-full items-center justify-center gap-2.5 rounded-xl px-4 py-3 text-sm font-bold text-white transition hover:bg-white/15"
          >
            <GoogleIcon />
            <span>{shared ? "Sign in with Google" : "Google sign-in demo"}</span>
          </button>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/15" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              or continue with email
            </span>
            <div className="h-px flex-1 bg-white/15" />
          </div>

          {/* Option 2: Continue with Email */}
          <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-bold uppercase tracking-wider text-slate-300"
              >
                {selectedRole === "admin" ? "Admin Email" : "Email Address"}
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="off"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={selectedRole === "admin" ? "admin@bookit-civic.in" : "guest@example.com"}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 transition focus:border-white/40 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-bold uppercase tracking-wider text-slate-300"
              >
                {shared ? "Email code" : "Demo code"}
              </label>
              <div className="relative mt-1.5">
                <MdLock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  name="demo-code"
                  type="password"
                  autoComplete={shared?"one-time-code":"off"}
                  required={!shared}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={shared?"One-time code":"Test code only (4+ characters)"}
                  className="w-full rounded-xl border border-white/15 bg-white/5 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-400 transition focus:border-white/40 focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p role="status" className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-200">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="apple-silver-btn w-full rounded-xl py-3 text-sm font-bold"
            >
              {shared && !password ? "Send email code" : selectedRole === "admin"
                ? "Continue to Admin Portal"
                : "Continue to Customer Portal"}
            </button>
          </form>
        </div>
      </div>

      {/* Google Account Sign-In Modal */}
      {googleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
          <div className="apple-glass-card w-full max-w-sm rounded-2xl p-7 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GoogleIcon />
                <span className="text-sm font-bold text-white">Google sign-in demo</span>
              </div>
              <button
                type="button"
                onClick={() => setGoogleOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Close"
              >
                <MdClose className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-2 text-xs text-slate-300">
              Continue to <strong className="text-white">Book It</strong> as{" "}
              <span className="capitalize">{selectedRole}</span>
            </p>

            <form onSubmit={handleGoogleSubmit} autoComplete="off" className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="google-email"
                  className="block text-xs font-semibold text-slate-300"
                >
                  Demo email
                </label>
                <input
                  id="google-email"
                  name="email"
                  type="email"
                  autoComplete="off"
                  required
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  placeholder="guest@example.com"
                  className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-400 focus:border-[#4285F4] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="google-password"
                  className="block text-xs font-semibold text-slate-300"
                >
                  Demo code (never use a real password)
                </label>
                <input
                  id="google-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={googlePassword}
                  onChange={(e) => setGooglePassword(e.target.value)}
                  placeholder="Test code only (4+ characters)"
                  className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-400 focus:border-[#4285F4] focus:outline-none"
                />
              </div>

              {googleError && (
                <p className="text-xs font-semibold text-rose-300">{googleError}</p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setGoogleOpen(false)}
                  className="rounded-lg px-4 py-2 text-xs font-bold text-slate-300 hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1A73E8] px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#1557B0]"
                >
                  Next
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
