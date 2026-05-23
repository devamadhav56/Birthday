"use client";

import { useEffect, useRef, useState } from "react";

const ALL_PHOTOS = [
  "/photos/jasper-31.jpg",
  "/photos/jasper-06.jpg",
  "/photos/jasper-04.jpg",
  "/photos/jasper-12.jpg",
  "/photos/jasper-15.jpg",
  "/photos/jasper-10.jpg",
  "/photos/jasper-34.jpg",
  "/photos/jasper-33.jpg",
  "/photos/jasper-35.jpg",
  "/photos/jasper-11.jpg",
  "/photos/jasper-01.jpg",
  "/photos/jasper-32.jpg",
  "/photos/jasper-36.jpg",
  "/photos/jasper-13.jpg",
  "/photos/jasper-16.jpg",
  "/photos/jasper-17.jpg",
];

interface Card {
  id: number;
  src: string;
  z: number;        // 0..RANGE (depth in tunnel)
  x: number;        // horizontal scatter -1..1
  y: number;        // vertical scatter -1..1
  rot: number;      // slight tilt
  imgIdx: number;
}

const RANGE = 2400;   // tunnel depth range
const COUNT = 14;     // simultaneous cards

function makeCard(i: number, imgIdx: number): Card {
  const spread = (i / COUNT) * RANGE;
  return {
    id: i,
    src: ALL_PHOTOS[imgIdx % ALL_PHOTOS.length],
    z: spread,
    x: (Math.random() - 0.5) * 0.7,
    y: (Math.random() - 0.5) * 0.4,
    rot: (Math.random() - 0.5) * 14,
    imgIdx,
  };
}

export default function FlyThroughTunnel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<Card[]>(
    Array.from({ length: COUNT }, (_, i) => makeCard(i, i))
  );
  const zOffsetRef = useRef(0);
  const rafRef = useRef<number>(0);
  const speedRef = useRef(2.2);
  const userScrollRef = useRef(0);
  const lastImgRef = useRef(COUNT);
  const [, forceRender] = useState(0);

  // Expose card state for render
  const visibleRef = useRef<Card[]>([]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      userScrollRef.current += e.deltaY * 0.4;
    };
    el.addEventListener("wheel", onWheel, { passive: false });

    let lastT = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastT) / 16.67, 3);
      lastT = now;

      // Auto-advance + user scroll
      const base = speedRef.current * dt;
      const userBoost = userScrollRef.current * 0.18;
      userScrollRef.current *= 0.88;
      const advance = base + userBoost;

      zOffsetRef.current += advance;

      // Update each card: subtract zOffset to get world-Z, recycle past cards
      cardsRef.current.forEach((card) => {
        const worldZ = card.z - zOffsetRef.current;
        if (worldZ < -300) {
          // Recycle: push to far end
          card.z += RANGE;
          card.imgIdx = lastImgRef.current++;
          card.src = ALL_PHOTOS[card.imgIdx % ALL_PHOTOS.length];
          card.x = (Math.random() - 0.5) * 0.7;
          card.y = (Math.random() - 0.5) * 0.4;
          card.rot = (Math.random() - 0.5) * 14;
        }
      });

      // Sort by worldZ descending (far → near)
      visibleRef.current = [...cardsRef.current].sort(
        (a, b) => (b.z - zOffsetRef.current) - (a.z - zOffsetRef.current)
      );

      frame++;
      if (frame % 2 === 0) forceRender((n) => n + 1); // 30fps state sync
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      el.removeEventListener("wheel", onWheel);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden select-none"
      style={{
        height: "80vh",
        background: "radial-gradient(ellipse at center, #0d0920 0%, #060612 70%)",
        perspective: "700px",
        perspectiveOrigin: "50% 48%",
        cursor: "default",
      }}
    >
      {/* Tunnel vignette rings */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 2 }}>
        <div className="absolute inset-0" style={{
          background: "radial-gradient(ellipse 55% 55% at 50% 48%, transparent 40%, rgba(6,6,18,0.85) 100%)",
        }} />
        <div className="absolute inset-0" style={{
          background: "linear-gradient(to bottom, rgba(6,6,18,0.6) 0%, transparent 18%, transparent 80%, rgba(6,6,18,0.9) 100%)",
        }} />
      </div>

      {/* 3D card stage */}
      <div className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
        {visibleRef.current.map((card) => {
          const worldZ = card.z - zOffsetRef.current;
          // Only show cards in front of camera
          if (worldZ > RANGE * 0.95 || worldZ < -200) return null;

          // Perspective scale: closer = bigger
          const near = 600;
          const scale = near / (near + Math.max(worldZ, 0.1));
          const opacity = worldZ < 0
            ? Math.max(0, 1 + worldZ / 200)
            : Math.min(1, (RANGE * 0.85 - worldZ) / (RANGE * 0.3));

          const w = 280;
          const h = 380;

          return (
            <div
              key={card.id}
              style={{
                position: "absolute",
                left: "50%",
                top: "48%",
                width: w,
                height: h,
                transform: `
                  translateX(calc(-50% + ${card.x * 340 * scale}px))
                  translateY(calc(-50% + ${card.y * 220 * scale}px))
                  translateZ(${-worldZ * 0.01}px)
                  scale(${scale})
                  rotate(${card.rot * (1 - scale * 0.5)}deg)
                `,
                opacity,
                borderRadius: 16,
                overflow: "hidden",
                boxShadow: `0 ${20 * scale}px ${60 * scale}px rgba(0,0,0,0.7), 0 0 ${30 * scale}px rgba(244,114,182,0.08)`,
                border: "1px solid rgba(255,255,255,0.08)",
                willChange: "transform, opacity",
                transition: "opacity 0.1s",
              }}
            >
              <img
                src={card.src}
                alt=""
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center top",
                  display: "block",
                  // counter-scale inner to prevent blurring
                  transform: `scale(${1 + (1 - scale) * 0.3})`,
                  transition: "transform 0.05s",
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Label */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 text-center pointer-events-none">
        <p className="text-white/30 text-xs uppercase tracking-[0.4em]">
          scroll to fly faster ↓
        </p>
      </div>
    </div>
  );
}
