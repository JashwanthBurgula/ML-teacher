"use client";

import { Flame, GraduationCap, Menu, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useProgress } from "@/components/progress/ProgressProvider";
import {
  GlobalSearch,
  type SearchableLesson,
  type SearchableTerm,
} from "@/components/search/GlobalSearch";
import { CourseSidebar, type SidebarModuleItem } from "./CourseSidebar";
import { ThemeToggle } from "./ThemeToggle";

interface ClassroomShellProps {
  modules: SidebarModuleItem[];
  totalAvailableLessons: number;
  searchableLessons: SearchableLesson[];
  searchableTerms: SearchableTerm[];
  children: ReactNode;
}

export function ClassroomShell({
  modules,
  totalAvailableLessons,
  searchableLessons,
  searchableTerms,
  children,
}: ClassroomShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { progress } = useProgress();

  const completedCount = modules
    .flatMap((m) => m.lessons)
    .filter((l) => progress.lessons[l.id]?.status === "completed").length;
  const overallPercent =
    totalAvailableLessons > 0
      ? Math.round((completedCount / totalAvailableLessons) * 100)
      : 0;

  return (
    <div className="min-h-screen flex flex-col bg-page text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-board focus:px-4 focus:py-2 focus:text-chalk"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-course-drawer"
              aria-label={mobileMenuOpen ? "Close course map" : "Open course map"}
              className="inline-flex items-center justify-center rounded-lg border border-line bg-surface p-2 text-ink hover:bg-muted lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <Link
              href="/"
              className="flex items-center gap-2.5 text-ink hover:opacity-90"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-board text-chalk-yellow border-2 border-[#8a5a32]">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col">
                <span className="font-heading text-base font-bold leading-tight sm:text-lg">
                  Mister B’s AI Academy
                </span>
                <span className="text-xs text-ink-soft hidden sm:block">
                  Learn AI with MR.B • First principles to Agents
                </span>
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/dashboard"
              className="hidden sm:flex items-center gap-3 rounded-full border border-line bg-muted px-3 py-1 text-xs font-medium text-ink transition-colors hover:border-teal"
              aria-label="Learner XP, streak, and overall progress"
            >
              <span className="inline-flex items-center gap-1 text-teal font-semibold">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {progress.xp} XP
              </span>
              <span className="inline-flex items-center gap-1 text-orange font-semibold">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                {progress.streak}d
              </span>
              <span className="text-ink-soft font-mono">
                {overallPercent}%
              </span>
            </Link>

            <GlobalSearch
              lessons={searchableLessons}
              terms={searchableTerms}
            />

            <Link
              href="/glossary"
              className="hidden md:inline-flex rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink hover:bg-muted"
            >
              Glossary
            </Link>

            <Link
              href="/map"
              className="hidden md:inline-flex rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink hover:bg-muted"
            >
              Course Map
            </Link>

            <ThemeToggle />
          </div>
        </div>
      </header>

      {mobileMenuOpen ? (
        <div
          id="mobile-course-drawer"
          className="fixed inset-0 top-[61px] z-40 overflow-y-auto bg-surface p-5 lg:hidden"
        >
          <CourseSidebar
            modules={modules}
            onNavigate={() => setMobileMenuOpen(false)}
          />
        </div>
      ) : null}

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-8 px-4 py-6 sm:px-6 lg:py-8">
        <aside className="hidden w-72 shrink-0 lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-xl border border-line bg-surface p-4">
            <CourseSidebar modules={modules} />
          </div>
        </aside>

        <main id="main-content" className="min-w-0 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
