"use client";

import { ArrowRight, Clock } from "lucide-react";
import Link from "next/link";
import { useProgress } from "./ProgressProvider";

export interface LessonSummaryCard {
  id: string;
  module: string;
  moduleTitle: string;
  title: string;
  estimatedMinutes: number;
}

interface ContinueCardProps {
  lessons: LessonSummaryCard[];
}

export function ContinueCard({ lessons }: ContinueCardProps) {
  const { progress } = useProgress();

  const target =
    lessons.find((l) => l.id === progress.lastLessonId) ??
    lessons.find((l) => progress.lessons[l.id]?.status !== "completed") ??
    lessons[0];

  if (!target) return null;

  const status = progress.lessons[target.id]?.status ?? "not_started";
  const label =
    status === "completed"
      ? "Review lesson"
      : status === "in_progress"
        ? "In progress"
        : "Up Next";

  return (
    <section aria-labelledby="continue-heading" className="flex flex-col gap-3">
      <h2
        id="continue-heading"
        className="font-heading text-xl font-bold text-ink"
      >
        Continue where you left off
      </h2>
      <Link
        href={`/learn/${target.module}/${target.id}`}
        className="classroom-card-hover group flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface p-5"
      >
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-teal">
            {label} • {target.moduleTitle}
          </span>
          <span className="font-heading text-lg font-bold text-ink group-hover:text-teal">
            {target.title}
          </span>
          <span className="flex items-center gap-1.5 text-sm text-ink-soft">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {target.estimatedMinutes} min • Includes quiz &amp; Python exercise
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-teal px-4 py-2 text-sm font-semibold text-[var(--accent-teal-contrast)]">
          {status === "in_progress" ? "Resume lesson" : "Open lesson"}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </Link>
    </section>
  );
}
