"use client";

import { ChevronLeft, ChevronRight, Volume2 } from "lucide-react";
import { useState } from "react";
import type { TeachingStep } from "@/lib/schema";

interface ChalkboardStagePreviewProps {
  title: string;
  sceneId: string;
  steps: TeachingStep[];
}

export function ChalkboardStagePreview({
  title,
  sceneId,
  steps,
}: ChalkboardStagePreviewProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const currentStep = steps[stepIndex] ?? steps[0];

  return (
    <section aria-label="MR.B Classroom Stage" className="flex flex-col gap-4">
      <div className="chalkboard-frame rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          {/* MR.B placeholder avatar (animated 2D states arrive in Phase 2) */}
          <div className="flex shrink-0 flex-col items-center gap-2 sm:w-32">
            <svg
              viewBox="0 0 120 130"
              className="h-28 w-28"
              role="img"
              aria-label="MR.B the AI teacher"
            >
              <circle cx="60" cy="46" r="28" fill="#f2efe6" />
              <circle cx="50" cy="42" r="3.5" fill="#1d3a34" />
              <circle cx="70" cy="42" r="3.5" fill="#1d3a34" />
              <rect
                x="41"
                y="34"
                width="18"
                height="15"
                rx="4"
                fill="none"
                stroke="#b4540a"
                strokeWidth="2.5"
              />
              <rect
                x="61"
                y="34"
                width="18"
                height="15"
                rx="4"
                fill="none"
                stroke="#b4540a"
                strokeWidth="2.5"
              />
              <line
                x1="59"
                y1="41"
                x2="61"
                y2="41"
                stroke="#b4540a"
                strokeWidth="2.5"
              />
              <path
                d="M 49 56 Q 60 64 71 56"
                fill="none"
                stroke="#1d3a34"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M 28 118 C 28 90 92 90 92 118 Z"
                fill="#1f6f5c"
                stroke="#f2efe6"
                strokeWidth="2"
              />
              <polygon points="56,88 64,88 60,104" fill="#f4c542" />
            </svg>
            <span className="rounded-full border border-chalk/30 px-2.5 py-0.5 text-xs font-medium text-chalk-yellow">
              MR.B
            </span>
          </div>

          {/* Chalkboard visual stage */}
          <div className="flex-1 rounded-xl border border-chalk/20 bg-black/15 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 text-xs text-chalk/75">
              <span>Lesson board: {title}</span>
              <span className="font-mono">
                Scene: {sceneId}
                {currentStep?.cue ? ` (${currentStep.cue})` : ""}
              </span>
            </div>

            <div className="mt-4 flex min-h-[120px] flex-col justify-center gap-2 border-t border-dashed border-chalk/20 pt-4">
              <p className="font-heading text-lg font-semibold text-chalk-yellow sm:text-xl">
                Step {stepIndex + 1} of {steps.length}
              </p>
              <p className="text-sm text-chalk/90">
                Interactive 2D scene animation and synced voice playback arrive in Phase 2.
                Use the step controls below to preview MR.B’s script now.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Speech bubble & step preview controls */}
      <div className="rounded-xl border border-line bg-surface p-4 shadow-sm sm:p-5">
        <div
          className="flex items-start gap-3"
          role="region"
          aria-live="polite"
          aria-label="MR.B speech captions"
        >
          <Volume2
            className="mt-1 h-5 w-5 shrink-0 text-teal"
            aria-hidden="true"
          />
          <p className="text-base leading-relaxed text-ink sm:text-lg">
            {currentStep?.text}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              disabled={stepIndex === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Previous step
            </button>
            <button
              type="button"
              onClick={() =>
                setStepIndex((i) => Math.min(steps.length - 1, i + 1))
              }
              disabled={stepIndex >= steps.length - 1}
              className="inline-flex items-center gap-1 rounded-lg bg-teal px-3 py-1.5 text-sm font-medium text-[var(--accent-teal-contrast)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Next step
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <span className="text-xs font-medium text-ink-soft">
            Caption step {stepIndex + 1} / {steps.length}
          </span>
        </div>
      </div>
    </section>
  );
}
