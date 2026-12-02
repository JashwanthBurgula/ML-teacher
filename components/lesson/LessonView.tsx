import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import Link from "next/link";
import type { Lesson } from "@/lib/schema";
import { LessonInteractive } from "./LessonInteractive";

interface LessonViewProps {
  lesson: Lesson;
  moduleTitle: string;
  previousLesson: Lesson | null;
  nextLesson: Lesson | null;
}

export function LessonView({
  lesson,
  moduleTitle,
  previousLesson,
  nextLesson,
}: LessonViewProps) {
  return (
    <article className="mx-auto flex w-full max-w-[760px] flex-col gap-10 pb-12">
      {/* Lesson header */}
      <header className="flex flex-col gap-3 border-b border-line pb-5">
        <div className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
          <Link href="/map" className="font-medium text-teal hover:underline">
            {moduleTitle}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {lesson.estimatedMinutes} min lesson
          </span>
        </div>
        <h1 className="font-heading text-3xl font-bold text-ink sm:text-4xl">
          {lesson.title}
        </h1>
      </header>

      <LessonInteractive lesson={lesson} />

      {/* 8. Previous / Next navigation */}
      <nav
        aria-label="Lesson navigation"
        className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6"
      >
        {previousLesson ? (
          <Link
            href={`/learn/${previousLesson.module}/${previousLesson.id}`}
            className="classroom-card-hover inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-sm font-medium text-ink"
          >
            <ArrowLeft className="h-4 w-4 text-teal" aria-hidden="true" />
            <span className="flex flex-col">
              <span className="text-xs text-ink-soft">Previous</span>
              <span>{previousLesson.title}</span>
            </span>
          </Link>
        ) : (
          <div />
        )}

        {nextLesson ? (
          <Link
            href={`/learn/${nextLesson.module}/${nextLesson.id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-teal px-4 py-3 text-sm font-medium text-[var(--accent-teal-contrast)] transition-transform hover:-translate-y-0.5"
          >
            <span className="flex flex-col text-right">
              <span className="text-xs opacity-85">Next lesson</span>
              <span>{nextLesson.title}</span>
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : (
          <Link
            href="/map"
            className="classroom-card-hover inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-sm font-medium text-ink"
          >
            <span>Back to Course Map</span>
            <ArrowRight className="h-4 w-4 text-teal" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </article>
  );
}
