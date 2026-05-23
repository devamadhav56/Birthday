"use client";

import { useEffect, useMemo, useState } from "react";

type Grid = { rows: number; cols: number };

const DEFAULT_GRIDS: Record<string, Grid> = {
  "6x4": { rows: 4, cols: 6 },
  "8x8": { rows: 8, cols: 8 },
  "8x3": { rows: 3, cols: 8 },
  "4x6": { rows: 6, cols: 4 },
  "3x8": { rows: 8, cols: 3 },
};

type PredefinedGridKey = keyof typeof DEFAULT_GRIDS;

interface PixelImageProps {
  src: string;
  grid?: PredefinedGridKey;
  customGrid?: Grid;
  grayscaleAnimation?: boolean;
  pixelFadeInDuration?: number;
  maxAnimationDelay?: number;
  colorRevealDelay?: number;
  className?: string;
}

export default function PixelImage({
  src,
  grid = "6x4",
  grayscaleAnimation = true,
  pixelFadeInDuration = 1000,
  maxAnimationDelay = 1200,
  colorRevealDelay = 1300,
  customGrid,
  className = "",
}: PixelImageProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [showColor, setShowColor] = useState(false);

  const { rows, cols } = useMemo(() => {
    const isValid = (g?: Grid) =>
      g &&
      Number.isInteger(g.rows) && Number.isInteger(g.cols) &&
      g.rows >= 1 && g.cols >= 1 &&
      g.rows <= 16 && g.cols <= 16;
    return isValid(customGrid) ? customGrid! : DEFAULT_GRIDS[grid];
  }, [customGrid, grid]);

  useEffect(() => {
    // Small delay so entering animation is visible
    const t1 = setTimeout(() => setIsVisible(true), 80);
    const t2 = setTimeout(() => setShowColor(true), colorRevealDelay);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [colorRevealDelay]);

  const pieces = useMemo(() => {
    return Array.from({ length: rows * cols }, (_, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const clipPath = `polygon(
        ${col * (100 / cols)}% ${row * (100 / rows)}%,
        ${(col + 1) * (100 / cols)}% ${row * (100 / rows)}%,
        ${(col + 1) * (100 / cols)}% ${(row + 1) * (100 / rows)}%,
        ${col * (100 / cols)}% ${(row + 1) * (100 / rows)}%
      )`;
      return { clipPath, delay: Math.random() * maxAnimationDelay };
    });
  }, [rows, cols, maxAnimationDelay]);

  return (
    <div
      className={`relative select-none ${className}`}
      style={{ width: "100%", height: "100%" }}
    >
      {pieces.map((piece, i) => (
        <div
          key={i}
          className="absolute inset-0 transition-all ease-out"
          style={{
            clipPath: piece.clipPath,
            opacity: isVisible ? 1 : 0,
            transitionDelay: `${piece.delay}ms`,
            transitionDuration: `${pixelFadeInDuration}ms`,
          }}
        >
          <img
            src={src}
            alt={`pixel ${i}`}
            draggable={false}
            className="w-full h-full object-cover object-top rounded-2xl"
            style={{
              filter: grayscaleAnimation && !showColor ? "grayscale(100%)" : "grayscale(0%)",
              transition: grayscaleAnimation
                ? `filter ${pixelFadeInDuration}ms cubic-bezier(0.4,0,0.2,1) ${piece.delay}ms`
                : "none",
            }}
          />
        </div>
      ))}
    </div>
  );
}
