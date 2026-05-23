"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ════════════════════════════════════════════════════════════
   PETAL DRAWING  (shared by both canvases)
════════════════════════════════════════════════════════════ */
function drawPetal(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  size: number, angle: number,
  color: string, alpha: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo( size * 0.6, -size * 0.3,  size * 0.8, size * 0.8, 0, size);
  ctx.bezierCurveTo(-size * 0.8,  size * 0.8, -size * 0.6, -size * 0.3, 0, 0);
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 6;
  ctx.fill();
  ctx.restore();
}

const PETAL_COLORS = [
  "#e8102a","#c8001a","#ff4060","#d4005c",
  "#ff80a0","#ff6090","#ff2050","#f0004a",
  "#ff9ab0","#ffc0cb","#ff3070",
];

/* ════════════════════════════════════════════════════════════
   ROSE  (bloom + stem + leaves)
════════════════════════════════════════════════════════════ */
function drawRose(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  progress: number, baseSize: number
) {
  const layers = [
    { count: 5,  r: baseSize * 0.18, colors: ["#e8102a","#c8001a"], ps: baseSize * 0.32 },
    { count: 7,  r: baseSize * 0.32, colors: ["#d4001e","#b0001a"], ps: baseSize * 0.28 },
    { count: 9,  r: baseSize * 0.46, colors: ["#c00018","#9a0014"], ps: baseSize * 0.26 },
    { count: 11, r: baseSize * 0.58, colors: ["#a80010","#880010"], ps: baseSize * 0.22 },
  ];
  layers.forEach((layer, li) => {
    const lp = Math.max(0, Math.min(1, (progress - li * 0.18) / 0.4));
    if (lp <= 0) return;
    for (let i = 0; i < layer.count; i++) {
      const a = (i / layer.count) * Math.PI * 2 + li * 0.3;
      drawPetal(ctx,
        cx + Math.cos(a) * layer.r * lp,
        cy + Math.sin(a) * layer.r * lp,
        layer.ps * lp, a + Math.PI / 2, layer.colors[i % 2], lp * 0.9
      );
    }
  });
  const bp = Math.max(0, Math.min(1, progress * 2));
  ctx.save();
  ctx.globalAlpha = bp;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseSize * 0.14);
  g.addColorStop(0, "#ff2040"); g.addColorStop(1, "#8b0010");
  ctx.beginPath(); ctx.arc(cx, cy, baseSize * 0.12 * bp, 0, Math.PI * 2);
  ctx.fillStyle = g; ctx.shadowColor = "#ff2040"; ctx.shadowBlur = 12; ctx.fill();
  ctx.restore();
}

function drawStem(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number, bottomY: number, progress: number, scale: number
) {
  const sp = Math.min(1, progress * 1.6);
  const curBottom = bottomY - (bottomY - cy) * sp;
  ctx.save();
  ctx.strokeStyle = "#2d6a2d"; ctx.lineWidth = 3 * scale;
  ctx.lineCap = "round"; ctx.shadowColor = "#2d6a2d"; ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.moveTo(cx, bottomY);
  ctx.quadraticCurveTo(cx + 18 * scale, (bottomY + curBottom) / 2, cx, curBottom);
  ctx.stroke();
  if (sp > 0.4) {
    const lp = Math.min(1, (sp - 0.4) / 0.4);
    const ly = bottomY - (bottomY - cy) * 0.45;
    [[cx, ly, -28, -8, -36, 10, 0, 18, "#3a8a3a"],
     [cx, ly - 30 * scale, 26, -6, 32, 12, 0, 16, "#2d7a2d"]].forEach(([x, y, c1x, c1y, c2x, c2y, ex, ey, col], i) => {
      ctx.save();
      ctx.translate(x as number, y as number);
      ctx.globalAlpha = lp * (i === 1 ? 0.8 : 1);
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(
        (c1x as number) * scale * lp, (c1y as number) * scale,
        (c2x as number) * scale * lp, (c2y as number) * scale,
        0, (ey as number) * scale * lp
      );
      ctx.fillStyle = col as string; ctx.shadowColor = col as string; ctx.shadowBlur = 6; ctx.fill();
      ctx.restore();
    });
  }
  ctx.restore();
}

/* ════════════════════════════════════════════════════════════
   BURST PETAL  (for fullscreen explosion)
════════════════════════════════════════════════════════════ */
interface BurstPetal {
  x: number; y: number;
  vx: number; vy: number;
  rot: number; rotV: number;
  size: number; alpha: number;
  color: string;
  wobble: number; wobbleAmp: number;
}

function spawnBurst(originX: number, originY: number, count: number): BurstPetal[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = (Math.random() * Math.PI * 2);
    const speed = Math.random() * 900 + 200;        // px/s — fast explosion
    return {
      x: originX + (Math.random() - 0.5) * 30,
      y: originY + (Math.random() - 0.5) * 30,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - Math.random() * 300, // bias upward
      rot: Math.random() * Math.PI * 2,
      rotV: (Math.random() - 0.5) * 12,
      size: Math.random() * 22 + 8,
      alpha: 1,
      color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
      wobble: Math.random() * Math.PI * 2,
      wobbleAmp: (Math.random() - 0.5) * 120,
    };
  });
}

