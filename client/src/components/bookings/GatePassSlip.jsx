import React from "react";
import { QRCodeSVG } from "qrcode.react";
import { useBookIt } from "../../context/BookItContext";
import { calculateSdgScore, formatReadableDate } from "../../utils/bookingLogic";
import {
  MdBolt,
  MdCheckCircle,
  MdDownload,
  MdEco,
  MdPrint,
  MdRecycling,
  MdVerified,
} from "react-icons/md";

const GatePassSlip = ({ booking }) => {
  const { updateBookingSustainability } = useBookIt();
  const sust = booking.sustainability || {};
  const sdgScore = calculateSdgScore(sust);
  const passCode = booking.gatePassCode || `BLR-SDG11-${booking._id.slice(-4).toUpperCase()}`;

  const dateText =
    booking.eventDateType === "multiple"
      ? `${formatReadableDate(booking.eventStartDate)} to ${formatReadableDate(
          booking.eventEndDate
        )}`
      : formatReadableDate(booking.eventDate);

  const qrPayload = JSON.stringify({
    passCode,
    bookingId: booking._id,
    event: booking.eventName,
    hall: booking.bookedHallName,
    date: dateText,
    guests: booking.guestCount || 200,
    sdg11Score: sdgScore,
    verified: true,
  });

  const handleSustChange = (patch) => {
    updateBookingSustainability(booking._id, patch);
  };

  const handleDownloadSlip = () => {
    const svgEl = document.getElementById("gate-pass-qr-svg");
    const svgMarkup = svgEl ? svgEl.outerHTML : "";

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Gate Pass ${passCode} - ${booking.eventName}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; background: #FAF9F6; color: #0F172A; padding: 32px; }
  .card { max-width: 720px; margin: 0 auto; background: #fff; border: 2px solid #0F172A; border-radius: 16px; padding: 28px; }
  .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #E2E8F0; padding-bottom: 16px; }
  .badge { background: #ECFDF5; color: #047857; border: 1px solid #A7F3D0; padding: 4px 12px; border-radius: 999px; font-weight: 700; font-size: 12px; }
  .grid { display: grid; grid-template-columns: 1fr 160px; gap: 24px; margin-top: 20px; align-items: center; }
  .meta p { margin: 6px 0; font-size: 14px; }
  .sdg { margin-top: 20px; padding: 16px; background: #F8FAFC; border-radius: 12px; border: 1px solid #E2E8F0; }
  .sdg h3 { margin: 0 0 8px 0; font-size: 14px; text-transform: uppercase; letter-spacing: .05em; }
  .mono { font-family: monospace; font-weight: 700; }
</style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div>
        <h1 style="margin:0;font-size:22px;">Book It • Verifiable Gate Pass</h1>
        <p style="margin:4px 0 0 0;font-size:12px;color:#475569;">Bengaluru Community Hall Portal • UN SDG 11 Compliant</p>
      </div>
      <span class="badge">APPROVED • ${passCode}</span>
    </div>
    <div class="grid">
      <div class="meta">
        <p><strong>Event:</strong> ${booking.eventName}</p>
        <p><strong>Community Hall:</strong> ${booking.bookedHallName}</p>
        <p><strong>Date & Slot:</strong> ${dateText} (${booking.eventDateType})</p>
        <p><strong>Coordinator:</strong> ${booking.eventManager} (${booking.phoneNumber})</p>
        <p><strong>Organizer:</strong> ${booking.organizingClub}</p>
        <p><strong>Capacity & Layout:</strong> ${booking.guestCount || 200} guests • ${booking.layoutMode || "theater"}</p>
      </div>
      <div style="text-align:center;">
        ${svgMarkup}
        <p class="mono" style="font-size:11px;margin-top:6px;">${passCode}</p>
      </div>
    </div>
    <div class="sdg">
      <h3>SDG 11 Sustainability &amp; Inspection Record (Score: ${sdgScore}/100)</h3>
      <p style="font-size:13px;margin:4px 0;">Solar Offset: <strong>${sust.solarPercentage || 0}%</strong> | Grid Draw: <strong>${sust.gridEnergyKwh || 0} kWh</strong> | Generator: <strong>${sust.generatorMinutes || 0} mins</strong></p>
      <p style="font-size:13px;margin:4px 0;">Zero-Plastic Verified: <strong>${sust.zeroPlasticVerified ? "Yes" : "Pending"}</strong> | Reusable Serveware: <strong>${sust.reusableServeware ? "Yes" : "Pending"}</strong> | Waste Segregation: <strong>${sust.wasteSegregation ? "Yes" : "Pending"}</strong></p>
      <p style="font-size:13px;margin:4px 0;">Post-Event Inspection — Lighting/HVAC Off: <strong>${sust.postEventLightingShutdown ? "Checked" : "Pending"}</strong> | Water Check: <strong>${sust.postEventWaterCheck ? "Checked" : "Pending"}</strong> | Zero Damage: <strong>${sust.postEventZeroDamage ? "Checked" : "Pending"}</strong></p>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BookIt-GatePass-${passCode}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mt-6 space-y-6">
      {/* Verifiable QR Gate Pass Card */}
      <div className="apple-glass-card overflow-hidden rounded-2xl border border-emerald-400/35">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-black/40 px-6 py-4 text-white">
          <div className="flex items-center gap-3.5">
            <div className="print-logo-pill flex items-center rounded-full bg-[#090C12] px-3 py-1 ring-1 ring-white/20">
              <img
                src="/bookit-logo.png"
                alt="Book It"
                className="h-7 w-auto object-contain"
              />
            </div>
            <div className="h-7 w-px bg-white/15" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                Verifiable Civic Gate Pass
              </p>
              <h3 className="font-display text-lg font-extrabold text-white">
                Confirmation Slip • <span className="font-mono-code">{passCode}</span>
              </h3>
            </div>
          </div>

          <div className="no-print flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadSlip}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-300"
            >
              <MdDownload className="h-4 w-4" /> Download Confirmation Slip
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/20"
            >
              <MdPrint className="h-4 w-4" /> Print Pass
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-12 md:items-center">
          <div className="space-y-2.5 md:col-span-8">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-300">
              <MdVerified className="h-4 w-4" /> Cleared for Entry • Conflict-Free Allocation
            </div>
            <h4 className="font-display text-2xl font-extrabold text-white">
              {booking.eventName}
            </h4>
            <div className="grid grid-cols-1 gap-2 text-xs text-slate-300 sm:grid-cols-2">
              <p>
                <span className="font-bold text-white">Hall:</span> {booking.bookedHallName}
              </p>
              <p>
                <span className="font-bold text-white">Date:</span> {dateText}
              </p>
              <p>
                <span className="font-bold text-white">Coordinator:</span>{" "}
                {booking.eventManager}
              </p>
              {booking.paymentId && (
                <p>
                  <span className="font-bold text-white">Razorpay Paid:</span>{" "}
                  <span className="font-mono-code text-emerald-300">
                    ₹{Number(booking.paymentAmount || booking.ticketTotal || 0).toLocaleString("en-IN")} ({booking.paymentId})
                  </span>
                </p>
              )}
              <p>
                <span className="font-bold text-white">
                  {booking.isTheatreBooking ? "Showtime & Seats:" : "Layout & Guests:"}
                </span>{" "}
                {booking.isTheatreBooking ? (
                  <>
                    {booking.showtime || "Movie Show"} (
                    {(booking.selectedSeats || []).length > 0
                      ? `Seats: ${booking.selectedSeats.map((s) => s.label).join(", ")}`
                      : `${booking.guestCount || 1} Seat(s)`}
                    )
                  </>
                ) : (
                  <>
                    <span className="capitalize">{booking.layoutMode || "theater"}</span> (
                    {booking.guestCount || 200} guests)
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/95 p-4 md:col-span-4">
            <QRCodeSVG
              id="gate-pass-qr-svg"
              value={qrPayload}
              size={136}
              bgColor="#FFFFFF"
              fgColor="#0F172A"
              level="M"
            />
            <span className="mt-2 font-mono-code text-xs font-bold text-slate-900">
              {passCode}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
              Scan at Hall Security Gate
            </span>
          </div>
        </div>
      </div>

      {/* SDG 11 Sustainability Checklist & Impact Tracker */}
      <div className="apple-glass-card rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <MdEco className="h-4 w-4" /> SDG 11 Impact Tracker
            </span>
            <h3 className="mt-0.5 font-display text-xl font-extrabold text-white">
              Sustainability Compliance &amp; Post-Event Audit
            </h3>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2">
            <MdCheckCircle className="h-5 w-5 text-emerald-400" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                SDG 11 Score
              </p>
              <p className="font-display text-lg font-extrabold text-white">
                {sdgScore} / 100
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Pillar 1: Energy & Generator Tracking */}
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <h4 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-white">
              <MdBolt className="h-4 w-4 text-amber-400" /> Energy &amp; Generator Log
            </h4>
            <div className="mt-3 space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-bold text-slate-200">
                  <span>Solar Microgrid Share</span>
                  <span className="text-emerald-400">{sust.solarPercentage ?? 78}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={sust.solarPercentage ?? 78}
                  onChange={(e) =>
                    handleSustChange({ solarPercentage: Number(e.target.value) })
                  }
                  className="mt-1 w-full accent-emerald-400"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-300">
                  Grid Electricity Used (kWh)
                </label>
                <input
                  type="number"
                  min={0}
                  value={sust.gridEnergyKwh ?? 25}
                  onChange={(e) =>
                    handleSustChange({ gridEnergyKwh: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 font-mono-code font-bold text-white focus:border-white/40 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-300">
                  Diesel Generator Runtime (mins)
                </label>
                <input
                  type="number"
                  min={0}
                  value={sust.generatorMinutes ?? 0}
                  onChange={(e) =>
                    handleSustChange({ generatorMinutes: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 font-mono-code font-bold text-white focus:border-white/40 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Pillar 2: Zero-Plastic Compliance */}
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <h4 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-white">
              <MdRecycling className="h-4 w-4 text-emerald-400" /> Zero-Plastic Compliance
            </h4>
            <div className="mt-3 space-y-3 text-xs font-semibold text-slate-200">
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={Boolean(sust.zeroPlasticVerified)}
                  onChange={(e) =>
                    handleSustChange({ zeroPlasticVerified: e.target.checked })
                  }
                  className="h-4 w-4 rounded accent-emerald-400"
                />
                <span>Zero Single-Use Plastic Verified</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={Boolean(sust.reusableServeware)}
                  onChange={(e) =>
                    handleSustChange({ reusableServeware: e.target.checked })
                  }
                  className="h-4 w-4 rounded accent-emerald-400"
                />
                <span>Reusable Steel / Leaf Serveware Used</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={Boolean(sust.wasteSegregation)}
                  onChange={(e) =>
                    handleSustChange({ wasteSegregation: e.target.checked })
                  }
                  className="h-4 w-4 rounded accent-emerald-400"
                />
                <span>Wet / Dry / E-Waste Bins Segregated</span>
              </label>
            </div>
          </div>

          {/* Pillar 3: Post-Event Hall Inspection */}
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <h4 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-white">
              <MdVerified className="h-4 w-4 text-slate-200" /> Post-Event Inspection
            </h4>
            <div className="mt-3 space-y-3 text-xs font-semibold text-slate-200">
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={Boolean(sust.postEventLightingShutdown)}
                  onChange={(e) =>
                    handleSustChange({ postEventLightingShutdown: e.target.checked })
                  }
                  className="h-4 w-4 rounded accent-emerald-400"
                />
                <span>HVAC &amp; LED Stage Shutdown Confirmed</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={Boolean(sust.postEventWaterCheck)}
                  onChange={(e) =>
                    handleSustChange({ postEventWaterCheck: e.target.checked })
                  }
                  className="h-4 w-4 rounded accent-emerald-400"
                />
                <span>Rainwater Cistern &amp; Refill Taps Checked</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={Boolean(sust.postEventZeroDamage)}
                  onChange={(e) =>
                    handleSustChange({ postEventZeroDamage: e.target.checked })
                  }
                  className="h-4 w-4 rounded accent-emerald-400"
                />
                <span>Zero Structural / Acoustic Damage</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GatePassSlip;
