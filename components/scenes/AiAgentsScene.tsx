"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { SceneProps } from "./types";

export function AiAgentsScene({ cue }: SceneProps) {
  const prefersReduced = useReducedMotion();
  const showTools = cue === "agent-toolbox" || cue === "think-act-observe" || cue === "loop-adjust";
  const showLoop = cue === "think-act-observe" || cue === "loop-adjust";
  const showGuard = cue === "guardrails";

  return (
    <svg
      viewBox="0 0 480 260"
      className="h-auto w-full"
      role="img"
      aria-label="AI Agent running a Think-Act-Observe loop with calculator, search, and calendar tools plus human guardrails"
    >
      {/* Center Think-Act-Observe Loop */}
      <motion.circle
        cx="195"
        cy="132"
        r="72"
        fill="rgba(31, 111, 92, 0.22)"
        stroke={showLoop ? "#f4c542" : "#c7d4cf"}
        strokeWidth={showLoop ? 3 : 2}
        strokeDasharray="8 6"
        animate={prefersReduced ? {} : showLoop ? { rotate: 360 } : {}}
        transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
        style={{ originX: "195px", originY: "132px" }}
      />
      <text x="195" y="90" textAnchor="middle" fill="#f4c542" fontSize="13" fontWeight="700">
        1. THINK
      </text>
      <text x="238" y="154" textAnchor="middle" fill="#f2efe6" fontSize="12" fontWeight="700">
        2. ACT
      </text>
      <text x="150" y="154" textAnchor="middle" fill="#3ea88e" fontSize="12" fontWeight="700">
        3. OBSERVE
      </text>
      <text x="195" y="128" textAnchor="middle" fill="#f2efe6" fontSize="11">
        Agent Loop
      </text>

      {/* Toolbox */}
      <g opacity={showTools ? 1 : 0.5}>
        <text x="385" y="34" textAnchor="middle" fill="#f4c542" fontSize="12" fontWeight="700">
          Agent Toolbox
        </text>
        {[
          { y: 48, label: "Calculator" },
          { y: 102, label: "Web Search" },
          { y: 156, label: "Calendar" },
        ].map((tool) => (
          <g key={tool.label}>
            <line
              x1="268"
              y1="132"
              x2="322"
              y2={tool.y + 18}
              stroke={showTools ? "#f4c542" : "#c7d4cf"}
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />
            <rect
              x="324"
              y={tool.y}
              width="126"
              height="36"
              rx="8"
              fill="rgba(0,0,0,0.3)"
              stroke={showTools ? "#f4c542" : "#c7d4cf"}
            />
            <text x="387" y={tool.y + 22} textAnchor="middle" fill="#f2efe6" fontSize="12" fontWeight="600">
              {tool.label}
            </text>
          </g>
        ))}
      </g>

      {/* Guardrails shield */}
      <motion.g
        animate={{ opacity: showGuard ? 1 : 0.45, scale: showGuard ? 1.03 : 1 }}
        transition={{ duration: 0.3 }}
      >
        <rect
          x="300"
          y="206"
          width="162"
          height="38"
          rx="8"
          fill={showGuard ? "rgba(180, 84, 10, 0.45)" : "rgba(0,0,0,0.22)"}
          stroke={showGuard ? "#f4c542" : "#c7d4cf"}
          strokeWidth={showGuard ? 2.5 : 1.5}
        />
        <text x="381" y="229" textAnchor="middle" fill="#f2efe6" fontSize="11" fontWeight="700">
          Guardrail: Human Approval
        </text>
      </motion.g>
    </svg>
  );
}
