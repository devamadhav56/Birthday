"use client";

import { motion } from "framer-motion";

export default function Navbar() {
  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 left-0 right-0 z-20"
      style={{
        backgroundColor: "rgba(6, 6, 18, 0.4)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(249, 168, 212, 0.08)",
        borderRadius: "0 0 0.75rem 0.75rem",
      }}
    >
      <div className="container mx-auto px-4 py-4 md:px-6 lg:px-8 flex items-center justify-between">
        <div className="flex items-center gap-8">
          {/* Logo */}
          <span
            className="gradient-text font-bold text-lg tracking-tight"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            🎂 Jasper
          </span>

          <div className="hidden md:flex items-center gap-6">
            {["The Surprise", "Gallery", "Gift Boxes", "Grand Reveal"].map((item) => (
              <a
                key={item}
                href="#"
                className="text-white/50 hover:text-white/90 text-sm transition-colors duration-200"
              >
                {item}
              </a>
            ))}
          </div>
        </div>

        <a
          href="#gift-boxes"
          className="border border-pink-400/40 text-pink-200 px-5 py-2 rounded-full text-sm hover:bg-pink-400/10 transition-all duration-300"
        >
          Open Your Gift ✨
        </a>
      </div>
    </motion.nav>
  );
}
