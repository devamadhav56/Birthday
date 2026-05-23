"use client";

import { useEffect, useRef, useState, useCallback } from "react";

/* ── Jasper's photos → slide content ── */
const SLIDES = [
  { name: "Simply Radiant",    img: "/photos/jasper-31.jpg" },
  { name: "Cherry Blossoms",   img: "/photos/jasper-06.jpg" },
  { name: "White Elegance",    img: "/photos/jasper-04.jpg" },
  { name: "Quiet Flow",        img: "/photos/jasper-12.jpg" },
  { name: "Golden Fields",     img: "/photos/jasper-15.jpg" },
  { name: "Winter Glow",       img: "/photos/jasper-10.jpg" },
  { name: "Serene Grace",      img: "/photos/jasper-34.jpg" },
  { name: "Soft Whisper",      img: "/photos/jasper-33.jpg" },
  { name: "Ethereal Light",    img: "/photos/jasper-35.jpg" },
];
const N = SLIDES.length;
const mod = (n: number) => ((n % N) + N) % N;

const CLIP_OPEN   = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";
const CLIP_CLOSED = "polygon(25% 30%, 75% 30%, 75% 70%, 25% 70%)";

/* Split text into animated spans */
function TitleSpans({
  text,
  dir,
  id,
}: {
  text: string;
  dir: "next" | "prev";
  id: number;
}) {
  return (
    <h1 key={id} className="anim-title absolute w-full text-center text-white font-bold"
      style={{ fontFamily: "var(--font-playfair)", fontSize: "clamp(2rem,5vw,4rem)", fontWeight: 500 }}>
      {text.split("").map((ch, i) => (
        <span
          key={i}
          className="inline-block"
          style={{
            animation: `titleIn 0.9s cubic-bezier(0.488,0.02,0.58,1) ${0.25 + i * 0.028}s both`,
            display: ch === " " ? "inline" : "inline-block",
          }}
        >
          {ch === " " ? "  " : ch}
        </span>
      ))}
    </h1>
  );
}

/* ── Card component ── */
function SlideCard({
  src, rotation, left, clipPath, scale, opacity, zIndex, onClick,
}: {
  src: string; rotation: number; left: string;
  clipPath: string; scale: number; opacity: number;
  zIndex: number; onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        position: "absolute",
        width: "30%",
        height: "70%",
        top: "50%",
        left,
        transform: `translate(-50%, -50%) rotateY(${rotation}deg) scale(${scale})`,
        transformStyle: "preserve-3d",
        clipPath,
        opacity,
        zIndex,
        cursor: onClick ? "pointer" : "default",
        overflow: "hidden",
        backgroundColor: "#000",
        transition: "all 1.1s cubic-bezier(0.488,0.02,0.58,1)",
        willChange: "transform, clip-path, opacity",
      }}
    >
      <div
        style={{
          position: "absolute", inset: 0,
          transform: `rotateY(${-rotation}deg) scale(1.5)`,
          transition: "transform 1.1s cubic-bezier(0.488,0.02,0.58,1)",
          willChange: "transform",
        }}
      >
        <img
          src={src}
          alt=""
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top", opacity: 0.75 }}
        />
      </div>
    </div>
  );
}

