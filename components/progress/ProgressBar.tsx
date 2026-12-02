"use client";

import { motion, useReducedMotion } from "framer-motion";

interface ProgressBarProps {
  value: number;
  max: number;
  label?: string;
  compact?: boolean;
}

export function ProgressBar({
  value,
  max,
  label,
  compact = false,
}: ProgressBarProps) {
  const prefersReduced = useReducedMotion();
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  return (
    <div className="flex w-full flex-col gap-1">
      {label ? (
        <div className="flex items-center justify-between text-xs text-ink-soft">
          <span>{label}</span>
          <span className="font-mono font-semibold text-ink">{percent}%</span>
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Course progress"}
        className={`w-full overflow-hidden rounded-full bg-muted ${
          compact ? "h-1.5" : "h-2.5"
        }`}
      >
        <motion.div
          className="h-full rounded-full bg-teal"
          initial={prefersReduced ? { width: `${percent}%` } : { width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
