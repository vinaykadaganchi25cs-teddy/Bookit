import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  MdAccessible,
  MdArrowBack,
  MdArrowForward,
  MdChair,
  MdCheckCircle,
  MdClose,
  MdFastfood,
  MdFullscreen,
  MdFullscreenExit,
  MdGraphicEq,
  MdGroups,
  MdLightbulb,
  MdMic,
  MdMovie,
  MdPause,
  MdPlayArrow,
  MdRemoveRedEye,
  MdRestaurant,
  MdSearch,
  MdSolarPower,
  MdUploadFile,
  MdVolumeOff,
  MdVolumeUp,
  MdWorkspaces,
} from "react-icons/md";

export const SEAT_PRICES = {
  BEST: 350,
  GREAT: 240,
  ACCESSIBLE: 200,
  STANDARD: 160,
};

export const CINEMA_MOVIES = [
  {
    id: "sintel",
    title: "Sintel (Cinema Trailer)",
    match: "96% MATCH",
    year: "2010",
    genre: "Fantasy • Action",
    duration: "00:52",
    rating: "★★★★★",
    tags: ["Atmospheric", "Epic", "4K Master"],
    thumbGrad: "from-slate-700 via-amber-900/70 to-slate-900",
    poster: "/movie-posters/sintel.jpg",
    url: "/videos/sintel-trailer.mp4",
  },
  {
    id: "ramayana",
    title: "Ramayana: Official Trailer",
    match: "98% MATCH",
    year: "2026",
    genre: "Mythology • Epic",
    duration: "02:55",
    rating: "★★★★★",
    tags: ["Ranbir & Yash", "IMAX", "Hans Zimmer"],
    thumbGrad: "from-amber-800 via-orange-950 to-slate-950",
    poster: "/movie-posters/ramayana.png",
    url: "/videos/ramayana-trailer.mp4",
  },
  {
    id: "interstellar",
    title: "Interstellar",
    match: "97% MATCH",
    year: "2014",
    genre: "Sci-Fi • Space",
    duration: "02:32",
    rating: "★★★★★",
    tags: ["Space", "Relativity", "IMAX 70mm"],
    thumbGrad: "from-sky-900 via-slate-900 to-black",
    poster: "/movie-posters/interstellar.png",
    url: "/videos/interstellar-trailer.mp4",
  },
  {
    id: "dune",
    title: "Dune: Part Two",
    match: "95% MATCH",
    year: "2024",
    genre: "Sci-Fi • Epic",
    duration: "02:26",
    rating: "★★★★★",
    tags: ["IMAX", "Desert", "Dolby Atmos"],
    thumbGrad: "from-amber-700 via-stone-900 to-slate-950",
    poster: "/movie-posters/dune.png",
    url: "/videos/dune-trailer.mp4",
  },
  {
    id: "avengers-doomsday",
    title: "Avengers: Doomsday",
    match: "99% MATCH",
    year: "2026",
    genre: "Marvel • Sci-Fi • Action",
    duration: "02:30",
    rating: "★★★★★",
    tags: ["IMAX", "Doctor Doom", "Dolby Atmos"],
    thumbGrad: "from-emerald-950 via-amber-950/60 to-black",
    poster: "/movie-posters/avengers-doomsday.jpg",
    url: "/videos/avengers-doomsday-trailer.mp4",
  },
  {
    id: "smile",
    title: "Smile",
    match: "89% MATCH",
    year: "2022",
    genre: "Horror • Psychological",
    duration: "01:02",
    rating: "★★★★☆",
    tags: ["Horror", "Suspense", "Theatre"],
    thumbGrad: "from-red-950 via-neutral-900 to-black",
    poster: "/movie-posters/smile.png",
    url: "/videos/smile-trailer.mp4",
  },
];

function makeBeveledBox(w, h, d, radius = 0.03) {
  const shape = new THREE.Shape();
  const hw = w / 2 - radius;
  const hd = d / 2 - radius;
  shape.moveTo(-hw, -hd - radius);
  shape.lineTo(hw, -hd - radius);
  shape.quadraticCurveTo(hw + radius, -hd - radius, hw + radius, -hd);
  shape.lineTo(hw + radius, hd);
  shape.quadraticCurveTo(hw + radius, hd + radius, hw, hd + radius);
  shape.lineTo(-hw, hd + radius);
  shape.quadraticCurveTo(-hw - radius, hd + radius, -hw - radius, hd);
  shape.lineTo(-hw - radius, -hd);
  shape.quadraticCurveTo(-hw - radius, -hd - radius, -hw, -hd - radius);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, h - radius * 2),
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: radius,
    bevelThickness: radius,
  });
  geo.rotateX(Math.PI / 2);
  geo.center();
  return geo.toNonIndexed();
}

function buildLuxuryChairGeometries() {
  // Colored velvet upholstery: plush seat cushion + reclined ergonomic backrest + headrest bolster
  const cushion = makeBeveledBox(0.48, 0.11, 0.44, 0.025);
  cushion.translate(0, 0.42, 0.02);

  const backrest = makeBeveledBox(0.46, 0.56, 0.085, 0.025);
  backrest.rotateX(-0.14);
  backrest.translate(0, 0.72, -0.2);

  const headrest = new THREE.CylinderGeometry(0.095, 0.095, 0.36, 12).toNonIndexed();
  headrest.rotateZ(Math.PI / 2);
  headrest.translate(0, 1.0, -0.24);

  const upholsteryGeo = mergeGeometries([cushion, backrest, headrest], false);

  // Dark brushed-metal frame: twin armrests, stanchions, central pedestal & floor base
  const parts = [];
  [-0.255, 0.255].forEach((ax) => {
    const arm = makeBeveledBox(0.06, 0.05, 0.36, 0.012);
    arm.translate(ax, 0.58, 0.0);
    parts.push(arm);

    const stanchion = new THREE.BoxGeometry(0.04, 0.18, 0.06).toNonIndexed();
    stanchion.translate(ax, 0.48, -0.08);
    parts.push(stanchion);
  });

  // Recessed circular cup holder on the right armrest
  const cupRing = new THREE.CylinderGeometry(0.052, 0.046, 0.045, 14).toNonIndexed();
  cupRing.translate(0.255, 0.59, 0.19);
  parts.push(cupRing);

  const pedestal = new THREE.CylinderGeometry(0.045, 0.075, 0.38, 10).toNonIndexed();
  pedestal.translate(0, 0.19, 0.0);
  parts.push(pedestal);

  const basePlate = new THREE.CylinderGeometry(0.14, 0.14, 0.025, 12).toNonIndexed();
  basePlate.translate(0, 0.012, 0.0);
  parts.push(basePlate);

  const frameGeo = mergeGeometries(parts, false);
  return { upholsteryGeo, frameGeo };
}

const ZONE_META = {
  BEST: { label: "Best Seats (Prime)", hex: "#D4AF37", color: new THREE.Color("#D4AF37") },
  GREAT: { label: "Great View", hex: "#10B981", color: new THREE.Color("#10B981") },
  ACCESSIBLE: { label: "Accessible Bay", hex: "#38BDF8", color: new THREE.Color("#38BDF8") },
  STANDARD: { label: "Side / Rear", hex: "#64748B", color: new THREE.Color("#64748B") },
  DIMMED: { label: "Unassigned", hex: "#27272A", color: new THREE.Color("#27272A") },
};

const LAYOUT_MODES = [
  { id: "theater", label: "Community Hall", icon: MdChair },
  { id: "banquet", label: "Banquet", icon: MdRestaurant },
  { id: "workshop", label: "Workshop", icon: MdWorkspaces },
];

const VOICE_MODELS = [
  {
    id: "standard",
    label: "1. Standard Hall Voice (Default)",
    pitch: 1.0,
    rate: 0.96,
    elevenId: "21m00Tcm4TlvDq8ikWAM",
  },
  {
    id: "indian-deep",
    label: "2. Deep Indian Male (Baritone • ElevenLabs)",
    pitch: 0.74,
    rate: 0.88,
    elevenId: "pNInz6obpgDQGcFmaJgB",
  },
  {
    id: "kannada-native",
    label: "3. Kannada Native (kn-IN)",
    pitch: 0.96,
    rate: 0.94,
    elevenId: "EXAVITQu4vr4xnSDxMaL",
  },
  {
    id: "all-rounder",
    label: "4. All-Rounder Multilingual (All Accents)",
    pitch: 1.0,
    rate: 0.95,
    elevenId: "TxGEqnHWrfWFTfGW9XjX",
  },
  {
    id: "uttara-karnataka",
    label: "5. Uttara Karnataka Accent (Hubballi–Dharwad)",
    pitch: 0.88,
    rate: 1.02,
    elevenId: "VR6AewLTigWG4xSOukaG",
  },
];

const adaptUttaraKannada = (knText, engFallback) => {
  if (!knText || knText === engFallback) {
    return "ನಮಸ್ಕಾರ ರೀ ಎಲ್ಲಾರ್ಗೂ, ನಮ್ಮ ಸಮುದಾಯ ಭವನನ್ಯಾಗ ಸುಸ್ವಾಗತ ರೀ. ಹ್ಯಾಂಗ್ ಅದೀರಿ? ಬರ್ರಿ ರೀ, ಕೂತ್ಕೋಳ್ರಿ.";
  }
  return knText
    .replace(/सुप्रभात/g, "ಶುಭೋದಯ")
    .replace(/ಶುಭೋದಯ/g, "ನಮಸ್ಕಾರ ರೀ")
    .replace(/ನಮಸ್ಕಾರ/g, "ನಮಸ್ಕಾರ ರೀ")
    .replace(/ಎಲ್ಲರಿಗೂ/g, "ಎಲ್ಲಾರ್ಗೂ")
    .replace(/ಸ್ವಾಗತ/g, "ಸುಸ್ವಾಗತ ರೀ")
    .replace(/ಹೇಗಿದ್ದೀರಿ/g, "ಹ್ಯಾಂಗ್ ಅದೀರಿ")
    .replace(/ಹೇಗೆ/g, "ಹ್ಯಾಂಗ")
    .replace(/ಯಾಕೆ/g, "ಯಾಕ")
    .replace(/ಏನು/g, "ಏನ್ರೀ")
    .replace(/ಬನ್ನಿ/g, "ಬರ್ರಿ ರೀ")
    .replace(/ಕುಳಿತುಕೊಳ್ಳಿ/g, "ಕೂತ್ಕೋಳ್ರಿ")
    .replace(/ಚೆನ್ನಾಗಿದ್ದೇನೆ/g, "ಛಲೋ ಅದೀನಿ")
    .replace(/ಚೆನ್ನಾಗಿದೆ/g, "ಭಾಳ ಛಲೋ ಐತಿ")
    .replace(/ಮಾಡುತ್ತಿದ್ದೇವೆ/g, "ಮಾಡಾಕತ್ತೀವಿ")
    .replace(/ಮಾಡುತ್ತಿದ್ದೀರಿ/g, "ಮಾಡಾಕತ್ತೀರಿ")
    .replace(/ದಲ್ಲಿ/g, "ನ್ಯಾಗ")
    .replace(/ನಲ್ಲಿ/g, "ನ್ಯಾಗ")
    .replace(/ಧನ್ಯವಾದಗಳು/g, "ಭಾಳ ಧನ್ಯವಾದ ರೀ");
};

function generateHallGeometryData(capacity, layoutMode, isTheatreLayout = false) {
  const exactCapacity = Math.max(20, Number(capacity) || 300);
  const seats = [];
  const furniture = []; // round banquet tables or workshop pods

  let roomWidth = 26;
  let roomDepth = 30;
  let aisleXs = [0];
  let idealCinemaZ = 0;

  if (layoutMode === "banquet") {
    const seatsPerTable = 8;
    const tableCount = Math.ceil(exactCapacity / seatsPerTable);
    const cols = Math.min(6, Math.max(3, Math.ceil(Math.sqrt(tableCount * 1.2))));
    const rows = Math.ceil(tableCount / cols);
    const spacingX = 4.6;
    const spacingZ = 4.6;
    roomWidth = Math.max(24, cols * spacingX + 6);
    roomDepth = Math.max(28, rows * spacingZ + 14);

    let seatIdx = 0;
    for (let t = 0; t < tableCount; t++) {
      const r = Math.floor(t / cols);
      const c = t % cols;
      const tx = (c - (cols - 1) / 2) * spacingX;
      const tz = -roomDepth / 2 + 11.2 + r * spacingZ;
      furniture.push({ type: "table", x: tx, y: 0.72, z: tz, radius: 1.05 });

      const chairsThisTable = Math.min(seatsPerTable, exactCapacity - seatIdx);
      for (let k = 0; k < chairsThisTable; k++) {
        const angle = (k / chairsThisTable) * Math.PI * 2;
        const sx = tx + Math.cos(angle) * 1.48;
        const sz = tz + Math.sin(angle) * 1.48;
        const rotY = Math.atan2(tx - sx, tz - sz);
        seats.push({
          id: seatIdx,
          rowLabel: `T${t + 1}`,
          seatNum: k + 1,
          x: sx,
          y: 0,
          z: sz,
          rotY,
          isAccessible: r === 0 && (c === 0 || c === cols - 1) && k < 2,
          isBalcony: false,
        });
        seatIdx += 1;
      }
    }
  } else if (layoutMode === "workshop") {
    const seatsPerPod = 6;
    const podCount = Math.ceil(exactCapacity / seatsPerPod);
    const cols = Math.min(5, Math.max(3, Math.ceil(Math.sqrt(podCount * 1.2))));
    const rows = Math.ceil(podCount / cols);
    const spacingX = 5.2;
    const spacingZ = 4.4;
    roomWidth = Math.max(24, cols * spacingX + 6);
    roomDepth = Math.max(28, rows * spacingZ + 14);

    let seatIdx = 0;
    for (let p = 0; p < podCount; p++) {
      const r = Math.floor(p / cols);
      const c = p % cols;
      const px = (c - (cols - 1) / 2) * spacingX;
      const pz = -roomDepth / 2 + 11.2 + r * spacingZ;
      furniture.push({ type: "pod", x: px, y: 0.72, z: pz, width: 2.5, depth: 1.2 });

      const chairsThisPod = Math.min(seatsPerPod, exactCapacity - seatIdx);
      const offsets = [
        [-0.8, -0.95, 0],
        [0, -0.95, 0],
        [0.8, -0.95, 0],
        [-0.8, 0.95, Math.PI],
        [0, 0.95, Math.PI],
        [0.8, 0.95, Math.PI],
      ];
      for (let k = 0; k < chairsThisPod; k++) {
        const [ox, oz, rot] = offsets[k];
        seats.push({
          id: seatIdx,
          rowLabel: `P${p + 1}`,
          seatNum: k + 1,
          x: px + ox,
          y: 0,
          z: pz + oz,
          rotY: rot,
          isAccessible: r === 0 && (c === 0 || c === cols - 1) && k === 0,
          isBalcony: false,
        });
        seatIdx += 1;
      }
    }
  } else {
    // THEATER SEATING — Exact chairs with center aisle + stepped elevation
    // Venues >= 700 seats use an unobstructed Two-Tier Amphitheater Bowl (no overlapping deck)
    const hasTwoTiers = exactCapacity >= 700;
    const mainFloorCount = hasTwoTiers ? Math.floor(exactCapacity * 0.62) : exactCapacity;
    const cols = Math.min(28, Math.max(16, Math.round(Math.sqrt(mainFloorCount * 1.45))));
    const mainRows = Math.ceil(mainFloorCount / cols);
    const spacingX = 0.88;
    const spacingZ = 1.08;
    const aisleGap = isTheatreLayout ? 1.55 : 1.9;

    const upperCount = hasTwoTiers ? exactCapacity - mainFloorCount : 0;
    const upperRows = hasTwoTiers ? Math.ceil(upperCount / cols) : 0;
    const crossAisleGap = hasTwoTiers ? 2.6 : 0;
    const totalRows = mainRows + upperRows;

    roomWidth = Math.max(24, cols * spacingX + aisleGap * (isTheatreLayout ? 2 : 1) + 6);
    roomDepth = Math.max(30, totalRows * spacingZ + crossAisleGap + 17);
    const frontRowZ = -roomDepth / 2 + 11.4;
    idealCinemaZ = frontRowZ + mainRows * spacingZ * 0.56;

    const leftCut = Math.floor(cols * 0.22);
    const rightCut = Math.floor(cols * 0.78);
    if (isTheatreLayout) {
      aisleXs = [
        (leftCut - 0.5 - (cols - 1) / 2) * spacingX - aisleGap / 2,
        (rightCut - 0.5 - (cols - 1) / 2) * spacingX + aisleGap / 2,
      ];
    }

    for (let i = 0; i < mainFloorCount; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      let sideOffset;
      if (isTheatreLayout) {
        sideOffset = c < leftCut ? -aisleGap : c >= rightCut ? aisleGap : 0;
      } else {
        const half = cols / 2;
        sideOffset = c >= half ? aisleGap / 2 : -aisleGap / 2;
      }
      const sx = (c - (cols - 1) / 2) * spacingX + sideOffset;
      const sz = frontRowZ + r * spacingZ;
      const sy = r * 0.085;
      const rowChar = String.fromCharCode(65 + (r % 26)) + (r >= 26 ? Math.floor(r / 26) : "");

      seats.push({
        id: i,
        rowLabel: rowChar,
        seatNum: c + 1,
        x: sx,
        y: sy,
        z: sz,
        rotY: Math.PI, // facing stage (-Z)
        isAccessible: r === 0 && (c < 2 || c >= cols - 2),
        isBalcony: false,
      });
    }

    if (hasTwoTiers) {
      const upperStartZ = frontRowZ + mainRows * spacingZ + crossAisleGap;
      const upperBaseY = mainRows * 0.085 + 0.45;
      for (let j = 0; j < upperCount; j++) {
        const r = Math.floor(j / cols);
        const c = j % cols;
        let sideOffset;
        if (isTheatreLayout) {
          sideOffset = c < leftCut ? -aisleGap : c >= rightCut ? aisleGap : 0;
        } else {
          const half = cols / 2;
          sideOffset = c >= half ? aisleGap / 2 : -aisleGap / 2;
        }
        const sx = (c - (cols - 1) / 2) * spacingX + sideOffset;
        const sz = upperStartZ + r * spacingZ;
        const sy = upperBaseY + r * 0.19;

        seats.push({
          id: mainFloorCount + j,
          rowLabel: `T2-${r + 1}`,
          seatNum: c + 1,
          x: sx,
          y: sy,
          z: sz,
          rotY: Math.PI - sx * 0.012,
          isAccessible: false,
          isBalcony: true,
        });
      }
    }
  }

  // Score every seat for District-app quality coloring (0..100)
  // For Theatres: middle-center Dolby Atmos 360° sweet spot is Prime; front rows & far edges drop off
  const stageOriginZ = -roomDepth / 2 + 2.5;
  seats.forEach((s) => {
    if (isTheatreLayout && layoutMode === "theater") {
      const zPenalty = Math.abs(s.z - idealCinemaZ) / (roomDepth * 0.4);
      const centerPenalty = Math.abs(s.x) / (roomWidth * 0.42);
      const balconyPenalty = s.isBalcony ? 0.1 : 0;
      const raw = 99 - zPenalty * 20 - centerPenalty * 18 - balconyPenalty * 25;
      s.sightline = Math.max(68, Math.min(99, Math.round(raw)));
    } else {
      const dist = Math.hypot(s.x, s.z - stageOriginZ);
      const centerPenalty = Math.abs(s.x) / (roomWidth * 0.5);
      const distNorm = Math.min(1, dist / (roomDepth * 0.95));
      const balconyPenalty = s.isBalcony ? 0.12 : 0;
      const raw = 99 - distNorm * 18 - centerPenalty * 14 - balconyPenalty * 40;
      s.sightline = Math.max(66, Math.min(99, Math.round(raw)));
    }
  });

  // Assign District-app zones
  const nonAccessible = seats
    .filter((s) => !s.isAccessible)
    .sort((a, b) => b.sightline - a.sightline);

  const bestCutoff = Math.floor(nonAccessible.length * 0.36);
  const greatCutoff = Math.floor(nonAccessible.length * 0.76);

  nonAccessible.forEach((s, idx) => {
    if (idx < bestCutoff) s.zone = "BEST";
    else if (idx < greatCutoff) s.zone = "GREAT";
    else s.zone = "STANDARD";
  });

  seats.forEach((s) => {
    if (s.isAccessible) s.zone = "ACCESSIBLE";
  });

  // Priority order for guest-fill preview (accessible + highest sightline first)
  const sortedForFill = [...seats].sort((a, b) => {
    if (a.isAccessible !== b.isAccessible) return a.isAccessible ? -1 : 1;
    return b.sightline - a.sightline;
  });
  sortedForFill.forEach((s, rank) => {
    s.fillRank = rank;
  });

  return { seats, furniture, roomWidth, roomDepth, stageZ: -roomDepth / 2 + 2.8, aisleXs };
}

