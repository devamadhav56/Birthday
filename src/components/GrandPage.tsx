"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PhotoGallery from "./PhotoGallery";
import TypewriterLetter from "./TypewriterLetter";
import ParticleField from "./ParticleField";

interface GrandPageProps { onClose: () => void; }

/* ══════════════════════════════════════════════════════════
   PARTICLE DISSOLVE — captures current video frame,
   breaks it into ~5000 coloured pixels that scatter & fade
══════════════════════════════════════════════════════════ */
interface Px {
  x: number; y: number;
  vx: number; vy: number;
  r: number; g: number; b: number;
  size: number;
  alpha: number;
  decay: number;
  wobble: number; wobbleAmp: number;
}

function ParticleDissolve({
  videoEl,
  onComplete,
}: {
  videoEl: HTMLVideoElement;
  onComplete: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pxRef     = useRef<Px[]>([]);
  const rafRef    = useRef<number>(0);
  const doneRef   = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width  = window.innerWidth;
    const H = canvas.height = window.innerHeight;

    /* ── 1. Capture current video frame ── */
    const vW = videoEl.videoWidth  || 1280;
    const vH = videoEl.videoHeight || 720;
    const offscreen = document.createElement("canvas");
    offscreen.width  = vW;
    offscreen.height = vH;
    const offCtx = offscreen.getContext("2d")!;
    offCtx.drawImage(videoEl, 0, 0, vW, vH);

    const imageData = offCtx.getImageData(0, 0, vW, vH).data;

    /* ── 2. Sample ~6000 particles from frame ── */
    const TARGET = 6000;
    const step   = Math.max(1, Math.floor((vW * vH) / TARGET));
    const scaleX = W / vW;
    const scaleY = H / vH;
    const cx     = W / 2;
    const cy     = H / 2;
    const particles: Px[] = [];

    for (let i = 0; i < vW * vH; i += step) {
      const px = i % vW;
      const py = Math.floor(i / vW);
      const di = i * 4;
      const r  = imageData[di];
      const g  = imageData[di + 1];
      const b  = imageData[di + 2];
      if (imageData[di + 3] < 10) continue; // skip transparent

      const sx = px * scaleX;
      const sy = py * scaleY;
      const dx = sx - cx;
      const dy = sy - cy;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const speed = Math.random() * 5 + 2.5;

      particles.push({
        x: sx, y: sy,
        vx: (dx / dist) * speed + (Math.random() - 0.5) * 4,
        vy: (dy / dist) * speed + (Math.random() - 0.5) * 4 - 1.5, // bias upward
        r, g, b,
        size: Math.random() * 3 + 1,
        alpha: 1,
        decay: Math.random() * 0.012 + 0.006, // ~1.5–3s lifetime
        wobble: Math.random() * Math.PI * 2,
        wobbleAmp: (Math.random() - 0.5) * 1.2,
      });
    }
    pxRef.current = particles;

    /* ── 3. Animate ── */
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16.67, 3);
      last = now;

      ctx.clearRect(0, 0, W, H);

      let alive = 0;
      pxRef.current.forEach((p) => {
        if (p.alpha <= 0) return;
        alive++;
        p.wobble += 0.04 * dt;
        p.vx     += Math.sin(p.wobble) * p.wobbleAmp * dt * 0.08;
        p.vy     += 0.06 * dt;           // gravity
        p.vx     *= 1 - 0.012 * dt;
        p.vy     *= 1 - 0.012 * dt;
        p.x      += p.vx * dt;
        p.y      += p.vy * dt;
        p.alpha   = Math.max(0, p.alpha - p.decay * dt);

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle   = `rgb(${p.r},${p.g},${p.b})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      });

      if (alive > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else if (!doneRef.current) {
        doneRef.current = true;
        onComplete();
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [videoEl, onComplete]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[310] pointer-events-none"
    />
  );
}

/* ══════════════════════════════════════════════════════════
   VIDEO INTRO
══════════════════════════════════════════════════════════ */
function VideoIntro({ onDone }: { onDone: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showSkip,    setShowSkip]    = useState(false);
  const [dissolving,  setDissolving]  = useState(false);
  const [videoHidden, setVideoHidden] = useState(false);
  const triggeredRef = useRef(false);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted  = true;
      videoRef.current.volume = 0;
    }
    const t = setTimeout(() => setShowSkip(true), 2000);
    return () => clearTimeout(t);
  }, []);

  const trigger = useCallback(() => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;
    videoRef.current?.pause();
    setDissolving(true);
    // Hide the underlying video slightly after dissolve starts
    setTimeout(() => setVideoHidden(true), 400);
  }, []);

  return (
    <>
      {/* Video layer */}
      <motion.div
        className="fixed inset-0 z-[300] bg-black"
        animate={{ opacity: videoHidden ? 0 : 1 }}
        transition={{ duration: 0.6 }}
      >
        <video
          ref={videoRef}
          src="/birthday-video.mp4"
          autoPlay muted playsInline
          onEnded={trigger}
          onVolumeChange={() => {
            if (videoRef.current) { videoRef.current.muted = true; videoRef.current.volume = 0; }
          }}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ pointerEvents: "none" }}
        />

        {/* Vignette */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse 80% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.7) 100%)" }} />

        {/* Top label */}
        <motion.div className="absolute top-8 inset-x-0 text-center pointer-events-none"
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}>
          <p className="text-xs uppercase tracking-[0.5em] text-white/40"
            style={{ fontFamily: "var(--font-inter)" }}>
            ✦ Your Grand Birthday Gift ✦
          </p>
        </motion.div>

        {/* Skip */}
        <AnimatePresence>
          {showSkip && !dissolving && (
            <motion.button
              className="absolute bottom-8 right-8 px-5 py-2 rounded-full text-xs font-semibold text-white/60 hover:text-white transition-colors"
              style={{
                border: "1px solid rgba(255,255,255,0.15)",
                background: "rgba(255,255,255,0.05)",
                backdropFilter: "blur(8px)",
                fontFamily: "var(--font-inter)",
                letterSpacing: "0.08em",
                zIndex: 10,
              }}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              whileHover={{ scale: 1.05, borderColor: "rgba(255,255,255,0.35)" }}
              whileTap={{ scale: 0.97 }}
              onClick={trigger}
            >
              Skip ›
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Particle dissolve overlay — mounts when triggered */}
      {dissolving && videoRef.current && (
        <ParticleDissolve
          videoEl={videoRef.current}
          onComplete={onDone}
        />
      )}
    </>
  );
}

/* ══════════════════════════════════════════════════════════
   GRAND PAGE
══════════════════════════════════════════════════════════ */
export default function GrandPage({ onClose }: GrandPageProps) {
  const [phase, setPhase] = useState<"video" | "gallery">("video");

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = "auto"; };
  }, []);

  useEffect(() => {
    if (phase === "gallery") document.body.style.overflow = "auto";
  }, [phase]);

  return (
    <motion.div
      className="fixed inset-0 z-[200]"
      style={{ background: "#060612" }}
      initial={{ clipPath: "circle(0% at 50% 50%)" }}
      animate={{ clipPath: "circle(150% at 50% 50%)" }}
      exit={{ clipPath: "circle(0% at 50% 50%)", opacity: 0 }}
      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Phase 1: Video + particle dissolve */}
      <AnimatePresence>
        {phase === "video" && (
          <VideoIntro key="video" onDone={() => setPhase("gallery")} />
        )}
      </AnimatePresence>

      {/* Phase 2: Gallery fades in after particles clear */}
      <AnimatePresence>
        {phase === "gallery" && (
          <motion.div key="gallery" className="relative overflow-y-auto" style={{ height: "100vh" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}>

            <ParticleField />
            <div className="fixed top-0 left-1/4 w-96 h-96 rounded-full bg-pink-500/5 blur-[120px] pointer-events-none z-0" />
            <div className="fixed bottom-0 right-1/4 w-96 h-96 rounded-full bg-amber-500/5 blur-[120px] pointer-events-none z-0" />

            <div className="relative z-10 pb-32">
              <motion.div className="text-center pt-28 pb-16 px-4"
                initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 1 }}>
                <p className="text-sm uppercase tracking-[0.5em] text-pink-300/50 mb-5"
                  style={{ fontFamily: "var(--font-inter)" }}>✦ Your Grand Birthday Gift ✦</p>
                <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold gradient-text text-glow leading-tight"
                  style={{ fontFamily: "var(--font-playfair)" }}>
                  For You,<br />Jasper.
                </h1>
                <p className="text-white/40 mt-6 text-base max-w-md mx-auto">
                  A collection of moments, frozen in time — because you deserve to see how beautiful you truly are.
                </p>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.8 }}>
                <PhotoGallery />
              </motion.div>

              <div className="max-w-2xl mx-auto px-6 mt-20">
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-pink-400/30 to-transparent" />
                  <span className="text-pink-300/50 text-xl">💌</span>
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-pink-400/30 to-transparent" />
                </div>
              </div>

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 0.8 }}>
                <div className="text-center mt-16 mb-4">
                  <p className="text-sm uppercase tracking-[0.4em] text-pink-300/40">A letter, just for you</p>
                </div>
                <TypewriterLetter />
              </motion.div>

              <motion.div className="text-center mt-10"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ delay: 1.2, duration: 0.8 }}>
                <button onClick={onClose}
                  className="text-white/30 hover:text-white/60 text-sm transition-colors duration-300 border border-white/10 hover:border-white/20 px-6 py-2.5 rounded-full"
                  style={{ fontFamily: "var(--font-inter)" }}>
                  ← Back to the beginning
                </button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
