"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Confetti piece
interface Piece {
  id: number; x: number; y: number; rot: number;
  size: number; color: string; delay: number; dur: number; shape: "rect" | "circle" | "squiggle";
}

const CONFETTI_COLORS = [
  "#ffffff","#ffe066","#ff6eb4","#7ecfff","#b8f5b0","#ffd6a5","#c9b1ff",
];

function mkPieces(n: number): Piece[] {
  return Array.from({ length: n }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    rot: Math.random() * 360,
    size: Math.random() * 10 + 6,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    delay: Math.random() * 4,
    dur: Math.random() * 3 + 3,
    shape: (["rect","rect","circle","squiggle"] as const)[Math.floor(Math.random() * 4)],
  }));
}

function ConfettiPiece({ p }: { p: Piece }) {
  const base = { position: "absolute" as const, left: `${p.x}%`, top: `${p.y}%` };
  if (p.shape === "circle") return (
    <motion.div style={{ ...base, width: p.size * 0.7, height: p.size * 0.7, borderRadius: "50%", background: p.color }}
      animate={{ y: [0, 18, -8, 12, 0], rotate: [p.rot, p.rot + 180, p.rot + 360] }}
      transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: "easeInOut" }} />
  );
  if (p.shape === "squiggle") return (
    <motion.div style={{ ...base, width: p.size * 1.8, height: p.size * 0.4, borderRadius: p.size, background: "none",
      border: `2px solid ${p.color}`, transform: `rotate(${p.rot}deg)` }}
      animate={{ y: [0, 14, -6, 10, 0], x: [0, 5, -3, 0], rotate: [p.rot, p.rot + 120, p.rot + 240, p.rot + 360] }}
      transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: "easeInOut" }} />
  );
  return (
    <motion.div style={{ ...base, width: p.size, height: p.size * 0.45, borderRadius: 2, background: p.color,
      transform: `rotate(${p.rot}deg)` }}
      animate={{ y: [0, 16, -5, 12, 0], rotate: [p.rot, p.rot + 200, p.rot + 360] }}
      transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: "easeInOut" }} />
  );
}

export default function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"loading" | "done">("loading");
  const [pieces] = useState(() => mkPieces(55));
  const ivRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let cur = 0;
    ivRef.current = setInterval(() => {
      cur = Math.min(cur + Math.random() * 3.5 + 1, 100);
      setProgress(Math.floor(cur));
      if (cur >= 100) {
        clearInterval(ivRef.current!);
        setTimeout(() => { setPhase("done"); setTimeout(onComplete, 650); }, 400);
      }
    }, 55);
    return () => { if (ivRef.current) clearInterval(ivRef.current); };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <motion.div
          key="psst"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden"
          style={{ background: "#2aaecc" }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Confetti */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {pieces.map((p) => <ConfettiPiece key={p.id} p={p} />)}
          </div>

          {/* Card content */}
          <div className="relative z-10 flex flex-col items-center gap-4 text-center px-8 max-w-sm">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="text-white/90 italic"
              style={{ fontFamily: "var(--font-dancing)", fontSize: "clamp(3rem,10vw,5.5rem)", lineHeight: 1 }}
            >
              psst...
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.7 }}
              className="text-white font-black uppercase tracking-widest"
              style={{ fontSize: "clamp(0.85rem,2.5vw,1.1rem)", letterSpacing: "0.18em" }}
            >
              we&apos;re planning a surprise!
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              className="text-white/80"
              style={{ fontSize: "0.85rem", fontFamily: "var(--font-inter)" }}
            >
              something special is waiting for you →
            </motion.p>

            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1, duration: 0.6, type: "spring", stiffness: 200 }}
              className="text-5xl mt-2"
              style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.2))" }}
            >
              🎁
            </motion.div>

            {/* Loading bar */}
            <motion.div
              className="w-full mt-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
            >
              <div className="w-full h-0.5 rounded-full bg-white/20 overflow-hidden">
                <div className="h-full rounded-full bg-white transition-all duration-100"
                  style={{ width: `${progress}%` }} />
              </div>
              <p className="text-white/50 text-xs mt-1.5 text-right"
                style={{ fontFamily: "var(--font-inter)" }}>{progress}%</p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
