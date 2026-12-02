"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { SceneProps } from "./types";

export function RagBasicsScene({ cue }: SceneProps) {
  const prefersReduced = useReducedMotion();
  const isWarning = cue === "llm-blindspot" || cue === "hallucination-warning";
  const isRetrieve = cue === "open-book" || cue === "retrieve-chunks" || cue === "grounded-answer";
  const isGrounded = cue === "grounded-answer";

  return (
    <svg
      viewBox="0 0 480 260"
      className="h-auto w-full"
      role="img"
      aria-label="RAG pipeline retrieving relevant document chunks and feeding them to an LLM for a grounded answer"
    >
      {/* Question Box */}
      <rect
        x="24"
        y="28"
        width="126"
        height="54"
        rx="10"
        fill="rgba(0,0,0,0.28)"
        stroke="#f2efe6"
      />
      <text x="87" y="51" textAnchor="middle" fill="#f4c542" fontSize="12" fontWeight="700">
        Learner Question
      </text>
      <text x="87" y="69" textAnchor="middle" fill="#f2efe6" fontSize="11">
        &ldquo;Parking hours?&rdquo;
      </text>

      {/* Private Docs Store */}
      <motion.g animate={{ opacity: isRetrieve ? 1 : 0.55 }}>
        <rect
          x="24"
          y="124"
          width="126"
          height="108"
          rx="10"
          fill="rgba(31, 111, 92, 0.25)"
          stroke={isRetrieve ? "#f4c542" : "#c7d4cf"}
          strokeWidth={isRetrieve ? 2.5 : 1.5}
        />
        <text x="87" y="146" textAnchor="middle" fill="#f4c542" fontSize="12" fontWeight="700">
          Your Docs
        </text>
        <rect x="38" y="156" width="98" height="20" rx="4" fill="rgba(255,255,255,0.1)" />
        <text x="87" y="170" textAnchor="middle" fill="#c7d4cf" fontSize="10">
          Chunk 1: Cafe menu
        </text>
        <rect
          x="38"
          y="182"
          width="98"
          height="22"
          rx="4"
          fill={isRetrieve ? "#f4c542" : "rgba(255,255,255,0.1)"}
        />
        <text
          x="87"
          y="197"
          textAnchor="middle"
          fill={isRetrieve ? "#1a1f1d" : "#f2efe6"}
          fontSize="10"
          fontWeight="700"
        >
          Chunk 2: 8am-6pm
        </text>
      </motion.g>

      {/* Retrieval Arrow */}
      <motion.path
        d="M 152 192 L 210 138"
        stroke={isRetrieve ? "#f4c542" : "#c7d4cf"}
        strokeWidth="2.5"
        strokeDasharray="5 4"
        animate={prefersReduced ? {} : { opacity: isRetrieve ? [0.5, 1, 0.5] : 0.35 }}
        transition={{ duration: 1.2, repeat: Infinity }}
      />
      <line
        x1="152"
        y1="56"
        x2="210"
        y2="112"
        stroke="#f2efe6"
        strokeWidth="2"
      />

      {/* LLM Box */}
      <rect
        x="212"
        y="76"
        width="112"
        height="100"
        rx="12"
        fill={isWarning ? "rgba(180, 84, 10, 0.35)" : "rgba(0,0,0,0.32)"}
        stroke={isWarning ? "#e68a3e" : "#f2efe6"}
        strokeWidth="2"
      />
      <text x="268" y="114" textAnchor="middle" fill="#f2efe6" fontSize="14" fontWeight="700">
        LLM
      </text>
      <text x="268" y="134" textAnchor="middle" fill="#f4c542" fontSize="11">
        {isWarning ? "No private facts!" : "Reads Chunk 2"}
      </text>
      <text x="268" y="154" textAnchor="middle" fill="#c7d4cf" fontSize="10">
        {isWarning ? "May guess" : "Open-book mode"}
      </text>

      {/* Arrow to Grounded Output */}
      <line x1="326" y1="126" x2="354" y2="126" stroke="#f2efe6" strokeWidth="2.5" />

      {/* Grounded Answer */}
      <motion.g
        animate={prefersReduced ? {} : { scale: isGrounded ? 1.03 : 1 }}
        transition={{ duration: 0.3 }}
      >
        <rect
          x="356"
          y="76"
          width="104"
          height="100"
          rx="12"
          fill={isGrounded ? "rgba(31, 111, 92, 0.45)" : "rgba(0,0,0,0.22)"}
          stroke={isGrounded ? "#f4c542" : "#c7d4cf"}
          strokeWidth={isGrounded ? 2.5 : 1.5}
        />
        <text x="408" y="106" textAnchor="middle" fill="#f4c542" fontSize="12" fontWeight="700">
          {isWarning ? "Guess?!" : "Grounded"}
        </text>
        <text x="408" y="128" textAnchor="middle" fill="#f2efe6" fontSize="11">
          {isWarning ? "Hallucination" : "8am to 6pm"}
        </text>
        <text x="408" y="148" textAnchor="middle" fill="#c7d4cf" fontSize="10">
          {isWarning ? "risk" : "[Source: p.4]"}
        </text>
      </motion.g>
    </svg>
  );
}
