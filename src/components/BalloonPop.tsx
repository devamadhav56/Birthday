"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ── Balloon colors ── */
const BALLOON_PALETTE = [
  { body: "#f43f5e", shine: "#ff7090", knot: "#c7002a", string: "#c7002a" },
  { body: "#f59e0b", shine: "#fcd34d", knot: "#b37000", string: "#b37000" },
  { body: "#a855f7", shine: "#d090ff", knot: "#7a00cc", string: "#7a00cc" },
  { body: "#3b82f6", shine: "#80b0ff", knot: "#1c50c7", string: "#1c50c7" },
  { body: "#10b981", shine: "#60e0b0", knot: "#008050", string: "#008050" },
  { body: "#ec4899", shine: "#ff90c0", knot: "#b01070", string: "#b01070" },
  { body: "#fbbf24", shine: "#ffe080", knot: "#c08000", string: "#c08000" },
  { body: "#8b5cf6", shine: "#c090ff", knot: "#5010cc", string: "#5010cc" },
];

interface Balloon {
  id: number;
  x: number;      // % from left
  size: number;   // 70–110px
  color: typeof BALLOON_PALETTE[0];
  floatDelay: number;
  floatDuration: number;
  swayAmp: number;
}

const TOTAL = 14;

function makeBalloons(): Balloon[] {
  // distribute evenly across width in two loose rows
  return Array.from({ length: TOTAL }, (_, i) => ({
    id: i,
    x: 4 + (i / (TOTAL - 1)) * 92,   // 4% .. 96%
    size: 72 + Math.random() * 36,
    color: BALLOON_PALETTE[i % BALLOON_PALETTE.length],
    floatDelay: Math.random() * 2,
    floatDuration: 2.4 + Math.random() * 1.4,
    swayAmp: 6 + Math.random() * 10,
  }));
}

/* ── SVG balloon ── */
function BalloonSVG({ color, size }: { color: typeof BALLOON_PALETTE[0]; size: number }) {
  return (
    <svg width={size} height={size * 1.45} viewBox="0 0 60 88" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Body */}
      <ellipse cx="30" cy="32" rx="28" ry="30" fill={color.body} />
      {/* Shine highlight */}
      <ellipse cx="20" cy="20" rx="7" ry="9" fill={color.shine} opacity="0.55" />
      <ellipse cx="36" cy="14" rx="3" ry="4" fill="white" opacity="0.25" />
      {/* Knot triangle */}
      <path d="M27 62 L30 68 L33 62 Q30 66 27 62Z" fill={color.knot} />
      {/* String — wavy */}
      <path d="M30 68 Q24 75 30 82 Q36 89 30 96" stroke={color.string} strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* ── Pop particle burst ── */
function PopBurst({ color }: { color: typeof BALLOON_PALETTE[0] }) {
  const particles = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * 360;
    const dist  = 40 + Math.random() * 30;
    return { angle, dist, size: 5 + Math.random() * 6 };
  });
  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
      {particles.map((p, i) => (
        <motion.div key={i}
          className="absolute rounded-full"
          style={{ width: p.size, height: p.size, background: color.body, boxShadow: `0 0 6px ${color.shine}` }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{
            x: Math.cos((p.angle * Math.PI) / 180) * p.dist,
            y: Math.sin((p.angle * Math.PI) / 180) * p.dist,
            opacity: 0, scale: 0,
          }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        />
      ))}
      {/* Center flash */}
      <motion.div className="absolute rounded-full"
        style={{ width: 60, height: 60, background: color.shine, opacity: 0.6 }}
        initial={{ scale: 0.2, opacity: 0.7 }}
        animate={{ scale: 2.5, opacity: 0 }}
        transition={{ duration: 0.35 }}
      />
    </div>
  );
}