/* ════════════════════════════════════════════════════════════
   FALLING PETAL  (gentle, within rose canvas)
════════════════════════════════════════════════════════════ */
interface FallingPetal {
  x: number; y: number; vx: number; vy: number;
  rot: number; rotV: number; size: number; alpha: number; color: string;
}

/* ════════════════════════════════════════════════════════════
   COMPONENT
════════════════════════════════════════════════════════════ */
export default function CreativeCoding() {
  const canvasRef      = useRef<HTMLCanvasElement>(null);
  const burstCanvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef    = useRef(0);
  const petalsRef      = useRef<FallingPetal[]>([]);
  const burstRef       = useRef<BurstPetal[]>([]);
  const burstRafRef    = useRef<number>(0);
  const rafRef         = useRef<number>(0);
  const [textVisible, setTextVisible]   = useState(false);
  const [showHint,    setShowHint]      = useState(false);
  const [hintDone,    setHintDone]      = useState(false);
  const [ripples,     setRipples]       = useState<{ id: number; x: number; y: number }[]>([]);
  const rippleId = useRef(0);

  /* ── Rose canvas render loop ── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0, H = 0;
    const resize = () => { W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let last = performance.now();
    let spawnTimer = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, W, H);

      progressRef.current = Math.min(1, progressRef.current + dt * 0.28);
      const p = progressRef.current;
      const scale = Math.min(W, H) / 500;
      const cx = W / 2, cy = H * 0.42, bottomY = H * 0.88;
      const roseSize = 90 * scale;

      drawStem(ctx, cx, cy, bottomY, p, scale);
      drawRose(ctx, cx, cy, p, roseSize);

      // Gentle falling petals
      if (p > 0.7) {
        spawnTimer += dt;
        if (spawnTimer > 0.18) {
          spawnTimer = 0;
          petalsRef.current.push({
            x: cx + (Math.random() - 0.5) * roseSize * 1.8,
            y: cy - roseSize * 0.3,
            vx: (Math.random() - 0.5) * 60,
            vy: -(Math.random() * 40 + 20),
            rot: Math.random() * Math.PI * 2,
            rotV: (Math.random() - 0.5) * 4,
            size: (Math.random() * 8 + 6) * scale,
            alpha: 1,
            color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
          });
        }
      }
      petalsRef.current = petalsRef.current.filter((fp) => fp.alpha > 0.01);
      petalsRef.current.forEach((fp) => {
        fp.vy += 40 * dt; fp.vx *= 1 - dt * 0.8;
        fp.x += fp.vx * dt; fp.y += fp.vy * dt; fp.rot += fp.rotV * dt;
        if (fp.y > H + 30) { fp.alpha = 0; return; }
        fp.alpha = Math.max(0, fp.alpha - dt * 0.18);
        drawPetal(ctx, fp.x, fp.y, fp.size, fp.rot, fp.color, fp.alpha * 0.7);
      });

      // Ground sparkles
      if (p > 0.15) {
        for (let i = 0; i < 5; i++) {
          ctx.save();
          ctx.globalAlpha = (Math.random() * 0.4 + 0.1) * Math.min(1, (p - 0.15) * 4);
          ctx.fillStyle = "#3a8a3a";
          ctx.beginPath();
          ctx.arc(cx + (Math.random() - 0.5) * 20 * scale, bottomY + (Math.random() * 4 - 2) * scale, Math.random() * 2 * scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Glow halo
      if (p > 0.5) {
        const ha = Math.min(1, (p - 0.5) * 3) * 0.25;
        const hg = ctx.createRadialGradient(cx, cy, 0, cx, cy, roseSize * 1.6);
        hg.addColorStop(0, `rgba(255,32,64,${ha})`); hg.addColorStop(1, "rgba(255,32,64,0)");
        ctx.save(); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(cx, cy, roseSize * 1.6, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }

      if (p > 0.65 && !textVisible) setTextVisible(true);
      if (p > 0.9  && !showHint)   setShowHint(true);

      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(rafRef.current); ro.disconnect(); };
  }, [textVisible, showHint]);

  /* ── Burst canvas render loop ── */
  useEffect(() => {
    const canvas = burstCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);

    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      burstRef.current = burstRef.current.filter((p) => p.alpha > 0.01);

      burstRef.current.forEach((p) => {
        // Physics
        p.vy  += 500 * dt;                  // gravity
        p.wobble += dt * 3;
        p.vx  += Math.sin(p.wobble) * p.wobbleAmp * dt;
        p.vx  *= 1 - dt * 0.6;
        p.vy  *= 1 - dt * 0.25;
        p.x   += p.vx * dt;
        p.y   += p.vy * dt;
        p.rot += p.rotV * dt;
        // Fade — lasts about 4s
        p.alpha = Math.max(0, p.alpha - dt * 0.22);
        if (p.y > canvas.height + 60 || p.x < -100 || p.x > canvas.width + 100) { p.alpha = 0; return; }
        drawPetal(ctx, p.x, p.y, p.size, p.rot, p.color, p.alpha);
      });

      burstRafRef.current = requestAnimationFrame(tick);
    };
    burstRafRef.current = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(burstRafRef.current); window.removeEventListener("resize", resize); };
  }, []);

  /* ── Click handler on rose canvas ── */
  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (progressRef.current < 0.5) return;   // only when rose is visible

    // Origin = click position in viewport coordinates
    const rect = (e.target as HTMLCanvasElement).getBoundingClientRect();
    const ox = rect.left + rect.width / 2;    // always burst from rose center
    const oy = rect.top  + rect.height * 0.42;

    // Add ripple at click point for visual feedback
    const id = rippleId.current++;
    setRipples((r) => [...r, { id, x: e.clientX, y: e.clientY }]);
    setTimeout(() => setRipples((r) => r.filter((rp) => rp.id !== id)), 900);

    // Spawn burst petals
    burstRef.current.push(...spawnBurst(ox, oy, 180));

    if (!hintDone) setHintDone(true);
  };

  return (
    <div className="relative w-full overflow-visible" style={{ background: "#060612", minHeight: "70vh" }}>

      {/* Fullscreen burst canvas — fixed, covers entire page */}
      <canvas
        ref={burstCanvasRef}
        style={{ position: "fixed", inset: 0, zIndex: 9998, pointerEvents: "none" }}
      />

      {/* Click ripples */}
      {ripples.map((rp) => (
        <motion.div
          key={rp.id}
          style={{ position: "fixed", left: rp.x, top: rp.y, zIndex: 9999, pointerEvents: "none", translateX: "-50%", translateY: "-50%" }}
          initial={{ scale: 0, opacity: 0.8 }}
          animate={{ scale: 4, opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-12 h-12 rounded-full border-2 border-red-400"
        />
      ))}

      {/* Ambient bg glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full"
          style={{ background: "radial-gradient(ellipse, rgba(200,0,26,0.1) 0%, transparent 70%)", filter: "blur(40px)" }} />
      </div>

      {/* Rose canvas */}
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        className="w-full"
        style={{ height: "60vh", display: "block", cursor: progressRef.current > 0.5 ? "pointer" : "default" }}
      />

      {/* Text overlay */}
      <motion.div
        className="absolute inset-x-0 top-6 flex flex-col items-center gap-2 text-center px-4 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: textVisible ? 1 : 0 }}
        transition={{ duration: 1.2 }}
      >
        <motion.p className="text-xs uppercase tracking-[0.5em] text-red-400/60"
          initial={{ y: -10 }} animate={{ y: 0 }} transition={{ delay: 0.2, duration: 0.8 }}
          style={{ fontFamily: "var(--font-inter)" }}>
          🌹 with love, always 🌹
        </motion.p>

        <motion.h2 className="font-bold leading-tight"
          style={{ fontFamily: "var(--font-playfair)", fontSize: "clamp(2rem,5vw,3.5rem)" }}
          initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 1, ease: [0.22, 1, 0.36, 1] }}>
          <span style={{ background: "linear-gradient(135deg,#f9a8d4,#fcd34d,#fda4af)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
            Happy Birthday,
          </span><br />
          <span style={{ background: "linear-gradient(135deg,#fbbf24,#f59e0b,#fda4af)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
            Jasper!
          </span>
        </motion.h2>

        <motion.p className="text-white/40 text-sm"
          style={{ fontFamily: "var(--font-dancing)", fontSize: "1.15rem" }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 1 }}>
          every moment with you blooms like this rose 🌹
        </motion.p>
      </motion.div>

      {/* Click hint — pulses above rose, disappears after first click */}
      <AnimatePresence>
        {showHint && !hintDone && (
          <motion.div
            className="absolute inset-x-0 pointer-events-none flex flex-col items-center gap-1"
            style={{ bottom: "14%" }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: [0, 1, 1, 0.6], y: [10, 0, 0, -4] }}
            exit={{ opacity: 0, y: -10, scale: 0.8 }}
            transition={{ duration: 2, repeat: Infinity, repeatType: "loop" }}
          >
            <span className="text-2xl">👆</span>
            <p className="text-white/50 text-xs uppercase tracking-widest" style={{ fontFamily: "var(--font-inter)" }}>
              tap the rose
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Code watermark */}
      <motion.div className="absolute bottom-4 right-6 text-right pointer-events-none"
        initial={{ opacity: 0 }} animate={{ opacity: textVisible ? 1 : 0 }}
        transition={{ delay: 1.5, duration: 1 }}>
        <p className="text-white/15 text-[10px] font-mono tracking-wider leading-relaxed">
          {"// coded with love"}<br />
          {"for (let moment in life) {"}<br />
          {"  celebrate(Jasper);"}<br />
          {"}"}
        </p>
      </motion.div>
    </div>
  );
}
