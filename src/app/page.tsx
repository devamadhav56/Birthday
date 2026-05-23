"use client";

import { useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import dynamic from "next/dynamic";

import LoadingScreen from "@/components/LoadingScreen";
import CatGreeting   from "@/components/CatGreeting";
import HeroSection   from "@/components/HeroSection";
import GiftBoxes     from "@/components/GiftBoxes";
import ScrollTiltedGrid from "@/components/ScrollTiltedGrid";
import PerspectiveMarquee from "@/components/PerspectiveMarquee";
import GrandPage     from "@/components/GrandPage";
import BoxCursor     from "@/components/BoxCursor";
import SmoothSlider  from "@/components/SmoothSlider";
import CountdownBirthday from "@/components/CountdownBirthday";
import SpaceOrbit        from "@/components/SpaceOrbit";
import BalloonPop        from "@/components/BalloonPop";

type Phase = "loading" | "greeting" | "main";

export default function Home() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [grandOpen, setGrandOpen] = useState(false);

  const handleLoadingDone = useCallback(() => setPhase("greeting"), []);
  const handleYes         = useCallback(() => setPhase("main"),     []);
  const handleGrandReveal = useCallback(() => { setGrandOpen(true); window.scrollTo({ top: 0 }); }, []);
  const handleGrandClose  = useCallback(() => setGrandOpen(false),  []);

  return (
    <div className="bg-[#060612] min-h-screen" style={{ cursor: "none" }}>
      {/* Custom cursor — desktop only */}
      <div className="hidden md:block"><BoxCursor /></div>

      {/* ── Phase 1: psst loading screen ── */}
      <AnimatePresence>
        {phase === "loading" && <LoadingScreen onComplete={handleLoadingDone} />}
      </AnimatePresence>

      {/* ── Phase 2: cat greeting page ── */}
      <AnimatePresence>
        {phase === "greeting" && <CatGreeting onYes={handleYes} />}
      </AnimatePresence>

      {/* ── Phase 3: Grand page overlay ── */}
      <AnimatePresence>
        {grandOpen && <GrandPage onClose={handleGrandClose} />}
      </AnimatePresence>

      {/* ── Phase 3: Main content ── */}
      <AnimatePresence>
        {phase === "main" && !grandOpen && (
          <motion.main key="main"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>

            {/* 1 · Hero — Spline + birthday text */}
            <HeroSection />

            {/* 2 · Smooth slider (A Journey Through Time) */}
            <section>
              <motion.div className="text-center py-10 px-4"
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.8 }}>
                <p className="text-xs uppercase tracking-[0.5em] text-pink-300/40 mb-2">
                  ✦ A Journey Through Time ✦
                </p>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white"
                  style={{ fontFamily: "var(--font-playfair)" }}>
                  Every Moment, <span className="gradient-text">Captured</span>
                </h2>
              </motion.div>
              <SmoothSlider />
            </section>

            {/* 3 · Countdown to Jasper's Birthday */}
            <CountdownBirthday />

            {/* 3b · Space orbit — 420 stars orbiting Jasper's photo */}
            <SpaceOrbit />

            {/* 4 · Gift Boxes */}
            <GiftBoxes onGrandReveal={handleGrandReveal} />

            {/* 5 · Balloon Pop game */}
            <BalloonPop />

            {/* 6 · Perspective marquee */}
            <section className="relative py-6 overflow-hidden">
              <PerspectiveMarquee height="220px" />
            </section>

            {/* 7 · ScrollTiltedGrid — YOU IN EVERY SEASON (last before footer) */}
            <section className="relative bg-[#060612]">
              {/* Section header */}
              <motion.div
                className="text-center pt-20 pb-4 px-4"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="text-xs uppercase tracking-[0.6em] text-pink-300/40 mb-4">
                  ✦ a love letter in photographs ✦
                </p>
                <h2
                  className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight"
                  style={{ fontFamily: "var(--font-playfair)" }}
                >
                  <span className="gradient-text">You</span>
                  <span className="text-white"> in Every</span>
                  <br />
                  <span className="gradient-text-gold">Season</span>
                </h2>
                <p className="text-white/30 text-sm mt-4 max-w-xs mx-auto" style={{ fontFamily: "var(--font-inter)" }}>
                  Scroll down — each frame comes alive as you move.
                </p>
              </motion.div>

              {/* The full ScrollTiltedGrid with all Jasper's photos */}
              <ScrollTiltedGrid
                images={[
                  "/photos/jasper-31.jpg", "/photos/jasper-06.jpg",
                  "/photos/jasper-04.jpg", "/photos/jasper-12.jpg",
                  "/photos/jasper-15.jpg", "/photos/jasper-10.jpg",
                  "/photos/jasper-34.jpg", "/photos/jasper-33.jpg",
                  "/photos/jasper-35.jpg", "/photos/jasper-11.jpg",
                  "/photos/jasper-36.jpg", "/photos/jasper-01.jpg",
                  "/photos/jasper-32.jpg", "/photos/jasper-16.jpg",
                  "/photos/jasper-17.jpg", "/photos/jasper-18.jpg",
                  "/photos/jasper-19.jpg", "/photos/jasper-20.jpg",
                  "/photos/jasper-21.jpg", "/photos/jasper-22.jpg",
                  "/photos/jasper-23.jpg", "/photos/jasper-24.jpg",
                  "/photos/jasper-25.jpg", "/photos/jasper-13.jpg",
                ]}
                maxWidth="xl"
                gap={8}
                maxTilt={70}
                maxBlur={8}
                rounded="0.75rem"
              />
            </section>

            {/* 8 · Footer */}
            <footer className="text-center py-20 px-4 bg-[#060612]">
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.8 }} className="space-y-5">
                <div className="text-4xl">🎂</div>
                <p className="text-4xl sm:text-5xl font-bold gradient-text"
                  style={{ fontFamily: "var(--font-playfair)" }}>
                  Happy Birthday, Jasper!
                </p>
                <p className="text-white/25 text-sm">Made with 💖 — just for you.</p>
                <motion.button onClick={handleGrandReveal}
                  className="mt-2 px-8 py-3 rounded-2xl font-semibold text-black text-sm"
                  style={{ background: "linear-gradient(135deg, #fbbf24, #f59e0b)" }}
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                  ✨ Open Your Grand Gift ✨
                </motion.button>
              </motion.div>
            </footer>
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}
