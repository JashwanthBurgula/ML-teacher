"use client";

import { motion, useReducedMotion } from "framer-motion";

export type MrBState =
  | "idle"
  | "talking"
  | "thinking"
  | "celebrating"
  | "encouraging";

interface MrBProps {
  state: MrBState;
  mouthOpen?: boolean;
  className?: string;
}

const STATE_LABEL: Record<MrBState, string> = {
  idle: "Ready to teach",
  talking: "Teaching",
  thinking: "Thinking",
  celebrating: "Great job!",
  encouraging: "Keep going!",
};

export function MrB({ state, mouthOpen = false, className = "" }: MrBProps) {
  const prefersReduced = useReducedMotion();

  const bodyBob =
    prefersReduced || state === "idle"
      ? {}
      : state === "celebrating"
        ? { y: [0, -6, 0] }
        : { y: [0, -2, 0] };

  const pointerRotate =
    prefersReduced
      ? 0
      : state === "talking"
        ? [-6, 8, -6]
        : state === "celebrating"
          ? [-18, -30, -18]
          : 0;

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <motion.svg
        viewBox="0 0 140 155"
        className="h-32 w-32 sm:h-36 sm:w-36"
        role="img"
        aria-label={`Mister B (MR.B) is ${STATE_LABEL[state].toLowerCase()}`}
        animate={bodyBob}
        transition={{
          duration: state === "celebrating" ? 0.6 : 1.8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        {/* Celebratory sparkles */}
        {state === "celebrating" ? (
          <motion.g
            animate={prefersReduced ? {} : { opacity: [0.4, 1, 0.4], scale: [0.95, 1.08, 0.95] }}
            transition={{ duration: 0.9, repeat: Infinity }}
          >
            <circle cx="20" cy="24" r="3.5" fill="#f4c542" />
            <circle cx="122" cy="28" r="3.5" fill="#f4c542" />
            <path d="M114 14 L117 20 L123 20 L118 24 L120 30 L114 26 L108 30 L110 24 L105 20 L111 20 Z" fill="#f4c542" />
          </motion.g>
        ) : null}

        {/* Thinking dots */}
        {state === "thinking" ? (
          <motion.g
            animate={prefersReduced ? {} : { y: [0, -3, 0] }}
            transition={{ duration: 1.2, repeat: Infinity }}
          >
            <circle cx="110" cy="34" r="3" fill="#f2efe6" opacity="0.8" />
            <circle cx="118" cy="24" r="4.5" fill="#f2efe6" opacity="0.9" />
            <circle cx="126" cy="14" r="6" fill="#f4c542" />
          </motion.g>
        ) : null}

        {/* Torso / jacket */}
        <path
          d="M 30 142 C 30 100 110 100 110 142 Z"
          fill="#1f6f5c"
          stroke="#f2efe6"
          strokeWidth="2.5"
        />
        {/* Collar & yellow tie */}
        <polygon points="56,102 70,114 84,102" fill="#f2efe6" />
        <polygon points="65,108 75,108 72,134 68,134" fill="#f4c542" />

        {/* Pointer / chalk hand */}
        <motion.g
          style={{ originX: "102px", originY: "118px" }}
          animate={{ rotate: pointerRotate }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <line
            x1="100"
            y1="120"
            x2="128"
            y2="92"
            stroke="#f4c542"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="129" cy="90" r="3.5" fill="#f2efe6" />
        </motion.g>

        {/* Head */}
        <circle
          cx="70"
          cy="60"
          r="33"
          fill="#f2efe6"
          stroke="#152c27"
          strokeWidth="2"
        />

        {/* Hair / beard trim */}
        <path
          d="M 40 50 C 42 26 98 26 100 50 C 92 38 48 38 40 50 Z"
          fill="#4b5551"
        />

        {/* Eyebrows */}
        <path
          d={
            state === "thinking"
              ? "M 48 44 Q 56 39 63 44"
              : state === "encouraging"
                ? "M 48 45 Q 56 41 63 45"
                : "M 48 44 L 63 44"
          }
          fill="none"
          stroke="#1d3a34"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d={
            state === "thinking"
              ? "M 77 41 Q 84 36 92 41"
              : "M 77 44 L 92 44"
          }
          fill="none"
          stroke="#1d3a34"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Eyes with subtle blink */}
        <motion.g
          animate={prefersReduced ? {} : { scaleY: [1, 1, 0.15, 1, 1] }}
          transition={{ duration: 4.5, repeat: Infinity, times: [0, 0.92, 0.95, 0.98, 1] }}
          style={{ originY: "54px" }}
        >
          <circle cx="56" cy="54" r="3.8" fill="#1d3a34" />
          <circle cx="84" cy="54" r="3.8" fill="#1d3a34" />
        </motion.g>

        {/* Warm glasses */}
        <rect
          x="45"
          y="46"
          width="22"
          height="16"
          rx="4"
          fill="none"
          stroke="#b4540a"
          strokeWidth="2.6"
        />
        <rect
          x="73"
          y="46"
          width="22"
          height="16"
          rx="4"
          fill="none"
          stroke="#b4540a"
          strokeWidth="2.6"
        />
        <line
          x1="67"
          y1="54"
          x2="73"
          y2="54"
          stroke="#b4540a"
          strokeWidth="2.6"
        />

        {/* Lip-sync mouth */}
        {state === "talking" && mouthOpen ? (
          <ellipse cx="70" cy="74" rx="8" ry="6" fill="#1d3a34" />
        ) : state === "talking" ? (
          <path
            d="M 60 73 Q 70 78 80 73"
            fill="none"
            stroke="#1d3a34"
            strokeWidth="3"
            strokeLinecap="round"
          />
        ) : state === "celebrating" ? (
          <path
            d="M 57 70 Q 70 84 83 70 Z"
            fill="#b4540a"
            stroke="#1d3a34"
            strokeWidth="2"
          />
        ) : state === "thinking" ? (
          <line
            x1="63"
            y1="74"
            x2="77"
            y2="73"
            stroke="#1d3a34"
            strokeWidth="3"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M 59 71 Q 70 79 81 71"
            fill="none"
            stroke="#1d3a34"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}
      </motion.svg>

      <div className="flex flex-col items-center text-center">
        <span className="font-chalk text-lg font-semibold leading-none text-chalk-yellow">
          Mister B (MR.B)
        </span>
        <span className="mt-0.5 text-[11px] text-chalk/80">
          {STATE_LABEL[state]}
        </span>
      </div>
    </div>
  );
}
