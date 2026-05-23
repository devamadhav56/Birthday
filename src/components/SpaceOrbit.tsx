"use client";

import { useEffect, useRef, useState } from "react";

// ── ✏️  SWAP this path for any of Jasper's photos ────────────────────
const CENTER_PHOTO = "/photos/jasper-02.jpg";
// ─────────────────────────────────────────────────────────────────────

interface Particle {
  color: string; radius: number; x: number; y: number;
  ring: number; move: number; random: number;
}

function parseRGB(css: string): number[] | null {
  css = css.trim();
  if (css[0] === "#") {
    let h = css.slice(1);
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)];
  }
  const m = css.match(/rgba?\(([^)]+)\)/);
  if (m) { const p = m[1].split(",").map((s)=>parseFloat(s.trim())); return [p[0],p[1],p[2]]; }
  return null;
}

export default function SpaceOrbit() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef   = useRef<number | null>(null);
  const [particleColor] = useState("rgba(249,168,212,0.75)"); // pink-gold stars

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particleCount = 420;
    let ratio = window.innerHeight < 400 ? 0.6 : 1;

    const state = {
      particles: [] as Particle[],
      r: 120,
      counter: 0,
    };

    const setupCanvas = () => {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      ctx.setTransform(ratio, 0, 0, -ratio, canvas.width / 2, canvas.height / 2);
    };
    setupCanvas();

    const createParticle = (): Particle => ({
      color: particleColor,
      radius: Math.random() * 5,
      x: Math.cos(Math.random() * 7 + Math.PI) * state.r,
      y: Math.sin(Math.random() * 7 + Math.PI) * state.r,
      ring: Math.random() * state.r * 3,
      move: (Math.random() * 4 + 1) / 500,
      random: Math.random() * 7,
    });

    for (let i = 0; i < particleCount; i++) state.particles.push(createParticle());

    const loop = () => {
      ctx.clearRect(-canvas.width, -canvas.height, canvas.width * 2, canvas.height * 2);
      if (state.counter < state.particles.length) state.counter++;

      for (let i = 0; i < state.counter; i++) {
        const p = state.particles[i];

        // Move inward
        p.ring = Math.max(p.ring - 1, state.r);
        p.random += p.move;
        p.x = Math.cos(p.random + Math.PI) * p.ring;
        p.y = Math.sin(p.random + Math.PI) * p.ring;

        // Twinkle
        if (p.radius < 0.8) { p.ring = Math.random() * state.r * 3; p.radius = Math.random() * 5; }
        p.radius *= 0.994;

        // Draw with subtle glow for inner particles
        const proximity = state.r / Math.max(p.ring, 1);
        ctx.beginPath();
        ctx.fillStyle = p.color;
        if (proximity > 0.7) {
          ctx.shadowColor = "#f9a8d4";
          ctx.shadowBlur  = proximity * 8;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animRef.current = requestAnimationFrame(loop);
    };
    animRef.current = requestAnimationFrame(loop);

    const onResize = () => {
      ratio = window.innerHeight < 400 ? 0.6 : 1;
      setupCanvas();
    };
    window.addEventListener("resize", onResize);
    return () => { window.removeEventListener("resize", onResize); if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [particleColor]);

  // Responsive photo size — matches the orbit radius (120 canvas units * ratio * 2)
  const photoSize = 220; // px — sits just inside the innermost orbit ring

  return (
    <section
      className="relative overflow-hidden"
      style={{ height: "100vh", background: "#060612" }}
    >
      {/* Label */}
      <div className="absolute top-8 inset-x-0 text-center z-10 pointer-events-none">
        <p className="text-xs uppercase tracking-[0.5em] text-pink-300/30"
          style={{ fontFamily: "var(--font-inter)" }}>
          ✦ the universe revolves around you ✦
        </p>
      </div>

      {/* Canvas — fills section */}
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute", inset: 0,
          width: "100%", height: "100%",
          display: "block",
          background: "transparent",
          pointerEvents: "none",
        }}
      />

      {/* Center photo — orbiting origin */}
      <div
        className="absolute"
        style={{
          top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          width: photoSize, height: photoSize,
          zIndex: 5,
        }}
      >
        {/* Outer glow rings */}
        <div style={{
          position: "absolute", inset: -12, borderRadius: "50%",
          border: "1px solid rgba(249,168,212,0.15)",
          animation: "spin 20s linear infinite",
        }} />
        <div style={{
          position: "absolute", inset: -6, borderRadius: "50%",
          border: "1px solid rgba(251,191,36,0.1)",
          animation: "spin 14s linear infinite reverse",
        }} />

        {/* Photo circle */}
        <div style={{
          width: photoSize, height: photoSize,
          borderRadius: "50%",
          overflow: "hidden",
          border: "3px solid rgba(249,168,212,0.4)",
          boxShadow: "0 0 40px rgba(244,114,182,0.3), 0 0 80px rgba(244,114,182,0.12), inset 0 0 20px rgba(0,0,0,0.3)",
          position: "relative",
        }}>
          <img
            src={CENTER_PHOTO}
            alt="Jasper"
            style={{
              width: "100%", height: "100%",
              objectFit: "cover",
              objectPosition: "center top",
            }}
          />
          {/* Vignette overlay */}
          <div style={{
            position: "absolute", inset: 0, borderRadius: "50%",
            background: "radial-gradient(circle, transparent 60%, rgba(6,6,18,0.4) 100%)",
          }} />
        </div>

        {/* Name tag below photo */}
        <div style={{ position: "absolute", bottom: -36, left: "50%", transform: "translateX(-50%)", whiteSpace: "nowrap", textAlign: "center" }}>
          <p style={{
            fontFamily: "var(--font-dancing)", fontSize: "1.1rem", fontWeight: 600,
            background: "linear-gradient(135deg,#f9a8d4,#fcd34d)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
          }}>Jasper ✦</p>
        </div>
      </div>

      {/* Spin keyframe */}
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>

      {/* Bottom hint */}
      <div className="absolute bottom-6 inset-x-0 text-center z-10 pointer-events-none">
        <p className="text-white/15 text-[10px] uppercase tracking-[0.4em]"
          style={{ fontFamily: "var(--font-inter)" }}>
          420 stars · all for you
        </p>
      </div>
    </section>
  );
}
