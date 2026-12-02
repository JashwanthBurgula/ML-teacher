"use client";

import {
  Captions,
  CaptionsOff,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import type { PlaybackSpeed } from "@/lib/tts";

export type PlayState = "idle" | "playing" | "paused" | "completed";

interface TeachControlsProps {
  playState: PlayState;
  stepIndex: number;
  totalSteps: number;
  speed: PlaybackSpeed;
  captionsVisible: boolean;
  onTeachOrResume: () => void;
  onPause: () => void;
  onReplayStep: () => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  onToggleCaptions: () => void;
}

const SPEEDS: PlaybackSpeed[] = [0.75, 1, 1.25];

export function TeachControls({
  playState,
  stepIndex,
  totalSteps,
  speed,
  captionsVisible,
  onTeachOrResume,
  onPause,
  onReplayStep,
  onPrevStep,
  onNextStep,
  onSpeedChange,
  onToggleCaptions,
}: TeachControlsProps) {
  const isPlaying = playState === "playing";
  const isPaused = playState === "paused";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-muted/60 px-4 py-3">
      {/* Primary playback controls */}
      <div className="flex flex-wrap items-center gap-2">
        {isPlaying ? (
          <button
            type="button"
            onClick={onPause}
            className="inline-flex items-center gap-2 rounded-lg bg-orange px-4 py-2 text-sm font-bold text-white transition-transform hover:-translate-y-0.5"
          >
            <Pause className="h-4 w-4" aria-hidden="true" />
            Pause
          </button>
        ) : (
          <button
            type="button"
            onClick={onTeachOrResume}
            className="inline-flex items-center gap-2 rounded-lg bg-teal px-4 py-2 text-sm font-bold text-[var(--accent-teal-contrast)] transition-transform hover:-translate-y-0.5"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            {isPaused
              ? "Resume"
              : playState === "completed"
                ? "Teach again"
                : "Teach me"}
          </button>
        )}

        <button
          type="button"
          onClick={onReplayStep}
          aria-label="Replay current step"
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-muted"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Replay</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onPrevStep}
            disabled={stepIndex === 0}
            aria-label="Previous teaching step"
            className="inline-flex items-center justify-center rounded-lg border border-line bg-surface p-2 text-ink transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onNextStep}
            disabled={stepIndex >= totalSteps - 1}
            aria-label="Next teaching step"
            className="inline-flex items-center justify-center rounded-lg border border-line bg-surface p-2 text-ink transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Speed & Captions */}
      <div className="flex flex-wrap items-center gap-2">
        <div
          className="inline-flex items-center rounded-lg border border-line bg-surface p-0.5"
          role="group"
          aria-label="Playback speed"
        >
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSpeedChange(s)}
              aria-pressed={speed === s}
              className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                speed === s
                  ? "bg-board text-chalk-yellow"
                  : "text-ink-soft hover:text-ink"
              }`}
            >
              {s}x
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onToggleCaptions}
          aria-pressed={captionsVisible}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-muted"
        >
          {captionsVisible ? (
            <>
              <Captions className="h-4 w-4 text-teal" aria-hidden="true" />
              <span>Captions on</span>
            </>
          ) : (
            <>
              <CaptionsOff className="h-4 w-4 text-ink-soft" aria-hidden="true" />
              <span>Captions off</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
