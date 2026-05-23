"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ButterflyEffect from "./ButterflyEffect";
import PixelImage from "./PixelImage";

/* ── Box content data ── */
const BOX_REVEALS = {
  1: {
    emoji: "😜", photo: "/photos/jasper-10.jpg", photoAlt: "Jasper caught you!",
    title: "N0NE!", subtitle: "Tricked ya! Go back and try again! The real gift is hiding... 👀",
    bgGradient: "from-rose-950/60 to-pink-950/40", border: "border-rose-400/20",
  },
  2: {
    emoji: "☕❤️", photo: "/photos/jasper-31.jpg", photoAlt: "Jasper — radiant",
    title: "A Lifetime of Hugs & Coffee!", subtitle: "Redeemable any time you need warmth, laughter, or a soft day.",
    bgGradient: "from-amber-950/60 to-orange-950/40", border: "border-amber-400/20",
  },
  3: {
    emoji: "📜✨", photo: "/photos/jasper-15.jpg", photoAlt: "Jasper in sunflowers",
    title: "The Right to Win 100% of Future Arguments!", subtitle: "Certified. Notarized. Non-negotiable. You win. Always. 😂",
    bgGradient: "from-violet-950/60 to-purple-950/40", border: "border-violet-400/20",
  },
  4: {
    emoji: "🏆", photo: "/photos/jasper-04.jpg", photoAlt: "Jasper",
    title: "THE GRAND GIFT", subtitle: "Something truly special awaits...",
    bgGradient: "from-yellow-950/60 to-amber-950/40", border: "border-yellow-400/30",
  },
} as const;

const BOX_COLORS = [
  { border: "border-rose-400/40",   glow: "rgba(244,63,94,0.3)",   lid: "#f43f5e", ribbon: "#fda4af" },
  { border: "border-amber-400/40",  glow: "rgba(245,158,11,0.3)",  lid: "#f59e0b", ribbon: "#fcd34d" },
  { border: "border-violet-400/40", glow: "rgba(167,139,250,0.3)", lid: "#a78bfa", ribbon: "#c4b5fd" },
  { border: "border-yellow-400/50", glow: "rgba(251,191,36,0.5)",  lid: "#fbbf24", ribbon: "#fde68a" },
];
const BOX_LABELS = ["✦ Mystery", "✦ Cute Surprise", "✦ Funny Surprise", "✦ Grand Gift"];

/* ── Gift box SVG ── */
function GiftBoxSVG({ color, isOpening }: { color: typeof BOX_COLORS[0]; isOpening: boolean }) {
  return (
    <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto">
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg" overflow="visible">
        <rect x="10" y="45" width="80" height="50" rx="4" fill="#1a1a3e" stroke={color.lid} strokeWidth="1.5" />
        <rect x="46" y="45" width="8" height="50" fill={color.ribbon} opacity="0.3" />
        <motion.g style={{ transformOrigin: "50px 45px" }}
          animate={isOpening ? { rotateX: -110 } : { rotateX: 0 }}
          transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}>
          <rect x="5" y="32" width="90" height="18" rx="4" fill={color.lid} />
          <rect x="46" y="32" width="8" height="18" fill={color.ribbon} opacity="0.5" />
        </motion.g>
        <motion.g animate={isOpening ? { opacity: 0, scale: 0 } : { opacity: 1, scale: 1 }} transition={{ duration: 0.3 }}>
          <ellipse cx="50" cy="32" rx="12" ry="6" fill={color.ribbon} opacity="0.7" />
          <ellipse cx="38" cy="30" rx="8" ry="5" fill={color.ribbon} transform="rotate(-20 38 30)" />
          <ellipse cx="62" cy="30" rx="8" ry="5" fill={color.ribbon} transform="rotate(20 62 30)" />
          <circle cx="50" cy="32" r="4" fill={color.lid} />
        </motion.g>
      </svg>
    </div>
  );
}

/* ── Shared reveal card shell ── */
function RevealCard({
  children, gradient, border,
}: {
  children: React.ReactNode;
  gradient: string;
  border: string;
}) {
  return (
    <div className={`rounded-2xl bg-gradient-to-br ${gradient} ${border} border h-full flex flex-col items-center justify-between gap-3 p-5`}>
      {children}
    </div>
  );
}

