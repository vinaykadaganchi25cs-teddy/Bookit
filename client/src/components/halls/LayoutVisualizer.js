import React from "react";
import { MdAccessible, MdChair, MdEco, MdGroups, MdRestaurant, MdWorkspaces } from "react-icons/md";

const LAYOUT_MODES = [
  {
    id: "theater",
    label: "Theater Seating",
    desc: "High-density civic townhalls, cultural sabhas & keynotes",
    icon: MdChair,
    efficiency: 1.0,
  },
  {
    id: "banquet",
    label: "Banquet Dining",
    desc: "Round community tables with zero-plastic steel serveware bay",
    icon: MdRestaurant,
    efficiency: 0.72,
  },
  {
    id: "workshop",
    label: "Workshop Cluster",
    desc: "Collaborative pods for citizen co-design & skill clinics",
    icon: MdWorkspaces,
    efficiency: 0.62,
  },
];

const LayoutVisualizer = ({
  hallCapacity = 500,
  guestCount = 200,
  onGuestCountChange,
  layoutMode = "theater",
  onLayoutModeChange,
  readOnly = false,
}) => {
  const safeCapacity = Math.max(50, Number(hallCapacity) || 500);
  const safeGuests = Math.max(20, Math.min(safeCapacity, Number(guestCount) || 100));
  const selectedMeta = LAYOUT_MODES.find((m) => m.id === layoutMode) || LAYOUT_MODES[0];
  const recommendedMaxForLayout = Math.round(safeCapacity * selectedMeta.efficiency);
  const utilizationPct = Math.min(100, Math.round((safeGuests / safeCapacity) * 100));
  const isOverLayoutComfort = safeGuests > recommendedMaxForLayout;

  // Compute dynamic SVG elements
  const renderTheaterSeats = () => {
    const totalVisualSeats = Math.max(12, Math.min(120, Math.round((safeGuests / safeCapacity) * 120)));
    const cols = 12;
    const rows = Math.ceil(totalVisualSeats / cols);
    const elements = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        if (idx >= totalVisualSeats) break;
        const aisleGap = c >= 6 ? 22 : 0;
        const x = 48 + c * 22 + aisleGap;
        const y = 78 + r * 17;
        const isAccessible = r === 0 && (c === 0 || c === 11);
        elements.push(
          <rect
            key={`seat-${r}-${c}`}
            x={x}
            y={y}
            width={14}
            height={11}
            rx={3}
            fill={isAccessible ? "#0284C7" : "#059669"}
            opacity={0.9}
          />
        );
      }
    }
    return elements;
  };

  const renderBanquetTables = () => {
    const tableCount = Math.max(4, Math.min(18, Math.ceil(safeGuests / 28)));
    const cols = 6;
    const elements = [];
    for (let i = 0; i < tableCount; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const cx = 64 + c * 54;
      const cy = 96 + r * 52;
      elements.push(
        <g key={`table-${i}`}>
          <circle cx={cx} cy={cy} r={14} fill="#FEF3C7" stroke="#D97706" strokeWidth={2} />
          <text
            x={cx}
            y={cy + 3}
            textAnchor="middle"
            fontSize="8"
            fontWeight="700"
            fill="#92400E"
          >
            T{i + 1}
          </text>
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={cx + Math.cos(rad) * 20}
                cy={cy + Math.sin(rad) * 20}
                r={3.2}
                fill="#059669"
              />
            );
          })}
        </g>
      );
    }
    return elements;
  };

  const renderWorkshopClusters = () => {
    const podCount = Math.max(3, Math.min(12, Math.ceil(safeGuests / 30)));
    const cols = 4;
    const elements = [];
    for (let i = 0; i < podCount; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = 48 + c * 82;
      const y = 84 + r * 54;
      elements.push(
        <g key={`pod-${i}`}>
          <rect
            x={x}
            y={y}
            width={52}
            height={28}
            rx={6}
            fill="#ECFDF5"
            stroke="#059669"
            strokeWidth={2}
          />
          <text
            x={x + 26}
            y={y + 17}
            textAnchor="middle"
            fontSize="9"
            fontWeight="700"
            fill="#065F46"
          >
            Pod {i + 1}
          </text>
          {/* 4 chairs around pod */}
          <circle cx={x + 14} cy={y - 6} r={3.5} fill="#0F172A" />
          <circle cx={x + 38} cy={y - 6} r={3.5} fill="#0F172A" />
          <circle cx={x + 14} cy={y + 34} r={3.5} fill="#0F172A" />
          <circle cx={x + 38} cy={y + 34} r={3.5} fill="#0F172A" />
        </g>
      );
    }
    return elements;
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            <MdGroups className="h-3.5 w-3.5" /> Interactive Capacity &amp; Layout Visualizer
          </span>
          <h3 className="mt-1 font-display text-lg font-extrabold text-slate-900">
            2D Spatial Floorplan Simulator
          </h3>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-slate-700">
          <span>Utilization:</span>
          <span
            className={`font-extrabold ${
              isOverLayoutComfort ? "text-amber-600" : "text-emerald-600"
            }`}
          >
            {utilizationPct}% ({safeGuests}/{safeCapacity})
          </span>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {LAYOUT_MODES.map((mode) => {
          const Icon = mode.icon;
          const active = layoutMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              disabled={readOnly}
              onClick={() => onLayoutModeChange && onLayoutModeChange(mode.id)}
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all ${
                active
                  ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                  : "border-slate-200 bg-[#FAF9F6] text-slate-700 hover:border-slate-300 hover:bg-white"
              } ${readOnly ? "cursor-default" : "cursor-pointer"}`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${active ? "text-emerald-400" : "text-slate-500"}`} />
              <div>
                <p className="text-xs font-bold">{mode.label}</p>
                <p className={`mt-0.5 text-[11px] leading-snug ${active ? "text-slate-300" : "text-slate-500"}`}>
                  Up to {Math.round(safeCapacity * mode.efficiency)} guests
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Guest Count Slider */}
      <div className="mt-4 rounded-xl border border-slate-200 bg-[#FAF9F6] p-3.5">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
          <label htmlFor="guest-count-slider">Expected Guest Count</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={20}
              max={safeCapacity}
              disabled={readOnly}
              value={safeGuests}
              onChange={(e) =>
                onGuestCountChange &&
                onGuestCountChange(Math.max(20, Math.min(safeCapacity, Number(e.target.value) || 20)))
              }
              className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 text-right font-mono-code text-xs font-bold text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
            <span className="text-slate-500">/ {safeCapacity} max</span>
          </div>
        </div>
        <input
          id="guest-count-slider"
          type="range"
          min={20}
          max={safeCapacity}
          step={10}
          disabled={readOnly}
          value={safeGuests}
          onChange={(e) => onGuestCountChange && onGuestCountChange(Number(e.target.value))}
          className="mt-2.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-600"
        />
        {isOverLayoutComfort && (
          <p className="mt-2 text-[11px] font-semibold text-amber-700">
            Note: {safeGuests} guests exceeds the optimal comfort threshold ({recommendedMaxForLayout}) for {selectedMeta.label}. Consider Theater Seating or a larger Sabha Bhavan.
          </p>
        )}
      </div>

      {/* 2D Interactive SVG Floorplan */}
      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3">
        <svg
          viewBox="0 0 400 265"
          className="h-auto w-full"
          role="img"
          aria-label={`2D ${selectedMeta.label} floorplan for ${safeGuests} guests`}
        >
          {/* Outer Hall Boundary */}
          <rect
            x="10"
            y="10"
            width="380"
            height="245"
            rx="12"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="2"
          />

          {/* Stage / Podium */}
          <rect x="95" y="20" width="210" height="34" rx="8" fill="#0F172A" />
          <text
            x="200"
            y="41"
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize="11"
            fontWeight="800"
            letterSpacing="1"
          >
            MAIN CIVIC STAGE &amp; AV PODIUM
          </text>

          {/* Accessible & Solar Zones */}
          <rect x="18" y="22" width="66" height="26" rx="6" fill="#E0F2FE" stroke="#7DD3FC" />
          <text x="51" y="38" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0369A1">
            ACCESS RAMP
          </text>

          <rect x="316" y="22" width="66" height="26" rx="6" fill="#ECFDF5" stroke="#6EE7B7" />
          <text x="349" y="38" textAnchor="middle" fontSize="8" fontWeight="700" fill="#047857">
            REFILL BAY
          </text>

          {/* Dynamic Layout Furniture */}
          {layoutMode === "theater" && renderTheaterSeats()}
          {layoutMode === "banquet" && renderBanquetTables()}
          {layoutMode === "workshop" && renderWorkshopClusters()}

          {/* Emergency Exits Footer */}
          <rect x="24" y="238" width="84" height="14" rx="4" fill="#FFE4E6" />
          <text x="66" y="248" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#BE123C">
            EXIT A • WEST
          </text>

          <rect x="292" y="238" width="84" height="14" rx="4" fill="#FFE4E6" />
          <text x="334" y="248" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#BE123C">
            EXIT B • EAST
          </text>
        </svg>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] font-medium text-slate-600">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" /> Standard Seating/Pods
            </span>
            <span className="inline-flex items-center gap-1">
              <MdAccessible className="h-3.5 w-3.5 text-sky-600" /> Wheelchair Accessible Row
            </span>
            <span className="inline-flex items-center gap-1">
              <MdEco className="h-3.5 w-3.5 text-emerald-600" /> Zero-Plastic Water Refill Bay
            </span>
          </div>
          <span className="font-mono-code text-[10px] text-slate-500">
            SCALE: {selectedMeta.label.toUpperCase()}
          </span>
        </div>
      </div>
    </div>
  );
};

export default LayoutVisualizer;
