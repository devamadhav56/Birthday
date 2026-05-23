"use client";

import { useEffect, useRef, useState } from "react";

const FONT_FAMILY = "var(--font-playfair), Georgia, serif";

const BIRTHDAY_ITEMS = [
  "Happy Birthday",
  "Jasper",
  "You Are Magic",
  "Another Year",
  "Of Being Incredible",
  "Happy Birthday",
  "Jasper",
  "You Light Up Every Room",
];

interface PerspectiveMarqueeProps {
  items?: string[];
  fontSize?: number;
  color?: string;
  fontWeight?: number;
  pixelsPerFrame?: number;
  rotateY?: number;
  rotateX?: number;
  perspective?: number;
  fadeColor?: string;
  background?: string;
  speed?: number;
  className?: string;
  height?: string;
}

export default function PerspectiveMarquee({
  items = BIRTHDAY_ITEMS,
  fontSize = 72,
  color = "#fafafa",
  fontWeight = 700,
  pixelsPerFrame = 1.5,
  rotateY = -28,
  rotateX = 8,
  perspective = 1200,
  fadeColor = "#060612",
  background = "transparent",
  speed = 1,
  className,
  height = "260px",
}: PerspectiveMarqueeProps) {
  const frameRef = useRef(0);
  const animRef = useRef<number>(0);
  const [offset, setOffset] = useState(0);

  const itemPadding = fontSize * 0.9;
  const approxItemWidth = items.reduce(
    (acc, item) => acc + item.length * fontSize * 0.6 + itemPadding,
    0
  );

  useEffect(() => {
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16.67, 3); // cap at 3x speed
      last = now;
      frameRef.current += dt * speed;
      setOffset(-((frameRef.current * pixelsPerFrame) % approxItemWidth));
      animRef.current = requestAnimationFrame(tick);
    };

    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current);
  }, [speed, pixelsPerFrame, approxItemWidth]);

  const rendered = [...items, ...items, ...items];
  const viewportWidth = typeof window !== "undefined" ? window.innerWidth : 1280;

  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height,
        background,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        perspective: `${perspective}px`,
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        <div
          style={{
            display: "flex",
            whiteSpace: "nowrap",
            transform: `translateX(${offset}px)`,
          }}
        >
          {rendered.map((item, i) => {
            const itemCenter =
              i * (approxItemWidth / items.length) +
              approxItemWidth / items.length / 2 +
              offset;
            const norm = (itemCenter - viewportWidth / 2) / (viewportWidth / 2);
            const distance = Math.min(1, Math.abs(norm));
            const blurPx = distance * 5;
            const opacity = 1 - distance * 0.4;
            const isJasper = item === "Jasper";

            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  fontFamily: FONT_FAMILY,
                  fontSize,
                  fontWeight,
                  paddingRight: itemPadding,
                  filter: `blur(${blurPx}px)`,
                  opacity,
                  letterSpacing: "-0.02em",
                  ...(isJasper
                    ? {
                        background: "linear-gradient(135deg, #f9a8d4, #fcd34d, #f9a8d4)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                      }
                    : { color }),
                }}
              >
                {item}
              </span>
            );
          })}
        </div>
      </div>

      {/* Side fades */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `linear-gradient(90deg, ${fadeColor} 0%, transparent 18%, transparent 82%, ${fadeColor} 100%)`,
        }}
      />
      {/* Top/bottom fades */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `linear-gradient(180deg, ${fadeColor} 0%, transparent 25%, transparent 75%, ${fadeColor} 100%)`,
        }}
      />
    </div>
  );
}
