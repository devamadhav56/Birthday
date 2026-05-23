"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const LETTER = `Dear Jasper,

Some people enter your life and everything just… shifts. The air feels different. Ordinary moments suddenly carry a new kind of weight — a quiet, warm glow that wasn't there before.

You are that person.

Today is your day, and I want you to know that every time you laugh, every time your eyes light up, every time you simply exist in a room — you make the world a more beautiful place without even trying.

The way you carry yourself — with grace through sunflower fields, with elegance in a white saree, with your head gently tilted toward the sky, as if you're always listening for something only you can hear — it's the kind of thing that photographs try, and usually fail, to fully capture.

You deserve every beautiful thing. Every kind word. Every soft morning. Every moment of joy that finds its way to your door.

Thank you for being exactly, perfectly, irreplaceably you.

Happy Birthday, Jasper.

May this year hold more magic than you can imagine, more laughter than you thought possible, and more love than your heart already carries.

With love, always.`;

export default function TypewriterLetter() {
  const [displayed, setDisplayed] = useState("");
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const indexRef = useRef(0);
  const rafRef = useRef<number>(0);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) setStarted(true);
      },
      { threshold: 0.2 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;

    let lastTime = performance.now();
    const CHARS_PER_MS = 0.06; // ~60 chars/sec

    const tick = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;
      const charsToAdd = Math.floor(dt * CHARS_PER_MS);

      if (charsToAdd > 0) {
        indexRef.current = Math.min(indexRef.current + charsToAdd, LETTER.length);
        setDisplayed(LETTER.slice(0, indexRef.current));

        if (indexRef.current >= LETTER.length) {
          setDone(true);
          return;
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [started]);

  const lines = displayed.split("\n");

  return (
    <section ref={sectionRef} className="relative max-w-2xl mx-auto px-6 py-20">
      {/* Ambient glow behind letter */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 rounded-3xl bg-pink-500/3 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: started ? 1 : 0 }}
        transition={{ duration: 0.5 }}
        className="relative"
      >
        {/* Letter paper */}
        <div
          className="rounded-2xl p-8 sm:p-12"
          style={{
            background: "linear-gradient(135deg, rgba(20,10,40,0.8) 0%, rgba(15,8,30,0.9) 100%)",
            border: "1px solid rgba(249,168,212,0.12)",
            boxShadow: "0 0 60px rgba(249,168,212,0.05), inset 0 1px 0 rgba(255,255,255,0.05)",
          }}
        >
          <div
            className="text-base sm:text-lg leading-8 text-white/80 min-h-[200px]"
            style={{ fontFamily: "var(--font-inter)", whiteSpace: "pre-wrap" }}
          >
            {lines.map((line, i) => {
              const isSignature = line.startsWith("Happy Birthday") || line.startsWith("With love") || line.startsWith("May this");
              const isEmpty = line === "";
              return (
                <span key={i}>
                  {isEmpty ? (
                    <br />
                  ) : isSignature ? (
                    <span
                      className="gradient-text font-semibold"
                      style={{ fontFamily: "var(--font-playfair)" }}
                    >
                      {line}
                    </span>
                  ) : i === 0 ? (
                    <span
                      className="gradient-text-gold font-bold text-xl"
                      style={{ fontFamily: "var(--font-playfair)" }}
                    >
                      {line}
                    </span>
                  ) : (
                    <span>{line}</span>
                  )}
                  {i < lines.length - 1 && line !== "" && <br />}
                </span>
              );
            })}

            {/* Blinking cursor */}
            {!done && (
              <motion.span
                className="inline-block w-0.5 h-4 bg-pink-400 ml-0.5 align-middle"
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 0.8, repeat: Infinity }}
              />
            )}
          </div>

          {done && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="mt-8 text-center text-2xl"
            >
              💕 🌸 ✨
            </motion.div>
          )}
        </div>
      </motion.div>
    </section>
  );
}