/* ── Photo circle ── */
function PhotoCircle({ src, alt, borderColor }: { src: string; alt: string; borderColor: string }) {
  return (
    <motion.img
      src={src} alt={alt}
      className="rounded-full object-cover shrink-0"
      style={{ width: 96, height: 96, objectPosition: "center top", border: `3px solid ${borderColor}`, boxShadow: `0 0 16px ${borderColor}50` }}
      initial={{ scale: 0 }} animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 200 }}
    />
  );
}

/* ── Box 1: Troll ── */
function Box1Reveal({ onReset }: { onReset: () => void }) {
  const r = BOX_REVEALS[1];
  return (
    <RevealCard gradient={r.bgGradient} border={r.border}>
      <div className="text-4xl animate-bounce">{r.emoji}</div>
      <PhotoCircle src={r.photo} alt={r.photoAlt} borderColor="#f43f5e" />
      <div className="text-center space-y-1 w-full">
        <h3 className="text-xl font-bold gradient-text leading-tight" style={{ fontFamily: "var(--font-playfair)" }}>{r.title}</h3>
        <p className="text-white/60 text-xs leading-relaxed">{r.subtitle}</p>
      </div>
      <button onClick={onReset}
        className="w-full px-4 py-2 bg-rose-500/20 border border-rose-400/50 text-rose-200 rounded-xl hover:bg-rose-500/30 transition-all text-xs font-semibold">
        Try Again 🔄
      </button>
    </RevealCard>
  );
}

/* ── Box 2: Cute surprise + butterflies ── */
function Box2Reveal({ onReset, originRef }: { onReset: () => void; originRef: React.RefObject<HTMLDivElement | null> }) {
  const r = BOX_REVEALS[2];
  return (
    <RevealCard gradient={r.bgGradient} border={r.border}>
      <div ref={originRef} className="contents">
        <motion.div className="text-4xl" animate={{ rotate: [0,10,-10,0], scale: [1,1.1,1] }} transition={{ duration: 1, repeat: Infinity }}>
          {r.emoji}
        </motion.div>
        <PhotoCircle src={r.photo} alt={r.photoAlt} borderColor="#f59e0b" />
        <div className="text-center space-y-1 w-full">
          <h3 className="text-base font-bold gradient-text-gold leading-tight" style={{ fontFamily: "var(--font-playfair)" }}>{r.title}</h3>
          <p className="text-white/60 text-xs leading-relaxed">{r.subtitle}</p>
        </div>
        <div className="flex justify-center gap-1.5">
          {["✨","💖","☕","🌟","💛"].map((e, i) => (
            <motion.span key={i} className="text-lg"
              animate={{ y: [0,-6,0] }} transition={{ delay: i * 0.15, duration: 1.2, repeat: Infinity }}>{e}
            </motion.span>
          ))}
        </div>
        <button onClick={onReset}
          className="w-full px-4 py-2 bg-amber-500/15 border border-amber-400/40 text-amber-200 rounded-xl hover:bg-amber-500/25 transition-all text-xs font-semibold">
          ✦ Try Another Box
        </button>
      </div>
    </RevealCard>
  );
}

