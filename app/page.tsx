import { ArrowRight, BookOpen, Clock, Code2, Sparkles } from "lucide-react";
import Link from "next/link";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { MrB } from "@/components/teacher/MrB";
import { getAllLessons, loadAllModulesWithLessons } from "@/lib/content";

export default function HomePage() {
  const modules = loadAllModulesWithLessons();
  const lessons = getAllLessons();
  const firstLesson = lessons[0];

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-10 pb-12">
      {/* Classroom Chalkboard Hero */}
      <section className="chalkboard-frame rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="flex flex-1 flex-col gap-4">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-chalk/25 bg-black/20 px-3 py-1 text-xs font-medium text-chalk-yellow">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-chalk text-base leading-none">
                Welcome to Room 101
              </span>
            </div>

            <h1 className="font-heading text-3xl font-bold leading-tight text-chalk sm:text-4xl">
              Learn Artificial Intelligence in plain English with Mister B (MR.B).
            </h1>

            <p className="font-editorial text-base leading-relaxed text-chalk/90 sm:text-lg">
              Every lesson follows one clear rhythm: listen to Mister B explain
              on the chalkboard, explore an interactive diagram, pass the quiz,
              and run real Python in your browser.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {firstLesson ? (
                <Link
                  href={`/learn/${firstLesson.module}/${firstLesson.id}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-chalk-yellow px-5 py-3 text-sm font-bold text-[#1a1f1d] transition-transform hover:-translate-y-0.5"
                >
                  Start Lesson 1: {firstLesson.title}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : null}

              <Link
                href="/map"
                className="inline-flex items-center gap-2 rounded-lg border border-chalk/35 px-4 py-3 text-sm font-semibold text-chalk transition-colors hover:bg-white/10"
              >
                Browse Course Map
              </Link>
            </div>
          </div>

          <div className="shrink-0 self-center">
            <MrB state="idle" />
          </div>
        </div>
      </section>

      {/* Continue where you left off */}
      {firstLesson ? (
        <ScrollReveal>
          <section aria-labelledby="continue-heading" className="flex flex-col gap-3">
            <h2
              id="continue-heading"
              className="font-heading text-xl font-bold text-ink"
            >
              Continue where you left off
            </h2>
            <Link
              href={`/learn/${firstLesson.module}/${firstLesson.id}`}
              className="classroom-card-hover group flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface p-5"
            >
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-teal">
                  Up Next • Foundations
                </span>
                <span className="font-heading text-lg font-bold text-ink group-hover:text-teal">
                  {firstLesson.title}
                </span>
                <span className="flex items-center gap-1.5 text-sm text-ink-soft">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {firstLesson.estimatedMinutes} min • Includes quiz &amp; Python exercise
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-teal px-4 py-2 text-sm font-semibold text-[var(--accent-teal-contrast)]">
                Open lesson
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          </section>
        </ScrollReveal>
      ) : null}

      {/* How each lesson works */}
      <ScrollReveal delay={0.05}>
        <section aria-labelledby="loop-heading" className="flex flex-col gap-4">
          <h2 id="loop-heading" className="font-heading text-xl font-bold text-ink">
            How every lesson works
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="classroom-card-hover rounded-xl border border-line bg-surface p-4">
              <BookOpen className="h-5 w-5 text-teal" aria-hidden="true" />
              <h3 className="mt-2 font-heading text-base font-bold text-ink">
                1. Watch &amp; Listen
              </h3>
              <p className="mt-1 text-sm text-ink-soft">
                Mister B breaks the idea into short steps with captions and animations.
              </p>
            </div>
            <div className="classroom-card-hover rounded-xl border border-line bg-surface p-4">
              <Sparkles className="h-5 w-5 text-orange" aria-hidden="true" />
              <h3 className="mt-2 font-heading text-base font-bold text-ink">
                2. Check Understanding
              </h3>
              <p className="mt-1 text-sm text-ink-soft">
                Answer quick quiz questions with instant one-line explanations.
              </p>
            </div>
            <div className="classroom-card-hover rounded-xl border border-line bg-surface p-4">
              <Code2 className="h-5 w-5 text-teal" aria-hidden="true" />
              <h3 className="mt-2 font-heading text-base font-bold text-ink">
                3. Code in Python
              </h3>
              <p className="mt-1 text-sm text-ink-soft">
                Build a working piece of the concept right in your browser.
              </p>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Curriculum overview */}
      <ScrollReveal delay={0.05}>
        <section aria-labelledby="curriculum-heading" className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2
              id="curriculum-heading"
              className="font-heading text-xl font-bold text-ink"
            >
              Featured Lessons ({lessons.length})
            </h2>
            <Link href="/map" className="text-sm font-semibold text-teal hover:underline">
              View all {modules.length} modules
            </Link>
          </div>

          <ul className="grid gap-3 sm:grid-cols-2">
            {lessons.map((lesson, idx) => (
              <li key={lesson.id}>
                <Link
                  href={`/learn/${lesson.module}/${lesson.id}`}
                  className="classroom-card-hover flex h-full flex-col justify-between gap-3 rounded-xl border border-line bg-surface p-4"
                >
                  <div>
                    <span className="font-chalk text-base font-semibold text-orange">
                      Lesson {idx + 1}
                    </span>
                    <h3 className="mt-0.5 font-heading text-base font-bold text-ink">
                      {lesson.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm text-ink-soft">
                      {lesson.definition}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal">
                    Start ({lesson.estimatedMinutes} min)
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </ScrollReveal>
    </div>
  );
}
