"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ── Inline SVG cat (cute line-art, similar to Etsy listing style) ── */
function CatSVG({ mood }: { mood: "normal" | "sad" }) {
  return (
    <svg viewBox="0 0 120 140" className="w-32 h-36 sm:w-40 sm:h-44" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Body */}
      <ellipse cx="60" cy="105" rx="28" ry="30" fill="white" stroke="#2a2a2a" strokeWidth="2.2"/>
      {/* Head */}
      <ellipse cx="60" cy="62" rx="30" ry="28" fill="white" stroke="#2a2a2a" strokeWidth="2.2"/>
      {/* Left ear */}
      <polygon points="36,44 30,22 50,38" fill="white" stroke="#2a2a2a" strokeWidth="2" strokeLinejoin="round"/>
      <polygon points="38,42 33,26 47,38" fill="#ffb7c5" stroke="none"/>
      {/* Right ear */}
      <polygon points="84,44 90,22 70,38" fill="white" stroke="#2a2a2a" strokeWidth="2" strokeLinejoin="round"/>
      <polygon points="82,42 87,26 73,38" fill="#ffb7c5" stroke="none"/>
      {/* Eyes */}
      {mood === "normal" ? (
        <>
          <ellipse cx="48" cy="62" rx="5" ry="5.5" fill="#2a2a2a"/>
          <ellipse cx="72" cy="62" rx="5" ry="5.5" fill="#2a2a2a"/>
          <ellipse cx="50" cy="60" rx="1.5" ry="2" fill="white"/>
          <ellipse cx="74" cy="60" rx="1.5" ry="2" fill="white"/>
        </>
      ) : (
        <>
          {/* Sad eyes — curved down */}
          <path d="M44 65 Q48 59 52 65" stroke="#2a2a2a" strokeWidth="2.5" strokeLinecap="round"/>
          <path d="M68 65 Q72 59 76 65" stroke="#2a2a2a" strokeWidth="2.5" strokeLinecap="round"/>
        </>
      )}
      {/* Nose */}
      <ellipse cx="60" cy="69" rx="2.5" ry="2" fill="#ffb7c5"/>
      {/* Mouth */}
      {mood === "normal"
        ? <path d="M55 73 Q60 78 65 73" stroke="#2a2a2a" strokeWidth="1.8" strokeLinecap="round"/>
        : <path d="M55 76 Q60 71 65 76" stroke="#2a2a2a" strokeWidth="1.8" strokeLinecap="round"/>
      }
      {/* Whiskers left */}
      <line x1="28" y1="68" x2="50" y2="70" stroke="#2a2a2a" strokeWidth="1" strokeLinecap="round"/>
      <line x1="28" y1="73" x2="50" y2="72" stroke="#2a2a2a" strokeWidth="1" strokeLinecap="round"/>
      {/* Whiskers right */}
      <line x1="92" y1="68" x2="70" y2="70" stroke="#2a2a2a" strokeWidth="1" strokeLinecap="round"/>
      <line x1="92" y1="73" x2="70" y2="72" stroke="#2a2a2a" strokeWidth="1" strokeLinecap="round"/>
      {/* Raised paw */}
      <path d="M78 95 Q92 80 88 68" stroke="#2a2a2a" strokeWidth="2.2" strokeLinecap="round" fill="none"/>
      <ellipse cx="88" cy="65" rx="7" ry="6" fill="white" stroke="#2a2a2a" strokeWidth="2"/>
      {/* Paw toes */}
      <ellipse cx="84" cy="61" rx="2.2" ry="1.8" fill="white" stroke="#2a2a2a" strokeWidth="1.2"/>
      <ellipse cx="88" cy="59" rx="2.2" ry="1.8" fill="white" stroke="#2a2a2a" strokeWidth="1.2"/>
      <ellipse cx="92" cy="61" rx="2.2" ry="1.8" fill="white" stroke="#2a2a2a" strokeWidth="1.2"/>
      {/* Other arm */}
      <path d="M42 100 Q32 112 36 120" stroke="#2a2a2a" strokeWidth="2.2" strokeLinecap="round" fill="none"/>
      <ellipse cx="36" cy="123" rx="6" ry="5" fill="white" stroke="#2a2a2a" strokeWidth="2"/>
      {/* Tail */}
      <path d="M82 128 Q100 118 96 100" stroke="#2a2a2a" strokeWidth="2.2" strokeLinecap="round" fill="none"/>
      {/* Cheeks */}
      <ellipse cx="44" cy="73" rx="5" ry="3" fill="#ffb7c5" opacity="0.5"/>
      <ellipse cx="76" cy="73" rx="5" ry="3" fill="#ffb7c5" opacity="0.5"/>
    </svg>
  );
}

