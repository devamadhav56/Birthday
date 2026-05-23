"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export default function BoxCursor() {
  const mouseX = useMotionValue(-200);
  const mouseY = useMotionValue(-200);
  const isHovering = useRef(false);

  // Outer box — very smooth lag
  const x = useSpring(mouseX, { damping: 28, stiffness: 150, mass: 0.6 });
  const y = useSpring(mouseY, { damping: 28, stiffness: 150, mass: 0.6 });

  // Inner dot — snappier
  const dotX = useSpring(mouseX, { damping: 18, stiffness: 350, mass: 0.3 });
  const dotY = useSpring(mouseY, { damping: 18, stiffness: 350, mass: 0.3 });

  // Rotation based on velocity
  const rotateVal = useMotionValue(0);
  const rotate = useSpring(rotateVal, { damping: 30, stiffness: 120 });

  useEffect(() => {
    let px = -200, py = -200;

    const move = (e: MouseEvent) => {
      const dx = e.clientX - px;
      const dy = e.clientY - py;
      const speed = Math.sqrt(dx * dx + dy * dy);
      rotateVal.set(Math.min(speed * 1.5, 30));
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      px = e.clientX;
      py = e.clientY;
      setTimeout(() => rotateVal.set(0), 100);
    };

    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, [mouseX, mouseY, rotateVal]);

  return (
    <>
      {/* Outer trailing box */}
      <motion.div
        className="pointer-events-none fixed top-0 left-0 z-[99999]"
        style={{ x, y, translateX: "-50%", translateY: "-50%", rotate }}
      >
        <motion.div
          className="w-9 h-9 rounded-sm"
          style={{
            border: "1.5px solid rgba(244,114,182,0.6)",
            boxShadow: "0 0 12px rgba(244,114,182,0.25), inset 0 0 8px rgba(244,114,182,0.05)",
          }}
          animate={{
            borderColor: ["rgba(244,114,182,0.6)", "rgba(251,191,36,0.6)", "rgba(167,139,250,0.6)", "rgba(244,114,182,0.6)"],
          }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        />
      </motion.div>

      {/* Inner sharp dot */}
      <motion.div
        className="pointer-events-none fixed top-0 left-0 z-[99999]"
        style={{ x: dotX, y: dotY, translateX: "-50%", translateY: "-50%" }}
      >
        <motion.div
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: "#f9a8d4", boxShadow: "0 0 6px rgba(249,168,212,0.8)" }}
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    </>
  );
}