/* ── Individual balloon with pop ── */
function BalloonItem({
  balloon, onPop,
}: {
  balloon: Balloon;
  onPop: (id: number) => void;
}) {
  const [popped, setPopped] = useState(false);
  const [showBurst, setShowBurst] = useState(false);

  const handleClick = useCallback(async () => {
    if (popped) return;
    setPopped(true);
    setShowBurst(true);
    onPop(balloon.id);

    // tiny confetti at click position
    try {
      const confetti = (await import("canvas-confetti")).default;
      confetti({
        particleCount: 25,
        spread: 50,
        origin: { x: balloon.x / 100, y: 0.5 },
        colors: [balloon.color.body, balloon.color.shine, "#ffffff"],
        startVelocity: 20,
        scalar: 0.7,
      });
    } catch { /* silent */ }
  }, [popped, balloon, onPop]);

  return (
    <div
      className="absolute flex flex-col items-center"
      style={{ left: `${balloon.x}%`, bottom: "12%", transform: "translateX(-50%)" }}
    >
      <AnimatePresence mode="wait">
        {!popped ? (
          <motion.button
            key="balloon"
            onClick={handleClick}
            className="relative cursor-pointer focus:outline-none"
            style={{ touchAction: "manipulation" }}
            // Float up and down
            animate={{
              y: [-balloon.swayAmp, balloon.swayAmp, -balloon.swayAmp],
              x: [-balloon.swayAmp * 0.4, balloon.swayAmp * 0.4, -balloon.swayAmp * 0.4],
            }}
            transition={{
              duration: balloon.floatDuration,
              delay: balloon.floatDelay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            initial={{ y: 80, opacity: 0, scale: 0.3 }}
            whileInView={{ y: 0, opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            whileHover={{ scale: 1.12 }}
            whileTap={{ scale: 1.25 }}
          >
            <BalloonSVG color={balloon.color} size={balloon.size} />
          </motion.button>
        ) : (
          <motion.div
            key="popped"
            className="relative flex items-center justify-center"
            style={{ width: balloon.size, height: balloon.size * 1.45 }}
            initial={{ scale: 1.2 }}
            animate={{ scale: 0 }}
            transition={{ duration: 0.25, delay: 0.15 }}
          >
            {showBurst && <PopBurst color={balloon.color} />}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ════════════════════════════════════════════════════
   MAIN COMPONENT
════════════════════════════════════════════════════ */
export default function BalloonPop() {
  const [balloons] = useState<Balloon[]>(makeBalloons);
  const [poppedIds, setPoppedIds] = useState<Set<number>>(new Set());
  const [celebrated, setCelebrated] = useState(false);

  const handlePop = useCallback(async (id: number) => {
    setPoppedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      if (next.size === TOTAL && !celebrated) {
        setCelebrated(true);
        // Big finale confetti
        import("canvas-confetti").then(({ default: confetti }) => {
          const fire = () => {
            confetti({ particleCount: 120, angle: 60,  spread: 70, origin: { x: 0,  y: 0.5 }, colors: ["#f9a8d4","#fcd34d","#a855f7","#3b82f6","#f43f5e"] });
            confetti({ particleCount: 120, angle: 120, spread: 70, origin: { x: 1,  y: 0.5 }, colors: ["#f9a8d4","#fcd34d","#a855f7","#3b82f6","#f43f5e"] });
          };
          fire();
          setTimeout(fire, 400);
          setTimeout(fire, 800);
        });
      }
      return next;
    });
  }, [celebrated]);

  const popped = poppedIds.size;
  const allPopped = popped === TOTAL;

  return (
    <section
      className="relative overflow-hidden"
      style={{ background: "linear-gradient(180deg,#060612 0%,#0d0830 50%,#060612 100%)", minHeight: "70vh" }}
    >
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full"
          style={{ background: "radial-gradient(ellipse,rgba(168,85,247,0.07) 0%,transparent 70%)", filter: "blur(60px)" }} />
      </div>

      <div className="relative z-10 pt-16 pb-4 text-center px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.8 }}>
          <p className="text-xs uppercase tracking-[0.5em] text-pink-300/40 mb-3"
            style={{ fontFamily: "var(--font-inter)" }}>
            ✦ pop all the balloons ✦
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold"
            style={{ fontFamily: "var(--font-playfair)" }}>
            <span className="gradient-text">Happy Birthday</span>
            <span className="text-white">, Jasper!</span>
            <span className="ml-2">🎈</span>
          </h2>

          {/* Counter */}
          <motion.div className="mt-4 flex items-center justify-center gap-3" key={popped}>
            <span className="text-white/40 text-sm" style={{ fontFamily: "var(--font-inter)" }}>
              Balloons popped:
            </span>
            <motion.span
              className="font-bold text-2xl"
              style={{ fontFamily: "var(--font-playfair)",
                background: "linear-gradient(135deg,#f9a8d4,#fcd34d)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 0.3 }}
            >
              {popped} / {TOTAL}
            </motion.span>
          </motion.div>

          {/* Progress bar */}
          <div className="mt-3 mx-auto w-48 h-1 rounded-full bg-white/10 overflow-hidden">
            <motion.div className="h-full rounded-full"
              style={{ background: "linear-gradient(90deg,#f43f5e,#f59e0b,#a855f7)" }}
              animate={{ width: `${(popped / TOTAL) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </motion.div>
      </div>

      {/* Balloon field */}
      <div className="relative w-full" style={{ height: "52vh", minHeight: 320 }}>
        {balloons.map((b) => (
          <BalloonItem key={b.id} balloon={b} onPop={handlePop} />
        ))}
      </div>

      {/* Celebration overlay */}
      <AnimatePresence>
        {allPopped && (
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center z-20 pointer-events-none"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div className="text-center px-8 py-8 rounded-3xl"
              style={{ background: "rgba(6,6,18,0.85)", border: "1px solid rgba(249,168,212,0.3)", backdropFilter: "blur(16px)" }}
              initial={{ scale: 0.7, y: 30 }} animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 18 }}>
              <div className="text-5xl mb-3">🎉🎈🎊</div>
              <h3 className="text-2xl sm:text-3xl font-bold gradient-text mb-2"
                style={{ fontFamily: "var(--font-playfair)" }}>
                You got them all!
              </h3>
              <p className="text-white/50 text-sm" style={{ fontFamily: "var(--font-dancing)", fontSize: "1.1rem" }}>
                Just like you pop into my heart every single day 💖
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hint */}
      <AnimatePresence>
        {popped === 0 && (
          <motion.p
            className="absolute bottom-5 inset-x-0 text-center text-white/20 text-xs uppercase tracking-widest pointer-events-none"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ fontFamily: "var(--font-inter)" }}
          >
            👆 tap the balloons
          </motion.p>
        )}
      </AnimatePresence>
    </section>
  );
}
