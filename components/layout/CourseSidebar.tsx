"use client";

import { BookOpen, CheckCircle2, Clock, Lock } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export interface SidebarLessonItem {
  id: string;
  title: string;
  estimatedMinutes: number;
}

export interface SidebarModuleItem {
  id: string;
  order: number;
  title: string;
  comingSoon: boolean;
  plannedLessonsCount: number;
  lessons: SidebarLessonItem[];
}

interface CourseSidebarProps {
  modules: SidebarModuleItem[];
  onNavigate?: () => void;
}

export function CourseSidebar({ modules, onNavigate }: CourseSidebarProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Course map" className="flex flex-col gap-5">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <Link
          href="/map"
          onClick={onNavigate}
          className="inline-flex items-center gap-2 text-sm font-semibold text-teal hover:underline"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Full Course Map
        </Link>
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="text-xs font-medium text-ink-soft hover:text-ink hover:underline"
        >
          Progress
        </Link>
      </div>

      <ol className="flex flex-col gap-4">
        {modules.map((mod) => {
          const hasLessons = mod.lessons.length > 0;
          return (
            <li key={mod.id} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-ink">
                  {mod.order}. {mod.title}
                </span>
                {mod.comingSoon && !hasLessons ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-xs text-ink-soft">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    Soon
                  </span>
                ) : null}
              </div>

              {hasLessons ? (
                <ul className="ml-2 flex flex-col gap-1 border-l border-line pl-3">
                  {mod.lessons.map((lesson) => {
                    const href = `/learn/${mod.id}/${lesson.id}`;
                    const isActive = pathname === href;
                    return (
                      <li key={lesson.id}>
                        <Link
                          href={href}
                          onClick={onNavigate}
                          aria-current={isActive ? "page" : undefined}
                          className={`group flex items-start justify-between gap-2 rounded-md px-2.5 py-1.5 text-sm transition-colors ${
                            isActive
                              ? "bg-board text-chalk font-semibold"
                              : "text-ink-soft hover:bg-muted hover:text-ink"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <CheckCircle2
                              className={`h-3.5 w-3.5 shrink-0 ${
                                isActive ? "text-chalk-yellow" : "text-teal/70"
                              }`}
                              aria-hidden="true"
                            />
                            <span>{lesson.title}</span>
                          </span>
                          <span
                            className={`inline-flex shrink-0 items-center gap-1 text-xs ${
                              isActive ? "text-chalk/80" : "text-ink-soft"
                            }`}
                          >
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {lesson.estimatedMinutes}m
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="ml-2 border-l border-line pl-3 text-xs text-ink-soft">
                  {mod.plannedLessonsCount} lessons planned — coming soon
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