/* ── Left flower cluster (dark red peonies) ── */
function LeftFlowers() {
  return (
    <svg viewBox="0 0 160 300" className="absolute left-0 bottom-0 w-28 sm:w-36 md:w-44" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Stem */}
      <path d="M80 290 Q72 240 65 190 Q60 140 70 100" stroke="#4a7c3f" strokeWidth="3" strokeLinecap="round"/>
      <path d="M80 290 Q90 250 95 200 Q100 160 88 120" stroke="#4a7c3f" strokeWidth="2.5" strokeLinecap="round"/>
      {/* Leaves */}
      <path d="M70 200 Q45 185 40 160 Q60 170 70 200" fill="#5a8f4a" stroke="#4a7c3f" strokeWidth="1.5"/>
      <path d="M90 230 Q115 215 118 190 Q98 202 90 230" fill="#5a8f4a" stroke="#4a7c3f" strokeWidth="1.5"/>
      <path d="M68 160 Q42 148 38 120 Q60 135 68 160" fill="#5a8f4a" stroke="#4a7c3f" strokeWidth="1.5"/>
      {/* Main flower 1 (dark red) */}
      <ellipse cx="70" cy="95" rx="22" ry="20" fill="#8b1a1a"/>
      <ellipse cx="70" cy="95" rx="16" ry="15" fill="#a52020"/>
      <ellipse cx="70" cy="95" rx="10" ry="9" fill="#c02828"/>
      <ellipse cx="70" cy="95" rx="5" ry="5" fill="#e03030"/>
      {/* Petals */}
      {[0,45,90,135,180,225,270,315].map((a, i) => (
        <ellipse key={i} cx={70 + Math.cos(a * Math.PI/180) * 20} cy={95 + Math.sin(a * Math.PI/180) * 20}
          rx="9" ry="6" fill="#8b1a1a" stroke="#6b0f0f" strokeWidth="0.8"
          transform={`rotate(${a},${70 + Math.cos(a * Math.PI/180) * 20},${95 + Math.sin(a * Math.PI/180) * 20})`}/>
      ))}
      {/* Flower 2 (smaller) */}
      <ellipse cx="92" cy="118" rx="16" ry="14" fill="#8b1a1a"/>
      <ellipse cx="92" cy="118" rx="10" ry="9" fill="#b02424"/>
      <ellipse cx="92" cy="118" rx="5" ry="5" fill="#d03030"/>
      {[0,60,120,180,240,300].map((a, i) => (
        <ellipse key={i} cx={92 + Math.cos(a * Math.PI/180) * 14} cy={118 + Math.sin(a * Math.PI/180) * 14}
          rx="7" ry="5" fill="#8b1a1a" stroke="#6b0f0f" strokeWidth="0.8"
          transform={`rotate(${a},${92 + Math.cos(a * Math.PI/180) * 14},${118 + Math.sin(a * Math.PI/180) * 14})`}/>
      ))}
      {/* Bud */}
      <path d="M64 188 Q70 172 76 188" fill="#8b1a1a" stroke="#6b0f0f" strokeWidth="1"/>
      <path d="M66 188 Q70 178 74 188" fill="#c02828"/>
    </svg>
  );
}

/* ── Right flower cluster (pink blush) ── */
function RightFlowers() {
  return (
    <svg viewBox="0 0 160 300" className="absolute right-0 bottom-0 w-28 sm:w-36 md:w-44" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M80 290 Q88 240 95 190 Q100 140 90 100" stroke="#4a7c3f" strokeWidth="3" strokeLinecap="round"/>
      <path d="M80 290 Q70 250 65 200 Q60 160 72 120" stroke="#4a7c3f" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M90 200 Q115 185 120 160 Q100 170 90 200" fill="#5a8f4a" stroke="#4a7c3f" strokeWidth="1.5"/>
      <path d="M70 230 Q45 215 42 190 Q62 202 70 230" fill="#5a8f4a" stroke="#4a7c3f" strokeWidth="1.5"/>
      <path d="M92 160 Q118 148 122 120 Q100 135 92 160" fill="#5a8f4a" stroke="#4a7c3f" strokeWidth="1.5"/>
      {/* Main pink flower */}
      <ellipse cx="90" cy="95" rx="22" ry="20" fill="#d4837a"/>
      <ellipse cx="90" cy="95" rx="16" ry="15" fill="#e8a0a0"/>
      <ellipse cx="90" cy="95" rx="10" ry="9" fill="#f0b8b0"/>
      <ellipse cx="90" cy="95" rx="5" ry="5" fill="#ffd0cc"/>
      {[0,45,90,135,180,225,270,315].map((a, i) => (
        <ellipse key={i} cx={90 + Math.cos(a * Math.PI/180) * 20} cy={95 + Math.sin(a * Math.PI/180) * 20}
          rx="9" ry="6" fill="#d4837a" stroke="#c07070" strokeWidth="0.8"
          transform={`rotate(${a},${90 + Math.cos(a * Math.PI/180) * 20},${95 + Math.sin(a * Math.PI/180) * 20})`}/>
      ))}
      {/* Second flower */}
      <ellipse cx="68" cy="118" rx="16" ry="14" fill="#e8a0a0"/>
      <ellipse cx="68" cy="118" rx="10" ry="9" fill="#f0b8b0"/>
      <ellipse cx="68" cy="118" rx="5" ry="5" fill="#ffd0cc"/>
      {[0,60,120,180,240,300].map((a, i) => (
        <ellipse key={i} cx={68 + Math.cos(a * Math.PI/180) * 14} cy={118 + Math.sin(a * Math.PI/180) * 14}
          rx="7" ry="5" fill="#e8a0a0" stroke="#c07070" strokeWidth="0.8"
          transform={`rotate(${a},${68 + Math.cos(a * Math.PI/180) * 14},${118 + Math.sin(a * Math.PI/180) * 14})`}/>
      ))}
      <path d="M84 188 Q90 172 96 188" fill="#d4837a" stroke="#c07070" strokeWidth="1"/>
      <path d="M86 188 Q90 178 94 188" fill="#e8a0a0"/>
    </svg>
  );
}

