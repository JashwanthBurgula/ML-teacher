import { ArrowRight, Clock, Lock } from "lucide-react";
import Link from "next/link";
import { loadAllModulesWithLessons } from "@/lib/content";

export default function CourseMapPage() {
  const modules = loadAllModulesWithLessons();

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-8 pb-12">
      <header className="flex flex-col gap-2 border-b border-line pb-5">
        <h1 className="font-heading text-3xl font-bold text-ink">Course Map</h1>
        <p className="text-base text-ink-soft">
          Twelve structured modules taking you from AI basics to building real
          Agentic AI systems.
        </p>
      </header>

      <ol className="flex flex-col gap-5">
        {modules.map((mod) => {
          const hasLessons = mod.lessons.length > 0;
          return (
            <li
              key={mod.id}
              className="rounded-xl border border-line bg-surface p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-teal">
                    Module {mod.order}
                  </span>
                  <h2 className="font-heading text-xl font-bold text-ink">
                    {mod.title}
                  </h2>
                </div>

                {mod.comingSoon && !hasLessons ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-ink-soft">
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    Coming soon ({mod.plannedLessonsCount} lessons)
                  </span>
                ) : (
                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-ink-soft">
                    {mod.lessons.length} of {mod.plannedLessonsCount} lessons ready
                  </span>
                )}
              </div>

              <p className="mt-2 text-sm text-ink-soft">{mod.description}</p>

              {hasLessons ? (
                <ul className="mt-4 flex flex-col gap-2">
                  {mod.lessons.map((lesson) => (
                    <li key={lesson.id}>
                      <Link
                        href={`/learn/${mod.id}/${lesson.id}`}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-page px-4 py-3 text-sm transition-colors hover:border-teal"
                      >
                        <span className="font-semibold text-ink">
                          {lesson.title}
                        </span>
                        <span className="inline-flex items-center gap-3 text-xs text-ink-soft">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {lesson.estimatedMinutes} min
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-teal">
                            Open
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
