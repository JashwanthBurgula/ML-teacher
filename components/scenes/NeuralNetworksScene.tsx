"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { SceneProps } from "./types";

const INPUTS = [68, 130, 192];
const HIDDEN = [52, 104, 156, 208];
const OUTPUTS = [98, 162];

export function NeuralNetworksScene({ cue }: SceneProps) {
  const prefersReduced = useReducedMotion();

  const highlightHidden = cue === "hidden-layers" || cue === "show-layers";
  const highlightNeuron = cue === "single-neuron";
  const highlightOutput = cue === "output-prediction";

  return (
    <svg
      viewBox="0 0 480 260"
      className="h-auto w-full"
      role="img"
      aria-label="Three-layer neural network connecting input neurons through a hidden layer to output predictions"
    >
      {/* Connections Input -> Hidden */}
      {INPUTS.map((y1, i) =>
        HIDDEN.map((y2, j) => (
          <motion.line
            key={`ih-${i}-${j}`}
            x1="92"
            y1={y1}
            x2="232"
            y2={y2}
            stroke={highlightNeuron && j === 1 ? "#f4c542" : "#c7d4cf"}
            strokeOpacity={highlightNeuron && j === 1 ? 0.95 : 0.32}
            strokeWidth={highlightNeuron && j === 1 ? 2.4 : 1.3}
            animate={
              prefersReduced
                ? {}
                : { strokeOpacity: highlightHidden ? [0.25, 0.7, 0.25] : undefined }
            }
            transition={{ duration: 1.4, repeat: Infinity, delay: (i + j) * 0.08 }}
          />
        ))
      )}

      {/* Connections Hidden -> Output */}
      {HIDDEN.map((y1, i) =>
        OUTPUTS.map((y2, j) => (
          <line
            key={`ho-${i}-${j}`}
            x1="232"
            y1={y1}
            x2="372"
            y2={y2}
            stroke={highlightOutput && j === 0 ? "#f4c542" : "#c7d4cf"}
            strokeOpacity={highlightOutput && j === 0 ? 0.95 : 0.35}
            strokeWidth={highlightOutput && j === 0 ? 2.5 : 1.3}
          />
        ))
      )}

      {/* Input nodes */}
      {INPUTS.map((y, idx) => (
        <g key={`in-${idx}`}>
          <circle
            cx="92"
            cy={y}
            r="14"
            fill="#1f6f5c"
            stroke="#f2efe6"
            strokeWidth="2"
          />
          <text x="92" y={y + 4} textAnchor="middle" fill="#f2efe6" fontSize="11">
            x{idx + 1}
          </text>
        </g>
      ))}
      <text x="92" y="240" textAnchor="middle" fill="#c7d4cf" fontSize="12">
        Input
      </text>

      {/* Hidden nodes */}
      {HIDDEN.map((y, idx) => {
        const isFocus = (highlightNeuron && idx === 1) || highlightHidden;
        return (
          <motion.circle
            key={`hid-${idx}`}
            cx="232"
            cy={y}
            r={isFocus ? 16 : 14}
            fill={isFocus ? "#b4540a" : "#152c27"}
            stroke={isFocus ? "#f4c542" : "#f2efe6"}
            strokeWidth={isFocus ? 2.8 : 2}
            animate={prefersReduced ? {} : { scale: isFocus ? [1, 1.08, 1] : 1 }}
            transition={{ duration: 1.2, repeat: Infinity }}
          />
        );
      })}
      <text x="232" y="240" textAnchor="middle" fill="#f4c542" fontSize="12">
        Hidden Layer
      </text>

      {/* Output nodes */}
      {OUTPUTS.map((y, idx) => {
        const win = highlightOutput && idx === 0;
        return (
          <g key={`out-${idx}`}>
            <circle
              cx="372"
              cy={y}
              r={win ? 18 : 15}
              fill={win ? "#f4c542" : "#1f6f5c"}
              stroke="#f2efe6"
              strokeWidth="2"
            />
            <text
              x="430"
              y={y + 4}
              textAnchor="middle"
              fill={win ? "#f4c542" : "#c7d4cf"}
              fontSize="12"
              fontWeight={win ? "700" : "500"}
            >
              {idx === 0 ? "Cat 94%" : "Dog 6%"}
            </text>
          </g>
        );
      })}
      <text x="372" y="240" textAnchor="middle" fill="#c7d4cf" fontSize="12">
        Output
      </text>
    </svg>
  );
}
