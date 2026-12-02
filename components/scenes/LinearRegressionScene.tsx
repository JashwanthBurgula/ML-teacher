"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { SceneProps } from "./types";

const POINTS = [
  { x: 95, y: 192, ly: 188 },
  { x: 140, y: 158, ly: 165 },
  { x: 188, y: 152, ly: 140 },
  { x: 235, y: 108, ly: 115 },
  { x: 282, y: 98, ly: 90 },
  { x: 325, y: 60, ly: 68 },
];

export function LinearRegressionScene({ cue }: SceneProps) {
  const prefersReduced = useReducedMotion();
  const showLine = cue === "draw-line" || cue === "show-equation" || cue === "fit-error";
  const showErrors = cue === "fit-error";
  const showEquation = cue === "show-equation" || cue === "fit-error";

  return (
    <svg
      viewBox="0 0 480 260"
      className="h-auto w-full"
      role="img"
      aria-label="Scatter plot showing house size versus price with a fitted straight line y = w*x + b"
    >
      {/* Axes */}
      <line x1="65" y1="220" x2="380" y2="220" stroke="#f2efe6" strokeWidth="2" />
      <line x1="65" y1="30" x2="65" y2="220" stroke="#f2efe6" strokeWidth="2" />
      <text x="225" y="244" textAnchor="middle" fill="#c7d4cf" fontSize="12">
        House Size (x)
      </text>
      <text
        x="28"
        y="128"
        textAnchor="middle"
        fill="#c7d4cf"
        fontSize="12"
        transform="rotate(-90 28 128)"
      >
        Price (y)
      </text>

      {/* Error residual lines */}
      {showErrors
        ? POINTS.map((pt, idx) => (
            <motion.line
              key={`err-${idx}`}
              x1={pt.x}
              y1={pt.y}
              x2={pt.x}
              y2={pt.ly}
              stroke="#e68a3e"
              strokeWidth="2"
              strokeDasharray="4 3"
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: idx * 0.06 }}
            />
          ))
        : null}

      {/* Fitted Regression Line */}
      {showLine ? (
        <motion.line
          x1="78"
          y1="198"
          x2="352"
          y2="54"
          stroke="#f4c542"
          strokeWidth="3.5"
          strokeLinecap="round"
          initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        />
      ) : null}

      {/* House data dots */}
      {POINTS.map((pt, idx) => (
        <motion.circle
          key={`pt-${idx}`}
          cx={pt.x}
          cy={pt.y}
          r={cue === "highlight-dots" ? 7 : 5.5}
          fill={cue === "highlight-dots" ? "#f4c542" : "#3ea88e"}
          stroke="#f2efe6"
          strokeWidth="1.5"
          initial={prefersReduced ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.25, delay: idx * 0.07 }}
        />
      ))}

      {/* Equation chalk box */}
      <motion.g
        animate={{ opacity: showEquation ? 1 : 0.45 }}
        transition={{ duration: 0.3 }}
      >
        <rect
          x="340"
          y="130"
          width="128"
          height="78"
          rx="10"
          fill="rgba(0,0,0,0.32)"
          stroke={showEquation ? "#f4c542" : "#c7d4cf"}
        />
        <text x="404" y="156" textAnchor="middle" fill="#f4c542" fontSize="14" fontWeight="700">
          y = w · x + b
        </text>
        <text x="404" y="176" textAnchor="middle" fill="#f2efe6" fontSize="11">
          w = slope (weight)
        </text>
        <text x="404" y="194" textAnchor="middle" fill="#c7d4cf" fontSize="11">
          b = start (bias)
        </text>
      </motion.g>
    </svg>
  );
}
