"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const SLIDES = [
  { img: "/photos/jasper-31.jpg", title: "Simply Radiant" },
  { img: "/photos/jasper-06.jpg", title: "Cherry Blossoms" },
  { img: "/photos/jasper-04.jpg", title: "White Elegance" },
  { img: "/photos/jasper-12.jpg", title: "Quiet Flow" },
  { img: "/photos/jasper-15.jpg", title: "Golden Fields" },
  { img: "/photos/jasper-10.jpg", title: "Winter Glow" },
  { img: "/photos/jasper-34.jpg", title: "Serene Grace" },
  { img: "/photos/jasper-33.jpg", title: "Soft Light" },
  { img: "/photos/jasper-35.jpg", title: "Ethereal" },
];
const N = SLIDES.length;
const mod = (n: number, m: number) => ((n % m) + m) % m;

// Easing matching the "hop" CustomEase from the original
const HOP = "cubic-bezier(0.488, 0.02, 0.58, 1)";

export default function SmoothSlider() {
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [locked, setLocked] = useState(false);
  const lockRef = useRef(false);

  const go = useCallback((direction: "next" | "prev") => {
    if (lockRef.current) return;
    lockRef.current = true;
    setLocked(true);
    setDir(direction);
    setActive((a) => mod(a + (direction === "next" ? 1 : -1), N));
    setTimeout(() => { lockRef.current = false; setLocked(false); }, 900);
  }, []);

  // Keyboard nav
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go("next");
      if (e.key === "ArrowLeft")  go("prev");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const prev = mod(active - 1, N);
  const next = mod(active + 1, N);

  return (
    <div
      className="relative w-full overflow-hidden select-none"
      style={{
        height: "85vh",
        background: "#060612",
        cursor: "default",
      }}
    >
      {/* ── Blurred full-screen bg ── */}
      <div
        className="absolute inset-0 transition-all duration-[1200ms]"
        style={{
          backgroundImage: `url(${SLIDES[active].img})`,
          backgroundSize: "cover",
          backgroundPosition: "center top",
          filter: "blur(50px) brightness(0.18) saturate(1.6)",
          transform: "scale(1.12)",
          transition: `background-image 0s, filter 0.8s, transform 1.2s ${HOP}`,
        }}
      />

      {/* Gradient overlays */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "linear-gradient(to right, rgba(6,6,18,0.75) 0%, transparent 22%, transparent 78%, rgba(6,6,18,0.75) 100%)",
      }} />
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "linear-gradient(to bottom, rgba(6,6,18,0.4) 0%, transparent 20%, transparent 72%, rgba(6,6,18,0.95) 100%)",
      }} />

      {/* ── Three cards ── */}
      <div className="absolute inset-0 flex items-center justify-center" style={{ perspective: "1100px", perspectiveOrigin: "50% 50%" }}>

        {/* PREV card */}
        <div
          onClick={() => go("prev")}
          className="absolute"
          style={{
            left: "10%",
            width: "clamp(160px, 20vw, 240px)",
            height: "clamp(220px, 55vh, 380px)",
            transform: "translateX(-50%) rotateY(28deg) scale(0.78)",
            transformOrigin: "right center",
            transition: `all 900ms ${HOP}`,
            opacity: 0.55,
            cursor: "pointer",
            clipPath: "polygon(18% 18%, 82% 18%, 82% 82%, 18% 82%)",
          }}
        >
          <div className="w-full h-full rounded-xl overflow-hidden">
            <img src={SLIDES[prev].img} alt={SLIDES[prev].title}
              className="w-full h-full object-cover"
              style={{ objectPosition: "center top", transform: "scale(1.4)", transformOrigin: "center top" }} />
          </div>
        </div>

        {/* ACTIVE card — full clip-path open */}
        <div
          className="absolute z-10"
          style={{
            left: "50%",
            transform: "translateX(-50%)",
            width: "clamp(220px, 28vw, 360px)",
            height: "clamp(300px, 68vh, 520px)",
            transition: `all 900ms ${HOP}`,
            clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              className="w-full h-full rounded-2xl overflow-hidden"
              style={{ boxShadow: "0 40px 100px rgba(0,0,0,0.7), 0 0 50px rgba(244,114,182,0.1)", border: "1px solid rgba(255,255,255,0.1)" }}
              initial={{ opacity: 0, scale: 0.94, y: dir === "next" ? 24 : -24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: dir === "next" ? -24 : 24 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            >
              <img src={SLIDES[active].img} alt={SLIDES[active].title}
                className="w-full h-full object-cover"
                style={{ objectPosition: "center top" }} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* NEXT card */}
        <div
          onClick={() => go("next")}
          className="absolute"
          style={{
            left: "90%",
            width: "clamp(160px, 20vw, 240px)",
            height: "clamp(220px, 55vh, 380px)",
            transform: "translateX(-50%) rotateY(-28deg) scale(0.78)",
            transformOrigin: "left center",
            transition: `all 900ms ${HOP}`,
            opacity: 0.55,
            cursor: "pointer",
            clipPath: "polygon(18% 18%, 82% 18%, 82% 82%, 18% 82%)",
          }}
        >
          <div className="w-full h-full rounded-xl overflow-hidden">
            <img src={SLIDES[next].img} alt={SLIDES[next].title}
              className="w-full h-full object-cover"
              style={{ objectPosition: "center top", transform: "scale(1.4)", transformOrigin: "center top" }} />
          </div>
        </div>
      </div>

      {/* ── Animated title ── */}
      <div className="absolute bottom-20 inset-x-0 text-center z-20 pointer-events-none overflow-hidden px-4">
        <AnimatePresence mode="wait">
          <motion.h3
            key={active}
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-white/90 tracking-tight"
            style={{ fontFamily: "var(--font-playfair)", textShadow: "0 2px 30px rgba(0,0,0,0.8)" }}
            initial={{ y: dir === "next" ? 50 : -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: dir === "next" ? -50 : 50, opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          >
            {SLIDES[active].title}
          </motion.h3>
        </AnimatePresence>
        <p className="text-white/30 text-xs mt-2 tracking-widest uppercase">
          {active + 1} / {N}
        </p>
      </div>

      {/* ── Nav arrows ── */}
      {(["prev", "next"] as const).map((d) => (
        <button
          key={d}
          onClick={() => go(d)}
          disabled={locked}
          className="absolute top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 disabled:opacity-30"
          style={{
            [d === "prev" ? "left" : "right"]: "1.5rem",
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.12)",
            color: "rgba(255,255,255,0.6)",
            fontSize: "1.1rem",
          }}
        >
          {d === "prev" ? "←" : "→"}
        </button>
      ))}

      {/* ── Dot nav ── */}
      <div className="absolute bottom-8 inset-x-0 flex justify-center gap-2 z-20">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => { if (!locked && i !== active) { setDir(i > active ? "next" : "prev"); setActive(i); } }}
            style={{
              width: i === active ? 28 : 6,
              height: 3,
              borderRadius: 3,
              background: i === active
                ? "linear-gradient(90deg, #f9a8d4, #fcd34d)"
                : "rgba(255,255,255,0.18)",
              transition: `width 400ms ${HOP}, background 400ms`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
