"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// All 36 photos for the grand gallery
const GRAND_PHOTOS = Array.from({ length: 36 }, (_, i) => ({
  src: `/photos/jasper-${String(i + 1).padStart(2, "0")}.jpg`,
  alt: `Jasper — Photo ${i + 1}`,
}));

function TiltCard({ src, alt, onClick }: { src: string; alt: string; onClick: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(800px) rotateY(${x * 15}deg) rotateX(${-y * 15}deg) scale(1.04)`;
    el.style.boxShadow = `${-x * 20}px ${-y * 20}px 40px rgba(249,168,212,0.15)`;
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = "perspective(800px) rotateY(0deg) rotateX(0deg) scale(1)";
    el.style.boxShadow = "0 0 20px rgba(249,168,212,0.05)";
  };

  return (
    <motion.div
      ref={cardRef}
      className="relative overflow-hidden rounded-xl cursor-pointer"
      style={{
        transition: "transform 0.15s ease, box-shadow 0.15s ease",
        border: "1px solid rgba(249,168,212,0.15)",
      }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ borderColor: "rgba(249,168,212,0.4)" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
    >
      <img
        src={src}
        alt={alt}
        className="w-full h-56 sm:h-64 object-cover"
        style={{ objectPosition: "center top" }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
        <span className="text-white/80 text-sm">Click to expand</span>
      </div>
    </motion.div>
  );
}

function LightboxModal({ photo, onClose, onPrev, onNext }: {
  photo: { src: string; alt: string };
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <motion.div
      className="fixed inset-0 z-[300] flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.95)", cursor: "default" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      {/* Close */}
      <button
        className="absolute top-6 right-6 text-white/60 hover:text-white text-3xl z-10"
        onClick={onClose}
      >
        ✕
      </button>

      {/* Prev */}
      <button
        className="absolute left-4 sm:left-8 text-white/60 hover:text-white text-3xl z-10 p-3"
        onClick={(e) => { e.stopPropagation(); onPrev(); }}
      >
        ←
      </button>

      <motion.img
        key={photo.src}
        src={photo.src}
        alt={photo.alt}
        className="max-w-[90vw] max-h-[90vh] object-contain rounded-xl shadow-2xl"
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.85, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        onClick={(e) => e.stopPropagation()}
        style={{ boxShadow: "0 0 80px rgba(249,168,212,0.15)" }}
      />

      {/* Next */}
      <button
        className="absolute right-4 sm:right-8 text-white/60 hover:text-white text-3xl z-10 p-3"
        onClick={(e) => { e.stopPropagation(); onNext(); }}
      >
        →
      </button>
    </motion.div>
  );
}

export default function PhotoGallery() {
  const [selected, setSelected] = useState<number | null>(null);

  const openPhoto = (i: number) => setSelected(i);
  const closePhoto = () => setSelected(null);
  const prevPhoto = () => setSelected((i) => (i !== null ? (i - 1 + GRAND_PHOTOS.length) % GRAND_PHOTOS.length : 0));
  const nextPhoto = () => setSelected((i) => (i !== null ? (i + 1) % GRAND_PHOTOS.length : 0));

  return (
    <>
      <div className="columns-2 sm:columns-3 lg:columns-4 gap-4 space-y-4 px-4 max-w-7xl mx-auto">
        {GRAND_PHOTOS.map((photo, i) => (
          <div key={photo.src} className="break-inside-avoid mb-4">
            <TiltCard
              src={photo.src}
              alt={photo.alt}
              onClick={() => openPhoto(i)}
            />
          </div>
        ))}
      </div>

      <AnimatePresence>
        {selected !== null && (
          <LightboxModal
            photo={GRAND_PHOTOS[selected]}
            onClose={closePhoto}
            onPrev={prevPhoto}
            onNext={nextPhoto}
          />
        )}
      </AnimatePresence>
    </>
  );
}
