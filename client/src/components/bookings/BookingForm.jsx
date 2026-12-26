import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useBookIt } from "../../context/BookItContext";
import Hall3DExplorer, { CINEMA_MOVIES } from "../halls/Hall3DExplorer";
import { QRCodeSVG } from "qrcode.react";
import SmartRecommenderCard from "./SmartRecommenderCard";
import RazorpayCheckoutModal from "./RazorpayCheckoutModal";
import {
  addDaysToDateKey,
  findApprovedBookingConflicts,
  findMaintenanceConflicts,
  findCompetingPendingRequests,
  formatReadableDate,
  getBookingPurposeLabel,
  getDayHallStatus,
  recommendAlternatives,
  toDateKey,
} from "../../utils/bookingLogic";
import {
  MdArrowBack,
  MdBuild,
  MdChair,
  MdCheckCircle,
  MdEco,
  MdErrorOutline,
  MdFastfood,
  MdLocationOn,
  MdMovie,
  MdSchedule,
  MdSolarPower,
  MdWarningAmber,
} from "react-icons/md";

const BookingForm = () => {
  const { hallId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    halls,
    bookings,
    maintenanceBlocks,
    currentUser,
    createBooking,
  } = useBookIt();

  const hall = useMemo(
    () => halls.find((h) => h._id === hallId) || halls[0],
    [halls, hallId]
  );

  const initialDate = searchParams.get("date") || addDaysToDateKey(toDateKey(new Date()), 3);
  const [viewMode, setViewMode] = useState(searchParams.get("date") ? "booking" : "3d");

  const [formState, setFormState] = useState({
    eventManager: currentUser.name || "",
    eventName: "",
    organizingClub: currentUser.organization || "",
    institution: currentUser.institution || "BBMP Citizen Forum",
    department: currentUser.department || "Civic Sustainability",
    email: currentUser.email || "",
    phoneNumber: currentUser.phone || "",
    altNumber: "",
    eventDateType: "full",
    eventDate: initialDate,
    eventStartDate: initialDate,
    eventEndDate: addDaysToDateKey(initialDate, 1),
    startTime: "10:00",
    endTime: "14:00",
    guestCount: Math.min(250, hall?.capacity || 250),
    layoutMode: "theater",
    zeroPlasticPledge: true,
  });

  const [submitError, setSubmitError] = useState("");
  const isPvrInox = Boolean(hall?.category === "PVR INOX" || /pvr|inox/i.test(hall?.name || ""));
  const isTheatre = Boolean(
    hall?.category === "Theatre & Arts" ||
      isPvrInox ||
      /cinema|film|theatre/i.test(hall?.name || "")
  );
  const availableFormats = useMemo(
    () => (hall?.formats && hall.formats.length > 0 ? hall.formats : ["IMAX 3D", "Dolby Atmos"]),
    [hall]
  );
  const [screenFormat, setScreenFormat] = useState(availableFormats[0]);
  const [gourmetCombo, setGourmetCombo] = useState("none"); // none | classic | caramel | insignia
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(CINEMA_MOVIES[0]);
  const [showtime, setShowtime] = useState("6:30 PM Evening");
  const [snackCombo, setSnackCombo] = useState(false);
  const [printedTicket, setPrintedTicket] = useState(null);
  const [razorpayConfig, setRazorpayConfig] = useState(null);

  const GOURMET_COMBOS = {
    none: { label: "No Gourmet Upgrade", price: 0 },
    classic: { label: "PVR Salted Popcorn + 2 Cokes", price: 340 },
    caramel: { label: "Caramel Tub + Cheese Nachos", price: 420 },
    insignia: { label: "Insignia Gourmet Platter", price: 650 },
  };

  const getFormatSurchargePerSeat = (fmt) => {
    const f = String(fmt || "").toLowerCase();
    if (f.includes("insignia") || f.includes("gold") || f.includes("luxe")) return 280;
    if (f.includes("4dx") || f.includes("mx4d")) return 180;
    if (f.includes("imax") || f.includes("p[xl]")) return 120;
    return 0;
  };

  const parseTariffAmount = (rateStr) => {
    const digits = String(rateStr || "").replace(/[^\d]/g, "");
    const num = Number(digits);
    return num >= 500 ? num : 2500;
  };

  const occupiedSeatLabels = useMemo(() => {
    if (!isTheatre || !hall) return [];
    const labels = [];
    bookings.forEach((b) => {
      if (
        b.isTheatreBooking &&
        b.status === "APPROVED" &&
        b.bookedHallId === hall._id &&
        b.eventDate === formState.eventDate &&
        b.showtime === showtime
      ) {
        (b.selectedSeats || []).forEach((s) => labels.push(s.label || `${s.rowLabel}${s.seatNum}`));
      }
    });
    return labels;
  }, [isTheatre, hall, bookings, formState.eventDate, showtime]);

  const handleToggleSeat = (seatObj) => {
    setSelectedSeats((prev) => {
      const exists = prev.some((s) => s.label === seatObj.label);
      return exists ? prev.filter((s) => s.label !== seatObj.label) : [...prev, seatObj];
    });
  };

  const playThermalPrinterSound = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      // Subtle rapid thermal-head clicks + confirmation chime
      for (let i = 0; i < 8; i++) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(160 + (i % 2) * 40, ctx.currentTime + i * 0.08);
        g.gain.setValueAtTime(0.035, ctx.currentTime + i * 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.04);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.08);
        osc.stop(ctx.currentTime + i * 0.08 + 0.045);
      }
      const chime = ctx.createOscillator();
      const cg = ctx.createGain();
      chime.type = "sine";
      chime.frequency.setValueAtTime(660, ctx.currentTime + 0.72);
      chime.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.9);
      cg.gain.setValueAtTime(0.07, ctx.currentTime + 0.72);
      cg.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.15);
      chime.connect(cg);
      cg.connect(ctx.destination);
      chime.start(ctx.currentTime + 0.72);
      chime.stop(ctx.currentTime + 1.16);
      setTimeout(() => ctx.close().catch(() => {}), 1500);
    } catch {
      // Ignore if audio blocked
    }
  };

  useEffect(() => {
    if (hall) {
      setFormState((prev) => ({
        ...prev,
        guestCount: Math.min(prev.guestCount, hall.capacity),
      }));
    }
  }, [hall]);

  // Next 14 days interactive strip for the selected hall
  const upcoming14Days = useMemo(() => {
    const todayKey = toDateKey(new Date());
    const list = [];
    for (let i = 0; i < 14; i++) {
      const dk = addDaysToDateKey(todayKey, i);
      const info = getDayHallStatus(hall?._id, dk, bookings, maintenanceBlocks);
      list.push({ dateKey: dk, ...info });
    }
    return list;
  }, [hall, bookings, maintenanceBlocks]);

  // Live conflict check for currently selected date/range
  const activeCheck = useMemo(() => {
    if (!hall) return { status: "AVAILABLE" };
    const start =
      formState.eventDateType === "multiple"
        ? formState.eventStartDate
        : formState.eventDate;
    const end =
      formState.eventDateType === "multiple"
        ? formState.eventEndDate
        : formState.eventDate;

    if (!start) return { status: "AVAILABLE" };

    const maint = findMaintenanceConflicts(hall._id, start, end, maintenanceBlocks);
    if (maint.length > 0) {
      return { status: "MAINTENANCE", maintenance: maint[0], checkDate: start };
    }

    const candidate = {
      _id: "preview",
      bookedHallId: hall._id,
      eventDateType: formState.eventDateType,
      eventDate: formState.eventDate,
      eventStartDate: formState.eventStartDate,
      eventEndDate: formState.eventEndDate,
      startTime: formState.startTime,
      endTime: formState.endTime,
      status: "PENDING",
    };

    const approvedClashes = findApprovedBookingConflicts(candidate, bookings);
    if (approvedClashes.length > 0) {
      return { status: "BOOKED", booking: approvedClashes[0], checkDate: start };
    }

    const pendingClashes = findCompetingPendingRequests(candidate, bookings);
    if (pendingClashes.length > 0) {
      return { status: "COMPETING_PENDING", pending: pendingClashes, checkDate: start };
    }

    return { status: "AVAILABLE", checkDate: start };
  }, [hall, formState, bookings, maintenanceBlocks]);

  // Smart Recommender whenever selected date is BOOKED or MAINTENANCE
  const recommendations = useMemo(() => {
    if (
      !hall ||
      (activeCheck.status !== "BOOKED" && activeCheck.status !== "MAINTENANCE")
    ) {
      return null;
    }
    return recommendAlternatives({
      hallId: hall._id,
      dateStr: activeCheck.checkDate,
      halls,
      bookings,
      maintenanceBlocks,
      minCapacity: formState.guestCount,
    });
  }, [hall, activeCheck, halls, bookings, maintenanceBlocks, formState.guestCount]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSubmitError("");
    setFormState((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleUseRecommendedDate = (nextDate) => {
    setSubmitError("");
    setFormState((prev) => ({
      ...prev,
      eventDateType: prev.eventDateType === "multiple" ? "full" : prev.eventDateType,
      eventDate: nextDate,
      eventStartDate: nextDate,
    }));
  };

  const handleSwitchHall = (altHall) => {
    const targetDate =
      formState.eventDateType === "multiple"
        ? formState.eventStartDate
        : formState.eventDate;
    navigate(
      `/bookingForm/${altHall._id}/${encodeURIComponent(altHall.name)}?date=${targetDate}`
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (isTheatre) {
      if (selectedSeats.length === 0) {
        setSubmitError("Please select at least 1 seat in 3D before paying.");
        return;
      }
      const seatSum = selectedSeats.reduce((sum, s) => sum + (s.price || 180), 0);
      const formatExtra = isPvrInox
        ? selectedSeats.length * getFormatSurchargePerSeat(screenFormat)
        : 0;
      const fnbPrice = isPvrInox
        ? GOURMET_COMBOS[gourmetCombo]?.price || 0
        : snackCombo
        ? 220
        : 0;
      const totalAmt = seatSum + formatExtra + fnbPrice + 28;
      setRazorpayConfig({
        mode: "theatre",
        amount: totalAmt,
        title: `${selectedMovie?.title || "Movie Screening"} • ${hall.name}`,
        subtitle: `${selectedSeats.length} Seat(s) • ${screenFormat} • ${showtime}`,
        payload: {
          ...formState,
          bookedHallId: hall._id,
          isTheatreBooking: true,
          isPvrInox,
          screenFormat,
          selectedSeats,
          movieTitle: selectedMovie?.title || "Movie Screening",
          moviePoster: selectedMovie?.poster || "",
          showtime,
          snackCombo: isPvrInox ? gourmetCombo !== "none" : snackCombo,
          fnbLabel: isPvrInox
            ? gourmetCombo !== "none"
              ? GOURMET_COMBOS[gourmetCombo]?.label
              : ""
            : snackCombo
            ? "Popcorn & Coke Combo"
            : "",
          ticketTotal: totalAmt,
        },
      });
      return;
    }

    const hallTariff = parseTariffAmount(hall?.baseRatePerDay);
    setRazorpayConfig({
      mode: "hall",
      amount: hallTariff,
      title: `${formState.eventName || "Venue Reservation"} • ${hall.name}`,
      subtitle: `${hall.baseRatePerDay || "Civic Venue Tariff"}`,
      payload: {
        ...formState,
        bookedHallId: hall._id,
      },
    });
  };

  const handlePaymentSuccess = async (paymentInfo) => {
    if (!razorpayConfig) return;
    const result = await createBooking({
      ...razorpayConfig.payload,
      paymentId: paymentInfo.paymentId,
      paymentMethod: paymentInfo.paymentMethod,
      paymentAmount: paymentInfo.amount,
      paymentStatus: "SIMULATED",
    });
    const mode = razorpayConfig.mode;
    setRazorpayConfig(null);

    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    if (mode === "theatre") {
      playThermalPrinterSound();
      setPrintedTicket(result.booking);
      setSelectedSeats([]);
      return;
    }
    navigate("/bookings");
  };

  if (!hall) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16 text-center">
        <h2 className="font-display text-2xl font-bold text-slate-900">Hall not found</h2>
      </div>
    );
  }

  const isBlockedForSubmit =
    activeCheck.status === "MAINTENANCE" || activeCheck.status === "BOOKED";

  if (viewMode === "3d") {
    return (
      <Hall3DExplorer
        hall={hall}
        guestCount={formState.guestCount}
        onGuestCountChange={(val) =>
          setFormState((prev) => ({ ...prev, guestCount: val }))
        }
        layoutMode={formState.layoutMode}
        onLayoutModeChange={(mode) =>
          setFormState((prev) => ({ ...prev, layoutMode: mode }))
        }
        onProceedToBooking={() => setViewMode("booking")}
        selectedSeats={selectedSeats}
        onToggleSeat={handleToggleSeat}
        occupiedSeatLabels={occupiedSeatLabels}
        onSelectMovie={(mv) => setSelectedMovie(mv)}
        snackCombo={snackCombo}
        onToggleSnackCombo={() => setSnackCombo((v) => !v)}
      />
    );
  }

  if (isTheatre) {
    const seatSum = selectedSeats.reduce((sum, s) => sum + (s.price || 180), 0);
    const formatExtra = isPvrInox
      ? selectedSeats.length * getFormatSurchargePerSeat(screenFormat)
      : 0;
    const fnbPrice = isPvrInox
      ? GOURMET_COMBOS[gourmetCombo]?.price || 0
      : snackCombo
      ? 220
      : 0;
    const convenienceFee = selectedSeats.length > 0 ? 28 : 0;
    const ticketTotal = seatSum + formatExtra + fnbPrice + convenienceFee;

    return (
      <div className="min-h-screen py-8 text-white">
        <style>{`
          @keyframes ticketPrintSlide {
            0% { transform: translateY(-105%); opacity: 0.25; }
            25% { transform: translateY(-70%); opacity: 1; }
            55% { transform: translateY(-35%); opacity: 1; }
            80% { transform: translateY(-10%); opacity: 1; }
            100% { transform: translateY(0%); opacity: 1; }
          }
          .animate-ticket-print {
            animation: ticketPrintSlide 1.15s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
        `}</style>
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate(isPvrInox ? "/pvr-inox" : "/theatres")}
              className="apple-glass-pill apple-spring inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-slate-200 hover:text-white"
            >
              <MdArrowBack className="h-4 w-4" /> Back to {isPvrInox ? "PVR INOX" : "Theatres"}
            </button>
            <button
              type="button"
              onClick={() => setViewMode("3d")}
              className="apple-silver-btn apple-spring inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold"
            >
              <MdChair className="h-4 w-4" /> Pick More Seats in 3D ({selectedSeats.length} selected)
            </button>
          </div>

          {printedTicket ? (
            /* Brushed-Titanium Thermal Ticket Printer Pop-Out Machine */
            <div className="animate-apple-pop mx-auto max-w-md py-4">
              <div className="relative z-20 mx-auto flex h-12 w-full items-center justify-between rounded-t-3xl border border-white/30 bg-gradient-to-b from-slate-200 via-slate-300 to-slate-400 px-5 shadow-2xl">
                <span className="flex items-center gap-2 font-mono-code text-[10px] font-extrabold uppercase tracking-widest text-slate-900">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10B981] animate-pulse" />
                  DISPENSING TICKET
                </span>
                <span className="rounded-full bg-slate-900/15 px-2 py-0.5 font-mono-code text-[9px] font-bold text-slate-800">
                  THERMAL PASS
                </span>
              </div>
              <div className="mx-4 h-2.5 rounded-b-sm border-x border-slate-700 bg-black shadow-inner" />

              <div className="overflow-hidden px-4 pb-4">
                <div className="animate-ticket-print rounded-b-2xl border border-slate-200 bg-[#FAF9F6] text-slate-900 shadow-2xl">
                  <div className="border-b-2 border-dashed border-slate-300 bg-slate-900 px-5 py-4 text-white">
                    <div className="flex items-center gap-3">
                      {printedTicket.moviePoster && (
                        <img
                          src={printedTicket.moviePoster}
                          alt={printedTicket.movieTitle}
                          className="h-16 w-12 rounded-lg object-cover ring-1 ring-white/20"
                        />
                      )}
                      <div>
                        <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#D4AF37]">
                          {printedTicket.bookedHallName} • {printedTicket.screenFormat || "IMAX 3D"}
                        </p>
                        <h2 className="font-display text-lg font-extrabold">{printedTicket.movieTitle}</h2>
                        <p className="text-xs text-slate-300">
                          {formatReadableDate(printedTicket.eventDate)} • {printedTicket.showtime}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 px-5 py-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-500">Booked Seats</span>
                      <span className="font-mono-code text-sm font-extrabold text-slate-900">
                        {(printedTicket.selectedSeats || []).map((s) => s.label).join(", ")}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-500">Ticket Holder</span>
                      <span className="font-bold text-slate-800">{printedTicket.eventManager}</span>
                    </div>
                    {printedTicket.snackCombo && (
                      <div className="flex items-center justify-between rounded-lg bg-amber-50 px-3 py-1.5 text-amber-800 font-bold">
                        <span className="inline-flex items-center gap-1">
                          <MdFastfood className="h-4 w-4" /> Popcorn &amp; Coke Combo
                        </span>
                        <span>Included</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between border-t border-dashed border-slate-300 pt-2.5 text-sm font-extrabold">
                      <span>Total Paid{printedTicket.paymentMethod ? ` (${printedTicket.paymentMethod})` : ""}</span>
                      <span className="text-emerald-700">₹{printedTicket.ticketTotal}</span>
                    </div>
                    {printedTicket.paymentId && (
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                        <span>Razorpay ID</span>
                        <span className="font-mono-code font-bold text-slate-800">{printedTicket.paymentId}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3">
                      <div>
                        <p className="font-mono-code text-[10px] font-bold uppercase text-slate-400">
                          PASS CODE
                        </p>
                        <p className="font-mono-code text-sm font-extrabold text-slate-900">
                          {printedTicket.gatePassCode}
                        </p>
                        <p className="mt-0.5 text-[10px] font-semibold text-emerald-700">
                          Scan at Theatre Entry
                        </p>
                      </div>
                      <QRCodeSVG
                        value={JSON.stringify({
                          code: printedTicket.gatePassCode,
                          hall: printedTicket.bookedHallName,
                          movie: printedTicket.movieTitle,
                          seats: (printedTicket.selectedSeats || []).map((s) => s.label),
                        })}
                        size={74}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 border-t border-slate-200 bg-slate-100 px-5 py-3">
                    <button
                      type="button"
                      onClick={() => navigate("/bookings")}
                      className="flex-1 rounded-xl bg-slate-900 py-2.5 text-xs font-extrabold text-white transition hover:bg-slate-800"
                    >
                      View in My Bookings
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPrintedTicket(null);
                        setViewMode("3d");
                      }}
                      className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Book More
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: Movie & Showtime Picker (Apple Silver Glass) */}
              <div className="apple-glass-card space-y-5 rounded-3xl p-6 lg:col-span-7">
                <div>
                  <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#D4AF37]">
                    {hall.name} • Per-Seat Ticket Checkout
                  </span>
                  <h1 className="mt-1 font-display text-2xl font-extrabold text-white">
                    Select Movie, Showtime &amp; Confirm Seats
                  </h1>
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-300">
                    <MdMovie className="h-4 w-4 text-[#D4AF37]" /> Movie Screening
                  </label>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {CINEMA_MOVIES.map((mv) => {
                      const active = selectedMovie?.id === mv.id;
                      return (
                        <button
                          key={mv.id}
                          type="button"
                          onClick={() => setSelectedMovie(mv)}
                          className={`flex items-center gap-2.5 rounded-xl border p-2 text-left transition ${
                            active
                              ? "border-emerald-400 bg-emerald-500/15"
                              : "border-white/10 bg-white/5 hover:border-white/25"
                          }`}
                        >
                          {mv.poster && (
                            <img
                              src={mv.poster}
                              alt={mv.title}
                              className="h-11 w-8 rounded object-cover"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-white">{mv.title}</p>
                            <p className="truncate text-[10px] text-slate-400">{mv.duration}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {isPvrInox && (
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-300">
                      PVR INOX Screen Format
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {availableFormats.map((fmt) => {
                        const active = screenFormat === fmt;
                        const extra = getFormatSurchargePerSeat(fmt);
                        return (
                          <button
                            key={fmt}
                            type="button"
                            onClick={() => setScreenFormat(fmt)}
                            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                              active
                                ? "apple-silver-btn"
                                : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
                            }`}
                          >
                            {fmt}
                            {extra > 0 ? ` (+₹${extra}/seat)` : ""}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-300">
                      Show Date
                    </label>
                    <input
                      type="date"
                      value={formState.eventDate}
                      onChange={(e) => handleChange("eventDate", e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 flex items-center gap-1 text-xs font-bold text-slate-300">
                      <MdSchedule className="h-4 w-4 text-[#D4AF37]" /> Showtime
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {["10:30 AM Morning", "2:15 PM Matinee", "6:30 PM Evening", "9:45 PM Night"].map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setShowtime(st)}
                            className={`rounded-lg px-2 py-1.5 text-[11px] font-bold transition ${
                              showtime === st
                                ? "bg-[#D4AF37] text-slate-950"
                                : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                            }`}
                          >
                            {st}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-300">
                      Ticket Holder Name
                    </label>
                    <input
                      type="text"
                      value={formState.eventManager}
                      onChange={(e) => handleChange("eventManager", e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-300">
                      Mobile Number (10 digits)
                    </label>
                    <input
                      type="tel"
                      value={formState.phoneNumber}
                      onChange={(e) => handleChange("phoneNumber", e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Right: Selected Seats Summary & Print Ticket CTA (Apple Silver Glass) */}
              <form
                onSubmit={handleSubmit}
                className="apple-glass-card flex flex-col justify-between rounded-3xl p-6 lg:col-span-5"
              >
                <div className="space-y-4">
                  <h2 className="font-display text-lg font-extrabold text-white">
                    Your 3D Seat Cart
                  </h2>

                  {selectedSeats.length === 0 ? (
                    <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-xs text-amber-200">
                      No seats selected yet. Click <strong>Pick More Seats in 3D</strong> above to
                      choose individual chairs!
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedSeats.map((s) => (
                        <div
                          key={s.label}
                          className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs"
                        >
                          <span className="font-mono-code font-bold text-white">
                            Seat {s.label}{" "}
                            <span className="text-[10px] font-normal text-slate-400">
                              ({s.zone} • {s.sightline}%)
                            </span>
                          </span>
                          <span className="font-bold text-emerald-400">₹{s.price}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {isPvrInox ? (
                    <div className="space-y-1.5">
                      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        <MdFastfood className="h-3.5 w-3.5 text-amber-400" /> PVR INOX Gourmet F&amp;B Tray
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {Object.entries(GOURMET_COMBOS).map(([key, item]) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setGourmetCombo(key)}
                            className={`rounded-xl border px-2.5 py-2 text-left text-[11px] font-bold transition ${
                              gourmetCombo === key
                                ? "border-amber-400 bg-amber-400/15 text-amber-200"
                                : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                            }`}
                          >
                            <p className="truncate">{item.label}</p>
                            <p className="text-[10px] text-emerald-300">
                              {item.price > 0 ? `+₹${item.price}` : "Skip"}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSnackCombo((v) => !v)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                        snackCombo
                          ? "border-amber-400 bg-amber-400/15 text-amber-300"
                          : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <MdFastfood className="h-4 w-4" /> Large Popcorn &amp; Coke Combo
                      </span>
                      <span>{snackCombo ? "+₹220 (Added)" : "+₹220"}</span>
                    </button>
                  )}

                  <div className="space-y-1.5 border-t border-white/10 pt-3 text-xs text-slate-300">
                    <div className="flex justify-between">
                      <span>Seats ({selectedSeats.length})</span>
                      <span>₹{seatSum}</span>
                    </div>
                    {formatExtra > 0 && (
                      <div className="flex justify-between text-blue-300">
                        <span>{screenFormat} Format Upgrade</span>
                        <span>₹{formatExtra}</span>
                      </div>
                    )}
                    {fnbPrice > 0 && (
                      <div className="flex justify-between text-amber-300">
                        <span>
                          {isPvrInox ? GOURMET_COMBOS[gourmetCombo]?.label : "Popcorn & Coke Combo"}
                        </span>
                        <span>₹{fnbPrice}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Booking Convenience Fee</span>
                      <span>₹{convenienceFee}</span>
                    </div>
                    <div className="flex justify-between border-t border-white/10 pt-2 text-base font-extrabold text-white">
                      <span>Total Payable</span>
                      <span className="text-emerald-400">₹{ticketTotal}</span>
                    </div>
                  </div>

                  {submitError && (
                    <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-300">
                      {submitError}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={selectedSeats.length === 0}
                  className="mt-5 w-full rounded-xl bg-emerald-500 py-3 text-sm font-extrabold text-slate-950 shadow-lg transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
                >
                  Demo payment ₹{ticketTotal} via Razorpay &amp; Print Ticket
                </button>
              </form>
            </div>
          )}
        </div>
        <RazorpayCheckoutModal
          isOpen={Boolean(razorpayConfig)}
          amount={razorpayConfig?.amount || 0}
          title={razorpayConfig?.title}
          subtitle={razorpayConfig?.subtitle}
          customerName={formState.eventManager || currentUser.name}
          customerPhone={formState.phoneNumber || currentUser.phone}
          customerEmail={formState.email || currentUser.email}
          onClose={() => setRazorpayConfig(null)}
          onSuccess={handlePaymentSuccess}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate("/halls")}
            className="apple-glass-pill apple-spring inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-slate-200 hover:text-white"
          >
            <MdArrowBack className="h-4 w-4" /> Back to All Bengaluru Halls
          </button>

          <button
            type="button"
            onClick={() => setViewMode("3d")}
            className="apple-silver-btn apple-spring inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold"
          >
            <MdChair className="h-4 w-4" /> Re-open 3D Seat Explorer ({hall.capacity} Chairs)
          </button>
        </div>

        {/* Hall Hero Header */}
        <div className="apple-glass-card rounded-2xl p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                  {hall.ward || "Bengaluru Civic Ward"}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                    Number(hall.solarCapacityKw) > 0
                      ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-300"
                      : "border-white/15 bg-white/10 text-slate-200"
                  }`}
                >
                  <MdSolarPower className="h-3.5 w-3.5" />
                  {Number(hall.solarCapacityKw) > 0
                    ? `${hall.solarCapacityKw} kW Solar`
                    : hall.energyProfile || "BESCOM Grid"}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                  <MdEco className="h-3.5 w-3.5" /> SDG 11 Rating: {hall.sdgRating || 92}/100
                </span>
              </div>
              <h1 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
                {hall.name}
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-300">
                <MdLocationOn className="h-4 w-4 text-emerald-400" />
                {hall.location}
              </p>
            </div>
            <div className="flex items-center gap-4 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Max Capacity
                </p>
                <p className="font-display text-xl font-extrabold text-white">
                  {hall.capacity} Guests
                </p>
              </div>
              <div className="h-8 w-px bg-white/15" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Civic Tariff
                </p>
                <p className="text-sm font-bold text-emerald-400">
                  {hall.baseRatePerDay || "Civic Subsidized"}
                </p>
              </div>
            </div>
          </div>

          <p className="mt-3 text-sm text-slate-300">{hall.description}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {hall.amenities.split(",").map((a) => (
              <span
                key={a}
                className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-semibold text-slate-200"
              >
                {a.trim()}
              </span>
            ))}
          </div>
        </div>

        {/* Two-Column Interactive Workspace */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: 14-day Quick Availability + 3D Exact-Seat Explorer */}
          <div className="space-y-6 lg:col-span-6">
            {/* 14-Day Quick Availability Strip */}
            <div className="apple-glass-card rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-base font-extrabold text-white">
                  14-Day Quick Slot Selector
                </h2>
                <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" /> Free
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-rose-400" /> Booked
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-amber-400" /> Pending/Maint.
                  </span>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-7 gap-2">
                {upcoming14Days.map((d) => {
                  const isSelected = formState.eventDate === d.dateKey;
                  const [, , dayNum] = d.dateKey.split("-");
                  const dt = new Date(`${d.dateKey}T12:00:00`);
                  const wk = dt.toLocaleDateString("en-IN", { weekday: "short" });

                  let tone =
                    "border-emerald-400/30 bg-emerald-500/15 text-emerald-200 hover:border-emerald-400/60";
                  if (d.status === "BOOKED") {
                    tone = "border-rose-400/30 bg-rose-500/15 text-rose-200 hover:border-rose-400/60";
                  } else if (d.status === "MAINTENANCE") {
                    tone = "border-amber-400/40 bg-amber-500/20 text-amber-200 hover:border-amber-400/70";
                  } else if (d.status === "PENDING") {
                    tone = "border-amber-400/30 bg-amber-500/15 text-amber-200 hover:border-amber-400/60";
                  }

                  return (
                    <button
                      key={d.dateKey}
                      type="button"
                      onClick={() =>
                        setFormState((prev) => ({
                          ...prev,
                          eventDateType: prev.eventDateType === "multiple" ? "full" : prev.eventDateType,
                          eventDate: d.dateKey,
                          eventStartDate: d.dateKey,
                        }))
                      }
                      title={`${formatReadableDate(d.dateKey)} — ${d.status}`}
                      className={`flex flex-col items-center rounded-xl border p-2 text-center transition ${tone} ${
                        isSelected ? "ring-2 ring-white ring-offset-1 ring-offset-slate-950" : ""
                      }`}
                    >
                      <span className="text-[10px] font-bold uppercase opacity-75">{wk}</span>
                      <span className="text-sm font-extrabold">{dayNum}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive 3D Exact-Seat Explorer */}
            <Hall3DExplorer
              embedded
              hall={hall}
              guestCount={formState.guestCount}
              onGuestCountChange={(val) =>
                setFormState((prev) => ({ ...prev, guestCount: val }))
              }
              layoutMode={formState.layoutMode}
              onLayoutModeChange={(mode) =>
                setFormState((prev) => ({ ...prev, layoutMode: mode }))
              }
            />
          </div>

          {/* Right Column: Booking Request Form + Live Conflict/Recommender */}
          <div className="lg:col-span-6">
            <div className="apple-glass-card rounded-2xl p-6">
              <h2 className="font-display text-xl font-extrabold text-white">
                Request Hall Reservation
              </h2>
              <p className="mt-1 text-xs font-medium text-slate-300">
                Submit a request for <span className="font-bold text-white">{hall.name}</span>.
                Competing pending requests are flagged automatically for Admin review.
              </p>

              {/* Live Status Banner for Chosen Date */}
              {activeCheck.status === "AVAILABLE" && (
                <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-3 text-xs font-bold text-emerald-200">
                  <MdCheckCircle className="h-5 w-5 shrink-0 text-emerald-400" />
                  <span>
                    {formatReadableDate(activeCheck.checkDate)} is Available for reservation.
                  </span>
                </div>
              )}

              {activeCheck.status === "COMPETING_PENDING" && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/15 px-4 py-3 text-xs font-semibold text-amber-100">
                  <MdWarningAmber className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                  <div>
                    <p className="font-extrabold">
                      Competing Request Notice ({activeCheck.pending.length} pending in queue)
                    </p>
                    <p className="mt-0.5">
                      Another organizer has a PENDING request for this date/slot. You can still
                      submit your request — Admin will review competing requests and prevent overlaps.
                    </p>
                  </div>
                </div>
              )}

              {activeCheck.status === "MAINTENANCE" && (
                <>
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-400/40 bg-amber-500/20 px-4 py-3 text-xs font-semibold text-amber-100">
                    <MdBuild className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                    <div>
                      <p className="font-extrabold">
                        Blocked: Under Maintenance ({activeCheck.maintenance.startDate} to{" "}
                        {activeCheck.maintenance.endDate})
                      </p>
                      <p className="mt-0.5">
                        Reason: <span className="font-bold">{activeCheck.maintenance.reason}</span>{" "}
                        ({activeCheck.maintenance.technician})
                      </p>
                    </div>
                  </div>
                  <SmartRecommenderCard
                    reasonTitle="This date is blocked for scheduled maintenance"
                    reasonDetail={`"${activeCheck.maintenance.reason}" blocks bookings on ${formatReadableDate(
                      activeCheck.checkDate
                    )}. Pick a smart alternative below:`}
                    recommendations={recommendations}
                    onSelectDate={handleUseRecommendedDate}
                    onSelectHall={handleSwitchHall}
                  />
                </>
              )}

              {activeCheck.status === "BOOKED" && (
                <>
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-500/15 px-4 py-3 text-xs font-semibold text-rose-200">
                    <MdErrorOutline className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                    <div>
                      <p className="font-extrabold">
                        Booked for {getBookingPurposeLabel(activeCheck.booking.layoutMode)}:{" "}
                        {activeCheck.booking.eventName}
                      </p>
                      <p className="mt-0.5">
                        An approved civic event already holds this slot. Choose an alternative date
                        or matching Bengaluru hall below.
                      </p>
                    </div>
                  </div>
                  <SmartRecommenderCard
                    reasonTitle="Selected date already has an approved booking"
                    reasonDetail={`"${activeCheck.booking.eventName}" is confirmed for ${formatReadableDate(
                      activeCheck.checkDate
                    )}.`}
                    recommendations={recommendations}
                    onSelectDate={handleUseRecommendedDate}
                    onSelectHall={handleSwitchHall}
                  />
                </>
              )}

              {/* Form Fields */}
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                      Event Name *
                    </label>
                    <input
                      type="text"
                      name="eventName"
                      required
                      value={formState.eventName}
                      onChange={handleChange}
                      placeholder="e.g., Ward 160 Solar & Compost Workshop"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                      Event Coordinator *
                    </label>
                    <input
                      type="text"
                      name="eventManager"
                      required
                      value={formState.eventManager}
                      onChange={handleChange}
                      placeholder="Full Name"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                      Organizing Collective / RWA *
                    </label>
                    <input
                      type="text"
                      name="organizingClub"
                      required
                      value={formState.organizingClub}
                      onChange={handleChange}
                      placeholder="e.g., RR Nagar Lake Trust"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                      Mobile Number (10-digit) *
                    </label>
                    <input
                      type="tel"
                      name="phoneNumber"
                      required
                      value={formState.phoneNumber}
                      onChange={handleChange}
                      placeholder="9845123456"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                      Duration Type *
                    </label>
                    <select
                      name="eventDateType"
                      value={formState.eventDateType}
                      onChange={handleChange}
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-sm font-semibold text-white focus:border-emerald-400 focus:outline-none"
                    >
                      <option value="full" className="bg-slate-950 text-white">Full Day</option>
                      <option value="half" className="bg-slate-950 text-white">Half Day (Time Slot)</option>
                      <option value="multiple" className="bg-slate-950 text-white">Multiple Days</option>
                    </select>
                  </div>

                  {formState.eventDateType !== "multiple" && (
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                        Event Date *
                      </label>
                      <input
                        type="date"
                        name="eventDate"
                        min={toDateKey(new Date())}
                        value={formState.eventDate}
                        onChange={handleChange}
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-sm font-semibold text-white focus:border-emerald-400 focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                {formState.eventDateType === "multiple" && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                        Start Date *
                      </label>
                      <input
                        type="date"
                        name="eventStartDate"
                        min={toDateKey(new Date())}
                        value={formState.eventStartDate}
                        onChange={handleChange}
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-sm font-semibold text-white focus:border-emerald-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                        End Date *
                      </label>
                      <input
                        type="date"
                        name="eventEndDate"
                        min={formState.eventStartDate || toDateKey(new Date())}
                        value={formState.eventEndDate}
                        onChange={handleChange}
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-sm font-semibold text-white focus:border-emerald-400 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {formState.eventDateType === "half" && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                        Start Time *
                      </label>
                      <input
                        type="time"
                        name="startTime"
                        value={formState.startTime}
                        onChange={handleChange}
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-sm font-semibold text-white focus:border-emerald-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                        End Time *
                      </label>
                      <input
                        type="time"
                        name="endTime"
                        value={formState.endTime}
                        onChange={handleChange}
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-sm font-semibold text-white focus:border-emerald-400 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* SDG 11 Zero-Plastic Pledge */}
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3.5">
                  <input
                    type="checkbox"
                    name="zeroPlasticPledge"
                    checked={formState.zeroPlasticPledge}
                    onChange={handleChange}
                    className="mt-0.5 h-4 w-4 rounded border-emerald-400 accent-emerald-400"
                  />
                  <div className="text-xs">
                    <p className="font-bold text-emerald-300">
                      SDG 11 Zero-Plastic &amp; Energy Stewardship Pledge
                    </p>
                    <p className="mt-0.5 text-slate-300">
                      We commit to reusable steel/compostable serveware, segregated waste bins, and
                      turning off HVAC/lighting post-event.
                    </p>
                  </div>
                </label>

                {submitError && (
                  <div className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200">
                    {submitError}
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 pt-2">
                  <span className="text-xs font-semibold text-slate-400">
                    Layout: <strong className="capitalize text-white">{formState.layoutMode}</strong>{" "}
                    • {formState.guestCount} guests
                  </span>
                  <button
                    type="submit"
                    disabled={isBlockedForSubmit}
                    className={`rounded-xl px-6 py-3 text-sm font-bold shadow-sm transition ${
                      isBlockedForSubmit
                        ? "cursor-not-allowed bg-slate-700 text-slate-400"
                        : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                    }`}
                  >
                    {isBlockedForSubmit
                      ? "Date Unavailable"
                      : `Demo payment ₹${parseTariffAmount(hall?.baseRatePerDay).toLocaleString("en-IN")} via Razorpay & Submit`}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
      <RazorpayCheckoutModal
        isOpen={Boolean(razorpayConfig)}
        amount={razorpayConfig?.amount || 0}
        title={razorpayConfig?.title}
        subtitle={razorpayConfig?.subtitle}
        customerName={formState.eventManager || currentUser.name}
        customerPhone={formState.phoneNumber || currentUser.phone}
        customerEmail={formState.email || currentUser.email}
        onClose={() => setRazorpayConfig(null)}
        onSuccess={handlePaymentSuccess}
      />
    </div>
  );
};

export default BookingForm;