/* ── Box 3: Funny — pixel image popup ── */
function Box3Reveal({ onReset }: { onReset: () => void }) {
  const r = BOX_REVEALS[3];
  const [showAlert, setShowAlert]   = useState(false);
  const [showPixel, setShowPixel]   = useState(false);

  // Show the "Wait!! There's more" alert after 1.8s
  useEffect(() => {
    const t = setTimeout(() => setShowAlert(true), 1800);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      {/* ── "Wait!! There's more" floating alert ── */}
      <AnimatePresence>
        {showAlert && !showPixel && (
          <motion.div
            className="fixed inset-0 z-[8000] flex items-center justify-center"
            style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)", cursor: "default" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="text-center px-8 py-8 rounded-3xl mx-4"
              style={{
                background: "linear-gradient(135deg, rgba(30,8,60,0.97), rgba(15,5,30,0.99))",
                border: "1px solid rgba(167,139,250,0.4)",
                boxShadow: "0 0 60px rgba(167,139,250,0.2)",
                maxWidth: 360,
              }}
              initial={{ scale: 0.7, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
            >
              {/* Bouncing hand emoji */}
              <motion.div
                className="text-5xl mb-4"
                animate={{ rotate: [0, -15, 15, -10, 10, 0], scale: [1, 1.15, 1] }}
                transition={{ duration: 0.7, repeat: 3 }}
              >
                🖐️
              </motion.div>

              <h2
                className="font-black mb-2"
                style={{
                  fontFamily: "var(--font-playfair)",
                  fontSize: "clamp(1.6rem,5vw,2.2rem)",
                  background: "linear-gradient(135deg,#c084fc,#fcd34d,#f9a8d4)",
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
                }}
              >
                WAIT!!
              </h2>
              <p
                className="text-white/70 mb-6 text-sm"
                style={{ fontFamily: "var(--font-dancing)", fontSize: "1.2rem" }}
              >
                There&apos;s more... 👀✨
              </p>

              <motion.button
                onClick={() => { setShowAlert(false); setShowPixel(true); }}
                className="w-full py-3 rounded-2xl font-bold text-white text-sm"
                style={{ background: "linear-gradient(135deg,#a855f7,#7c3aed)", fontFamily: "var(--font-inter)" }}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
              >
                Show me! 🎁
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Pixel image modal ── */}
      <AnimatePresence>
        {showPixel && (
          <motion.div
            className="fixed inset-0 z-[8001] flex flex-col items-center justify-center px-4"
            style={{ background: "rgba(0,0,0,0.92)", backdropFilter: "blur(16px)", cursor: "default" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Header */}
            <motion.div
              className="text-center mb-6"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.7 }}
            >
              <p
                className="text-xs uppercase tracking-[0.5em] text-violet-300/50 mb-2"
                style={{ fontFamily: "var(--font-inter)" }}
              >
                ✦ surprise! ✦
              </p>
              <h2
                className="font-bold"
                style={{
                  fontFamily: "var(--font-playfair)",
                  fontSize: "clamp(1.5rem,5vw,2.5rem)",
                  background: "linear-gradient(135deg,#c084fc,#f9a8d4,#fcd34d)",
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
                }}
              >
                Look at you, Jasper! 🍂
              </h2>
            </motion.div>

            {/* Pixel image — autumn photo */}
            <motion.div
              className="rounded-2xl overflow-hidden shadow-2xl"
              style={{
                width: "min(90vw, 420px)",
                height: "min(90vw, 520px)",
                border: "2px solid rgba(167,139,250,0.3)",
                boxShadow: "0 0 60px rgba(167,139,250,0.15)",
              }}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 180, damping: 20 }}
            >
              <PixelImage
                src="/photos/jasper-05.jpg"
                grid="6x4"
                grayscaleAnimation
                pixelFadeInDuration={900}
                maxAnimationDelay={1400}
                colorRevealDelay={1500}
              />
            </motion.div>

            {/* Caption */}
            <motion.p
              className="text-white/40 text-sm mt-5 text-center"
              style={{ fontFamily: "var(--font-dancing)", fontSize: "1.1rem" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.8 }}
            >
              radiant in every season 🍁✨
            </motion.p>

            {/* Close button */}
            <motion.button
              onClick={() => setShowPixel(false)}
              className="mt-5 px-8 py-2.5 rounded-2xl text-sm font-semibold text-violet-200"
              style={{
                border: "1px solid rgba(167,139,250,0.3)",
                background: "rgba(167,139,250,0.1)",
                fontFamily: "var(--font-inter)",
              }}
              whileHover={{ scale: 1.04, background: "rgba(167,139,250,0.2)" }}
              whileTap={{ scale: 0.97 }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              ← Go Back
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Original Box 3 reveal card */}
      <RevealCard gradient={r.bgGradient} border={r.border}>
        <div className="text-4xl">{r.emoji}</div>
        <PhotoCircle src={r.photo} alt={r.photoAlt} borderColor="#a78bfa" />
        <div className="text-center space-y-1 w-full">
          <h3 className="text-sm font-bold text-violet-200 leading-tight" style={{ fontFamily: "var(--font-playfair)" }}>{r.title}</h3>
          <p className="text-white/60 text-xs leading-relaxed">{r.subtitle}</p>
        </div>
        <div className="text-2xl">😂🎉👑</div>
        <button onClick={onReset}
          className="w-full px-4 py-2 bg-violet-500/15 border border-violet-400/40 text-violet-200 rounded-xl hover:bg-violet-500/25 transition-all text-xs font-semibold">
          ✦ Try Another Box
        </button>
      </RevealCard>
    </>
  );
}

/* ── Box 4: Grand ── */
function Box4Reveal({ onGrandReveal }: { onGrandReveal: () => void }) {
  return (
    <RevealCard gradient="from-yellow-950/60 to-amber-950/40" border="border-yellow-400/30">
      <motion.div className="text-5xl"
        animate={{ scale: [1,1.15,1], rotate: [0,5,-5,0] }} transition={{ duration: 2, repeat: Infinity }}>
        🏆
      </motion.div>
      <div className="text-center space-y-2 w-full">
        <h3 className="text-xl font-bold gradient-text-gold" style={{ fontFamily: "var(--font-playfair)" }}>THE GRAND GIFT</h3>
        <p className="text-white/60 text-xs leading-relaxed">Something truly special awaits. Click to unveil your birthday surprise...</p>
      </div>
      <motion.button onClick={onGrandReveal}
        className="w-full px-6 py-3 rounded-2xl font-bold text-black text-sm tracking-wide"
        style={{ background: "linear-gradient(135deg,#fbbf24,#f59e0b)" }}
        whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
        animate={{ boxShadow: ["0 0 20px rgba(251,191,36,0.3)","0 0 40px rgba(251,191,36,0.7)","0 0 20px rgba(251,191,36,0.3)"] }}
        transition={{ duration: 2, repeat: Infinity }}>
        ✨ Reveal My Gift ✨
      </motion.button>
    </RevealCard>
  );
}

/* ════════════════════════════════════════════════════
   MAIN
════════════════════════════════════════════════════ */
export default function GiftBoxes({ onGrandReveal }: { onGrandReveal: () => void }) {
  const [openedBox, setOpenedBox]   = useState<number | null>(null);
  const [openingBox, setOpeningBox] = useState<number | null>(null);
  const [butterflies, setButterflies] = useState(false);
  const box2Ref = useRef<HTMLDivElement>(null);

  const handleBoxClick = useCallback(async (num: number) => {
    if (openedBox !== null) return;
    setOpeningBox(num);

    if (num === 2) {
      const c = (await import("canvas-confetti")).default;
      c({ particleCount: 80, spread: 60, origin: { y: 0.6 }, colors: ["#fbbf24","#fcd34d","#fda4af"] });
    }
    if (num === 3) {
      const c = (await import("canvas-confetti")).default;
      c({ particleCount: 120, spread: 90, origin: { y: 0.6 }, colors: ["#a78bfa","#f9a8d4","#fbbf24"] });
      setTimeout(() => c({ particleCount: 70, spread: 70, origin: { y: 0.5, x: 0.3 }, colors: ["#a78bfa","#f9a8d4"] }), 300);
    }
    if (num === 4) {
      const c = (await import("canvas-confetti")).default;
      const fire = () => {
        c({ particleCount: 100, angle: 60,  spread: 55, origin: { x: 0 }, colors: ["#fbbf24","#fda4af"] });
        c({ particleCount: 100, angle: 120, spread: 55, origin: { x: 1 }, colors: ["#fbbf24","#fda4af"] });
      };
      fire(); setTimeout(fire, 500);
    }

    await new Promise((r) => setTimeout(r, 600));
    setOpenedBox(num);
    setOpeningBox(null);

    if (num === 2) {
      setTimeout(() => { setButterflies(true); setTimeout(() => setButterflies(false), 8000); }, 300);
    }
  }, [openedBox]);

  const handleReset = useCallback(() => { setOpenedBox(null); setOpeningBox(null); }, []);

  return (
    <>
      <ButterflyEffect active={butterflies} originRef={box2Ref} />

      <section id="gift-boxes" className="relative py-20 px-4 sm:px-8">
        {/* ambient glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-pink-500/5 blur-[120px]" />
        </div>

        {/* ── fully centred wrapper ── */}
        <div className="w-full flex flex-col items-center">

          {/* heading */}
          <motion.div className="text-center mb-14 w-full"
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <p className="text-xs uppercase tracking-[0.5em] text-pink-300/50 mb-3"
              style={{ fontFamily: "var(--font-inter)" }}>Step 1 of your surprise</p>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold gradient-text"
              style={{ fontFamily: "var(--font-playfair)" }}>Choose Your Destiny,</h2>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mt-1"
              style={{ fontFamily: "var(--font-playfair)" }}>Jasper...</h2>
            <p className="text-white/35 mt-4 text-sm">One box holds the real gift. Choose wisely.</p>
          </motion.div>

          {/* ── 4 boxes grid — centred, responsive ── */}
          <style>{`
            @media (max-width: 640px) { #giftgrid { grid-template-columns: repeat(2, minmax(0,1fr)) !important; } }
          `}</style>
          <div
            id="giftgrid"
            className="grid gap-4 sm:gap-5 w-full"
            style={{ maxWidth: 860, gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}
          >
            {([1, 2, 3, 4] as const).map((num) => {
              const col    = BOX_COLORS[num - 1];
              const isOpen    = openedBox  === num;
              const isOpening = openingBox === num;
              const disabled  = openedBox  !== null && openedBox !== num;

              return (
                <motion.div key={num} className="w-full"
                  initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: (num - 1) * 0.12, duration: 0.7 }}>
                  <AnimatePresence mode="wait">
                    {isOpen ? (
                      /* Reveal card — fixed min-height so all cards match */
                      <motion.div key="reveal" className="w-full" style={{ minHeight: 340 }}
                        initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: "spring", stiffness: 200, damping: 18 }}>
                        {num === 1 && <Box1Reveal onReset={handleReset} />}
                        {num === 2 && <Box2Reveal onReset={handleReset} originRef={box2Ref} />}
                        {num === 3 && <Box3Reveal onReset={handleReset} />}
                        {num === 4 && <Box4Reveal onGrandReveal={onGrandReveal} />}
                      </motion.div>
                    ) : (
                      /* Closed gift box button */
                      <motion.button key="box"
                        onClick={() => handleBoxClick(num)}
                        disabled={disabled}
                        className={`w-full rounded-2xl p-5 border text-center transition-all duration-300 ${col.border} ${disabled ? "opacity-20 cursor-not-allowed" : "cursor-pointer"}`}
                        style={{
                          background: "rgba(10,10,30,0.72)", backdropFilter: "blur(12px)",
                          boxShadow: num === 4 && !disabled
                            ? `0 0 30px ${col.glow}, 0 0 60px ${col.glow}`
                            : `0 0 18px ${col.glow}40`,
                          minHeight: 200,
                        }}
                        whileHover={!disabled ? { y: -8, scale: 1.03 } : {}}
                        whileTap={!disabled ? { scale: 0.97 } : {}}
                        animate={num === 4 && !disabled ? {
                          boxShadow: [`0 0 20px ${col.glow}`, `0 0 50px ${col.glow}`, `0 0 20px ${col.glow}`],
                        } : {}}
                        transition={{ duration: 2, repeat: Infinity }}>
                        <GiftBoxSVG color={col} isOpening={isOpening} />
                        <p className="text-xs text-white/35 mt-3 tracking-wider"
                          style={{ fontFamily: "var(--font-inter)" }}>{BOX_LABELS[num - 1]}</p>
                        {num === 4 && (
                          <p className="text-[10px] text-yellow-400/60 mt-1 font-semibold animate-pulse">✦ Special ✦</p>
                        )}
                      </motion.button>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
