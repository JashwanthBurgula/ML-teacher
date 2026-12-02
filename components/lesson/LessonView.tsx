import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Code2,
  HelpCircle,
  Lightbulb,
} from "lucide-react";
import Link from "next/link";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ClassroomStage } from "@/components/teacher/ClassroomStage";
import type { Lesson } from "@/lib/schema";
import { KeyTermsChips } from "./KeyTermsChips";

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

      {/* 1. Stage: animation + Mister B (MR.B) + speech bubble + controls */}
      <ClassroomStage
        title={lesson.title}
        sceneId={lesson.scene}
        steps={lesson.steps}
      />

      {/* 2. Easy definition */}
      <ScrollReveal>
        <section aria-labelledby="section-definition" className="flex flex-col gap-3">
          <h2
            id="section-definition"
            className="font-heading text-xl font-bold text-ink"
          >
            In plain English
          </h2>
          <p className="classroom-card-hover font-editorial rounded-xl border border-line bg-surface p-5 text-base leading-relaxed text-ink sm:text-lg">
            {lesson.definition}
          </p>
        </section>
      </ScrollReveal>

      {/* 3. Real-life example */}
      <ScrollReveal delay={0.05}>
        <section aria-labelledby="section-example" className="flex flex-col gap-3">
          <h2
            id="section-example"
            className="flex items-center gap-2 font-heading text-xl font-bold text-ink"
          >
            <Lightbulb className="h-5 w-5 text-orange" aria-hidden="true" />
            Real-life example
          </h2>
          <div className="classroom-card-hover rounded-xl border-l-4 border-orange bg-muted p-5 text-base leading-relaxed text-ink">
            {lesson.example}
          </div>
        </section>
      </ScrollReveal>

      {/* 4. Key terms */}
      <ScrollReveal delay={0.05}>
        <section aria-labelledby="section-key-terms" className="flex flex-col gap-3">
          <h2
            id="section-key-terms"
            className="flex items-center gap-2 font-heading text-xl font-bold text-ink"
          >
            <BookOpenCheck className="h-5 w-5 text-teal" aria-hidden="true" />
            Key terms
          </h2>
          <p className="text-sm text-ink-soft">
            Tap any term below to read its meaning.
          </p>
          <KeyTermsChips terms={lesson.keyTerms} />
        </section>
      </ScrollReveal>

      {/* 5. Quiz preview (interactive quiz engine arrives in Phase 3) */}
      <ScrollReveal delay={0.05}>
        <section aria-labelledby="section-quiz" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="section-quiz"
              className="flex items-center gap-2 font-heading text-xl font-bold text-ink"
            >
              <HelpCircle className="h-5 w-5 text-teal" aria-hidden="true" />
              Quick check ({lesson.quiz.length} questions)
            </h2>
            <span className="text-xs font-medium text-ink-soft">
              Interactive quiz &amp; scoring in Phase 3
            </span>
          </div>

          <ol className="flex flex-col gap-3">
            {lesson.quiz.map((question, idx) => (
              <li
                key={question.id}
                className="classroom-card-hover rounded-xl border border-line bg-surface p-4"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-medium text-ink">
                    {idx + 1}. {question.prompt}
                  </p>
                  <span className="shrink-0 rounded bg-muted px-2 py-0.5 font-mono text-xs text-ink-soft">
                    {question.type}
                  </span>
                </div>
                {"options" in question ? (
                  <ul className="mt-2 grid gap-1.5 text-sm text-ink-soft sm:grid-cols-2">
                    {question.options.map((opt) => (
                      <li
                        key={opt}
                        className="rounded-md border border-line/80 bg-page px-3 py-1.5"
                      >
                        {opt}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ol>
        </section>
      </ScrollReveal>

      {/* 6. Coding exercise preview */}
      <ScrollReveal delay={0.05}>
        <section aria-labelledby="section-exercise" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="section-exercise"
              className="flex items-center gap-2 font-heading text-xl font-bold text-ink"
            >
              <Code2 className="h-5 w-5 text-orange" aria-hidden="true" />
              Hands-on Python exercise
            </h2>
            <span className="text-xs font-medium text-ink-soft">
              Live Python runner in Phase 3
            </span>
          </div>

          <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-5">
            <p className="text-base text-ink">{lesson.exercise.task}</p>

            <pre className="overflow-x-auto rounded-lg bg-board p-4 text-sm text-chalk">
              <code>{lesson.exercise.starterCode}</code>
            </pre>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
              <span>{lesson.exercise.tests.length} automated checks ready</span>
              <span>{lesson.exercise.hints.length} progressive hints available</span>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* 7. Summary and Mark complete */}
      <ScrollReveal delay={0.05}>
        <section aria-labelledby="section-summary" className="flex flex-col gap-4">
          <h2
            id="section-summary"
            className="font-heading text-xl font-bold text-ink"
          >
            Lesson summary
          </h2>
          <div className="rounded-xl border border-line bg-surface p-5">
            <ul className="flex flex-col gap-2.5">
              {lesson.summary.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-ink">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-teal"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <span className="text-sm text-ink-soft">
                Progress saving &amp; XP unlock in Phase 4.
              </span>
              <button
                type="button"
                disabled
                className="rounded-lg bg-muted px-4 py-2 text-sm font-semibold text-ink-soft"
                title="Available once Phase 4 progress tracking is wired"
              >
                Mark complete (Phase 4)
              </button>
            </div>
          </div>
        </section>
      </ScrollReveal>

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
