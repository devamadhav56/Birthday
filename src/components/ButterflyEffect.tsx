"use client";

import { useEffect, useRef } from "react";

interface Butterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  wingPhase: number;
  wingSpeed: number;
  size: number;
  r: number; g: number; b: number;
  life: number;
  decay: number;
  turnRate: number;
  angle: number;
}

const PALETTES: [number, number, number][] = [
  [249, 168, 212],   // pink
  [251, 191, 36],    // gold
  [196, 181, 253],   // lavender
  [253, 164, 175],   // rose
  [167, 139, 250],   // violet
  [255, 220, 180],   // peach
  [255, 255, 255],   // white
];

function spawn(cx: number, cy: number): Butterfly {
  const angle = Math.random() * Math.PI * 2;
  const speed = Math.random() * 2.5 + 1;
  const [r, g, b] = PALETTES[Math.floor(Math.random() * PALETTES.length)];
  return {
    x: cx + (Math.random() - 0.5) * 60,
    y: cy + (Math.random() - 0.5) * 60,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    wingPhase: Math.random() * Math.PI * 2,
    wingSpeed: Math.random() * 0.22 + 0.12,
    size: Math.random() * 18 + 14,         // 14–32px — large enough to see
    r, g, b,
    life: 1,
    decay: Math.random() * 0.005 + 0.003,  // lasts ~3–6 seconds
    turnRate: (Math.random() - 0.5) * 0.05,
    angle,
  };
}

function drawOne(ctx: CanvasRenderingContext2D, b: Butterfly) {
  const { x, y, size, wingPhase, angle, life, r, g, b: blue } = b;

  // Wing flap: 0 = fully open, 1 = fully closed
  const flap = Math.abs(Math.sin(wingPhase));
  const ws = size;            // wing spread
  const wh = size * 0.7 * flap + size * 0.15;  // wing height (changes with flap)

  const alpha = life > 0.25 ? life : life / 0.25;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + Math.PI / 2);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

  // ─ Left upper wing ─
  ctx.beginPath();
  ctx.ellipse(-ws * 0.5, -wh * 0.15, ws * 0.55, wh * 0.75, -0.35, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(${r},${g},${blue},0.82)`;
  ctx.fill();

  // ─ Right upper wing ─
  ctx.beginPath();
  ctx.ellipse(ws * 0.5, -wh * 0.15, ws * 0.55, wh * 0.75, 0.35, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(${r},${g},${blue},0.82)`;
  ctx.fill();

  // ─ Left lower wing (smaller) ─
  ctx.beginPath();
  ctx.ellipse(-ws * 0.4, wh * 0.45, ws * 0.38, wh * 0.5, -0.2, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(${r},${g},${blue},0.6)`;
  ctx.fill();

  // ─ Right lower wing ─
  ctx.beginPath();
  ctx.ellipse(ws * 0.4, wh * 0.45, ws * 0.38, wh * 0.5, 0.2, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(${r},${g},${blue},0.6)`;
  ctx.fill();

  // ─ Wing shimmer highlight ─
  ctx.beginPath();
  ctx.ellipse(-ws * 0.5, -wh * 0.25, ws * 0.22, wh * 0.3, -0.3, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255,255,255,0.18)`;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(ws * 0.5, -wh * 0.25, ws * 0.22, wh * 0.3, 0.3, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255,255,255,0.18)`;
  ctx.fill();

  // ─ Body ─
  ctx.beginPath();
  ctx.ellipse(0, 0, 2.5, size * 0.6, 0, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(${r},${g},${blue},0.9)`;
  ctx.fill();

  // ─ Antennae ─
  ctx.strokeStyle = `rgba(${r},${g},${blue},0.5)`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.5);
  ctx.quadraticCurveTo(-ws * 0.4, -size * 0.9, -ws * 0.35, -size * 1.1);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.5);
  ctx.quadraticCurveTo(ws * 0.4, -size * 0.9, ws * 0.35, -size * 1.1);
  ctx.stroke();

  ctx.restore();
}

interface Props {
  active: boolean;
  originRef?: React.RefObject<HTMLDivElement | null>;
}

export default function ButterflyEffect({ active, originRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const butterflies = useRef<Butterfly[]>([]);
  const rafRef = useRef<number>(0);
  const spawnTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const spawnInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  // Boot render loop once, always running
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      butterflies.current = butterflies.current.filter((b) => b.life > 0);

      butterflies.current.forEach((b) => {
        // Curve flight
        b.angle += b.turnRate;
        b.vy -= 0.012; // gentle float upward
        b.vx += Math.cos(b.angle) * 0.04;
        b.vy += Math.sin(b.angle) * 0.04;
        b.vx *= 0.985;
        b.vy *= 0.985;
        b.x += b.vx;
        b.y += b.vy;
        b.wingPhase += b.wingSpeed;
        b.life -= b.decay;
        drawOne(ctx, b);
      });

      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  // Spawn burst when active flips true
  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    // Default to screen center; use ref if available
    let cx = canvas.width / 2;
    let cy = canvas.height / 2;
    if (originRef?.current) {
      const rect = originRef.current.getBoundingClientRect();
      cx = rect.left + rect.width / 2;
      cy = rect.top + rect.height / 2;
    }

    // Immediate burst of 40
    for (let i = 0; i < 40; i++) butterflies.current.push(spawn(cx, cy));

    // Trickle 60 more over 3 s
    let count = 0;
    spawnInterval.current = setInterval(() => {
      for (let i = 0; i < 5; i++) butterflies.current.push(spawn(cx, cy));
      count += 5;
      if (count >= 60) clearInterval(spawnInterval.current!);
    }, 200);

    return () => {
      if (spawnInterval.current) clearInterval(spawnInterval.current);
    };
  }, [active, originRef]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 9999,
      }}
    />
  );
}
