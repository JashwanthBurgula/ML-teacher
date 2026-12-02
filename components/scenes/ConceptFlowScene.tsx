"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { SceneProps } from "./types";

/**
 * Reusable cue-reactive chalkboard flow scene for expanded curriculum lessons.
 */
export function ConceptFlowScene({ stepIndex, title, cue }: SceneProps) {
  const prefersReduced = useReducedMotion();
  const stage = (stepIndex % 3) + 1;

  return (
    <svg
      viewBox="0 0 480 240"
      className="h-auto w-full"
      role="img"
      aria-label={`Animated concept diagram for ${title ?? "lesson"}`}
    >
      <text x="240" y="34" textAnchor="middle" fill="#f4c542" fontSize="15" fontWeight="700">
        {title ?? "Lesson Walkthrough"}
      </text>
      {cue ? (
        <text x="240" y="54" textAnchor="middle" fill="#c7d4cf" fontSize="11">
          Focus: {cue}
        </text>
      ) : null}

      {[
        { idx: 1, x: 40, label: "1. Idea", sub: "Plain concept" },
        { idx: 2, x: 185, label: "2. Pattern", sub: "How it works" },
        { idx: 3, x: 330, label: "3. Action", sub: "Real Python" },
      ].map((box, i) => {
        const active = stage === box.idx;
        return (
          <g key={box.label}>
            {i < 2 ? (
              <line
                x1={box.x + 110}
                y1="135"
                x2={box.x + 145}
                y2="135"
                stroke="#c7d4cf"
                strokeWidth="2.5"
                strokeDasharray="4 3"
              />
            ) : null}
            <motion.rect
              x={box.x}
              y="92"
              width="110"
              height="86"
              rx="12"
              fill={active ? "rgba(244, 197, 66, 0.22)" : "rgba(0,0,0,0.25)"}
              stroke={active ? "#f4c542" : "#c7d4cf"}
              strokeWidth={active ? 3 : 1.5}
              animate={prefersReduced ? {} : { y: active ? 86 : 92 }}
              transition={{ duration: 0.35 }}
            />
            <text
              x={box.x + 55}
              y="130"
              textAnchor="middle"
              fill={active ? "#f4c542" : "#f2efe6"}
              fontSize="14"
              fontWeight="700"
            >
              {box.label}
            </text>
            <text x={box.x + 55} y="152" textAnchor="middle" fill="#c7d4cf" fontSize="11">
              {box.sub}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
