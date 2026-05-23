"use client";

import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import Navbar from "./Navbar";
import CreativeCoding from "./CreativeCoding";

/* ── Particle class (inside effect to avoid hoisting issues) ── */
function initParticles(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  mouse: { x: number | null; y: number | null; radius: number }
) {
  interface P {
    x: number; y: number;
    dx: number; dy: number;
    size: number; color: string;
    draw(): void; update(): void;
  }

  const particles: P[] = [];

  function makeParticle(x: number, y: number, dx: number, dy: number, size: number): P {
    return {
      x, y, dx, dy, size,
      color: "rgba(191,128,255,0.85)",
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.fill();
      },
      update() {
        if (this.x > canvas.width  || this.x < 0) this.dx = -this.dx;
        if (this.y > canvas.height || this.y < 0) this.dy = -this.dy;
        if (mouse.x !== null && mouse.y !== null) {
          const mdx = mouse.x - this.x, mdy = mouse.y - this.y;
          const dist = Math.sqrt(mdx * mdx + mdy * mdy);
          if (dist < mouse.radius + this.size) {
            const force = (mouse.radius - dist) / mouse.radius;
            this.x -= (mdx / dist) * force * 5;
            this.y -= (mdy / dist) * force * 5;
          }
        }
        this.x += this.dx;
        this.y += this.dy;
        this.draw();
      },
    };
  }

  function populate() {
    particles.length = 0;
    const n = (canvas.height * canvas.width) / 9000;
    for (let i = 0; i < n; i++) {
      const sz = Math.random() * 2 + 1;
      const x  = Math.random() * (canvas.width  - sz * 4) + sz * 2;
      const y  = Math.random() * (canvas.height - sz * 4) + sz * 2;
      const dx = (Math.random() * 0.4) - 0.2;
      const dy = (Math.random() * 0.4) - 0.2;
      particles.push(makeParticle(x, y, dx, dy, sz));
    }
  }

  function connect() {
    const threshSq = (canvas.width / 7) * (canvas.height / 7);
    for (let a = 0; a < particles.length; a++) {
      for (let b = a + 1; b < particles.length; b++) {
        const distSq =
          (particles[a].x - particles[b].x) ** 2 +
          (particles[a].y - particles[b].y) ** 2;
        if (distSq < threshSq) {
          const opacity = 1 - distSq / 20000;
          // Glow lines near mouse
          const mdx = particles[a].x - (mouse.x ?? 0);
          const mdy = particles[a].y - (mouse.y ?? 0);
          const nearMouse = mouse.x !== null && Math.sqrt(mdx*mdx + mdy*mdy) < mouse.radius;
          ctx.strokeStyle = nearMouse
            ? `rgba(255,200,255,${opacity * 0.9})`
            : `rgba(200,130,255,${opacity * 0.55})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particles[a].x, particles[a].y);
          ctx.lineTo(particles[b].x, particles[b].y);
          ctx.stroke();
        }
      }
    }
  }

  return { particles, populate, connect };
}

/* ── Fade-up variant ── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.18 + 0.4, duration: 0.9, ease: "easeOut" as const },
  }),
};

/* ── Component ── */
export default function HeroSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mouse = { x: null as number | null, y: null as number | null, radius: 200 };
    let rafId: number;

    const { particles, populate, connect } = initParticles(canvas, ctx, mouse);

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
      populate();
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      // Dark bg fill — matches site theme
      ctx.fillStyle = "rgba(6,6,18,0.96)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => p.update());
      connect();
    };

    const onMove  = (e: MouseEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const onLeave = ()              => { mouse.x = null;      mouse.y = null; };

    window.addEventListener("resize",    resize);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseout",  onLeave);
    resize();
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize",    resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseout",  onLeave);
    };
  }, []);

  return (
    <div>
      {/* ── Hero screen ── */}
      <div className="relative h-screen w-full flex flex-col items-center justify-center overflow-hidden">

        {/* Particle canvas — full-screen background */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

        {/* Fixed navbar on top */}
        <div className="absolute inset-x-0 top-0 z-20">
          <Navbar />
        </div>

        {/* Radial vignette so edges fade to dark */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse 70% 65% at 50% 50%, transparent 30%, rgba(6,6,18,0.85) 100%)" }}
        />

        {/* ── Text content ── */}
        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">

          {/* Badge */}
          <motion.div
            custom={0} variants={fadeUp} initial="hidden" animate="visible"
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6"
            style={{
              background: "rgba(168,85,247,0.12)",
              border: "1px solid rgba(168,85,247,0.25)",
              backdropFilter: "blur(8px)",
            }}
          >
            <span className="text-base">🌹</span>
            <span className="text-sm font-medium text-purple-200"
              style={{ fontFamily: "var(--font-inter)" }}>
              A Birthday Surprise · Just For You
            </span>
          </motion.div>

          {/* Main headline */}
          <motion.h1
            custom={1} variants={fadeUp} initial="hidden" animate="visible"
            className="font-bold tracking-tight leading-[1.05] mb-6"
            style={{ fontFamily: "var(--font-playfair)", fontSize: "clamp(3rem,9vw,7.5rem)" }}
          >
            <span style={{
              background: "linear-gradient(135deg, #ffffff 0%, #e0c3fc 40%, #f9a8d4 70%, #fcd34d 100%)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
            }}>
              Happy Birthday,
            </span>
            <br />
            <span style={{
              background: "linear-gradient(135deg, #f9a8d4 0%, #fbbf24 50%, #f472b6 100%)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
            }}>
              Jasper!
            </span>
          </motion.h1>

          {/* Sub text */}
          <motion.p
            custom={2} variants={fadeUp} initial="hidden" animate="visible"
            className="text-white/50 mb-10 mx-auto"
            style={{
              fontFamily: "var(--font-inter)",
              fontSize: "clamp(1rem,2vw,1.2rem)",
              maxWidth: 520,
              lineHeight: 1.7,
            }}
          >
            You make every ordinary moment feel like something out of a dream.
            Scroll down — there&apos;s something waiting for you. 🎁
          </motion.p>

          {/* CTAs */}
          <motion.div
            custom={3} variants={fadeUp} initial="hidden" animate="visible"
            className="flex flex-col sm:flex-row items-center gap-4 justify-center"
          >
            <a
              href="#gift-boxes"
              className="flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-black text-sm transition-all duration-300 hover:scale-105 hover:shadow-2xl"
              style={{
                background: "linear-gradient(135deg, #f9a8d4, #fbbf24)",
                boxShadow: "0 0 30px rgba(249,168,212,0.3)",
                fontFamily: "var(--font-inter)",
              }}
            >
              Open Your Gift 🎁
            </a>
            <a
              href="#gallery"
              className="flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-white/80 text-sm transition-all duration-300 hover:text-white hover:border-white/30"
              style={{
                border: "1px solid rgba(255,255,255,0.15)",
                background: "rgba(255,255,255,0.05)",
                backdropFilter: "blur(8px)",
                fontFamily: "var(--font-inter)",
              }}
            >
              View Gallery ↓
            </a>
          </motion.div>
        </div>

        {/* Scroll hint */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 2.2, duration: 1 }}
        >
          <motion.div
            className="w-px h-12 bg-gradient-to-b from-transparent via-pink-400/60 to-transparent"
            animate={{ scaleY: [0.5, 1, 0.5], opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <p className="text-white/20 text-[10px] uppercase tracking-widest"
            style={{ fontFamily: "var(--font-inter)" }}>scroll</p>
        </motion.div>
      </div>

      {/* Creative coding rose section (below hero) */}
      <CreativeCoding />
    </div>
  );
}