const Hall3DExplorer = ({
  hall,
  guestCount,
  onGuestCountChange,
  layoutMode,
  onLayoutModeChange,
  onProceedToBooking,
  embedded = false,
  readOnly = false,
  selectedSeats = [],
  onToggleSeat,
  occupiedSeatLabels = [],
  onSelectMovie,
  snackCombo = false,
  onToggleSnackCombo,
}) => {
  const wrapperRef = useRef(null);
  const mountRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraTweenRef = useRef(null);
  const seatMeshRef = useRef(null);
  const backMeshRef = useRef(null);
  const acousticGroupRef = useRef(null);
  const screenMeshRef = useRef(null);
  const screenCanvasTexRef = useRef(null);
  const videoTexRef = useRef(null);
  const videoRef = useRef(null);
  const fileInputRef = useRef(null);
  const toggleMoviePlayRef = useRef(null);
  const maxAnisoRef = useRef(4);
  const snackGroupRef = useRef(null);
  const ambientLightRef = useRef(null);
  const keyLightRef = useRef(null);
  const selectedSeatRef = useRef(null);
  const micRingGroupRef = useRef(null);
  const isMicSpeakingRef = useRef(false);
  const onToggleSeatRef = useRef(null);
  const occupiedLabelsRef = useRef([]);
  onToggleSeatRef.current = onToggleSeat;
  occupiedLabelsRef.current = occupiedSeatLabels;

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activePreset, setActivePreset] = useState("overview");
  const [showGuestFill, setShowGuestFill] = useState(true);
  const [showAcoustics, setShowAcoustics] = useState(false);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [reservedSeat, setReservedSeat] = useState(null);
  const [hasSnacks, setHasSnacks] = useState(false);
  const [houseLightsOn, setHouseLightsOn] = useState(false);
  const [micText, setMicText] = useState("Good morning everyone, welcome to Bengaluru Civic Hall.");
  const [sourceEnglishText, setSourceEnglishText] = useState(
    "Good morning everyone, welcome to Bengaluru Civic Hall."
  );
  const [micLang, setMicLang] = useState("en");
  const [selectedVoiceModel, setSelectedVoiceModel] = useState("standard");
  const [isTranslating, setIsTranslating] = useState(false);
  const [elevenLabsKey, setElevenLabsKey] = useState("");
  const [showElevenKey, setShowElevenKey] = useState(false);
  const [activeVoiceLabel, setActiveVoiceLabel] = useState("System Default");
  const [showMicModal, setShowMicModal] = useState(false);
  const [isMicSpeaking, setIsMicSpeaking] = useState(false);
  selectedSeatRef.current = selectedSeat;
  isMicSpeakingRef.current = isMicSpeaking;

  // Movie / Film Vault option ONLY for Theatres & Cinema, never for Civic/Sabha/Convention function halls
  const hasTheatreMovieScreen =
    hall?.category === "Theatre & Arts" ||
    hall?.category === "PVR INOX" ||
    /cinema|film|theatre|pvr|inox/i.test(hall?.name || "");
  const isPvrInoxVenue = hall?.category === "PVR INOX" || /pvr|inox/i.test(hall?.name || "");
  const [is4dxTesting, setIs4dxTesting] = useState(false);
  const is4dxTestingRef = useRef(false);
  is4dxTestingRef.current = is4dxTesting;
  const [movieQuery, setMovieQuery] = useState("");
  const [showMovieDrawer, setShowMovieDrawer] = useState(false);
  const [activeMovie, setActiveMovie] = useState(CINEMA_MOVIES[0]);
  const [isMoviePlaying, setIsMoviePlaying] = useState(false);
  const [isMovieMuted, setIsMovieMuted] = useState(false);
  const [isNearScreen, setIsNearScreen] = useState(false);
  const [videoError, setVideoError] = useState("");

  const exactCapacity = Number(hall?.capacity) || 450;
  const safeGuests = Math.max(20, Math.min(exactCapacity, Number(guestCount) || 200));

  const hallData = useMemo(
    () => generateHallGeometryData(exactCapacity, layoutMode, hasTheatreMovieScreen),
    [exactCapacity, layoutMode, hasTheatreMovieScreen]
  );

  // Distance-based Function Hall Podium Mic Metrics (front/prime = loud & crisp, back row = quieter)
  const micMetrics = useMemo(() => {
    const podiumZ = hallData.stageZ + 1.35;
    const refSeat = selectedSeat || hallData.seats[Math.floor(hallData.seats.length * 0.15)] || { x: 0, y: 0, z: podiumZ + 8 };
    const dist = Math.hypot(refSeat.x, refSeat.z - podiumZ);
    const maxSpan = Math.max(18, hallData.roomDepth * 0.85);
    const volume = Math.max(0.18, Math.min(1, 1 - Math.max(0, dist - 5.5) / maxSpan));
    return {
      dist,
      volume,
      volumePct: Math.round(volume * 100),
      db: Math.round(58 + volume * 28),
      clarity: Math.round(56 + volume * 43),
    };
  }, [selectedSeat, hallData]);

  const convertMicLanguage = async (targetLang) => {
    setMicLang(targetLang);
    const baseEng = (sourceEnglishText || micText || "").trim() || "Good morning everyone.";
    if (targetLang === "en") {
      setMicText(baseEng);
      return;
    }
    setIsTranslating(true);
    try {
      const tl = targetLang === "hi" ? "hi" : "kn";
      let translated = "";
      try {
        const gRes = await fetch(
          `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${tl}&dt=t&q=${encodeURIComponent(
            baseEng
          )}`
        );
        if (gRes.ok) {
          const gData = await gRes.json();
          if (Array.isArray(gData?.[0])) {
            translated = gData[0].map((seg) => seg?.[0] || "").join("");
          }
        }
      } catch {
        // Fall through to MyMemory
      }
      if (!translated) {
        const pair = targetLang === "hi" ? "en|hi" : "en|kn";
        const res = await fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(baseEng)}&langpair=${pair}`
        );
        const data = await res.json();
        translated = data?.responseData?.translatedText || "";
      }
      if (!translated || translated.toLowerCase().includes("mymemory warning")) {
        translated =
          targetLang === "hi"
            ? "सुप्रभात सभी को, हमारे सामुदायिक भवन में आपका हार्दिक स्वागत है।"
            : "ಎಲ್ಲರಿಗೂ ಶುಭೋದಯ, ನಮ್ಮ ಸಮುದಾಯ ಭವನಕ್ಕೆ ಹಾರ್ದಿಕ ಸ್ವಾಗತ.";
      }
      if (targetLang === "uk") {
        translated = adaptUttaraKannada(translated, baseEng);
        setSelectedVoiceModel("uttara-karnataka");
      } else if (targetLang === "kn") {
        translated = translated.replace(/सुप्रभात/g, "ಶುಭೋದಯ");
        setSelectedVoiceModel("kannada-native");
      } else if (targetLang === "hi") {
        if (selectedVoiceModel === "kannada-native" || selectedVoiceModel === "uttara-karnataka") {
          setSelectedVoiceModel("all-rounder");
        }
      }
      setMicText(translated);
    } catch {
      if (targetLang === "hi") {
        setMicText("सुप्रभात सभी को, हमारे सामुदायिक भवन में आपका हार्दिक स्वागत है।");
      } else if (targetLang === "uk") {
        setMicText(
          "ನಮಸ್ಕಾರ ರೀ ಎಲ್ಲಾರ್ಗೂ, ನಮ್ಮ ಸಮುದಾಯ ಭವನನ್ಯಾಗ ಸುಸ್ವಾಗತ ರೀ. ಹ್ಯಾಂಗ್ ಅದೀರಿ?"
        );
      } else {
        setMicText("ಎಲ್ಲರಿಗೂ ಶುಭೋದಯ, ನಮ್ಮ ಸಮುದಾಯ ಭವನಕ್ಕೆ ಹಾರ್ದಿಕ ಸ್ವಾಗತ.");
      }
    } finally {
      setIsTranslating(false);
    }
  };

  const runMicCheck = async () => {
    const text = (micText || "").trim() || "Good morning everyone, testing podium microphone.";
    const vol = micMetrics.volume;
    const modelCfg = VOICE_MODELS.find((v) => v.id === selectedVoiceModel) || VOICE_MODELS[0];

    // 1. Subtle Web Audio API Podium Mic-On Cue + Distance-Scaled Hall Reverb Tail
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(520, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(360, ctx.currentTime + 0.14);
        gain.gain.setValueAtTime(0.08 * vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

        const len = Math.floor(ctx.sampleRate * 0.75);
        const imp = ctx.createBuffer(1, len, ctx.sampleRate);
        const ch = imp.getChannelData(0);
        for (let i = 0; i < len; i++) {
          ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4);
        }
        const conv = ctx.createConvolver();
        conv.buffer = imp;
        const wetGain = ctx.createGain();
        wetGain.gain.value = 0.25 + (1 - vol) * 0.55;

        osc.connect(gain);
        gain.connect(ctx.destination);
        gain.connect(conv);
        conv.connect(wetGain);
        wetGain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.36);
        setTimeout(() => ctx.close().catch(() => {}), 1200);
      }
    } catch (err) {
      // Ignore if audio context blocked
    }

    // 2. Optional ElevenLabs Real Voice Synthesis (when API key is provided)
    if (elevenLabsKey.trim()) {
      try {
        setIsMicSpeaking(true);
        setActiveVoiceLabel(`ElevenLabs (${modelCfg.label.split(".")[1]?.trim() || "Voice"})`);
        const resp = await fetch(
          `https://api.elevenlabs.io/v1/text-to-speech/${modelCfg.elevenId}`,
          {
            method: "POST",
            headers: {
              "xi-api-key": elevenLabsKey.trim(),
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              text,
              model_id: "eleven_multilingual_v2",
              voice_settings: { stability: 0.55, similarity_boost: 0.78 },
            }),
          }
        );
        if (resp.ok) {
          const blob = await resp.blob();
          const audio = new Audio(URL.createObjectURL(blob));
          audio.volume = vol;
          audio.onended = () => setIsMicSpeaking(false);
          audio.onerror = () => setIsMicSpeaking(false);
          await audio.play();
          return;
        }
      } catch {
        // Fallback to Web Speech API below
      }
    }

    // 3. Browser Web Speech API with 5-Model Voice Selection, Script Auto-Matching & Distance Volume
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
      const voices = window.speechSynthesis.getVoices() || [];
      const hasHindiScript = /[\u0900-\u097F]/.test(text) || micLang === "hi";
      const hasKannadaScript =
        /[\u0C80-\u0CFF]/.test(text) || micLang === "kn" || micLang === "uk";

      const targetLangCode = hasHindiScript
        ? "hi-IN"
        : hasKannadaScript
        ? "kn-IN"
        : "en-IN";
      const langPrefix = targetLangCode.slice(0, 2);

      let chosen = null;
      if (hasHindiScript) {
        chosen =
          voices.find((v) => /hi/i.test(v.lang) && /google|hemant|madhur|kalpana|swara/i.test(v.name)) ||
          voices.find((v) => /hi/i.test(v.lang)) ||
          null;
      } else if (hasKannadaScript) {
        chosen =
          voices.find((v) => /kn/i.test(v.lang) && /google|gagan|sapna/i.test(v.name)) ||
          voices.find((v) => /kn/i.test(v.lang)) ||
          null;
      } else if (selectedVoiceModel === "indian-deep") {
        chosen =
          voices.find((v) => /en-IN/i.test(v.lang) && /ravi|rishi|prabhat|male|india/i.test(v.name)) ||
          voices.find((v) => /en-IN/i.test(v.lang)) ||
          null;
      } else {
        chosen =
          voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ||
          voices.find((v) => /en-IN/i.test(v.lang)) ||
          voices[0] ||
          null;
      }

      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = chosen?.lang || targetLangCode;
      if (chosen) utter.voice = chosen;
      utter.volume = vol;
      utter.rate = modelCfg.rate;
      utter.pitch = modelCfg.pitch;
      utter.onstart = () => setIsMicSpeaking(true);
      utter.onend = () => setIsMicSpeaking(false);
      utter.onerror = () => setIsMicSpeaking(false);

      setActiveVoiceLabel(
        chosen ? `${chosen.name} (${chosen.lang})` : `${targetLangCode} Browser Voice`
      );
      setIsMicSpeaking(true);
      setTimeout(() => {
        try {
          window.speechSynthesis.speak(utter);
        } catch {
          setIsMicSpeaking(false);
        }
      }, 65);
    } else {
      setIsMicSpeaking(true);
      setTimeout(() => setIsMicSpeaking(false), 1800);
    }
  };

  // Camera preset helper
  const flyCameraTo = (pos, target, presetName = "custom") => {
    setActivePreset(presetName);
    cameraTweenRef.current = {
      pos: new THREE.Vector3(...pos),
      target: new THREE.Vector3(...target),
    };
  };

  const handlePresetClick = (preset) => {
    const { roomWidth, roomDepth, stageZ } = hallData;
    setSelectedSeat(null);
    if (preset === "overview") {
      flyCameraTo([roomWidth * 0.56, 13.5, roomDepth * 0.56], [0, 1.2, 0], "overview");
    } else if (preset === "top") {
      flyCameraTo([0, Math.max(24, roomDepth * 0.92), 0.1], [0, 0, 0], "top");
    } else if (preset === "stage") {
      if (layoutMode === "banquet") {
        flyCameraTo([0, 2.35, stageZ + 4.4], [0, 1.3, stageZ - 0.35], "stage");
      } else if (layoutMode === "workshop") {
        flyCameraTo([0, 2.65, stageZ + 4.8], [0, 2.65, stageZ - 1.55], "stage");
      } else {
        flyCameraTo([0, 2.8, stageZ + 0.8], [0, 1.4, roomDepth * 0.25], "stage");
      }
    } else if (preset === "rear") {
      flyCameraTo([0, 8.5, roomDepth * 0.48], [0, 1.8, stageZ], "rear");
    } else if (preset === "screen") {
      flyCameraTo([0, 4.05, stageZ + 11.4], [0, 4.05, stageZ - 1.9], "screen");
      setShowMovieDrawer(true);
    }
  };

  const filteredMovies = useMemo(() => {
    const q = movieQuery.trim().toLowerCase();
    if (!q) return CINEMA_MOVIES;
    return CINEMA_MOVIES.filter(
      (m) => m.title.toLowerCase().includes(q) || m.genre.toLowerCase().includes(q)
    );
  }, [movieQuery]);

  const startMoviePlayback = async (movieObj) => {
    const vid = videoRef.current;
    if (!vid || !movieObj) return;
    setVideoError("");
    setActiveMovie(movieObj);
    if (onSelectMovie) onSelectMovie(movieObj);
    if (vid.src !== movieObj.url) {
      vid.src = movieObj.url;
      vid.load();
    }
    vid.muted = isMovieMuted;
    try {
      await vid.play();
      setIsMoviePlaying(true);
      if (screenMeshRef.current) {
        if (videoTexRef.current) videoTexRef.current.dispose();
        const vTex = new THREE.VideoTexture(vid);
        vTex.colorSpace = THREE.SRGBColorSpace;
        vTex.minFilter = THREE.LinearFilter;
        vTex.magFilter = THREE.LinearFilter;
        vTex.anisotropy = maxAnisoRef.current || 4;
        videoTexRef.current = vTex;
        screenMeshRef.current.material.map = vTex;
        screenMeshRef.current.material.needsUpdate = true;
      }
    } catch (err) {
      setVideoError("Click Play again or load a local .mp4 file.");
      setIsMoviePlaying(false);
    }
  };

  const toggleMoviePlay = async () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (isMoviePlaying && !vid.paused) {
      vid.pause();
      setIsMoviePlaying(false);
    } else {
      await startMoviePlayback(activeMovie);
    }
  };
  toggleMoviePlayRef.current = toggleMoviePlay;

  const handleLocalMovieUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    const localMovie = {
      id: `local-${Date.now()}`,
      title: file.name.replace(/\.[^/.]+$/, ""),
      genre: "Local Cinema File",
      duration: "HD",
      url: blobUrl,
    };
    startMoviePlayback(localMovie);
    setShowMovieDrawer(false);
  };

  const handleSitInSeat = (seat) => {
    if (!seat) return;
    flyCameraTo(
      [seat.x, seat.y + 1.25, seat.z],
      [0, 1.9, hallData.stageZ],
      "seat-pov"
    );
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && wrapperRef.current) {
        await wrapperRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.warn("Fullscreen unavailable:", err);
    }
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Build & manage Three.js Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 560;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0D1117");
    scene.fog = new THREE.Fog("#0D1117", 36, 85);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 140);
    const { roomWidth, roomDepth, stageZ, seats, furniture } = hallData;
    camera.position.set(roomWidth * 0.56, 13.5, roomDepth * 0.56);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    maxAnisoRef.current = renderer.capabilities.getMaxAnisotropy();
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.48;
    roomEnv.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    controls.minDistance = 2.5;
    controls.maxDistance = 58;
    controls.target.set(0, 1.2, 0);
    controlsRef.current = controls;

    // Cancel automatic camera tween if user grabs orbit controls
    const stopTween = () => {
      cameraTweenRef.current = null;
    };
    controls.addEventListener("start", stopTween);

    const isTheatreVenue =
      hall?.category === "Theatre & Arts" ||
      hall?.category === "PVR INOX" ||
      /cinema|film|theatre|pvr|inox/i.test(hall?.name || "");

    // Lighting (Dark Cinema Contrast in Theatres; Warm Architectural Glow in Function Halls)
    const ambient = new THREE.AmbientLight("#E2E8F0", isTheatreVenue ? 0.55 : 0.72);
    scene.add(ambient);
    ambientLightRef.current = ambient;

    const keyLight = new THREE.DirectionalLight("#FFF5E4", isTheatreVenue ? 1.05 : 1.35);
    keyLight.position.set(14, 22, 12);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);
    keyLightRef.current = keyLight;

    const fourDxLight = new THREE.PointLight("#38BDF8", 0, 52);
    fourDxLight.position.set(0, 8.2, 1.5);
    scene.add(fourDxLight);

    if (!isTheatreVenue) {
      const stageSpot = new THREE.SpotLight("#FDE68A", 2.2, 45, Math.PI / 4, 0.5);
      stageSpot.position.set(0, 9.5, stageZ + 4);
      stageSpot.target.position.set(0, 1, stageZ);
      scene.add(stageSpot);
      scene.add(stageSpot.target);

      const fillLight = new THREE.DirectionalLight("#93C5FD", 0.4);
      fillLight.position.set(-15, 10, -10);
      scene.add(fillLight);
    }

    // Architectural Floor (Procedural Woven Carpet in Theatres, Slate Grid in Function Halls)

    let carpetTex = null;
    if (isTheatreVenue) {
      const cCanvas = document.createElement("canvas");
      cCanvas.width = 128;
      cCanvas.height = 128;
      const cCtx = cCanvas.getContext("2d");
      if (cCtx) {
        cCtx.fillStyle = "#161B24";
        cCtx.fillRect(0, 0, 128, 128);
        for (let y = 0; y < 128; y += 4) {
          cCtx.fillStyle = y % 8 === 0 ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.14)";
          cCtx.fillRect(0, y, 128, 2);
        }
        for (let x = 0; x < 128; x += 4) {
          cCtx.fillStyle = x % 8 === 0 ? "rgba(255,255,255,0.018)" : "rgba(0,0,0,0.09)";
          cCtx.fillRect(x, 0, 2, 128);
        }
      }
      carpetTex = new THREE.CanvasTexture(cCanvas);
      carpetTex.wrapS = THREE.RepeatWrapping;
      carpetTex.wrapT = THREE.RepeatWrapping;
      carpetTex.repeat.set(14, 18);
      carpetTex.colorSpace = THREE.SRGBColorSpace;
    }

    const floorGeo = new THREE.BoxGeometry(roomWidth, 0.2, roomDepth);
    const floorMat = new THREE.MeshStandardMaterial({
      color: isTheatreVenue ? "#1F2633" : "#1B2029",
      map: carpetTex,
      roughness: isTheatreVenue ? 0.88 : 0.75,
      metalness: isTheatreVenue ? 0.04 : 0.1,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -0.1;
    floor.receiveShadow = true;
    scene.add(floor);

    if (!isTheatreVenue) {
      // Subtle Grid Lines on Floor for Function Halls
      const grid = new THREE.GridHelper(Math.max(roomWidth, roomDepth), 28, "#2A3241", "#1F2633");
      grid.position.y = 0.01;
      scene.add(grid);
    }

    // Perimeter Low Architectural Glass/Slate Walls
    const wallMat = new THREE.MeshStandardMaterial({
      color: "#222936",
      roughness: 0.6,
      transparent: true,
      opacity: 0.45,
    });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomWidth, 7.5, 0.3), wallMat);
    backWall.position.set(0, 3.75, -roomDepth / 2);
    scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, roomDepth), wallMat);
    leftWall.position.set(-roomWidth / 2, 3.1, 0);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, roomDepth), wallMat);
    rightWall.position.set(roomWidth / 2, 3.1, 0);
    scene.add(rightWall);

    // Shared Architectural Polish: Warm Wood Acoustic Wall Slats + Gold LED Strips + Surround Speakers
    const woodMat = new THREE.MeshStandardMaterial({ color: "#9C6B43", roughness: 0.55 });
    const ledGoldMat = new THREE.MeshStandardMaterial({
      color: "#D4AF37",
      emissive: "#D4AF37",
      emissiveIntensity: 0.65,
      roughness: 0.25,
    });
    const speakerMat = new THREE.MeshStandardMaterial({ color: "#111827", roughness: 0.5, metalness: 0.2 });

    const panelCount = 5;
    for (let i = 0; i < panelCount; i++) {
      const pz = -roomDepth * 0.3 + i * ((roomDepth * 0.62) / (panelCount - 1));
      [-1, 1].forEach((side) => {
        const wallX = side * (roomWidth / 2 - 0.22);
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.2, 1.8), woodMat);
        slat.position.set(wallX, 2.7, pz);
        scene.add(slat);

        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.2, 0.08), ledGoldMat);
        strip.position.set(wallX - side * 0.08, 2.7, pz + 0.94);
        scene.add(strip);

        if (i % 2 === 1) {
          const spk = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.55, 0.36), speakerMat);
          spk.position.set(wallX - side * 0.22, 3.8, pz);
          scene.add(spk);
        }
      });
    }

    // Emergency Exit Double Doors + Glowing Green EXIT Header Signs
    const doorMat = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.6 });
    const exitSignMat = new THREE.MeshStandardMaterial({
      color: "#10B981",
      emissive: "#10B981",
      emissiveIntensity: 0.9,
    });
    [-roomWidth / 2 + 2.2, roomWidth / 2 - 2.2].forEach((dx) => {
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, 0.16), doorMat);
      door.position.set(dx, 1.2, -roomDepth / 2 + 0.22);
      scene.add(door);

      const exitSign = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.22, 0.08), exitSignMat);
      exitSign.position.set(dx, 2.65, -roomDepth / 2 + 0.26);
      scene.add(exitSign);
    });

    // Category Detection for Realistic 3D Stage & Interior Elements
    const isCinema =
      hall?._id === "hall-suchitra" ||
      hall?.category === "PVR INOX" ||
      /cinema|film|pvr|inox/i.test(hall?.name || "");
    const isCivic = hall?.category === "Civic Hall";
    const isAuditorium =
      !isCinema &&
      !isCivic &&
      (hall?.category === "Convention" || /auditorium/i.test(hall?.name || ""));
    const isSabha = hall?.category === "Cultural Sabha" && !isAuditorium;
    const isTheatre = hall?.category === "Theatre & Arts" && !isCinema;

    // Main Stage & Apron Trim (Community Hall / Theatre Mode ONLY — Banquet & Workshop have their own dedicated floor setups)
    const stageWidth = Math.min(roomWidth - 4, 15.5);
    if (layoutMode === "theater") {
      const stageGeo = new THREE.BoxGeometry(stageWidth, 0.9, 4.6);
      const stageMat = new THREE.MeshStandardMaterial({
        color: isCinema ? "#2D3340" : isAuditorium ? "#9E6A3B" : isSabha ? "#7C4D2B" : "#8C6843",
        roughness: 0.48,
      });
      const stage = new THREE.Mesh(stageGeo, stageMat);
      stage.position.set(0, 0.45, stageZ);
      stage.receiveShadow = true;
      scene.add(stage);

      // Side Stage Stairs & Side Velvet Curtains for Auditoriums (from JSS Auditorium reference)
      if (isAuditorium) {
        const stairMat = new THREE.MeshStandardMaterial({ color: "#8B5A2B", roughness: 0.52 });
        [-stageWidth / 2 - 0.55, stageWidth / 2 + 0.55].forEach((sx) => {
          for (let st = 0; st < 3; st++) {
            const step = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.28 * (3 - st), 1.4), stairMat);
            step.position.set(sx, (0.28 * (3 - st)) / 2, stageZ + 0.6 + st * 0.5);
            scene.add(step);
          }
        });

        const curtainMat = new THREE.MeshStandardMaterial({ color: "#111A2E", roughness: 0.85 });
        [-stageWidth * 0.44, stageWidth * 0.44].forEach((cx) => {
          const curtain = new THREE.Mesh(new THREE.BoxGeometry(1.3, 4.1, 0.5), curtainMat);
          curtain.position.set(cx, 2.95, stageZ - 1.75);
          scene.add(curtain);
        });
        const valance = new THREE.Mesh(new THREE.BoxGeometry(stageWidth * 0.95, 0.65, 0.5), curtainMat);
        valance.position.set(0, 4.75, stageZ - 1.75);
        scene.add(valance);

        // Line-Array Speakers flanking the stage
        [-stageWidth * 0.54, stageWidth * 0.54].forEach((lx) => {
          const lineArr = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.45, 0.55), speakerMat);
          lineArr.position.set(lx, 4.1, stageZ - 0.6);
          lineArr.rotation.x = 0.18;
          scene.add(lineArr);
        });
      }

      // Subtle Gold Stage Apron Trim
      const stageTrim = new THREE.Mesh(new THREE.BoxGeometry(stageWidth, 0.06, 0.1), ledGoldMat);
      stageTrim.position.set(0, 0.9, stageZ + 2.28);
      scene.add(stageTrim);
    }

    // Carpeted Aisle(s) in Theater Mode (Twin Side Aisles for Theatres, Center Aisle for Function Halls)
    if (layoutMode === "theater") {
      const aisleMat = new THREE.MeshStandardMaterial({
        color: isCinema || isTheatre ? "#1F242D" : "#1E293B",
        roughness: 0.85,
      });
      const aisleLen = roomDepth - 9;
      (hallData.aisleXs || [0]).forEach((ax) => {
        const aisleCarpet = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.03, aisleLen), aisleMat);
        aisleCarpet.position.set(ax, 0.02, 2.5);
        scene.add(aisleCarpet);
      });
    }

    // Dynamic 2x Retina Canvas Texture for IMAX Movie or Live Venue LED Backdrop
    const screenCanvas = document.createElement("canvas");
    screenCanvas.width = 1280;
    screenCanvas.height = 640;
    const sCtx = screenCanvas.getContext("2d");
    const screenTexture = new THREE.CanvasTexture(screenCanvas);
    screenTexture.colorSpace = THREE.SRGBColorSpace;
    screenTexture.anisotropy = maxAnisoRef.current || 4;
    const posterCache = {};
    if (isCinema || isTheatre) {
      CINEMA_MOVIES.slice(0, 4).forEach((mv) => {
        if (!mv.poster) return;
        const img = new Image();
        img.src = mv.poster;
        posterCache[mv.id] = img;
      });
    }

    let workshopSlide = 0;
    const drawScreenFrame = (t) => {
      if (!sCtx) return;
      sCtx.save();
      sCtx.scale(2, 2);
      if (!isCinema && !isTheatre && layoutMode === "workshop") {
        // 4K Interactive Workshop Smartboard: "How ML Models Work" (3 clickable slides)
        sCtx.fillStyle = "#0B1120";
        sCtx.fillRect(0, 0, 640, 320);
        sCtx.strokeStyle = "#38BDF8";
        sCtx.lineWidth = 3;
        sCtx.strokeRect(10, 10, 620, 300);

        sCtx.fillStyle = "#38BDF8";
        sCtx.font = "bold 11px monospace";
        sCtx.textAlign = "left";
        sCtx.fillText(`INTERACTIVE ML SMARTBOARD  •  SLIDE ${workshopSlide + 1}/3 (CLICK TO NEXT)`, 24, 34);

        const titles = [
          "HOW ML MODELS WORK",
          "GRADIENT DESCENT & LOSS MINIMIZATION",
          "TRANSFORMER SELF-ATTENTION PIPELINE",
        ];
        sCtx.fillStyle = "#F8FAFC";
        sCtx.font = "bold 24px sans-serif";
        sCtx.fillText(titles[workshopSlide], 24, 66);

        const nodes =
          workshopSlide === 0
            ? [
                { label: "1. Input Data", sub: "Raw Features (x)", col: "#38BDF8" },
                { label: "2. Hidden Layer", sub: "Weights (W·x + b)", col: "#818CF8" },
                { label: "3. Activation", sub: "ReLU / Softmax", col: "#A855F7" },
                { label: "4. Loss & Backprop", sub: "Update Weights", col: "#F59E0B" },
                { label: "5. Prediction", sub: "Output (ŷ)", col: "#10B981" },
              ]
            : workshopSlide === 1
            ? [
                { label: "1. Forward Pass", sub: "Compute ŷ", col: "#38BDF8" },
                { label: "2. Loss L(y, ŷ)", sub: "Cross-Entropy", col: "#F43F5E" },
                { label: "3. Gradient ∇L", sub: "Chain Rule", col: "#F59E0B" },
                { label: "4. Step θ - α∇L", sub: "Optimizer (Adam)", col: "#818CF8" },
                { label: "5. Converged", sub: "Min Error", col: "#10B981" },
              ]
            : [
                { label: "1. Tokenize", sub: "Embeddings + Pos", col: "#38BDF8" },
                { label: "2. Q, K, V", sub: "Linear Proj", col: "#818CF8" },
                { label: "3. Attention", sub: "Softmax(QKᵀ/√d)", col: "#A855F7" },
                { label: "4. Feed-Forward", sub: "MLP + Residual", col: "#F59E0B" },
                { label: "5. Next Token", sub: "Probability", col: "#10B981" },
              ];

        const activeIdx = Math.floor(t * 0.9) % nodes.length;
        nodes.forEach((nd, i) => {
          const nx = 24 + i * 120;
          const ny = 112;
          const nw = 108;
          const nh = 128;
          const isAct = i === activeIdx;

          sCtx.fillStyle = isAct ? "rgba(56, 189, 248, 0.18)" : "#111827";
          sCtx.fillRect(nx, ny, nw, nh);
          sCtx.strokeStyle = isAct ? nd.col : "#334155";
          sCtx.lineWidth = isAct ? 2.5 : 1.2;
          sCtx.strokeRect(nx, ny, nw, nh);

          sCtx.fillStyle = nd.col;
          sCtx.beginPath();
          sCtx.arc(nx + nw / 2, ny + 36, isAct ? 14 : 11, 0, Math.PI * 2);
          sCtx.fill();

          sCtx.fillStyle = "#F8FAFC";
          sCtx.font = "bold 10px sans-serif";
          sCtx.textAlign = "center";
          sCtx.fillText(nd.label, nx + nw / 2, ny + 76);

          sCtx.fillStyle = "#94A3B8";
          sCtx.font = "9px monospace";
          sCtx.fillText(nd.sub, nx + nw / 2, ny + 96);

          if (i < nodes.length - 1) {
            sCtx.fillStyle = isAct ? "#10B981" : "#64748B";
            sCtx.font = "bold 16px sans-serif";
            sCtx.fillText("→", nx + nw + 6, ny + 42);
          }
        });

        sCtx.fillStyle = "#CBD5E1";
        sCtx.font = "11px monospace";
        sCtx.textAlign = "left";
        sCtx.fillText(
          "y_hat = f(W * x + b)   |   Loss = -sum(y * log(y_hat))   |   Accuracy: 96.4%",
          24,
          282
        );
      } else if (isCinema || isTheatre) {
        // Dark-mode Film Vault / Top Matches UI rendered directly onto the 3D Theatre Screen
        sCtx.fillStyle = "#090D12";
        sCtx.fillRect(0, 0, 640, 320);

        sCtx.fillStyle = "#64748B";
        sCtx.font = "bold 9px monospace";
        sCtx.textAlign = "left";
        sCtx.fillText("HOME  /  DISCOVERY  /  FILM VAULT", 22, 34);

        sCtx.fillStyle = "#F8FAFC";
        sCtx.font = "bold 18px sans-serif";
        sCtx.fillText("Top Matches for Your Screening", 22, 56);

        sCtx.fillStyle = "#94A3B8";
        sCtx.font = "bold 10px sans-serif";
        sCtx.fillText("Shelf 1 — Horizontal Widescreen Film Rails", 22, 82);

        const cards = [
          { id: "sintel", title: "Sintel", match: "96% MATCH", sub: "2010 • Fantasy • 4K", c1: "#334155", c2: "#78350F" },
          { id: "ramayana", title: "Ramayana", match: "98% MATCH", sub: "2026 • Mythology • IMAX", c1: "#92400E", c2: "#1E1B4B" },
          { id: "interstellar", title: "Interstellar", match: "97% MATCH", sub: "2014 • Sci-Fi • Space", c1: "#0C4A6E", c2: "#0F172A" },
          { id: "dune", title: "Dune: Part Two", match: "95% MATCH", sub: "2024 • Sci-Fi • IMAX", c1: "#B45309", c2: "#1C1917" },
        ];
        cards.forEach((c, idx) => {
          const cx = 22 + idx * 150;
          const cy = 96;
          const cw = 140;
          const ch = 152;
          sCtx.fillStyle = "#111827";
          sCtx.fillRect(cx, cy, cw, ch);
          sCtx.strokeStyle = idx === 0 ? "#10B981" : "#1F2937";
          sCtx.lineWidth = idx === 0 ? 1.5 : 1;
          sCtx.strokeRect(cx, cy, cw, ch);

          const pImg = posterCache[c.id];
          if (pImg && pImg.complete && pImg.naturalWidth > 0) {
            sCtx.drawImage(pImg, cx + 4, cy + 4, cw - 8, 82);
          } else {
            const cg = sCtx.createLinearGradient(cx, cy, cx + cw, cy + 84);
            cg.addColorStop(0, c.c1);
            cg.addColorStop(1, c.c2);
            sCtx.fillStyle = cg;
            sCtx.fillRect(cx + 4, cy + 4, cw - 8, 82);
          }

          sCtx.fillStyle = "rgba(9, 13, 18, 0.85)";
          sCtx.fillRect(cx + 8, cy + 8, 62, 15);
          sCtx.fillStyle = "#E2E8F0";
          sCtx.font = "bold 8px monospace";
          sCtx.fillText(c.match, cx + 12, cy + 19);

          sCtx.fillStyle = "#F8FAFC";
          sCtx.font = "bold 12px sans-serif";
          sCtx.fillText(c.title, cx + 8, cy + 104);

          sCtx.fillStyle = "#F59E0B";
          sCtx.font = "10px sans-serif";
          sCtx.fillText("★★★★★", cx + 8, cy + 120);

          sCtx.fillStyle = "#94A3B8";
          sCtx.font = "9px sans-serif";
          sCtx.fillText(c.sub, cx + 8, cy + 136);
        });

        const pulse = 0.72 + Math.sin(t * 2.2) * 0.25;
        sCtx.fillStyle = `rgba(16, 185, 129, ${pulse.toFixed(2)})`;
        sCtx.font = "bold 11px monospace";
        sCtx.textAlign = "center";
        sCtx.fillText("ZOOM NEAR SCREEN & CLICK SCREEN TO PLAY MOVIE", 320, 276);

        sCtx.fillStyle = "#000000";
        sCtx.fillRect(0, 0, 640, 14);
        sCtx.fillRect(0, 306, 640, 14);
      } else if (isAuditorium) {
        // Bright Warm Cream/White Auditorium Screen matching JSS Auditorium reference
        const bg = sCtx.createLinearGradient(0, 0, 640, 320);
        bg.addColorStop(0, "#FAF8F3");
        bg.addColorStop(0.5, "#EFECE4");
        bg.addColorStop(1, "#E5E0D5");
        sCtx.fillStyle = bg;
        sCtx.fillRect(0, 0, 640, 320);

        sCtx.fillStyle = "#0F172A";
        sCtx.font = "bold 36px sans-serif";
        sCtx.textAlign = "center";
        sCtx.fillText((hall?.name || "Auditorium").slice(0, 30), 320, 148);

        sCtx.fillStyle = "#B8860B";
        sCtx.font = "bold 20px monospace";
        sCtx.fillText(
          `${layoutMode.toUpperCase()}  •  ${exactCapacity} SEATS`,
          320,
          202
        );
      } else {
        // Crisp Live LED Venue Screen
        const bg = sCtx.createLinearGradient(0, 0, 640, 320);
        bg.addColorStop(0, "#0D1117");
        bg.addColorStop(1, "#172030");
        sCtx.fillStyle = bg;
        sCtx.fillRect(0, 0, 640, 320);

        sCtx.strokeStyle = "#D4AF37";
        sCtx.lineWidth = 4;
        sCtx.strokeRect(18, 18, 604, 284);

        sCtx.fillStyle = "#D4AF37";
        sCtx.font = "bold 20px sans-serif";
        sCtx.textAlign = "center";
        sCtx.fillText((hall?.category || "BENGALURU VENUE").toUpperCase(), 320, 88);

        sCtx.fillStyle = "#FAF9F6";
        sCtx.font = "bold 32px sans-serif";
        sCtx.fillText((hall?.name || "Book It Venue").slice(0, 32), 320, 150);

        sCtx.fillStyle = "#10B981";
        sCtx.font = "bold 22px monospace";
        sCtx.fillText(
          `${layoutMode.toUpperCase()} LAYOUT  •  ${exactCapacity} SEATS`,
          320,
          212
        );
      }
      sCtx.restore();
      screenTexture.needsUpdate = true;
    };
    drawScreenFrame(0);

    // Stage Screen / Curved 8K IMAX Widescreen (Curved Cylinder Arc for Theatres)
    const isImaxTheatre = isCinema || isTheatre;
    const isWorkshopBoard = !isImaxTheatre && layoutMode === "workshop";
    const screenW = isImaxTheatre
      ? Math.min(stageWidth * 0.94, 13.8)
      : isWorkshopBoard
      ? Math.min(stageWidth * 0.72, 9.2)
      : stageWidth * 0.78;
    const screenH = isImaxTheatre ? 5.4 : isWorkshopBoard ? 4.2 : 3.4;
    let screenGeo;
    let screen;
    const screenMat = new THREE.MeshBasicMaterial({
      map: screenTexture,
      side: isImaxTheatre ? THREE.DoubleSide : THREE.FrontSide,
    });

    if (isImaxTheatre) {
      const imaxRadius = 22;
      const thetaLen = screenW / imaxRadius;
      const thetaStart = Math.PI - thetaLen / 2;
      screenGeo = new THREE.CylinderGeometry(
        imaxRadius,
        imaxRadius,
        screenH,
        48,
        1,
        true,
        thetaStart,
        thetaLen
      );
      const uvAttr = screenGeo.attributes.uv;
      for (let i = 0; i < uvAttr.count; i++) {
        uvAttr.setX(i, 1 - uvAttr.getX(i));
      }
      uvAttr.needsUpdate = true;

      screen = new THREE.Mesh(screenGeo, screenMat);
      screen.position.set(0, 4.05, stageZ - 1.9 + imaxRadius);
      scene.add(screen);

      // Matte-Black Velvet IMAX Masking Frame behind Curved Screen
      const bezelGeo = new THREE.CylinderGeometry(
        imaxRadius + 0.14,
        imaxRadius + 0.14,
        screenH + 0.45,
        48,
        1,
        true,
        thetaStart - 0.02,
        thetaLen + 0.04
      );
      const bezelMat = new THREE.MeshStandardMaterial({
        color: "#06080C",
        roughness: 0.95,
        side: THREE.DoubleSide,
      });
      const bezel = new THREE.Mesh(bezelGeo, bezelMat);
      bezel.position.copy(screen.position);
      scene.add(bezel);
    } else {
      screenGeo = new THREE.BoxGeometry(screenW, screenH, 0.2);
      screen = new THREE.Mesh(screenGeo, screenMat);
      screen.position.set(0, isWorkshopBoard ? 2.65 : 2.9, stageZ - (isWorkshopBoard ? 1.55 : 1.9));
      scene.add(screen);
      if (isWorkshopBoard) {
        const boardBezel = new THREE.Mesh(
          new THREE.BoxGeometry(screenW + 0.28, screenH + 0.28, 0.14),
          new THREE.MeshStandardMaterial({ color: "#0F172A", metalness: 0.6, roughness: 0.35 })
        );
        boardBezel.position.set(0, 2.65, stageZ - 1.62);
        scene.add(boardBezel);
      }
    }

    screenMeshRef.current = screen;
    screenCanvasTexRef.current = screenTexture;
    if (isImaxTheatre && videoTexRef.current && videoRef.current && !videoRef.current.paused) {
      screen.material.map = videoTexRef.current;
      screen.material.needsUpdate = true;
    }

    // Category-Specific Stage Props (Community Hall / Theatre Mode) OR Floor-Specific Catering / Mentor Hub (Banquet / Workshop)
    const diningServers = [];
    const diningGuests = [];
    let workshopInstructor = null;

    if (layoutMode === "banquet") {
      // Grand Live Catering & Dessert Station (replaces raised stage in Dining Floor)
      const counterZ = stageZ - 0.35;
      const counterW = Math.min(stageWidth * 0.86, 11.4);
      const marbleMat = new THREE.MeshStandardMaterial({ color: "#E2E8F0", roughness: 0.25, metalness: 0.1 });
      const walnutBaseMat = new THREE.MeshStandardMaterial({ color: "#5C4028", roughness: 0.52 });
      const steelMat = new THREE.MeshStandardMaterial({ color: "#CBD5E1", metalness: 0.85, roughness: 0.2 });

      const counterBase = new THREE.Mesh(new THREE.BoxGeometry(counterW, 0.86, 1.15), walnutBaseMat);
      counterBase.position.set(0, 0.43, counterZ);
      scene.add(counterBase);
      const counterTop = new THREE.Mesh(new THREE.BoxGeometry(counterW + 0.14, 0.08, 1.28), marbleMat);
      counterTop.position.set(0, 0.9, counterZ);
      scene.add(counterTop);

      // Overhead Sneeze Guard + 4 Warm Hanging Pendant Lamps
      const guardGlass = new THREE.Mesh(
        new THREE.BoxGeometry(counterW - 1.2, 0.36, 0.04),
        new THREE.MeshStandardMaterial({ color: "#BAE6FD", transparent: true, opacity: 0.25, roughness: 0.1 })
      );
      guardGlass.position.set(0, 1.32, counterZ + 0.38);
      guardGlass.rotation.x = -0.25;
      scene.add(guardGlass);

      const lampShadeMat = new THREE.MeshStandardMaterial({ color: "#1E293B", metalness: 0.6, roughness: 0.3 });
      const bulbMat = new THREE.MeshStandardMaterial({
        color: "#FDE68A",
        emissive: "#F59E0B",
        emissiveIntensity: 1.6,
      });

      // 4 Chafing Dishes + Warm Food Trays + Pendant Lamps
      const dishXs = [-3.3, -1.1, 1.1, 3.3];
      dishXs.forEach((dx) => {
        const dishPan = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.18, 0.62), steelMat);
        dishPan.position.set(dx, 1.03, counterZ);
        scene.add(dishPan);
        const foodGlow = new THREE.Mesh(
          new THREE.BoxGeometry(0.84, 0.06, 0.5),
          new THREE.MeshStandardMaterial({ color: "#D97706", roughness: 0.55 })
        );
        foodGlow.position.set(dx, 1.12, counterZ);
        scene.add(foodGlow);

        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.6, 8), lampShadeMat);
        cord.position.set(dx, 3.55, counterZ);
        scene.add(cord);
        const shade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.22, 16), lampShadeMat);
        shade.position.set(dx, 2.75, counterZ);
        scene.add(shade);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), bulbMat);
        bulb.position.set(dx, 2.66, counterZ);
        scene.add(bulb);
      });

      // Stacked Porcelain Plates & Beverage Dispenser at counter ends
      const plateStack = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.24, 16),
        new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.2 })
      );
      plateStack.position.set(-counterW / 2 + 0.65, 1.06, counterZ + 0.12);
      scene.add(plateStack);

      const dispenser = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.48, 16),
        new THREE.MeshStandardMaterial({ color: "#F59E0B", transparent: true, opacity: 0.78, roughness: 0.15 })
      );
      dispenser.position.set(counterW / 2 - 0.65, 1.18, counterZ);
      scene.add(dispenser);

      // Articulated 3D Character Builder (Food Servers + Event Guests)
      const createDiningCharacter = ({ isServer, outfitHex, skinHex, hairHex }) => {
        const grp = new THREE.Group();
        const outfitMat = new THREE.MeshStandardMaterial({ color: outfitHex, roughness: 0.65 });
        const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.58 });
        const hairMat = new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.72 });
        const pantMat = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.75 });

        // Legs (pivoted at hip y = 0.78)
        const legGeo = new THREE.CylinderGeometry(0.068, 0.055, 0.76, 10);
        legGeo.translate(0, -0.38, 0);
        const legL = new THREE.Mesh(legGeo, pantMat);
        legL.position.set(-0.095, 0.78, 0);
        grp.add(legL);
        const legR = new THREE.Mesh(legGeo, pantMat);
        legR.position.set(0.095, 0.78, 0);
        grp.add(legR);

        // Upper Body Group (pivoted at waist y = 0.78 so servers can lean forward realistically)
        const upper = new THREE.Group();
        upper.position.set(0, 0.78, 0);
        grp.add(upper);

        const torso = new THREE.Mesh(makeBeveledBox(0.38, 0.52, 0.21, 0.045), outfitMat);
        torso.position.set(0, 0.28, 0);
        upper.add(torso);

        if (isServer) {
          const apron = new THREE.Mesh(
            new THREE.BoxGeometry(0.34, 0.48, 0.04),
            new THREE.MeshStandardMaterial({ color: "#F8FAFC", roughness: 0.6 })
          );
          apron.position.set(0, 0.18, 0.11);
          upper.add(apron);
        }

        const head = new THREE.Mesh(new THREE.SphereGeometry(0.118, 14, 12), skinMat);
        head.position.set(0, 0.67, 0.01);
        upper.add(head);
        const hairCap = new THREE.Mesh(
          new THREE.SphereGeometry(0.122, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
          hairMat
        );
        hairCap.position.set(0, 0.68, -0.01);
        upper.add(hairCap);

        if (isServer) {
          const toque = new THREE.Mesh(
            new THREE.CylinderGeometry(0.11, 0.095, 0.16, 14),
            new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.55 })
          );
          toque.position.set(0, 0.84, 0);
          upper.add(toque);
        }

        // Articulated Arms (pivoted at shoulder y = 0.48)
        const armGeo = new THREE.CylinderGeometry(0.048, 0.04, 0.48, 10);
        armGeo.translate(0, -0.22, 0);
        const armL = new THREE.Mesh(armGeo, outfitMat);
        armL.position.set(-0.24, 0.48, 0);
        upper.add(armL);

        const armR = new THREE.Group();
        armR.position.set(0.24, 0.48, 0);
        const armRMesh = new THREE.Mesh(armGeo, outfitMat);
        armR.add(armRMesh);
        upper.add(armR);

        let foodMound = null;
        if (isServer) {
          // Serving Ladle in Server's Right Hand
          const ladleHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 8), steelMat);
          ladleHandle.rotation.x = Math.PI / 2;
          ladleHandle.position.set(0, -0.44, 0.18);
          armR.add(ladleHandle);
          const ladleBowl = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), steelMat);
          ladleBowl.position.set(0, -0.44, 0.36);
          armR.add(ladleBowl);
        } else {
          // Guest's Porcelain Plate + Food Mound
          const plate = new THREE.Mesh(
            new THREE.CylinderGeometry(0.145, 0.11, 0.022, 16),
            new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.2 })
          );
          plate.position.set(-0.14, -0.42, 0.18);
          armR.add(plate);
          foodMound = new THREE.Mesh(
            new THREE.SphereGeometry(0.07, 10, 8),
            new THREE.MeshStandardMaterial({ color: "#F59E0B", roughness: 0.7 })
          );
          foodMound.scale.set(1.2, 0.55, 1.2);
          foodMound.position.set(-0.14, -0.39, 0.18);
          foodMound.visible = false;
          armR.add(foodMound);
        }

        return { grp, upper, legL, legR, armL, armR, head, foodMound };
      };

      // 3 Food Servers standing behind the live catering counter
      [-2.8, 0, 2.8].forEach((sx, idx) => {
        const srv = createDiningCharacter({
          isServer: true,
          outfitHex: "#F8FAFC",
          skinHex: idx === 1 ? "#A5694F" : "#C68642",
          hairHex: "#1C1917",
        });
        srv.grp.position.set(sx, 0, counterZ - 0.92);
        srv.grp.rotation.y = 0; // facing +Z (guests)
        scene.add(srv.grp);
        diningServers.push({ ...srv, baseX: sx, phase: idx * 2.1 });
      });

      // 4 Event Guests walking along the front of the catering counter taking food onto plates
      const guestColors = ["#1D4ED8", "#9333EA", "#047857", "#B45309"];
      guestColors.forEach((col, idx) => {
        const gst = createDiningCharacter({
          isServer: false,
          outfitHex: col,
          skinHex: idx % 2 === 0 ? "#C68642" : "#8D5524",
          hairHex: "#0F172A",
        });
        gst.grp.position.set(-4 + idx * 2.2, 0, counterZ + 1.05);
        scene.add(gst.grp);
        diningGuests.push({
          ...gst,
          counterZ,
          phase: idx * 0.25,
        });
      });
    } else if (layoutMode === "workshop") {
      // Workshop Floor: 2 Rolling Glass Whiteboards + Floor-Level Mentor Desk + Coffee Recharge Bar
      const wbFrameMat = new THREE.MeshStandardMaterial({ color: "#334155", metalness: 0.7, roughness: 0.3 });
      const wbBoardMat = new THREE.MeshStandardMaterial({ color: "#F8FAFC", roughness: 0.25 });
      [-stageWidth * 0.44, stageWidth * 0.44].forEach((wx) => {
        const board = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.5, 0.08), wbBoardMat);
        board.position.set(wx, 1.45, stageZ - 0.6);
        scene.add(board);
        const stand = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.45), wbFrameMat);
        stand.position.set(wx, 0.05, stageZ - 0.6);
        scene.add(stand);
      });

      // Floor-Level Mentor Desk + Laptop
      const mentorDesk = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.76, 1.0),
        new THREE.MeshStandardMaterial({ color: "#5C4028", roughness: 0.5 })
      );
      mentorDesk.position.set(0, 0.38, stageZ + 0.6);
      scene.add(mentorDesk);

      // Coffee & Espresso Recharge Bar on right flank
      const coffeeBar = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.92, 4.2),
        new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.45 })
      );
      coffeeBar.position.set(roomWidth / 2 - 2.1, 0.46, stageZ + 2.5);
      scene.add(coffeeBar);

      // Animated 3D ML Instructor standing beside the Smartboard explaining "How ML Models Work"
      const instGrp = new THREE.Group();
      instGrp.position.set(-screenW / 2 - 0.55, 0, stageZ - 0.35);
      instGrp.rotation.y = 0.45;
      const instSuit = new THREE.MeshStandardMaterial({ color: "#0F172A", roughness: 0.65 });
      const instSkin = new THREE.MeshStandardMaterial({ color: "#C68642", roughness: 0.58 });
      const instPant = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.75 });

      [-0.095, 0.095].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.055, 0.78, 10), instPant);
        leg.position.set(lx, 0.39, 0);
        instGrp.add(leg);
      });
      const instTorso = new THREE.Mesh(makeBeveledBox(0.4, 0.54, 0.22, 0.045), instSuit);
      instTorso.position.set(0, 1.06, 0);
      instGrp.add(instTorso);
      const instHead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), instSkin);
      instHead.position.set(0, 1.46, 0);
      instGrp.add(instHead);

      const pArmGeo = new THREE.CylinderGeometry(0.048, 0.04, 0.5, 10);
      pArmGeo.translate(0, -0.22, 0);
      const instArmL = new THREE.Mesh(pArmGeo, instSuit);
      instArmL.position.set(-0.25, 1.26, 0);
      instGrp.add(instArmL);

      const instArmR = new THREE.Group();
      instArmR.position.set(0.25, 1.26, 0);
      instArmR.add(new THREE.Mesh(pArmGeo, instSuit));
      const pointerStick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 0.55, 8),
        new THREE.MeshStandardMaterial({ color: "#38BDF8", emissive: "#38BDF8", emissiveIntensity: 0.8 })
      );
      pointerStick.rotation.x = Math.PI / 2;
      pointerStick.position.set(0, -0.45, 0.26);
      instArmR.add(pointerStick);
      instGrp.add(instArmR);
      scene.add(instGrp);
      workshopInstructor = { grp: instGrp, armR: instArmR, head: instHead };
    } else if (isImaxTheatre) {
      // Sleek Black Side Curtains framing the Curved IMAX Screen
      const blackCurtainMat = new THREE.MeshStandardMaterial({ color: "#090D12", roughness: 0.9 });
      [-screenW / 2 - 0.65, screenW / 2 + 0.65].forEach((cx) => {
        const curtain = new THREE.Mesh(new THREE.BoxGeometry(1.2, screenH + 0.4, 0.4), blackCurtainMat);
        curtain.position.set(cx, 4.05, stageZ - 1.0);
        scene.add(curtain);
      });

      // Warm Glowing Amber Wall Sconces along the Cinema Wood Slats
      const sconceMat = new THREE.MeshStandardMaterial({
        color: "#FBBF24",
        emissive: "#F59E0B",
        emissiveIntensity: 1.5,
      });
      for (let i = 0; i < 4; i++) {
        const sz = -roomDepth * 0.25 + i * ((roomDepth * 0.55) / 3);
        [-1, 1].forEach((side) => {
          const sconce = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.34, 10), sconceMat);
          sconce.position.set(side * (roomWidth / 2 - 0.38), 2.55, sz);
          scene.add(sconce);
        });
      }

      // Realistic 3D Dual-Laser IMAX Projector Assembly + Subtle Rectangular Cinema Beam
      const boothZ = roomDepth / 2 - 0.65;
      const projGroup = new THREE.Group();
      projGroup.position.set(0, 5.45, boothZ);

      const housingMat = new THREE.MeshStandardMaterial({ color: "#0F172A", metalness: 0.65, roughness: 0.32 });
      const trimMetalMat = new THREE.MeshStandardMaterial({ color: "#334155", metalness: 0.8, roughness: 0.25 });

      // Main Laser Projector Chassis + Upper Cooling Module + Ceiling Mount Bracket
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.62, 1.15), housingMat);
      projGroup.add(chassis);
      const topFin = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.85), trimMetalMat);
      topFin.position.y = 0.36;
      projGroup.add(topFin);
      const mountRod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 10), trimMetalMat);
      mountRod.position.y = 0.68;
      projGroup.add(mountRod);

      // Recessed Projection Port Window & Dual Laser Lenses
      const portGlass = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.34, 0.04),
        new THREE.MeshStandardMaterial({ color: "#020617", metalness: 0.9, roughness: 0.1, transparent: true, opacity: 0.75 })
      );
      portGlass.position.set(0, 0, -0.59);
      projGroup.add(portGlass);

      [-0.18, 0.18].forEach((lx) => {
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.22, 16), trimMetalMat);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(lx, 0, -0.66);
        projGroup.add(barrel);

        const glassLens = new THREE.Mesh(
          new THREE.CylinderGeometry(0.085, 0.085, 0.04, 16),
          new THREE.MeshStandardMaterial({
            color: "#BAE6FD",
            emissive: "#38BDF8",
            emissiveIntensity: 1.8,
          })
        );
        glassLens.rotation.x = Math.PI / 2;
        glassLens.position.set(lx, 0, -0.76);
        projGroup.add(glassLens);
      });
      scene.add(projGroup);

      // 80% Fade-Out Volumetric Projector Ray (GLSL ShaderMaterial + Dust Motes)
      const rayStart = new THREE.Vector3(0, 5.45, boothZ - 0.78);
      const screenTarget = new THREE.Vector3(0, 4.05, stageZ - 1.9);
      const rayEnd = new THREE.Vector3().lerpVectors(rayStart, screenTarget, 0.8);
      const rayVec = new THREE.Vector3().subVectors(rayEnd, rayStart);
      const rayLen = rayVec.length();
      const rayGeo = new THREE.CylinderGeometry(0.11, 2.75, rayLen, 32, 1, true);
      const rayMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uColor: { value: new THREE.Color("#CBE7FF") },
        },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewPos;
          void main() {
            vUv = uv;
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            vViewPos = -mvPos.xyz;
            vNormalView = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewPos;
          void main() {
            float safeY = clamp(vUv.y, 0.001, 1.0);
            float axial = pow(safeY, 1.9) * smoothstep(0.0, 0.42, vUv.y);
            vec3 nrm = normalize(vNormalView + vec3(0.0, 0.0, 0.0001));
            vec3 viewDir = normalize(vViewPos + vec3(0.0, 0.0, 0.0001));
            float ndv = clamp(abs(dot(nrm, viewDir)), 0.001, 1.0);
            float fresnel = pow(ndv, 1.35);
            float alpha = axial * fresnel * 0.22;
            gl_FragColor = vec4(uColor, alpha);
          }
        `,
      });
      const rayMesh = new THREE.Mesh(rayGeo, rayMat);
      rayMesh.position.copy(rayStart).addScaledVector(rayVec, 0.5);
      rayMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), rayVec.clone().normalize());
      scene.add(rayMesh);

      // Floating Dust Motes inside the Projector Ray
      const moteCount = 140;
      const motePositions = new Float32Array(moteCount * 3);
      for (let i = 0; i < moteCount; i++) {
        const frac = Math.random() * 0.85;
        const spread = 0.25 + frac * 2.1;
        const pt = new THREE.Vector3().lerpVectors(rayStart, rayEnd, frac);
        motePositions[i * 3] = pt.x + (Math.random() - 0.5) * spread * 1.8;
        motePositions[i * 3 + 1] = pt.y + (Math.random() - 0.5) * spread * 1.1;
        motePositions[i * 3 + 2] = pt.z + (Math.random() - 0.5) * 1.2;
      }
      const moteGeo = new THREE.BufferGeometry();
      moteGeo.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));
      const moteMat = new THREE.PointsMaterial({
        color: "#E0F2FE",
        size: 0.055,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const motes = new THREE.Points(moteGeo, moteMat);
      scene.add(motes);
    } else if (!isImaxTheatre) {
      // Helper: 3D Presenter standing behind the Stage Podium & Mic
      const addPodiumPresenter = (px, pz) => {
        const suitMat = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.65 });
        const skinMat = new THREE.MeshStandardMaterial({ color: "#C68642", roughness: 0.6 });
        const presenterTorso = new THREE.Mesh(makeBeveledBox(0.42, 0.56, 0.22, 0.04), suitMat);
        presenterTorso.position.set(px, 1.92, pz - 0.55);
        scene.add(presenterTorso);
        const presenterHead = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), skinMat);
        presenterHead.position.set(px, 2.34, pz - 0.55);
        scene.add(presenterHead);
      };

      if (isCivic) {
        // Civic Hall: Teak Podium + Brass Gooseneck Mic + Presenter + 5 VIP Guest Chairs
        const podium = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 1.15, 0.7),
          new THREE.MeshStandardMaterial({ color: "#5C4028", roughness: 0.5 })
        );
        podium.position.set(0, 1.45, stageZ + 1.4);
        scene.add(podium);

        const micStem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 0.48, 8),
          new THREE.MeshStandardMaterial({ color: "#D4AF37", metalness: 0.6, roughness: 0.3 })
        );
        micStem.position.set(0, 2.22, stageZ + 1.32);
        micStem.rotation.x = 0.28;
        scene.add(micStem);
        addPodiumPresenter(0, stageZ + 1.4);

        const vipMat = new THREE.MeshStandardMaterial({ color: "#991B1B", roughness: 0.5 });
        for (let v = -2; v <= 2; v++) {
          const vx = v * 1.45;
          const vipSeat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 0.58), vipMat);
          vipSeat.position.set(vx, 1.14, stageZ - 0.55);
          scene.add(vipSeat);
          const vipBack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.65, 0.12), vipMat);
          vipBack.position.set(vx, 1.48, stageZ - 0.82);
          scene.add(vipBack);
        }
      } else if (isSabha) {
        // Cultural Sabha: Crimson Silk Curtains + Traditional Brass Kutthuvilakku + Kacheri Dais + Acoustic Timber Canopy
        const sabhaCurtainMat = new THREE.MeshStandardMaterial({ color: "#5B1422", roughness: 0.82 });
        [-stageWidth * 0.44, stageWidth * 0.44].forEach((cx) => {
          const curt = new THREE.Mesh(new THREE.BoxGeometry(1.25, 4.1, 0.45), sabhaCurtainMat);
          curt.position.set(cx, 2.95, stageZ - 1.75);
          scene.add(curt);
        });

        // Brass Kutthuvilakku (Standing Lamp) on stage left
        const brassMat = new THREE.MeshStandardMaterial({ color: "#D4AF37", metalness: 0.75, roughness: 0.25 });
        const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.18, 1.15, 12), brassMat);
        lampStem.position.set(-stageWidth * 0.36, 1.48, stageZ + 1.4);
        scene.add(lampStem);
        const lampFlame = new THREE.Mesh(
          new THREE.SphereGeometry(0.08, 10, 8),
          new THREE.MeshStandardMaterial({ color: "#FDE047", emissive: "#F59E0B", emissiveIntensity: 1.6 })
        );
        lampFlame.position.set(-stageWidth * 0.36, 2.12, stageZ + 1.4);
        scene.add(lampFlame);

        // Overhead Warm-Wood Acoustic Reflector Canopy
        const canopy = new THREE.Mesh(
          new THREE.BoxGeometry(stageWidth * 0.85, 0.14, 3.2),
          new THREE.MeshStandardMaterial({ color: "#7C4D2B", roughness: 0.45 })
        );
        canopy.position.set(0, 5.15, stageZ + 0.2);
        canopy.rotation.x = 0.12;
        scene.add(canopy);

        const pod = new THREE.Mesh(
          new THREE.BoxGeometry(0.9, 1.15, 0.68),
          new THREE.MeshStandardMaterial({ color: "#5C4028", roughness: 0.5 })
        );
        pod.position.set(0, 1.45, stageZ + 1.3);
        scene.add(pod);
        addPodiumPresenter(0, stageZ + 1.3);
      } else {
        // Convention & Auditoriums: Dual Speaker Podiums + Center Panelists + Presenter
        [-stageWidth * 0.26, stageWidth * 0.26].forEach((px) => {
          const pod = new THREE.Mesh(
            new THREE.BoxGeometry(0.9, 1.15, 0.68),
            new THREE.MeshStandardMaterial({ color: "#5C4028", roughness: 0.5 })
          );
          pod.position.set(px, 1.45, stageZ + 1.3);
          scene.add(pod);
        });
        addPodiumPresenter(-stageWidth * 0.26, stageZ + 1.3);
      }

      // 3D Expanding Mic-Check Sound Rings from Podium (visible when running Mic Check)
      const micRings = new THREE.Group();
      micRings.visible = false;
      const ringMat = new THREE.MeshBasicMaterial({
        color: "#10B981",
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      for (let r = 0; r < 3; r++) {
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.0, 36), ringMat.clone());
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(0, 1.35, stageZ + 1.35);
        ring.userData.phase = r * 0.33;
        micRings.add(ring);
      }
      micRingGroupRef.current = micRings;
      scene.add(micRings);
    }

    // Clean Cross-Aisle Gold Divider & Translucent Glass Rail for >= 700 seats (no blocking black wall)
    if (layoutMode === "theater" && exactCapacity >= 700) {
      const mainFloorCount = Math.floor(exactCapacity * 0.62);
      const cols = Math.min(28, Math.max(16, Math.round(Math.sqrt(mainFloorCount * 1.45))));
      const mainRows = Math.ceil(mainFloorCount / cols);
      const frontRowZ = -roomDepth / 2 + 11.4;
      const dividerZ = frontRowZ + mainRows * 1.08 + 1.1;
      const dividerY = mainRows * 0.085;

      const goldStrip = new THREE.Mesh(
        new THREE.BoxGeometry(roomWidth - 3, 0.04, 0.18),
        new THREE.MeshStandardMaterial({
          color: "#D4AF37",
          emissive: "#D4AF37",
          emissiveIntensity: 0.35,
          roughness: 0.3,
        })
      );
      goldStrip.position.set(0, dividerY + 0.03, dividerZ);
      scene.add(goldStrip);

      const glassRail = new THREE.Mesh(
        new THREE.BoxGeometry(roomWidth - 3, 0.42, 0.05),
        new THREE.MeshStandardMaterial({
          color: "#94A3B8",
          transparent: true,
          opacity: 0.22,
          roughness: 0.2,
        })
      );
      glassRail.position.set(0, dividerY + 0.32, dividerZ + 0.6);
      scene.add(glassRail);
    }

    // Banquet Tables (Dressed Cloth, Gold Centerpieces, Plates, Buffet Line, Head Table) or Workshop Pods (Walnut Desks, Open Laptops, Power Hubs)
    if (furniture.length > 0) {
      if (furniture[0].type === "table") {
        // 1. Ivory Draped Tablecloth Tops + Pleated Skirts + Gold Centerpiece Vases
        const tblTopGeo = new THREE.CylinderGeometry(1.08, 1.08, 0.06, 28);
        const tblSkirtGeo = new THREE.CylinderGeometry(1.04, 1.12, 0.68, 28);
        const clothMat = new THREE.MeshStandardMaterial({ color: "#F1ECE1", roughness: 0.72 });
        const skirtMat = new THREE.MeshStandardMaterial({ color: "#E2DACB", roughness: 0.82 });

        const tblMesh = new THREE.InstancedMesh(tblTopGeo, clothMat, furniture.length);
        const skirtMesh = new THREE.InstancedMesh(tblSkirtGeo, skirtMat, furniture.length);
        const vaseGeo = new THREE.CylinderGeometry(0.11, 0.14, 0.28, 14);
        const vaseMat = new THREE.MeshStandardMaterial({
          color: "#D4AF37",
          metalness: 0.75,
          roughness: 0.25,
        });
        const vaseMesh = new THREE.InstancedMesh(vaseGeo, vaseMat, furniture.length);

        const floralGeo = new THREE.SphereGeometry(0.16, 12, 10);
        const floralMat = new THREE.MeshStandardMaterial({
          color: "#FBBF24",
          emissive: "#F59E0B",
          emissiveIntensity: 0.55,
          roughness: 0.45,
        });
        const floralMesh = new THREE.InstancedMesh(floralGeo, floralMat, furniture.length);

        const dummy = new THREE.Object3D();
        furniture.forEach((f, i) => {
          dummy.position.set(f.x, f.y, f.z);
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          tblMesh.setMatrixAt(i, dummy.matrix);

          dummy.position.set(f.x, f.y - 0.35, f.z);
          dummy.updateMatrix();
          skirtMesh.setMatrixAt(i, dummy.matrix);

          dummy.position.set(f.x, f.y + 0.16, f.z);
          dummy.updateMatrix();
          vaseMesh.setMatrixAt(i, dummy.matrix);

          dummy.position.set(f.x, f.y + 0.33, f.z);
          dummy.updateMatrix();
          floralMesh.setMatrixAt(i, dummy.matrix);
        });
        [tblMesh, skirtMesh, vaseMesh, floralMesh].forEach((m) => {
          m.instanceMatrix.needsUpdate = true;
          scene.add(m);
        });

        // 2. Porcelain Dinner Plates & Glasses at each banquet seat
        const plateGeo = new THREE.CylinderGeometry(0.15, 0.13, 0.02, 16);
        const plateMat = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.2 });
        const glassGeo = new THREE.CylinderGeometry(0.032, 0.025, 0.11, 10);
        const glassMat = new THREE.MeshStandardMaterial({
          color: "#E0F2FE",
          transparent: true,
          opacity: 0.65,
          roughness: 0.1,
        });
        const plateInst = new THREE.InstancedMesh(plateGeo, plateMat, seats.length);
        const glassInst = new THREE.InstancedMesh(glassGeo, glassMat, seats.length);
        seats.forEach((s, idx) => {
          const px = s.x + Math.sin(s.rotY) * 0.66;
          const pz = s.z + Math.cos(s.rotY) * 0.66;
          dummy.position.set(px, 0.76, pz);
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          plateInst.setMatrixAt(idx, dummy.matrix);

          dummy.position.set(px + 0.14, 0.81, pz - 0.08);
          dummy.updateMatrix();
          glassInst.setMatrixAt(idx, dummy.matrix);
        });
        plateInst.instanceMatrix.needsUpdate = true;
        glassInst.instanceMatrix.needsUpdate = true;
        scene.add(plateInst);
        scene.add(glassInst);

        // 3. Side Catering Buffet Station + Chafing Dishes + VIP Head Table
        const buffetCounter = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 0.9, Math.min(14, roomDepth * 0.45)),
          new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.4, metalness: 0.2 })
        );
        buffetCounter.position.set(roomWidth / 2 - 2.1, 0.45, 0);
        scene.add(buffetCounter);

        const chafingMat = new THREE.MeshStandardMaterial({ color: "#CBD5E1", metalness: 0.85, roughness: 0.2 });
        for (let b = -2; b <= 2; b++) {
          const dish = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 0.85), chafingMat);
          dish.position.set(roomWidth / 2 - 2.1, 1.01, b * 2.1);
          scene.add(dish);
        }

        const headTable = new THREE.Mesh(
          new THREE.BoxGeometry(7.2, 0.78, 1.25),
          clothMat
        );
        headTable.position.set(0, 0.39, stageZ + 4.4);
        scene.add(headTable);
        const headRunner = new THREE.Mesh(
          new THREE.BoxGeometry(7.25, 0.04, 0.36),
          vaseMat
        );
        headRunner.position.set(0, 0.79, stageZ + 4.4);
        scene.add(headRunner);
      } else {
        // Workshop Pods: Matte-Slate & Walnut Team Desks + Steel Legs + Open Laptops + Power Hubs
        const podGeo = new THREE.BoxGeometry(2.6, 0.07, 1.28);
        const podMat = new THREE.MeshStandardMaterial({ color: "#2A3241", roughness: 0.42, metalness: 0.15 });
        const podMesh = new THREE.InstancedMesh(podGeo, podMat, furniture.length);

        const trimGeo = new THREE.BoxGeometry(2.64, 0.03, 1.32);
        const trimMat = new THREE.MeshStandardMaterial({ color: "#8C6843", roughness: 0.48 });
        const trimMesh = new THREE.InstancedMesh(trimGeo, trimMat, furniture.length);

        const hubGeo = new THREE.BoxGeometry(0.46, 0.05, 0.14);
        const hubMat = new THREE.MeshStandardMaterial({
          color: "#10B981",
          emissive: "#10B981",
          emissiveIntensity: 0.65,
        });
        const hubMesh = new THREE.InstancedMesh(hubGeo, hubMat, furniture.length);

        const legGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.7, 8);
        const legMat = new THREE.MeshStandardMaterial({ color: "#475569", metalness: 0.7, roughness: 0.3 });
        const legMesh = new THREE.InstancedMesh(legGeo, legMat, furniture.length * 4);

        const dummy = new THREE.Object3D();
        let legIdx = 0;
        furniture.forEach((f, i) => {
          dummy.position.set(f.x, f.y, f.z);
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          podMesh.setMatrixAt(i, dummy.matrix);

          dummy.position.set(f.x, f.y - 0.035, f.z);
          dummy.updateMatrix();
          trimMesh.setMatrixAt(i, dummy.matrix);

          dummy.position.set(f.x, f.y + 0.055, f.z);
          dummy.updateMatrix();
          hubMesh.setMatrixAt(i, dummy.matrix);

          [
            [-1.15, -0.5],
            [1.15, -0.5],
            [-1.15, 0.5],
            [1.15, 0.5],
          ].forEach(([lx, lz]) => {
            dummy.position.set(f.x + lx, 0.35, f.z + lz);
            dummy.updateMatrix();
            legMesh.setMatrixAt(legIdx++, dummy.matrix);
          });
        });
        [podMesh, trimMesh, hubMesh, legMesh].forEach((m) => {
          m.instanceMatrix.needsUpdate = true;
          scene.add(m);
        });

        // Open Laptops at every workshop seat
        const lapBaseGeo = new THREE.BoxGeometry(0.34, 0.018, 0.24);
        const lapScreenGeo = new THREE.BoxGeometry(0.34, 0.22, 0.014);
        const lapBaseMat = new THREE.MeshStandardMaterial({ color: "#CBD5E1", metalness: 0.7, roughness: 0.25 });
        const lapScreenMat = new THREE.MeshStandardMaterial({
          color: "#38BDF8",
          emissive: "#0EA5E9",
          emissiveIntensity: 0.65,
        });
        const lapBaseInst = new THREE.InstancedMesh(lapBaseGeo, lapBaseMat, seats.length);
        const lapScreenInst = new THREE.InstancedMesh(lapScreenGeo, lapScreenMat, seats.length);
        seats.forEach((s, idx) => {
          const lx = s.x + Math.sin(s.rotY) * 0.55;
          const lz = s.z + Math.cos(s.rotY) * 0.55;
          dummy.position.set(lx, 0.765, lz);
          dummy.rotation.set(0, s.rotY, 0);
          dummy.updateMatrix();
          lapBaseInst.setMatrixAt(idx, dummy.matrix);

          dummy.position.set(lx + Math.sin(s.rotY) * 0.12, 0.87, lz + Math.cos(s.rotY) * 0.12);
          dummy.rotation.set(-0.22 * Math.cos(s.rotY), s.rotY, 0);
          dummy.updateMatrix();
          lapScreenInst.setMatrixAt(idx, dummy.matrix);
        });
        lapBaseInst.instanceMatrix.needsUpdate = true;
        lapScreenInst.instanceMatrix.needsUpdate = true;
        scene.add(lapBaseInst);
        scene.add(lapScreenInst);
      }
    }

    // Acoustic Speaker Cones (360° Dolby Atmos Anchored Directly to Speakers for Theatres)
    const acGroup = new THREE.Group();
    acGroup.visible = showAcoustics;
    if (isImaxTheatre) {
      const frontAtmosMat = new THREE.MeshBasicMaterial({
        color: "#38BDF8",
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const sideAtmosMat = new THREE.MeshBasicMaterial({
        color: "#D4AF37",
        transparent: true,
        opacity: 0.13,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const overheadAtmosMat = new THREE.MeshBasicMaterial({
        color: "#10B981",
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const atmosCabMat = new THREE.MeshStandardMaterial({ color: "#0F172A", metalness: 0.5, roughness: 0.35 });

      const addSpeakerWave = (origin, target, endRadius, waveLen, mat) => {
        const dir = new THREE.Vector3().subVectors(target, origin).normalize();

        // 3D Speaker Cabinet at origin
        const cab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.38), atmosCabMat);
        cab.position.copy(origin);
        cab.lookAt(target);
        acGroup.add(cab);

        // Directional Sound-Wave Cone with narrow tip anchored directly at the speaker grille
        const wGeo = new THREE.CylinderGeometry(0.1, endRadius, waveLen, 20, 1, true);
        wGeo.translate(0, -waveLen / 2, 0);
        const wMesh = new THREE.Mesh(wGeo, mat);
        wMesh.position.copy(origin);
        wMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
        acGroup.add(wMesh);
      };

      // 1. Front Left & Right Stage Line-Array Speakers
      [-screenW / 2 - 0.55, screenW / 2 + 0.55].forEach((fx) => {
        addSpeakerWave(
          new THREE.Vector3(fx, 4.1, stageZ - 0.5),
          new THREE.Vector3(fx * 0.25, 1.2, 2.0),
          2.6,
          11.5,
          frontAtmosMat
        );
      });

      // 2. Left & Right Side-Wall Surround Speakers
      [-roomDepth * 0.15, roomDepth * 0.08, roomDepth * 0.3].forEach((sz) => {
        [-1, 1].forEach((side) => {
          addSpeakerWave(
            new THREE.Vector3(side * (roomWidth / 2 - 0.42), 3.8, sz),
            new THREE.Vector3(0, 1.2, sz),
            1.9,
            7.2,
            sideAtmosMat
          );
        });
      });

      // 3. Rear-Wall Surround Speakers
      [-roomWidth * 0.25, roomWidth * 0.25].forEach((rx) => {
        addSpeakerWave(
          new THREE.Vector3(rx, 4.1, roomDepth / 2 - 0.45),
          new THREE.Vector3(rx * 0.45, 1.3, 0),
          2.2,
          9.0,
          frontAtmosMat
        );
      });

      // 4. 4 Overhead Dolby Atmos Ceiling Height Pods
      [-roomWidth * 0.22, roomWidth * 0.22].forEach((tx) => {
        [-roomDepth * 0.06, roomDepth * 0.2].forEach((tz) => {
          addSpeakerWave(
            new THREE.Vector3(tx, 6.2, tz),
            new THREE.Vector3(tx, 0.8, tz),
            2.1,
            5.0,
            overheadAtmosMat
          );
        });
      });
    } else {
      const stageWaveMat = new THREE.MeshBasicMaterial({
        color: "#38BDF8",
        transparent: true,
        opacity: 0.11,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const sideWaveMat = new THREE.MeshBasicMaterial({
        color: "#D4AF37",
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const hallCabMat = new THREE.MeshStandardMaterial({ color: "#0F172A", metalness: 0.5, roughness: 0.35 });

      const addHallSpeakerWave = (origin, target, endRadius, waveLen, mat) => {
        const dir = new THREE.Vector3().subVectors(target, origin).normalize();
        const cab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.38), hallCabMat);
        cab.position.copy(origin);
        cab.lookAt(target);
        acGroup.add(cab);

        const wGeo = new THREE.CylinderGeometry(0.1, endRadius, waveLen, 20, 1, true);
        wGeo.translate(0, -waveLen / 2, 0);
        const wMesh = new THREE.Mesh(wGeo, mat);
        wMesh.position.copy(origin);
        wMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
        acGroup.add(wMesh);
      };

      // Stage Front Left & Right Line-Array Speakers
      [-stageWidth * 0.44, stageWidth * 0.44].forEach((sx) => {
        addHallSpeakerWave(
          new THREE.Vector3(sx, 4.1, stageZ - 0.5),
          new THREE.Vector3(sx * 0.3, 1.2, 1.5),
          2.8,
          12.5,
          stageWaveMat
        );
      });

      // Side-Wall Delay / Surround Sound Boxes (anchored directly to the side wall speakers)
      [-roomDepth * 0.15, roomDepth * 0.08, roomDepth * 0.3].forEach((sz) => {
        [-1, 1].forEach((side) => {
          addHallSpeakerWave(
            new THREE.Vector3(side * (roomWidth / 2 - 0.42), 3.8, sz),
            new THREE.Vector3(0, 1.2, sz),
            2.0,
            7.8,
            sideWaveMat
          );
        });
      });
    }
    acousticGroupRef.current = acGroup;
    scene.add(acGroup);

    // Stepped Auditorium Risers + Gold Step-Edge LED Strips in Theater Mode
    if (layoutMode === "theater") {
      const rowMap = new Map();
      seats.forEach((s) => {
        if (!rowMap.has(s.rowLabel)) {
          rowMap.set(s.rowLabel, { y: s.y, z: s.z });
        }
      });
      const riserRows = [...rowMap.values()];
      const riserGeo = new THREE.BoxGeometry(roomWidth - 3.4, 0.14, 1.04);
      const riserMat = new THREE.MeshStandardMaterial({ color: "#151C28", roughness: 0.78 });
      const riserInst = new THREE.InstancedMesh(riserGeo, riserMat, riserRows.length);

      const aisleList = hallData.aisleXs || [0];
      const stepLedGeo = new THREE.BoxGeometry(1.4, 0.025, 0.045);
      const stepLedInst = new THREE.InstancedMesh(
        stepLedGeo,
        ledGoldMat,
        riserRows.length * aisleList.length
      );
      const rDummy = new THREE.Object3D();

      let ledIdx = 0;
      riserRows.forEach((rw, idx) => {
        rDummy.position.set(0, Math.max(0, rw.y - 0.06), rw.z);
        rDummy.rotation.set(0, 0, 0);
        rDummy.updateMatrix();
        riserInst.setMatrixAt(idx, rDummy.matrix);

        aisleList.forEach((ax) => {
          rDummy.position.set(ax, Math.max(0.02, rw.y + 0.015), rw.z - 0.49);
          rDummy.updateMatrix();
          stepLedInst.setMatrixAt(ledIdx++, rDummy.matrix);
        });
      });
      riserInst.instanceMatrix.needsUpdate = true;
      stepLedInst.instanceMatrix.needsUpdate = true;
      scene.add(riserInst);
      scene.add(stepLedInst);
    }

    // INSTANCED SCULPTED LUXURY AUDITORIUM CHAIRS (Velvet Upholstery + Brushed Metal Frame)
    const { upholsteryGeo, frameGeo } = buildLuxuryChairGeometries();
    const chairMat = new THREE.MeshPhysicalMaterial({
      color: "#FFFFFF",
      roughness: 0.52,
      metalness: 0.05,
      sheen: 0.45,
      sheenRoughness: 0.6,
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: isAuditorium ? "#7C4D2B" : isCinema ? "#141923" : "#1B2230",
      roughness: isAuditorium ? 0.48 : isCinema ? 0.42 : 0.35,
      metalness: isAuditorium ? 0.12 : isCinema ? 0.35 : 0.6,
    });

    const seatInst = new THREE.InstancedMesh(upholsteryGeo, chairMat, seats.length);
    const frameInst = new THREE.InstancedMesh(frameGeo, frameMat, seats.length);
    seatInst.castShadow = true;
    seatInst.receiveShadow = true;

    const dummy = new THREE.Object3D();
    seats.forEach((s, idx) => {
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(0, s.rotY, 0);
      dummy.updateMatrix();
      seatInst.setMatrixAt(idx, dummy.matrix);
      frameInst.setMatrixAt(idx, dummy.matrix);
    });
    seatInst.instanceMatrix.needsUpdate = true;
    frameInst.instanceMatrix.needsUpdate = true;

    seatMeshRef.current = seatInst;
    backMeshRef.current = null;
    scene.add(seatInst);
    scene.add(frameInst);

    // Seated Attendees across Community Hall, Banquet & Workshop + Popcorn/Coke (Theatres Only)
    let seatedHumans = [];
    let torsoInst = null;
    let headInst = null;
    if (seats.length > 0) {
      seatedHumans = seats.filter((_, idx) => (idx * 7 + 3) % 11 < (isImaxTheatre ? 4 : 3));
      if (seatedHumans.length > 0) {
        const torsoGeo = makeBeveledBox(0.36, 0.38, 0.2, 0.045);
        torsoGeo.translate(0, 0.68, -0.04);
        const headGeo = new THREE.SphereGeometry(0.11, 14, 12);
        headGeo.translate(0, 1.0, -0.06);

        const torsoMat = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.72 });
        const headMat = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.65 });

        torsoInst = new THREE.InstancedMesh(torsoGeo, torsoMat, seatedHumans.length);
        headInst = new THREE.InstancedMesh(headGeo, headMat, seatedHumans.length);
        torsoInst.frustumCulled = false;
        headInst.frustumCulled = false;
        const outfitPalette = ["#1E293B", "#312E81", "#3F3F46", "#374151", "#4C1D95", "#1F2937"];
        const hairPalette = ["#1C1917", "#292524", "#451A03", "#27272A", "#0F172A"];
        const hDummy = new THREE.Object3D();
        seatedHumans.forEach((hs, idx) => {
          hDummy.position.set(hs.x, hs.y, hs.z);
          hDummy.rotation.set(0, hs.rotY, 0);
          hDummy.updateMatrix();
          torsoInst.setMatrixAt(idx, hDummy.matrix);
          headInst.setMatrixAt(idx, hDummy.matrix);
          torsoInst.setColorAt(idx, new THREE.Color(outfitPalette[idx % outfitPalette.length]));
          headInst.setColorAt(idx, new THREE.Color(hairPalette[idx % hairPalette.length]));
        });
        torsoInst.instanceMatrix.needsUpdate = true;
        headInst.instanceMatrix.needsUpdate = true;
        if (torsoInst.instanceColor) torsoInst.instanceColor.needsUpdate = true;
        if (headInst.instanceColor) headInst.instanceColor.needsUpdate = true;
        scene.add(torsoInst);
        scene.add(headInst);
      }

      // 3D Popcorn Tub + Iced Coke Cup (placed on selected seat's right armrest)
      const snackGroup = new THREE.Group();
      snackGroup.visible = false;

      // Striped Red & Gold Popcorn Tub
      const tub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.05, 0.14, 14),
        new THREE.MeshStandardMaterial({ color: "#DC2626", roughness: 0.45 })
      );
      tub.position.set(0.255, 0.67, 0.08);
      snackGroup.add(tub);

      const popcornTop = new THREE.Mesh(
        new THREE.SphereGeometry(0.066, 10, 8),
        new THREE.MeshStandardMaterial({ color: "#FDE68A", roughness: 0.85 })
      );
      popcornTop.scale.set(1, 0.65, 1);
      popcornTop.position.set(0.255, 0.74, 0.08);
      snackGroup.add(popcornTop);

      // Chilled Coke Cup + White Lid + Straw seated inside the right armrest cup holder
      const cokeCup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.044, 0.036, 0.13, 14),
        new THREE.MeshStandardMaterial({ color: "#B91C1C", roughness: 0.35 })
      );
      cokeCup.position.set(0.255, 0.655, 0.19);
      snackGroup.add(cokeCup);

      const cupLid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.046, 0.046, 0.015, 14),
        new THREE.MeshStandardMaterial({ color: "#F8FAFC", roughness: 0.3 })
      );
      cupLid.position.set(0.255, 0.725, 0.19);
      snackGroup.add(cupLid);

      const straw = new THREE.Mesh(
        new THREE.CylinderGeometry(0.004, 0.004, 0.08, 8),
        new THREE.MeshStandardMaterial({ color: "#EF4444", roughness: 0.3 })
      );
      straw.position.set(0.255, 0.76, 0.19);
      straw.rotation.z = -0.18;
      snackGroup.add(straw);

      snackGroupRef.current = snackGroup;
      scene.add(snackGroup);
    }
    if (isImaxTheatre && layoutMode === "theater") {
      // keep snackGroupRef wired only for Theatres (already added inside if (layoutMode === "theater") below? Let's guard snackGroup!)
    }

    // Raycaster for clicking any individual 3D seat
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e) => {
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moved > 6) return; // Ignore orbit drags
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      if (isWorkshopBoard) {
        const boardHits = raycaster.intersectObject(screen, false);
        if (boardHits.length > 0) {
          workshopSlide = (workshopSlide + 1) % 3;
          drawScreenFrame(frameTick * 0.03);
          return;
        }
      }
      if (isCinema || isTheatre) {
        const screenHits = raycaster.intersectObject(screen, false);
        if (screenHits.length > 0) {
          const distToScreen = camera.position.distanceTo(new THREE.Vector3(0, 4.05, stageZ - 1.9));
          if (distToScreen < 13.5) {
            toggleMoviePlayRef.current && toggleMoviePlayRef.current();
          } else {
            flyCameraTo([0, 4.05, stageZ + 11.4], [0, 4.05, stageZ - 1.9], "screen");
            setShowMovieDrawer(true);
          }
          return;
        }
      }
      const hits = raycaster.intersectObjects([seatInst, frameInst], false);
      if (hits.length > 0 && hits[0].instanceId !== undefined) {
        const hitSeat = seats[hits[0].instanceId];
        if (hitSeat) {
          const seatLabel = `${hitSeat.rowLabel}${hitSeat.seatNum}`;
          if (hasTheatreMovieScreen && occupiedLabelsRef.current.includes(seatLabel)) {
            toast.warning(`Seat ${seatLabel} is already booked (Occupied). Please select an available gold seat.`);
            return; // Occupied seat cannot be picked
          }
          setSelectedSeat(hitSeat);
          if (hasTheatreMovieScreen && !readOnly && onToggleSeatRef.current) {
            onToggleSeatRef.current({
              id: hitSeat.id,
              label: seatLabel,
              rowLabel: hitSeat.rowLabel,
              seatNum: hitSeat.seatNum,
              zone: hitSeat.zone,
              price: SEAT_PRICES[hitSeat.zone] || 180,
              sightline: hitSeat.sightline,
            });
          }
        }
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    // Resize Observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(handleResize);
    resizeObs.observe(container);

    // Render Loop
    let rafId;
    let frameTick = 0;
    let lastNear = false;
    const animate = () => {
      frameTick += 1;
      const vidPlaying = Boolean(
        (isCinema || isTheatre) &&
          videoRef.current &&
          !videoRef.current.paused &&
          videoRef.current.readyState >= 2
      );
      if ((isCinema || isTheatre) && !vidPlaying && frameTick % 3 === 0) {
        drawScreenFrame(frameTick * 0.03);
      }
      if (isWorkshopBoard && frameTick % 12 === 0) {
        drawScreenFrame(frameTick * 0.03);
      }
      if (workshopInstructor) {
        const tSec = frameTick * 0.025;
        workshopInstructor.armR.rotation.x = -1.15 + Math.sin(tSec * 1.4) * 0.22;
        workshopInstructor.armR.rotation.z = -0.35 + Math.cos(tSec * 0.9) * 0.18;
        workshopInstructor.head.rotation.y = Math.sin(tSec * 0.7) * 0.25;
      }
      if ((isCinema || isTheatre) && frameTick % 12 === 0) {
        const screenWorldPos = new THREE.Vector3(0, 4.05, stageZ - 1.9);
        const nearNow = camera.position.distanceTo(screenWorldPos) < 12.5;
        if (nearNow !== lastNear) {
          lastNear = nearNow;
          setIsNearScreen(nearNow);
        }
      }
      if (diningServers.length > 0) {
        const tSec = frameTick * 0.025;
        // Servers smoothly lean forward and ladle food onto guests' plates
        diningServers.forEach((srv) => {
          const cycle = Math.sin(tSec * 1.45 + srv.phase);
          const scoop = Math.max(0, cycle);
          srv.upper.rotation.x = scoop * 0.22;
          srv.armR.rotation.x = -0.75 - scoop * 0.55;
          srv.armR.rotation.z = -0.15 + Math.sin(tSec * 2.2 + srv.phase) * 0.12;
          srv.armL.rotation.x = -0.25;
          srv.head.rotation.y = Math.sin(tSec * 0.8 + srv.phase) * 0.16;
        });

        // Event Guests walk along the buffet counter, pause at dishes, extend plate arm, and collect food
        const span = 7.6;
        diningGuests.forEach((gst) => {
          const u = (tSec * 0.055 + gst.phase) % 1;
          // 4 dish stops along [-3.3, -1.1, 1.1, 3.3], with smooth dwell at each dish
          const dishWave = Math.abs(Math.sin(u * Math.PI * 4));
          const isServingPause = dishWave < 0.42;
          const xPos = u < 0.5 ? -span / 2 + u * 2 * span : span / 2 - (u - 0.5) * 2 * span;
          const walkDir = u < 0.5 ? Math.PI / 2 : -Math.PI / 2;
          const targetRotY = isServingPause ? Math.PI : walkDir;

          gst.grp.position.set(xPos, 0, gst.counterZ + (u < 0.5 ? 0.95 : 1.55));
          gst.grp.rotation.y += (targetRotY - gst.grp.rotation.y) * 0.12;

          if (isServingPause) {
            gst.legL.rotation.x *= 0.82;
            gst.legR.rotation.x *= 0.82;
            gst.armR.rotation.x = -1.05;
            gst.armL.rotation.x = -0.2;
            gst.upper.rotation.x = 0.08;
            if (gst.foodMound && u > 0.14) gst.foodMound.visible = true;
          } else {
            const stride = Math.sin(tSec * 6.5 + gst.phase * 10);
            gst.legL.rotation.x = stride * 0.42;
            gst.legR.rotation.x = -stride * 0.42;
            gst.armL.rotation.x = -stride * 0.32;
            gst.armR.rotation.x = -0.82; // keeps holding plate steady while walking
            gst.upper.rotation.x = 0.03;
            if (gst.foodMound && u < 0.08) gst.foodMound.visible = false;
          }
        });
      }
      if (micRingGroupRef.current) {
        const speaking = isMicSpeakingRef.current;
        micRingGroupRef.current.visible = speaking;
        if (speaking) {
          const tSec = frameTick * 0.025;
          micRingGroupRef.current.children.forEach((ring) => {
            const p = (tSec * 0.9 + (ring.userData.phase || 0)) % 1;
            const sc = 1 + p * 18;
            ring.scale.set(sc, sc, 1);
            ring.material.opacity = (1 - p) * 0.45;
          });
        }
      }
      if (is4dxTestingRef.current) {
        const t4dx = frameTick * 0.03;
        const heaveY = Math.sin(t4dx * 20) * 0.045;
        const pitchX = Math.sin(t4dx * 12) * 0.016;
        if (seatInst) {
          seatInst.position.y = heaveY;
          seatInst.rotation.x = pitchX;
        }
        if (frameInst) {
          frameInst.position.y = heaveY;
          frameInst.rotation.x = pitchX;
        }
        fourDxLight.intensity = Math.sin(t4dx * 26) > 0.7 ? 16 : 3.5 + Math.sin(t4dx * 9) * 1.8;
      } else {
        if (seatInst && (seatInst.position.y !== 0 || seatInst.rotation.x !== 0)) {
          seatInst.position.y = 0;
          seatInst.rotation.x = 0;
        }
        if (frameInst && (frameInst.position.y !== 0 || frameInst.rotation.x !== 0)) {
          frameInst.position.y = 0;
          frameInst.rotation.x = 0;
        }
        if (fourDxLight.intensity !== 0) fourDxLight.intensity = 0;
      }
      if (seatedHumans.length > 0 && headInst && torsoInst && frameTick % 2 === 0) {
        const timeSec = frameTick * 0.025;
        const hDummy = new THREE.Object3D();
        const curSel = selectedSeatRef.current;
        seatedHumans.forEach((hs, idx) => {
          const isCurSeat = curSel && curSel.rowLabel === hs.rowLabel && curSel.seatNum === hs.seatNum;
          if (isCurSeat) {
            hDummy.position.set(0, -50, 0);
            hDummy.scale.set(0.001, 0.001, 0.001);
            hDummy.updateMatrix();
            torsoInst.setMatrixAt(idx, hDummy.matrix);
            headInst.setMatrixAt(idx, hDummy.matrix);
          } else {
            const breathe = Math.sin(timeSec + idx * 0.7) * 0.012;
            const headTurn = Math.sin(timeSec * 0.45 + idx * 1.9) * 0.09;
            hDummy.scale.set(1, 1 + breathe, 1);
            hDummy.position.set(hs.x, hs.y, hs.z);
            hDummy.rotation.set(0, hs.rotY, 0);
            hDummy.updateMatrix();
            torsoInst.setMatrixAt(idx, hDummy.matrix);
            hDummy.scale.set(1, 1, 1);
            hDummy.rotation.set(0, hs.rotY + headTurn, 0);
            hDummy.updateMatrix();
            headInst.setMatrixAt(idx, hDummy.matrix);
          }
        });
        torsoInst.instanceMatrix.needsUpdate = true;
        headInst.instanceMatrix.needsUpdate = true;
      }
      if (cameraTweenRef.current) {
        const { pos, target } = cameraTweenRef.current;
        camera.position.lerp(pos, 0.08);
        controls.target.lerp(target, 0.08);
        if (camera.position.distanceTo(pos) < 0.06) {
          cameraTweenRef.current = null;
        }
      }
      controls.update();
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      controls.removeEventListener("start", stopTween);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      screenTexture.dispose();
      if (carpetTex) carpetTex.dispose();
      envRT.dispose();
      pmremGenerator.dispose();
      controls.dispose();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hallData, hall?._id, hall?.name, hall?.category, layoutMode]);

  // Update District-app seat colors dynamically (including Theatre Occupied Red & Multi-Seat Cart)
  useEffect(() => {
    const seatInst = seatMeshRef.current;
    const backInst = backMeshRef.current;
    if (!seatInst) return;

    const selectedIdSet = new Set((selectedSeats || []).map((s) => s.label));
    const occupiedSet = new Set(occupiedSeatLabels || []);

    hallData.seats.forEach((s, idx) => {
      const seatLabel = `${s.rowLabel}${s.seatNum}`;
      const isOccupied = hasTheatreMovieScreen && occupiedSet.has(seatLabel);
      const isInCart = hasTheatreMovieScreen && selectedIdSet.has(seatLabel);
      const isSelected = selectedSeat && selectedSeat.id === s.id;
      const isFilled = hasTheatreMovieScreen || !showGuestFill || s.fillRank < safeGuests;

      let c = isFilled ? ZONE_META[s.zone].color : ZONE_META.DIMMED.color;
      if (isOccupied) c = new THREE.Color("#EF4444");
      else if (isInCart || isSelected) c = new THREE.Color("#FFFFFF");

      seatInst.setColorAt(idx, c);
      if (backInst) backInst.setColorAt(idx, c);
    });

    if (seatInst.instanceColor) seatInst.instanceColor.needsUpdate = true;
    if (backInst && backInst.instanceColor) backInst.instanceColor.needsUpdate = true;
  }, [
    hallData,
    safeGuests,
    showGuestFill,
    selectedSeat,
    selectedSeats,
    occupiedSeatLabels,
    hasTheatreMovieScreen,
    hall?._id,
    hall?.name,
    hall?.category,
    layoutMode,
  ]);

  // Toggle acoustic cones visibility
  useEffect(() => {
    if (acousticGroupRef.current) {
      acousticGroupRef.current.visible = showAcoustics;
    }
  }, [showAcoustics]);

  // Sync Popcorn & Coke on selected seat's armrest
  useEffect(() => {
    if (!snackGroupRef.current) return;
    if (hasSnacks && selectedSeat && hasTheatreMovieScreen) {
      snackGroupRef.current.visible = true;
      snackGroupRef.current.position.set(selectedSeat.x, selectedSeat.y, selectedSeat.z);
      snackGroupRef.current.rotation.set(0, selectedSeat.rotY || 0, 0);
    } else {
      snackGroupRef.current.visible = false;
    }
  }, [hasSnacks, selectedSeat, hasTheatreMovieScreen]);

  // Sync Theatre House Lights toggle
  useEffect(() => {
    if (!hasTheatreMovieScreen) return;
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = houseLightsOn ? 1.15 : 0.55;
    }
    if (keyLightRef.current) {
      keyLightRef.current.intensity = houseLightsOn ? 1.65 : 1.05;
    }
  }, [houseLightsOn, hasTheatreMovieScreen]);

  const zoneCounts = useMemo(() => {
    const counts = { BEST: 0, GREAT: 0, ACCESSIBLE: 0, STANDARD: 0 };
    hallData.seats.forEach((s) => {
      counts[s.zone] = (counts[s.zone] || 0) + 1;
    });
    return counts;
  }, [hallData]);

  return (
    <div
      ref={wrapperRef}
      className={`relative flex flex-col overflow-hidden bg-[#0D1117] text-white ${
        isFullscreen
          ? "h-screen w-screen"
          : embedded
          ? "min-h-[540px] w-full rounded-3xl border border-slate-200 shadow-lg"
          : "min-h-[calc(100vh-72px)] w-full rounded-none"
      }`}
    >
      {/* Top Floating Control Bar */}
      <div className="z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0D1117]/90 px-4 py-3 backdrop-blur-md sm:px-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#D4AF37]/20 px-2.5 py-0.5 font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#D4AF37]">
              {readOnly ? "Reserved 3D Seat Layout" : "3D Exact-Seat Explorer"}
            </span>
            <span className="font-mono-code text-[11px] font-semibold text-emerald-400">
              {hallData.seats.length} Exact 3D Chairs
            </span>
          </div>
          <h1 className="mt-0.5 font-display text-lg font-extrabold text-white sm:text-xl">
            {hall?.name}
          </h1>
        </div>

        {/* Layout Switcher (Community Hall / Banquet / Workshop for Function Halls; Pure IMAX Badge for Theatres) */}
        {hasTheatreMovieScreen ? (
          <div className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3.5 py-1.5 text-xs font-extrabold text-[#D4AF37]">
            <MdMovie className="h-4 w-4" /> IMAX 3D • Dolby Atmos 360°
          </div>
        ) : (
          <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
            {LAYOUT_MODES.map((m) => {
              const Icon = m.icon;
              const active = layoutMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={readOnly}
                  onClick={() => {
                    if (readOnly) return;
                    setSelectedSeat(null);
                    onLayoutModeChange && onLayoutModeChange(m.id);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    active ? "bg-[#D4AF37] text-slate-950" : "text-slate-300 hover:text-white"
                  } ${readOnly && !active ? "opacity-45 cursor-default" : ""}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Right Actions: Fullscreen + Exit 3D & Book */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/20"
          >
            {isFullscreen ? (
              <>
                <MdFullscreenExit className="h-4 w-4" /> Exit Fullscreen
              </>
            ) : (
              <>
                <MdFullscreen className="h-4 w-4" /> Fullscreen
              </>
            )}
          </button>

          {!isFullscreen && onProceedToBooking && (
            <button
              type="button"
              onClick={onProceedToBooking}
              className="apple-silver-btn apple-spring inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold"
            >
              Proceed to Checkout <MdArrowForward className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main 3D Canvas Viewport */}
      <div className="relative flex-1 min-h-[460px]">
        <div ref={mountRef} className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing" />

        {/* Hidden HTML5 Video Source for Live 3D Theatre Screen Playback */}
        {hasTheatreMovieScreen && (
          <>
            <video
              ref={videoRef}
              crossOrigin="anonymous"
              playsInline
              loop
              muted={isMovieMuted}
              onEnded={() => setIsMoviePlaying(false)}
              className="hidden"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="video/mp4,video/webm"
              onChange={handleLocalMovieUpload}
              className="hidden"
            />
          </>
        )}

        {/* Left Top Camera Presets & Acoustic Toggle (Apple Silver Glass Pill) */}
        <div className="apple-glass-pill pointer-events-auto absolute left-4 top-4 z-10 flex flex-wrap gap-1 rounded-full p-1.5">
          {[
            { id: "overview", label: "Overview" },
            { id: "top", label: "Seat Map" },
            {
              id: "stage",
              label:
                layoutMode === "banquet"
                  ? "Catering POV"
                  : layoutMode === "workshop"
                  ? "Smartboard POV"
                  : "Stage POV",
            },
            { id: "rear", label: "Balcony / Rear" },
            ...(hasTheatreMovieScreen ? [{ id: "screen", label: "Screen Zoom" }] : []),
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handlePresetClick(p.id)}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                activePreset === p.id
                  ? "bg-white text-slate-950"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              {p.label}
            </button>
          ))}
          {hasTheatreMovieScreen && (
            <button
              type="button"
              onClick={() => setShowMovieDrawer((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                showMovieDrawer || isMoviePlaying
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <MdMovie className="h-3.5 w-3.5" /> {isMoviePlaying ? "Playing" : "Film Vault"}
            </button>
          )}
          {isPvrInoxVenue && (
            <button
              type="button"
              onClick={() => {
                setIs4dxTesting(true);
                toast.info("4DX Motion, Wind & Bass Pulse activated for 4 seconds!");
                setTimeout(() => setIs4dxTesting(false), 4000);
              }}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                is4dxTesting
                  ? "animate-pulse bg-blue-500 text-white shadow-[0_0_14px_rgba(59,130,246,0.7)]"
                  : "text-blue-200 hover:bg-blue-500/20 hover:text-white"
              }`}
            >
              <MdGraphicEq className="h-3.5 w-3.5" /> {is4dxTesting ? "4DX Active!" : "Test 4DX"}
            </button>
          )}
          {!hasTheatreMovieScreen && (
            <button
              type="button"
              onClick={() => setShowMicModal((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                showMicModal || isMicSpeaking
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <MdMic className="h-3.5 w-3.5" /> {isMicSpeaking ? "Speaking..." : "Mic Check"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAcoustics((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
              showAcoustics
                ? "bg-[#D4AF37] text-slate-950"
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <MdGraphicEq className="h-3.5 w-3.5" />{" "}
            {hasTheatreMovieScreen ? "Dolby Atmos 360°" : "Acoustics"}
          </button>
        </div>

        {/* Theatre-Only Film Vault Discovery & Live Click-to-Play Screen Bar (Silver Glass Modal) */}
        {hasTheatreMovieScreen && (showMovieDrawer || isNearScreen || isMoviePlaying || activePreset === "screen") && (
          <div className="apple-glass-card animate-apple-pop pointer-events-auto absolute left-4 top-16 z-20 w-[min(640px,calc(100%-2rem))] rounded-3xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-mono-code text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  {isMoviePlaying ? "NOW PLAYING ON 3D THEATRE SCREEN" : "DISCOVERY / FILM VAULT"}
                </p>
                <p className="truncate text-sm font-extrabold text-white">
                  {isMoviePlaying ? activeMovie?.title : "Top Matches for Your Screening"}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleMoviePlay}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
                >
                  {isMoviePlaying ? <MdPause className="h-4 w-4" /> : <MdPlayArrow className="h-4 w-4" />}
                  {isMoviePlaying ? "Pause" : "Play on Screen"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextMuted = !isMovieMuted;
                    setIsMovieMuted(nextMuted);
                    if (videoRef.current) videoRef.current.muted = nextMuted;
                  }}
                  aria-label={isMovieMuted ? "Unmute movie" : "Mute movie"}
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20"
                >
                  {isMovieMuted ? <MdVolumeOff className="h-4 w-4" /> : <MdVolumeUp className="h-4 w-4" />}
                </button>
                {showMovieDrawer && (
                  <button
                    type="button"
                    onClick={() => setShowMovieDrawer(false)}
                    aria-label="Collapse Film Vault"
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white"
                  >
                    <MdClose className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {videoError && (
              <p className="mt-1.5 text-[11px] font-semibold text-amber-300">{videoError}</p>
            )}

            {(showMovieDrawer || (isNearScreen && !isMoviePlaying) || (activePreset === "screen" && !isMoviePlaying)) && (
              <div className="mt-3 border-t border-white/10 pt-3">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <MdSearch className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={movieQuery}
                      onChange={(e) => setMovieQuery(e.target.value)}
                      placeholder="Search Film Vault or click 3D screen to play..."
                      className="w-full rounded-xl border border-white/15 bg-white/10 py-1.5 pl-8 pr-2.5 text-xs text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Load local .mp4 movie"
                    className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 transition hover:bg-white/20"
                  >
                    <MdUploadFile className="h-3.5 w-3.5 text-[#D4AF37]" /> .MP4
                  </button>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {filteredMovies.map((mv) => {
                    const selected = activeMovie?.id === mv.id;
                    return (
                      <button
                        key={mv.id}
                        type="button"
                        onClick={() => {
                          startMoviePlayback(mv);
                          setShowMovieDrawer(false);
                        }}
                        className={`group flex flex-col overflow-hidden rounded-xl border text-left transition ${
                          selected
                            ? "border-emerald-400/70 bg-white/10"
                            : "border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/10"
                        }`}
                      >
                        <div className={`relative h-24 w-full overflow-hidden bg-gradient-to-br ${mv.thumbGrad}`}>
                          {mv.poster && (
                            <img
                              src={mv.poster}
                              alt={mv.title}
                              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                            />
                          )}
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30" />
                          <span className="absolute left-1.5 top-1.5 rounded bg-black/80 px-1.5 py-0.5 font-mono-code text-[8px] font-bold text-white">
                            {mv.match}
                          </span>
                          <span className="absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-slate-950 opacity-95 shadow transition group-hover:scale-110">
                            <MdPlayArrow className="h-4 w-4" />
                          </span>
                        </div>
                        <div className="p-2">
                          <p className="truncate text-[11px] font-bold text-white">{mv.title}</p>
                          <p className="text-[9px] text-amber-400">{mv.rating}</p>
                          <p className="truncate text-[9px] text-slate-400">
                            {mv.year} • {mv.duration}
                          </p>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {mv.tags.slice(0, 2).map((tg) => (
                              <span
                                key={tg}
                                className="rounded bg-white/10 px-1 py-0.5 text-[8px] text-slate-300"
                              >
                                {tg}
                              </span>
                            ))}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                  {filteredMovies.length === 0 && (
                    <p className="col-span-full py-3 text-center text-[11px] text-slate-400">
                      No match in Film Vault — click .MP4 to load your own video.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Right Top Sightline Zone Legend (Apple Silver Glass) */}
        <div className="apple-glass-card pointer-events-auto absolute right-4 top-4 z-10 hidden rounded-3xl p-3.5 text-[11px] md:block">
          <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Seat Sightline Zones
          </p>
          <div className="mt-2 space-y-1.5 font-semibold text-slate-200">
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#D4AF37]" /> Best Seats (Prime)
              </span>
              <span className="font-mono-code text-slate-400">{zoneCounts.BEST}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#10B981]" /> Great View
              </span>
              <span className="font-mono-code text-slate-400">{zoneCounts.GREAT}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5">
                <MdAccessible className="h-3.5 w-3.5 text-[#38BDF8]" /> Accessible Bay
              </span>
              <span className="font-mono-code text-slate-400">{zoneCounts.ACCESSIBLE}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#64748B]" /> Side / Rear
              </span>
              <span className="font-mono-code text-slate-400">{zoneCounts.STANDARD}</span>
            </div>
          </div>
        </div>

        {/* Function Hall Live Podium Mic Check Panel (Apple Silver Glass) */}
        {!hasTheatreMovieScreen && showMicModal && (
          <div className="apple-glass-card animate-apple-pop pointer-events-auto absolute left-4 top-16 z-20 w-[min(430px,calc(100%-2rem))] rounded-3xl p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-mono-code text-[9px] font-bold uppercase tracking-wider text-emerald-400">
                  Live Podium Mic Audio Check
                </p>
                <p className="text-sm font-extrabold text-white">
                  {selectedSeat
                    ? `Listening from Row ${selectedSeat.rowLabel} • Seat ${selectedSeat.seatNum}`
                    : "Listening from Front Center"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMicModal(false)}
                aria-label="Close Mic Check"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white"
              >
                <MdClose className="h-4 w-4" />
              </button>
            </div>

            {/* 5-Model Voice Selector */}
            <div className="mt-2.5">
              <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                <span className="font-semibold">Voice Model (5 Options)</span>
                <button
                  type="button"
                  onClick={() => setShowElevenKey((v) => !v)}
                  className="text-emerald-400 hover:underline font-semibold"
                >
                  {showElevenKey ? "Hide ElevenLabs Key" : "+ ElevenLabs Key"}
                </button>
              </div>
              <select
                value={selectedVoiceModel}
                onChange={(e) => setSelectedVoiceModel(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white focus:border-emerald-400 focus:outline-none"
              >
                {VOICE_MODELS.map((vm) => (
                  <option key={vm.id} value={vm.id}>
                    {vm.label}
                  </option>
                ))}
              </select>
              {showElevenKey && (
                <input
                  type="password"
                  value={elevenLabsKey}
                  onChange={(e) => setElevenLabsKey(e.target.value)}
                  placeholder="Optional ElevenLabs API Key (uses eleven_multilingual_v2)"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
                />
              )}
            </div>

            <div className="mt-2.5 flex gap-2">
              <input
                type="text"
                value={micText}
                onChange={(e) => {
                  setMicText(e.target.value);
                  if (micLang === "en") setSourceEnglishText(e.target.value);
                }}
                placeholder="Type in English (e.g. Good morning everyone)..."
                className="flex-1 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={runMicCheck}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
              >
                <MdVolumeUp className="h-4 w-4" /> {isMicSpeaking ? "Speaking" : "Speak"}
              </button>
            </div>

            {/* One-Click Convert to English / Hindi / Kannada / Uttara Kannada */}
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-semibold text-slate-400 mr-0.5">Convert:</span>
              {[
                { id: "en", label: "English" },
                { id: "hi", label: "Hindi" },
                { id: "kn", label: "Kannada" },
                { id: "uk", label: "Uttara Kannada" },
              ].map((lg) => (
                <button
                  key={lg.id}
                  type="button"
                  disabled={isTranslating}
                  onClick={() => convertMicLanguage(lg.id)}
                  className={`rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                    micLang === lg.id
                      ? "bg-[#D4AF37] text-slate-950"
                      : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/15"
                  }`}
                >
                  {isTranslating && micLang === lg.id ? "..." : lg.label}
                </button>
              ))}
            </div>

            <div className="mt-2.5 grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-center text-[10px]">
              <div>
                <span className="block text-slate-400">Audible Volume</span>
                <span className="font-mono-code text-xs font-bold text-emerald-400">
                  {micMetrics.volumePct}%
                </span>
              </div>
              <div>
                <span className="block text-slate-400">Hall Level</span>
                <span className="font-mono-code text-xs font-bold text-white">
                  {micMetrics.db} dB
                </span>
              </div>
              <div>
                <span className="block text-slate-400">Speech Clarity</span>
                <span className="font-mono-code text-xs font-bold text-[#D4AF37]">
                  {micMetrics.clarity}% STI
                </span>
              </div>
            </div>
            <p className="mt-1.5 truncate text-[10px] text-slate-400">
              Active voice: <span className="text-slate-200">{activeVoiceLabel}</span>
            </p>
          </div>
        )}

        {/* Function Hall Seat POV Telemetry Card */}
        {!hasTheatreMovieScreen && activePreset === "seat-pov" && selectedSeat && (
          <div className="pointer-events-auto absolute left-4 bottom-24 z-10 hidden w-60 rounded-2xl border border-white/15 bg-slate-950/85 p-3 text-[11px] shadow-2xl backdrop-blur-md md:block">
            <p className="font-mono-code text-[9px] font-bold uppercase tracking-wider text-emerald-400">
              {hall?.name} • Seat POV
            </p>
            <div className="mt-2 space-y-1.5 text-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-400">Sightline</span>
                <span className="font-bold text-white">{selectedSeat.sightline}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Podium Distance</span>
                <span className="font-bold text-white">{micMetrics.dist.toFixed(1)}m</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Mic Audio Level</span>
                <span className="font-bold text-emerald-400">
                  {micMetrics.db} dB ({micMetrics.volumePct}%)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Speech Clarity</span>
                <span className="font-bold text-[#D4AF37]">{micMetrics.clarity}% STI</span>
              </div>
            </div>
          </div>
        )}

        {/* Theatre Seat POV Telemetry Card (Sightline, Screen Distance, Angle, Atmos) */}
        {hasTheatreMovieScreen && activePreset === "seat-pov" && selectedSeat && (
          <div className="pointer-events-auto absolute left-4 bottom-24 z-10 hidden w-60 rounded-2xl border border-white/15 bg-slate-950/85 p-3 text-[11px] shadow-2xl backdrop-blur-md md:block">
            <p className="font-mono-code text-[9px] font-bold uppercase tracking-wider text-emerald-400">
              {hall?.name} • Seat POV
            </p>
            <div className="mt-2 space-y-1.5 text-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-400">Sightline</span>
                <span className="font-bold text-white">{selectedSeat.sightline}% (Optimal)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Screen Distance</span>
                <span className="font-bold text-white">
                  {Math.hypot(selectedSeat.x, selectedSeat.z - (hallData.stageZ - 1.9)).toFixed(1)}m
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Viewing Angle</span>
                <span className="font-bold text-white">
                  {Math.round(
                    (Math.atan2(
                      Math.abs(selectedSeat.x),
                      Math.max(4, selectedSeat.z - (hallData.stageZ - 1.9))
                    ) *
                      180) /
                      Math.PI
                  )}
                  °
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Audio</span>
                <span className="font-bold text-[#D4AF37]">Dolby Atmos Sweet Spot</span>
              </div>
            </div>
          </div>
        )}

        {/* Selected Individual Seat Inspection Card (Apple Silver Glass) */}
        {selectedSeat && (
          <div className="apple-glass-card animate-apple-pop pointer-events-auto absolute bottom-24 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-3xl px-4 py-3">
            <div>
              <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#D4AF37]">
                {ZONE_META[selectedSeat.zone].label}
              </p>
              <p className="text-sm font-extrabold text-white">
                Row {selectedSeat.rowLabel} • Seat {selectedSeat.seatNum}{" "}
                <span className="ml-1 text-xs font-semibold text-emerald-400">
                  ({selectedSeat.sightline}% Sightline)
                </span>
              </p>
            </div>
            {activePreset === "seat-pov" ? (
              <button
                type="button"
                onClick={() => handlePresetClick("overview")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-slate-200"
              >
                <MdArrowBack className="h-4 w-4" /> Back to Overview
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSitInSeat(selectedSeat)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#D4AF37] px-3.5 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-[#E5C158]"
              >
                <MdRemoveRedEye className="h-4 w-4" /> View From This Seat
              </button>
            )}
            {!hasTheatreMovieScreen && (
              <button
                type="button"
                onClick={() => {
                  setShowMicModal(true);
                  runMicCheck();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2 text-xs font-extrabold text-emerald-300 transition hover:bg-emerald-500/25"
              >
                <MdMic className="h-4 w-4" /> Mic Check ({micMetrics.volumePct}%)
              </button>
            )}
            {hasTheatreMovieScreen && (
              <>
                <button
                  type="button"
                  onClick={() => setHasSnacks((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition ${
                    hasSnacks
                      ? "bg-amber-400 text-slate-950"
                      : "border border-white/15 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <MdFastfood className="h-4 w-4" />{" "}
                  {hasSnacks ? "Popcorn & Coke: ON" : "+ Popcorn & Coke"}
                </button>
                <button
                  type="button"
                  onClick={() => setHouseLightsOn((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition ${
                    houseLightsOn
                      ? "bg-white text-slate-950"
                      : "border border-white/15 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <MdLightbulb className="h-4 w-4" />{" "}
                  {houseLightsOn ? "Lights: ON" : "House Lights"}
                </button>
              </>
            )}
            {!readOnly && (
              <button
                type="button"
                onClick={() => {
                  setReservedSeat(`Row ${selectedSeat.rowLabel} • Seat ${selectedSeat.seatNum}`);
                  if (onProceedToBooking) onProceedToBooking();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
              >
                <MdCheckCircle className="h-4 w-4" />{" "}
                {reservedSeat === `Row ${selectedSeat.rowLabel} • Seat ${selectedSeat.seatNum}`
                  ? "Booked!"
                  : "Book This Seat"}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (activePreset === "seat-pov") {
                  handlePresetClick("overview");
                } else {
                  setSelectedSeat(null);
                }
              }}
              aria-label="Close seat view"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white"
            >
              <MdClose className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Bottom HUD: Theatre Per-Seat Cart OR Community Hall Guest Fill Slider (Apple Silver Glass Pill) */}
        <div className="apple-glass-pill pointer-events-auto absolute inset-x-4 bottom-4 z-10 flex flex-col justify-between gap-3 rounded-3xl px-5 py-3 sm:flex-row sm:items-center">
          {hasTheatreMovieScreen ? (
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                <MdChair className="h-4 w-4 text-[#D4AF37]" />
                {selectedSeats.length > 0 ? (
                  <span>
                    Selected:{" "}
                    <span className="font-mono-code text-emerald-400">
                      {selectedSeats.map((s) => s.label).join(", ")}
                    </span>{" "}
                    <span className="text-slate-400">({selectedSeats.length} seats)</span>
                  </span>
                ) : (
                  <span className="text-slate-300">
                    Click any available seats in 3D to select tickets
                  </span>
                )}
              </div>

              {!readOnly && onToggleSnackCombo && (
                <button
                  type="button"
                  onClick={onToggleSnackCombo}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                    snackCombo
                      ? "border-amber-400 bg-amber-400 text-slate-950"
                      : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/15"
                  }`}
                >
                  <MdFastfood className="h-3.5 w-3.5" />
                  {snackCombo ? "Popcorn & Coke Combo: +₹220" : "+ Popcorn & Coke (₹220)"}
                </button>
              )}

              {selectedSeats.length > 0 && (
                <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 font-mono-code text-xs font-extrabold text-emerald-300">
                  Total: ₹
                  {selectedSeats.reduce((sum, s) => sum + (s.price || 180), 0) +
                    (snackCombo ? 220 : 0)}
                </span>
              )}
            </div>
          ) : (
            <div className="flex flex-1 flex-wrap items-center gap-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                <MdGroups className="h-4 w-4 text-[#D4AF37]" />
                <span>Guests:</span>
                <input
                  type="number"
                  min={20}
                  max={exactCapacity}
                  disabled={readOnly}
                  value={safeGuests}
                  onChange={(e) =>
                    onGuestCountChange &&
                    onGuestCountChange(
                      Math.max(20, Math.min(exactCapacity, Number(e.target.value) || 20))
                    )
                  }
                  className="w-16 rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-center font-mono-code text-xs font-bold text-white focus:border-[#D4AF37] focus:outline-none disabled:opacity-75"
                />
                <span className="text-slate-400">/ {exactCapacity} chairs</span>
              </div>

              {!readOnly && (
                <input
                  type="range"
                  min={20}
                  max={exactCapacity}
                  step={10}
                  value={safeGuests}
                  onChange={(e) => onGuestCountChange && onGuestCountChange(Number(e.target.value))}
                  className="h-1.5 w-36 cursor-pointer accent-[#D4AF37] sm:w-48"
                />
              )}

              <button
                type="button"
                onClick={() => setShowGuestFill((v) => !v)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                  showGuestFill
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    : "border-white/15 bg-white/5 text-slate-300"
                }`}
              >
                {showGuestFill ? "Guest Fill: ON" : "Showing All Seats"}
              </button>
            </div>
          )}

          <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-300">
            <span
              className={`inline-flex items-center gap-1 ${
                Number(hall?.solarCapacityKw) > 0 ? "text-emerald-400" : "text-slate-300"
              }`}
            >
              <MdSolarPower className="h-4 w-4" />
              {Number(hall?.solarCapacityKw) > 0
                ? `${hall.solarCapacityKw} kW Solar Ready`
                : hall?.energyProfile || "BESCOM Grid"}
            </span>
            <span className="hidden text-slate-400 lg:inline">
              Drag to orbit • Scroll to zoom • Click any chair for Seat POV
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hall3DExplorer;
