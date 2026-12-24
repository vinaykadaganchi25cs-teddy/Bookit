import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { HERO_FRAMES } from "../data/heroFrames";
import { MdArrowForward } from "react-icons/md";

const clamp = (val, min, max) => Math.min(max, Math.max(min, val));

const beatOpacity = (progress, start, peakStart, peakEnd, end) => {
  if (progress <= start || progress >= end) return 0;
  if (progress < peakStart) return (progress - start) / (peakStart - start);
  if (progress <= peakEnd) return 1;
  return 1 - (progress - peakEnd) / (end - peakEnd);
};

const HeroScroll3D = () => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const imagesRef = useRef([]);
  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const lastDrawnIndexRef = useRef(-1);

  const [scrollProgress, setScrollProgress] = useState(0);

  const totalFrames = HERO_FRAMES.length;

  // Hide browser scrollbar cleanly while on the 3D landing page
  useEffect(() => {
    document.documentElement.classList.add("landing-no-scrollbar");
    document.body.classList.add("landing-no-scrollbar");
    return () => {
      document.documentElement.classList.remove("landing-no-scrollbar");
      document.body.classList.remove("landing-no-scrollbar");
    };
  }, []);

  const drawFrame = (frameIndex) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const img = imagesRef.current[frameIndex];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width * dpr));
    const height = Math.max(1, Math.floor(rect.height * dpr));

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = width / height;

    let drawW = width;
    let drawH = height;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasRatio > imgRatio) {
      drawW = width;
      drawH = width / imgRatio;
      offsetY = (height - drawH) / 2;
    } else {
      drawH = height;
      drawW = height * imgRatio;
      offsetX = (width - drawW) / 2;
    }

    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  };

  // Preload all 190 frames cleanly (frame 0 first for instant paint)
  useEffect(() => {
    let cancelled = false;
    imagesRef.current = new Array(totalFrames);

    const loadSingle = (idx) =>
      new Promise((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.src = HERO_FRAMES[idx];
        img.onload = () => {
          if (cancelled) return resolve();
          imagesRef.current[idx] = img;
          if (idx === 0) {
            lastDrawnIndexRef.current = 0;
            drawFrame(0);
          }
          resolve();
        };
        img.onerror = () => resolve();
      });

    const preloadAll = async () => {
      if (totalFrames === 0) return;
      await loadSingle(0);
      const batchSize = 14;
      for (let i = 1; i < totalFrames; i += batchSize) {
        if (cancelled) break;
        const batch = [];
        for (let j = i; j < Math.min(i + batchSize, totalFrames); j++) {
          batch.push(loadSingle(j));
        }
        await Promise.all(batch);
      }
    };

    preloadAll();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalFrames]);

  // Unified smooth scroll scrub: 0..0.78 scrubs video frames, 0.78..1.00 softly blurs last frame & reveals Customer Care
  useEffect(() => {
    const updateTargetFromScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      targetProgressRef.current = clamp(-rect.top / scrollable, 0, 1);
    };

    const handleResize = () => {
      updateTargetFromScroll();
      const videoProg = clamp(smoothProgressRef.current / 0.78, 0, 1);
      const idx = clamp(
        Math.round(videoProg * Math.max(0, totalFrames - 1)),
        0,
        Math.max(0, totalFrames - 1)
      );
      drawFrame(idx);
    };

    updateTargetFromScroll();
    window.addEventListener("scroll", updateTargetFromScroll, { passive: true });
    window.addEventListener("resize", handleResize);

    let rafId;
    const tick = () => {
      const diff = targetProgressRef.current - smoothProgressRef.current;
      if (Math.abs(diff) > 0.0005) {
        smoothProgressRef.current += diff * 0.14;
      } else {
        smoothProgressRef.current = targetProgressRef.current;
      }

      const videoProg = clamp(smoothProgressRef.current / 0.78, 0, 1);
      const nextIdx = clamp(
        Math.round(videoProg * Math.max(0, totalFrames - 1)),
        0,
        Math.max(0, totalFrames - 1)
      );

      if (nextIdx !== lastDrawnIndexRef.current && imagesRef.current[nextIdx]?.complete) {
        lastDrawnIndexRef.current = nextIdx;
        drawFrame(nextIdx);
      }

      setScrollProgress((prev) =>
        Math.abs(prev - smoothProgressRef.current) > 0.003
          ? smoothProgressRef.current
          : prev
      );

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateTargetFromScroll);
      window.removeEventListener("resize", handleResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalFrames]);

  // 0..0.78 video timeline; 0.78..1.00 seamless blur & Customer Care pop-in on the SAME pinned frame
  const videoProgress = clamp(scrollProgress / 0.78, 0, 1);
  const careProgress = clamp((scrollProgress - 0.78) / 0.22, 0, 1);
  const careVisible = careProgress > 0.2;

  // 3 alternating video beats: Left -> Right -> Left
  const op1 = videoProgress < 0.02 ? 1 : beatOpacity(videoProgress, -0.05, 0.0, 0.22, 0.33);
  const op2 = beatOpacity(videoProgress, 0.29, 0.38, 0.57, 0.67);
  const op3 = beatOpacity(videoProgress, 0.63, 0.72, 0.88, 0.97);

  return (
    <div className="relative w-full bg-stone-950">
      {/* Minimal Fixed Header (Big Bold Gold Brand + Login) */}
      <header className="fixed inset-x-0 top-0 z-40 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 sm:px-12">
        <Link to="/" className="inline-flex items-center">
          <img
            src="/bookit-logo.png"
            alt="Book It"
            className="h-14 w-auto select-none object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)] transition-transform duration-300 hover:scale-[1.03] sm:h-16 lg:h-20"
          />
        </Link>

        <Link
          to="/login"
          className="rounded-full border border-[#D4AF37]/45 bg-[#0D1117]/80 px-5 py-2 text-xs font-bold tracking-wide text-[#FAF8F4] shadow-[0_8px_24px_rgba(0,0,0,0.4)] backdrop-blur-md transition-all duration-300 hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#0D1117]"
        >
          Login
        </Link>
      </header>

      {/* Minimal Bottom Corner Whispers (Plain Typographic, No Boxes) */}
      <div
        aria-hidden="true"
        className="cinematic-text pointer-events-none fixed bottom-6 left-6 z-30 font-mono-code text-[11px] font-semibold uppercase tracking-[0.24em] text-[#FAF8F4]/75 sm:left-12"
      >
        Bengaluru • SDG 11
      </div>
      <div
        aria-hidden="true"
        style={{ opacity: scrollProgress < 0.08 ? 1 : 0 }}
        className="cinematic-text pointer-events-none fixed bottom-6 right-6 z-30 font-mono-code text-[11px] font-semibold uppercase tracking-[0.24em] text-[#FAF8F4]/80 transition-opacity duration-500 sm:right-12"
      >
        Scroll ↓
      </div>

      {/* Unified Single Sticky Viewport (Zero Seam Between Video & Blurred Customer Care) */}
      <section
        id="hero-3d-mount"
        ref={containerRef}
        className="relative h-[440vh] w-full bg-stone-950"
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <canvas
            ref={canvasRef}
            style={{
              filter: `blur(${(careProgress * 6).toFixed(2)}px)`,
              transform: `scale(${(1 + careProgress * 0.04).toFixed(4)})`,
            }}
            className="absolute inset-0 h-full w-full object-cover will-change-transform"
            aria-label="Book It Bengaluru Community Hall showcase"
          />

          {/* Subtle neutral vignette + smooth darkening during Customer Care blur */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-stone-950/35 via-transparent to-stone-950/30"
          />
          <div
            aria-hidden="true"
            style={{ opacity: careProgress * 0.35 }}
            className="pointer-events-none absolute inset-0 bg-stone-950"
          />

          {/* Alternating Left -> Right -> Left Editorial Beats */}
          <div className="relative z-20 mx-auto flex h-full max-w-7xl items-center px-6 sm:px-12">
            {/* Beat 1: LEFT */}
            <div
              style={{
                opacity: op1,
                transform: `translateY(${(1 - op1) * 18}px)`,
                pointerEvents: op1 > 0.35 ? "auto" : "none",
              }}
              className="w-full max-w-xl text-left"
            >
              <p className="cinematic-text font-mono-code text-[11px] font-semibold uppercase tracking-[0.25em] text-[#B8B2A8]">
                01 / Bengaluru Community Halls
              </p>
              <h1 className="cinematic-text mt-3 font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-[#F5F3EF] sm:text-6xl">
                <span className="text-[#D4AF37]">Book It.</span>
                <br />
                Civic Spaces, Reimagined.
              </h1>
              <p className="cinematic-text mt-4 max-w-md text-base leading-relaxed text-[#DEDAD2] sm:text-lg">
                Solar-powered neighborhood auditoriums and sabha bhavans, reserved without
                conflict.
              </p>
              <div className="mt-7">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#E8C766] to-[#C89F2D] px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-[#0D1117] shadow-[0_12px_32px_rgba(212,175,55,0.35)] ring-1 ring-[#F5DF98]/50 transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_16px_38px_rgba(212,175,55,0.5)]"
                >
                  Start Booking <MdArrowForward className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Beat 2: RIGHT */}
            <div
              style={{
                opacity: op2,
                transform: `translateY(${(1 - op2) * 18}px)`,
                pointerEvents: op2 > 0.35 ? "auto" : "none",
              }}
              className="pointer-events-none absolute inset-x-6 mx-auto flex max-w-7xl justify-end sm:inset-x-12"
            >
              <div className="w-full max-w-xl text-right">
                <p className="cinematic-text font-mono-code text-[11px] font-semibold uppercase tracking-[0.25em] text-[#B8B2A8]">
                  02 / Smart Bookings
                </p>
                <h2 className="cinematic-text mt-3 font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-[#F5F3EF] sm:text-5xl">
                  Zero Overlaps.
                  <br />
                  Instant Alternatives.
                </h2>
                <p className="cinematic-text ml-auto mt-4 max-w-md text-base leading-relaxed text-[#DEDAD2] sm:text-lg">
                  Live availability, maintenance blocking, and interactive 3D seating layouts—built
                  for effortless planning.
                </p>
              </div>
            </div>

            {/* Beat 3: LEFT */}
            <div
              style={{
                opacity: op3,
                transform: `translateY(${(1 - op3) * 18}px)`,
                pointerEvents: op3 > 0.35 ? "auto" : "none",
              }}
              className="pointer-events-none absolute inset-x-6 mx-auto flex max-w-7xl justify-start sm:inset-x-12"
            >
              <div className="w-full max-w-xl text-left">
                <p className="cinematic-text font-mono-code text-[11px] font-semibold uppercase tracking-[0.25em] text-[#B8B2A8]">
                  03 / UN SDG 11
                </p>
                <h2 className="cinematic-text mt-3 font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-[#F5F3EF] sm:text-5xl">
                  QR Gate Passes.
                  <br />
                  Verified Green Events.
                </h2>
                <p className="cinematic-text mt-4 max-w-md text-base leading-relaxed text-[#DEDAD2] sm:text-lg">
                  Downloadable confirmation slips paired with solar energy tracking and zero-plastic
                  compliance.
                </p>
              </div>
            </div>

            {/* Beat 4: CENTERED LOGO + CUSTOMER CARE (Pinned on the smoothly blurred last frame wall with slow fade-in) */}
            <div
              id="customer-care-frame"
              style={{ pointerEvents: careVisible ? "auto" : "none" }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center"
            >
              <div className="mx-auto max-w-2xl">
                <div
                  style={{ transitionDelay: "100ms" }}
                  className={`mb-7 flex justify-center transition-all duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    careVisible
                      ? "translate-y-0 scale-100 opacity-100"
                      : "translate-y-6 scale-95 opacity-0"
                  }`}
                >
                  <img
                    src="/bookit-logo.png"
                    alt="Book It — Bengaluru Community Hall System"
                    className="h-24 w-auto select-none object-contain drop-shadow-[0_16px_36px_rgba(0,0,0,0.7)] sm:h-32 md:h-36"
                  />
                </div>

                <p
                  style={{ transitionDelay: "320ms" }}
                  className={`cinematic-text font-mono-code text-[11px] font-semibold uppercase tracking-[0.28em] text-[#B8B2A8] transition-all duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    careVisible
                      ? "translate-y-0 scale-100 opacity-100"
                      : "translate-y-6 scale-95 opacity-0"
                  }`}
                >
                  Customer Care
                </p>
                <h2
                  style={{ transitionDelay: "480ms" }}
                  className={`cinematic-text mt-3 font-display text-4xl font-extrabold tracking-tight text-[#D4AF37] transition-all duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-5xl ${
                    careVisible
                      ? "translate-y-0 scale-100 opacity-100"
                      : "translate-y-6 scale-95 opacity-0"
                  }`}
                >
                  Here to Help.
                </h2>

                <div
                  style={{ transitionDelay: "650ms" }}
                  className={`mt-7 space-y-2.5 text-lg font-bold tracking-tight text-[#DEDAD2] transition-all duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-xl ${
                    careVisible
                      ? "translate-y-0 scale-100 opacity-100"
                      : "translate-y-6 scale-95 opacity-0"
                  }`}
                >
                  <p className="cinematic-text">+91 80 2244 7788</p>
                  <p className="cinematic-text">care@bookit-civic.in</p>
                </div>

                <div
                  style={{ transitionDelay: "820ms" }}
                  className={`mt-9 transition-all duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    careVisible
                      ? "translate-y-0 scale-100 opacity-100"
                      : "translate-y-6 scale-95 opacity-0"
                  }`}
                >
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#E8C766] to-[#C89F2D] px-8 py-3.5 text-xs font-extrabold uppercase tracking-wider text-[#0D1117] shadow-[0_12px_32px_rgba(212,175,55,0.35)] ring-1 ring-[#F5DF98]/50 transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_16px_38px_rgba(212,175,55,0.5)]"
                  >
                    Login <MdArrowForward className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HeroScroll3D;