export default function CatGreeting({ onYes }: { onYes: () => void }) {
  const [mood, setMood] = useState<"normal" | "sad">("normal");
  const [noCount, setNoCount] = useState(0);
  const [blink, setBlink] = useState(true);
  const [showHeart, setShowHeart] = useState(true);

  // Cursor blink
  useEffect(() => {
    const t = setInterval(() => setBlink((b) => !b), 600);
    return () => clearInterval(t);
  }, []);

  const noMessages = [
    "Are you sure? 🥺",
    "But... it's really special! 😿",
    "Okay fine... 😾",
    "Last chance! I promise it's good!",
  ];

  const handleNo = () => {
    const next = noCount + 1;
    setNoCount(next);
    setMood("sad");
    setShowHeart(false);
    if (next >= 4) {
      // After enough nos, redirect anyway with funny message
      setTimeout(onYes, 800);
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-[90] flex items-center justify-center overflow-hidden"
      style={{ background: "#f5ede0" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.6 }}
    >
      {/* Decorative corner dots */}
      {[[10,8],[90,8],[10,92],[90,92]].map(([x,y],i)=>(
        <div key={i} className="absolute w-2 h-2 rounded-full bg-[#d4a89a]/40"
          style={{ left:`${x}%`, top:`${y}%` }}/>
      ))}

      <LeftFlowers />
      <RightFlowers />

      <div className="relative z-10 flex flex-col items-center gap-5 px-8 text-center max-w-sm">
        {/* Floating heart above cat */}
        <AnimatePresence>
          {showHeart && (
            <motion.div
              className="text-xl"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              exit={{ opacity: 0, y: -20 }}
            >
              🩷
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cat */}
        <motion.div
          animate={mood === "sad" ? { rotate: [-2, 2, -2], x: [-2, 2, -2] } : { y: [0, -4, 0] }}
          transition={mood === "sad"
            ? { duration: 0.3, repeat: 3 }
            : { duration: 2.5, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <CatSVG mood={mood} />
        </motion.div>

        {/* Title */}
        <div>
          <h1 style={{ fontFamily: "var(--font-playfair)", fontSize: "clamp(2.4rem,8vw,3.5rem)", fontWeight: 700, color: "#1a1a1a", lineHeight: 1.1 }}>
            Hello there,
          </h1>
          <h1 style={{ fontFamily: "var(--font-dancing)", fontSize: "clamp(2.8rem,9vw,4rem)", fontWeight: 700, color: "#8b1a1a", lineHeight: 1.1 }}>
            Jasper!
          </h1>
          <span className="inline-block w-1 h-7 bg-[#8b1a1a] ml-1 align-bottom"
            style={{ opacity: blink ? 1 : 0, transition: "opacity 0.1s" }} />
        </div>

        {/* Question */}
        <AnimatePresence mode="wait">
          <motion.p
            key={noCount}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="text-[#444] text-sm sm:text-base"
            style={{ fontFamily: "var(--font-inter)" }}
          >
            {noCount === 0
              ? "do you want to see your gift?"
              : noMessages[Math.min(noCount - 1, noMessages.length - 1)]}
          </motion.p>
        </AnimatePresence>

        {/* Buttons */}
        <div className="flex gap-3 flex-wrap justify-center">
          <motion.button
            onClick={onYes}
            whileHover={{ scale: 1.04, background: "#1a1a1a" }}
            whileTap={{ scale: 0.97 }}
            className="px-7 py-2.5 rounded-full text-white font-semibold text-sm tracking-wider uppercase transition-colors"
            style={{ background: "#2a2a2a", fontFamily: "var(--font-inter)", letterSpacing: "0.12em" }}
          >
            YES PLEASE
          </motion.button>

          <motion.button
            onClick={handleNo}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="px-7 py-2.5 rounded-full font-semibold text-sm tracking-wider uppercase transition-colors"
            style={{ border: "2px solid #2a2a2a", color: "#2a2a2a", background: "transparent", fontFamily: "var(--font-inter)", letterSpacing: "0.12em" }}
          >
            {noCount >= 3 ? "okay fine 😅" : "NO THANKS"}
          </motion.button>
        </div>

        {/* Bottom nav hint */}
        <p className="text-[#aaa] text-xs mt-1" style={{ fontFamily: "var(--font-inter)" }}>
          from someone who cares ✦
        </p>
      </div>
    </motion.div>
  );
}
