"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { SceneProps } from "./types";

export function AiVsMlVsDlScene({ cue }: SceneProps) {
  const prefersReduced = useReducedMotion();

  const highlightAI = cue === "outer-ai" || cue === "ai-examples" || cue === "all-nested";
  const highlightML = cue === "middle-ml" || cue === "all-nested";
  const highlightDL = cue === "inner-dl" || cue === "all-nested";

  return (
    <svg
      viewBox="0 0 480 260"
      className="h-auto w-full"
      role="img"
      aria-label="Nested circles diagram showing Deep Learning inside Machine Learning inside Artificial Intelligence"
    >
      {/* Outer AI Circle */}
      <motion.ellipse
        cx="210"
        cy="130"
        rx="185"
        ry="114"
        fill={highlightAI ? "rgba(244, 197, 66, 0.14)" : "rgba(242, 239, 230, 0.05)"}
        stroke={highlightAI ? "#f4c542" : "#f2efe6"}
        strokeWidth={highlightAI ? 3.5 : 2}
        strokeDasharray="6 4"
        animate={prefersReduced ? {} : { scale: highlightAI ? 1.02 : 1 }}
        transition={{ duration: 0.35 }}
      />
      <text
        x="210"
        y="36"
        textAnchor="middle"
        fill={highlightAI ? "#f4c542" : "#f2efe6"}
        fontSize="15"
        fontWeight="700"
      >
        Artificial Intelligence (AI)
      </text>

      {/* Middle ML Circle */}
      <motion.ellipse
        cx="210"
        cy="144"
        rx="132"
        ry="82"
        fill={highlightML ? "rgba(62, 168, 142, 0.25)" : "rgba(31, 111, 92, 0.22)"}
        stroke={highlightML ? "#f4c542" : "#c7d4cf"}
        strokeWidth={highlightML ? 3.5 : 2}
        animate={prefersReduced ? {} : { scale: highlightML ? 1.03 : 1 }}
        transition={{ duration: 0.35 }}
      />
      <text
        x="210"
        y="84"
        textAnchor="middle"
        fill={highlightML ? "#f4c542" : "#f2efe6"}
        fontSize="14"
        fontWeight="700"
      >
        Machine Learning (ML)
      </text>

      {/* Inner DL Circle */}
      <motion.ellipse
        cx="210"
        cy="160"
        rx="78"
        ry="48"
        fill={highlightDL ? "rgba(180, 84, 10, 0.45)" : "rgba(180, 84, 10, 0.22)"}
        stroke={highlightDL ? "#f4c542" : "#f2efe6"}
        strokeWidth={highlightDL ? 3.5 : 2}
        animate={prefersReduced ? {} : { scale: highlightDL ? 1.05 : 1 }}
        transition={{ duration: 0.35 }}
      />
      <text
        x="210"
        y="156"
        textAnchor="middle"
        fill="#f2efe6"
        fontSize="13"
        fontWeight="700"
      >
        Deep Learning
      </text>
      <text
        x="210"
        y="174"
        textAnchor="middle"
        fill="#f4c542"
        fontSize="11"
      >
        Neural Layers
      </text>

      {/* Side example callouts */}
      <g opacity={cue === "ai-examples" || cue === "outer-ai" ? 1 : 0.72}>
        <rect
          x="362"
          y="38"
          width="108"
          height="42"
          rx="8"
          fill="rgba(0,0,0,0.28)"
          stroke={cue === "ai-examples" ? "#f4c542" : "#c7d4cf"}
        />
        <text x="416" y="56" textAnchor="middle" fill="#f4c542" fontSize="11" fontWeight="700">
          Rules / Chess
        </text>
        <text x="416" y="71" textAnchor="middle" fill="#f2efe6" fontSize="10">
          Broad AI
        </text>
      </g>

      <g opacity={highlightML ? 1 : 0.72}>
        <rect
          x="362"
          y="108"
          width="108"
          height="42"
          rx="8"
          fill="rgba(0,0,0,0.28)"
          stroke={highlightML ? "#f4c542" : "#c7d4cf"}
        />
        <text x="416" y="126" textAnchor="middle" fill="#f4c542" fontSize="11" fontWeight="700">
          Learns from Data
        </text>
        <text x="416" y="141" textAnchor="middle" fill="#f2efe6" fontSize="10">
          Spam Filter
        </text>
      </g>

      <g opacity={highlightDL ? 1 : 0.72}>
        <rect
          x="362"
          y="178"
          width="108"
          height="42"
          rx="8"
          fill="rgba(0,0,0,0.28)"
          stroke={highlightDL ? "#f4c542" : "#c7d4cf"}
        />
        <text x="416" y="196" textAnchor="middle" fill="#f4c542" fontSize="11" fontWeight="700">
          Deep Networks
        </text>
        <text x="416" y="211" textAnchor="middle" fill="#f2efe6" fontSize="10">
          Faces &amp; LLMs
        </text>
      </g>
    </svg>
  );
}
