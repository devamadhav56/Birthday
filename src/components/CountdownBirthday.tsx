"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const START_SECONDS = 10; // ← change this to any number of seconds

async function fireConfetti() {
  const confetti = (await import("canvas-confetti")).default;
  const colors = ["#f9a8d4","#fcd34d","#fda4af","#c084fc","#ff6090","#ffffff","#fbbf24"];
  const fire = (opts: Record<string, unknown>) => confetti({ colors, ...opts });
  fire({ particleCount: 160, spread: 80, origin: { y: 0.5 }, startVelocity: 55 });
  setTimeout(() => fire({ particleCount: 80, angle: 60,  spread: 70, origin: { x: 0,  y: 0.6 } }), 200);
  setTimeout(() => fire({ particleCount: 80, angle: 120, spread: 70, origin: { x: 1,  y: 0.6 } }), 200);
  setTimeout(() => fire({ particleCount: 60, spread: 100, origin: { y: 0.3 } }), 500);
  setTimeout(() => fire({ particleCount: 40, spread: 60,  origin: { y: 0.7 } }), 800);
}

const POPUP_FLOWERS = ["🌹","🌸","🌺","🌷","💐","🌼","✨","🎉","🎊","💖","🎂","⭐"];

function BirthdayPopup({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      className="fixed inset-0 z-[9990] flex items-center justify-center overflow-hidden"
      style={{ cursor: "default" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      {/* Full-screen photo background — objectPosition adjusted to show full face */}
      <div className="absolute inset-0">
        <img
          src="/photos/jasper-09.jpg"
          alt="Jasper"
          className="w-full h-full object-cover"
          style={{ objectPosition: "center 22%" }}
        />
        {/* Dark gradient overlay so text is readable */}
        <div className="absolute inset-0"
          style={{ background: "linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.55) 50%, rgba(0,0,0,0.3) 100%)" }} />
      </div>

      {/* Raining flowers */}
      {Array.from({ length: 20 }, (_, i) => (
        <motion.span key={i}
          className="fixed text-2xl sm:text-3xl pointer-events-none select-none"
          style={{ left: `${(i / 20) * 100 + Math.random() * 5}%`, top: "-2rem" }}
          initial={{ y: 0, opacity: 1, rotate: 0 }}
          animate={{ y: "110vh", opacity: [1, 1, 0], rotate: Math.random() * 720 - 360, x: (Math.random() - 0.5) * 160 }}
          transition={{ duration: 4 + Math.random() * 3, delay: Math.random() * 2.5, ease: "linear" }}>
          {POPUP_FLOWERS[i % POPUP_FLOWERS.length]}
        </motion.span>
      ))}

      {/* Card content — bottom-anchored so photo face is visible */}
      <motion.div
        className="absolute inset-x-0 bottom-0 text-center px-6 pt-10 pb-10 sm:pb-14"
        style={{
          background: "linear-gradient(to top, rgba(0,0,0,0.95) 70%, transparent 100%)",
        }}
        initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}
        transition={{ type: "spring", stiffness: 180, damping: 22 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Bouncing emojis */}
        <div className="flex justify-center gap-2 mb-4">
          {["🌹","🎂","✨","🎉","💖"].map((f, i) => (
            <motion.span key={i} className="text-2xl"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 1.1, delay: i * 0.15, repeat: Infinity }}>
              {f}
            </motion.span>
          ))}
        </div>

        {/* THE main text */}
        <motion.h1
          className="font-black leading-tight mb-3"
          style={{
            fontFamily: "var(--font-playfair)",
            fontSize: "clamp(2rem, 7vw, 4rem)",
            background: "linear-gradient(135deg, #f9a8d4, #fcd34d, #ff6090, #fbbf24)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            textShadow: "none",
            letterSpacing: "-0.01em",
          }}
          animate={{ scale: [1, 1.03, 1] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        >
          JASPERRRRRRRR...
        </motion.h1>

        <motion.h2
          className="font-black mb-5"
          style={{
            fontFamily: "var(--font-playfair)",
            fontSize: "clamp(2.2rem, 8vw, 4.5rem)",
            background: "linear-gradient(135deg, #fbbf24, #f59e0b, #fcd34d)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            letterSpacing: "0.02em",
          }}
          animate={{ scale: [1, 1.05, 1], rotate: [-1, 1, -1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          PODI PANNI!!! 😤🎂
        </motion.h2>

        <p className="text-white/55 mb-8"
          style={{ fontFamily: "var(--font-dancing)", fontSize: "clamp(1rem,3vw,1.3rem)" }}>
          Happy Birthday to the most chaotic, wonderful person 💖
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
          <motion.button
            onClick={onClose}
            className="px-8 py-3 rounded-2xl font-bold text-black text-sm flex items-center gap-2"
            style={{ background: "linear-gradient(135deg,#f9a8d4,#fbbf24)", fontFamily: "var(--font-inter)" }}
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
            Celebrate! 🎉
          </motion.button>

          <motion.button
            onClick={onClose}
            className="px-8 py-3 rounded-2xl font-semibold text-white/80 text-sm flex items-center gap-2"
            style={{
              border: "1px solid rgba(255,255,255,0.2)",
              background: "rgba(255,255,255,0.08)",
              backdropFilter: "blur(8px)",
              fontFamily: "var(--font-inter)",
            }}
            whileHover={{ scale: 1.04, borderColor: "rgba(255,255,255,0.4)" }}
            whileTap={{ scale: 0.97 }}>
            ← Go Back &amp; Explore
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Single digit block ── */
function DigitBlock({ value, label, accent }: { value: number; label: string; accent: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex items-center justify-center rounded-2xl sm:rounded-3xl"
        style={{
          width: "clamp(70px,15vw,120px)", height: "clamp(70px,15vw,120px)",
          background: "linear-gradient(135deg,rgba(30,10,60,0.92),rgba(15,5,30,0.96))",
          border: `1px solid ${accent}30`,
          boxShadow: `0 0 24px ${accent}18, inset 0 1px 0 rgba(255,255,255,0.05)`,
        }}>
        <AnimatePresence mode="wait">
          <motion.span key={value}
            initial={{ y: -18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 18, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="font-bold tabular-nums"
            style={{ fontFamily: "var(--font-playfair)", fontSize: "clamp(1.7rem,5vw,3.2rem)",
              background: `linear-gradient(135deg,${accent},#fcd34d)`,
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", lineHeight: 1 }}>
            {String(value).padStart(2, "0")}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="text-white/35 uppercase tracking-widest"
        style={{ fontFamily: "var(--font-inter)", fontSize: "clamp(0.5rem,1.3vw,0.65rem)" }}>
        {label}
      </span>
    </div>
  );
}

function Sep() {
  return (
    <motion.span className="self-center mb-5 font-bold text-pink-300/30"
      style={{ fontSize: "clamp(1.4rem,4vw,2.2rem)", fontFamily: "var(--font-playfair)" }}
      animate={{ opacity: [1, 0.15, 1] }} transition={{ duration: 1, repeat: Infinity }}>
      :
    </motion.span>
  );
}

export default function CountdownBirthday() {
  const [secs, setSecs]           = useState(START_SECONDS);
  const [started, setStarted]     = useState(false);   // ← only ticks after section is visible
  const [showPopup, setShowPopup] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const firedRef   = useRef(false);

  /* Start countdown only when section scrolls into view */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) setStarted(true);
      },
      { threshold: 0.3 }   // 30% of section visible = trigger
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [started]);

  /* Tick only after started */
  useEffect(() => {
    if (!started) return;
    if (secs <= 0) {
      if (!firedRef.current) {
        firedRef.current = true;
        fireConfetti();
        setTimeout(() => setShowPopup(true), 400);
      }
      return;
    }
    const t = setTimeout(() => setSecs((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secs, started]);

  const done = secs <= 0;

  // Decompose remaining seconds into d/h/m/s (all zero except s for ≤ 59)
  const d = Math.floor(secs / 86400);
  const h = Math.floor((secs % 86400) / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;

  return (
    <>
      <AnimatePresence>{showPopup && <BirthdayPopup onClose={() => setShowPopup(false)} />}</AnimatePresence>

      <section ref={sectionRef} className="relative py-20 px-4 overflow-hidden" style={{ background: "#060612" }}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] rounded-full"
            style={{ background: "radial-gradient(ellipse,rgba(249,168,212,0.05) 0%,transparent 70%)", filter: "blur(60px)" }} />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.9 }} className="mb-12">
            <p className="text-xs uppercase tracking-[0.6em] text-pink-300/40 mb-3" style={{ fontFamily: "var(--font-inter)" }}>
              ✦ your surprise is almost ready ✦
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold" style={{ fontFamily: "var(--font-playfair)" }}>
              <span className="gradient-text">Get Ready,</span>
              <br />
              <span className="text-white/80 text-2xl sm:text-3xl">Jasper! 🎁</span>
            </h2>
          </motion.div>

          {/* Digits */}
          <motion.div className="flex items-start justify-center gap-2 sm:gap-4 flex-wrap"
            initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }} transition={{ delay: 0.2, duration: 0.8 }}>
            <DigitBlock value={d} label="days"    accent="#f9a8d4" />
            <Sep />
            <DigitBlock value={h} label="hours"   accent="#fbbf24" />
            <Sep />
            <DigitBlock value={m} label="minutes" accent="#c084fc" />
            <Sep />
            <DigitBlock value={s} label="seconds" accent="#f43f5e" />
          </motion.div>

          <motion.p className="mt-10 text-sm" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
            viewport={{ once: true }} transition={{ delay: 0.6 }}
            style={{ fontFamily: "var(--font-dancing)", fontSize: "1.05rem",
              color: done ? "#fbbf24" : "rgba(255,255,255,0.25)" }}>
            {done ? "🎉 Ta-da! Your surprise is here, Jasper! 🎉" : "Something special is loading just for you 🌹"}
          </motion.p>
        </div>
      </section>
    </>
  );
}