/* ── Main component ── */
export default function AnimSlider() {
  const [active, setActive] = useState(0);
  const [prevIdx, setPrevIdx] = useState(mod(-1));
  const [nextIdx, setNextIdx] = useState(mod(1));
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [titleId, setTitleId] = useState(0);
  const [animating, setAnimating] = useState(false);

  // Three visible card states
  const [cards, setCards] = useState({
    prev: { left: "15%", rotation: -90, clip: CLIP_CLOSED, scale: 1, opacity: 1, zIndex: 2 },
    active: { left: "50%", rotation: 0, clip: CLIP_OPEN, scale: 1, opacity: 1, zIndex: 3 },
    next: { left: "85%", rotation: 90, clip: CLIP_CLOSED, scale: 1, opacity: 1, zIndex: 2 },
  });

  const go = useCallback((direction: "next" | "prev") => {
    if (animating) return;
    setAnimating(true);
    setDir(direction);

    const newActive = mod(active + (direction === "next" ? 1 : -1));
    const newPrev   = mod(newActive - 1);
    const newNext   = mod(newActive + 1);

    // Animate out old arrangement, in new
    setActive(newActive);
    setPrevIdx(newPrev);
    setNextIdx(newNext);
    setTitleId((t) => t + 1);

    setTimeout(() => setAnimating(false), 1100);
  }, [active, animating]);

  // Keyboard
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go("next");
      if (e.key === "ArrowLeft")  go("prev");
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [go]);

  return (
    <div
      className="relative overflow-hidden select-none"
      style={{ width: "100%", height: "100vh", background: "#060612", perspective: "1200px" }}
    >
      <style>{`
        @keyframes titleIn {
          from { transform: translateY(50px); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
        @keyframes titleOut {
          from { transform: translateY(0);     opacity: 1; }
          to   { transform: translateY(-50px); opacity: 0; }
        }
        @keyframes panBg {
          0%,100% { transform: scale(1); }
          50%     { transform: scale(1.08); }
        }
      `}</style>

      {/* ── Background preview (active photo, blurred) ── */}
      <div
        key={active}
        style={{
          position: "absolute", inset: 0, zIndex: 0,
          backgroundImage: `url(${SLIDES[active].img})`,
          backgroundSize: "cover",
          backgroundPosition: "center top",
          opacity: 0.18,
          filter: "blur(4px) saturate(1.4)",
          animation: "panBg 18s ease-in-out infinite",
        }}
      />
      <div style={{
        position: "absolute", inset: 0, zIndex: 1,
        background: "linear-gradient(to bottom, rgba(6,6,18,0.3) 0%, transparent 30%, transparent 70%, rgba(6,6,18,0.8) 100%)",
      }} />

      {/* ── 3 Slide cards ── */}
      <div style={{ position: "absolute", inset: 0, zIndex: 2, transformStyle: "preserve-3d" }}>
        {/* PREV */}
        <SlideCard
          src={SLIDES[prevIdx].img}
          left="15%" rotation={-90}
          clipPath={CLIP_CLOSED} scale={1} opacity={1} zIndex={2}
          onClick={() => go("prev")}
        />
        {/* ACTIVE */}
        <SlideCard
          src={SLIDES[active].img}
          left="50%" rotation={0}
          clipPath={CLIP_OPEN} scale={1} opacity={1} zIndex={3}
        />
        {/* NEXT */}
        <SlideCard
          src={SLIDES[nextIdx].img}
          left="85%" rotation={90}
          clipPath={CLIP_CLOSED} scale={1} opacity={1} zIndex={2}
          onClick={() => go("next")}
        />
      </div>

      {/* ── Slide title ── */}
      <div style={{
        position: "absolute", zIndex: 10,
        top: "50%", left: "50%",
        transform: "translate(-50%, -50%)",
        width: "50%",
        height: 60,
        overflow: "hidden",
        textAlign: "center",
        clipPath: CLIP_OPEN,
        pointerEvents: "none",
      }}>
        <TitleSpans text={SLIDES[active].name} dir={dir} id={titleId} />
      </div>

      {/* ── Counter ── */}
      <div style={{
        position: "absolute", bottom: "2.5em", left: "50%",
        transform: "translateX(-50%)", zIndex: 10,
        display: "flex", gap: "1em",
        color: "#fff", fontSize: 13, fontWeight: 500,
        fontFamily: "var(--font-inter)", letterSpacing: "0.1em",
      }}>
        <span style={{ opacity: 0.6 }}>{String(active + 1).padStart(2, "0")}</span>
        <span style={{ opacity: 0.3 }}>/</span>
        <span style={{ opacity: 0.3 }}>{String(N).padStart(2, "0")}</span>
      </div>

      {/* ── Slide name list (left bottom) ── */}
      <div style={{
        position: "absolute", left: "2.5em", bottom: "2.5em",
        zIndex: 10, display: "flex", flexDirection: "column", gap: 4,
      }}>
        {SLIDES.map((s, i) => (
          <button
            key={i}
            onClick={() => {
              if (i === active || animating) return;
              setDir(i > active ? "next" : "prev");
              setActive(i);
              setPrevIdx(mod(i - 1));
              setNextIdx(mod(i + 1));
              setTitleId((t) => t + 1);
              setAnimating(true);
              setTimeout(() => setAnimating(false), 1100);
            }}
            style={{
              background: "none", border: "none", cursor: "pointer",
              fontSize: 11, fontWeight: 500, letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: i === active ? "#fff" : "rgba(255,255,255,0.3)",
              transition: "color 0.5s",
              textAlign: "left",
              padding: 0,
              fontFamily: "var(--font-inter)",
            }}
          >
            {s.name}
          </button>
        ))}
      </div>

      {/* ── Left/right click zones ── */}
      <button
        onClick={() => go("prev")}
        style={{
          position: "absolute", left: 0, top: 0, width: "20%", height: "100%",
          zIndex: 5, background: "transparent", border: "none", cursor: "w-resize",
        }}
      />
      <button
        onClick={() => go("next")}
        style={{
          position: "absolute", right: 0, top: 0, width: "20%", height: "100%",
          zIndex: 5, background: "transparent", border: "none", cursor: "e-resize",
        }}
      />

      {/* ── Footer right ── */}
      <div style={{
        position: "absolute", right: "2em", bottom: "2em", zIndex: 10,
        fontSize: 11, color: "rgba(255,255,255,0.25)",
        textTransform: "uppercase", letterSpacing: "0.15em",
        fontFamily: "var(--font-inter)",
      }}>
        ✦ For Jasper
      </div>
    </div>
  );
}
