"use client";

import { MessageSquareText, Volume2 } from "lucide-react";

interface SpeechBubbleProps {
  text: string;
  stepIndex: number;
  totalSteps: number;
  captionsVisible: boolean;
  isSpeaking: boolean;
  ttsModeLabel: string;
}

export function SpeechBubble({
  text,
  stepIndex,
  totalSteps,
  captionsVisible,
  isSpeaking,
  ttsModeLabel,
}: SpeechBubbleProps) {
  return (
    <div
      className="relative rounded-xl border border-line bg-surface p-4 shadow-sm sm:p-5"
      role="region"
      aria-live="polite"
      aria-label="Mister B speech captions"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
        <span className="inline-flex items-center gap-1.5 font-semibold text-teal">
          <Volume2
            className={`h-4 w-4 ${isSpeaking ? "animate-pulse" : ""}`}
            aria-hidden="true"
          />
          Mister B (MR.B) says:
        </span>
        <span className="font-mono">
          Step {stepIndex + 1}/{totalSteps} • {ttsModeLabel}
        </span>
      </div>

      {captionsVisible ? (
        <p className="text-base leading-relaxed text-ink sm:text-lg">{text}</p>
      ) : (
        <p className="inline-flex items-center gap-2 text-sm italic text-ink-soft">
          <MessageSquareText className="h-4 w-4" aria-hidden="true" />
          Captions are hidden. Toggle &ldquo;Captions&rdquo; below to show text.
        </p>
      )}
    </div>
  );
}
