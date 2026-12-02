"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { SceneProps } from "./types";

const TOKENS = ["The", "cat", "sat", "on", "the"];
const PROBS = [
  { word: "mat", pct: 72, width: 130 },
  { word: "sofa", pct: 18, width: 34 },
  { word: "moon", pct: 1, width: 6 },
];

export function HowLlmsWorkScene({ cue }: SceneProps) {
  const prefersReduced = useReducedMotion();
  const showAttention = cue === "attention-links" || cue === "autoregressive-loop";
  const showBars = cue === "next-token-bars" || cue === "autoregressive-loop";
  const showLoop = cue === "autoregressive-loop";

  return (
    <svg
      viewBox="0 0 480 260"
      className="h-auto w-full"
      role="img"
      aria-label="LLM pipeline splitting text into tokens, linking context with attention, and predicting next-token probabilities"
    >
      {/* Token chips */}
      <text x="36" y="34" fill="#c7d4cf" fontSize="12">
        1. Tokens
      </text>
      {TOKENS.map((tok, idx) => {
        const x = 36 + idx * 78;
        return (
          <motion.g
            key={tok + idx}
            initial={prefersReduced ? false : { y: -8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.25, delay: idx * 0.06 }}
          >
            <rect
              x={x}
              y="46"
              width="66"
              height="32"
              rx="6"
              fill={cue === "tokenize" ? "rgba(244, 197, 66, 0.2)" : "rgba(0,0,0,0.28)"}
              stroke={cue === "tokenize" ? "#f4c542" : "#c7d4cf"}
              strokeWidth="1.6"
            />
            <text x={x + 33} y="66" textAnchor="middle" fill="#f2efe6" fontSize="13" fontWeight="600">
              {tok}
            </text>
          </motion.g>
        );
      })}

      {/* Attention arcs */}
      {showAttention ? (
        <g>
          <motion.path
            d="M 147 78 Q 225 130 381 78"
            fill="none"
            stroke="#f4c542"
            strokeWidth="2.4"
            initial={prefersReduced ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6 }}
          />
          <motion.path
            d="M 225 78 Q 303 116 381 78"
            fill="none"
            stroke="#3ea88e"
            strokeWidth="2.2"
            initial={prefersReduced ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          />
          <text x="240" y="122" textAnchor="middle" fill="#f4c542" fontSize="11">
            Attention weighs earlier clues
          </text>
        </g>
      ) : null}

      {/* Next-token probability bars */}
      <g opacity={showBars ? 1 : 0.45}>
        <text x="36" y="152" fill="#c7d4cf" fontSize="12">
          2. Next-Token Probabilities
        </text>
        {PROBS.map((item, idx) => {
          const y = 166 + idx * 28;
          return (
            <g key={item.word}>
              <text x="36" y={y + 14} fill="#f2efe6" fontSize="12" fontWeight="700">
                {item.word}
              </text>
              <rect
                x="92"
                y={y + 2}
                width="180"
                height="16"
                rx="4"
                fill="rgba(255,255,255,0.08)"
              />
              <motion.rect
                x="92"
                y={y + 2}
                height="16"
                rx="4"
                fill={idx === 0 ? "#f4c542" : "#3ea88e"}
                initial={prefersReduced ? { width: item.width } : { width: 0 }}
                animate={{ width: item.width }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
              />
              <text x="282" y={y + 14} fill="#f2efe6" fontSize="12">
                {item.pct}%
              </text>
            </g>
          );
        })}
      </g>

      {/* Autoregressive loop badge */}
      {showLoop ? (
        <motion.g
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <rect
            x="336"
            y="164"
            width="124"
            height="68"
            rx="10"
            fill="rgba(31, 111, 92, 0.35)"
            stroke="#f4c542"
            strokeWidth="2"
          />
          <text x="398" y="190" textAnchor="middle" fill="#f4c542" fontSize="12" fontWeight="700">
            Pick &ldquo;mat&rdquo;
          </text>
          <text x="398" y="208" textAnchor="middle" fill="#f2efe6" fontSize="11">
            Append &amp; repeat!
          </text>
        </motion.g>
      ) : null}
    </svg>
  );
}
