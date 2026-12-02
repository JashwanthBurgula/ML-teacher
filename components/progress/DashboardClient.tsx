"use client";

import { Award, CheckCircle2, Download, Flame, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { SidebarModuleItem } from "@/components/layout/CourseSidebar";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { downloadModuleCertificatePdf } from "@/lib/certificate";
import { AuthPanel } from "./AuthPanel";
import { Badges } from "./Badges";
import { ProgressBar } from "./ProgressBar";
import { useProgress } from "./ProgressProvider";

interface DashboardClientProps {
  modules: SidebarModuleItem[];
}

export function DashboardClient({ modules }: DashboardClientProps) {
  const { progress, user } = useProgress();
  const [certificateName, setCertificateName] = useState("");

  const availableLessons = modules.flatMap((m) => m.lessons);
  const completedCount = availableLessons.filter(
    (l) => progress.lessons[l.id]?.status === "completed"
  ).length;
  const earnedBadgeCount = Object.keys(progress.badges).length;

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-8 pb-12">
      <header className="border-b border-line pb-4">
        <h1 className="font-heading text-3xl font-bold text-ink">
          Learner Dashboard
        </h1>
        <p className="mt-1 text-base text-ink-soft">
          Track your XP, daily streak, completed lessons, and earned badges.
        </p>
      </header>

      {/* Key metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="classroom-card-hover rounded-xl border border-line bg-surface p-5">
          <Sparkles className="h-5 w-5 text-teal" aria-hidden="true" />
          <p className="mt-2 text-2xl font-bold text-ink">{progress.xp} XP</p>
          <p className="text-sm text-ink-soft">Total experience</p>
        </div>
        <div className="classroom-card-hover rounded-xl border border-line bg-surface p-5">
          <Flame className="h-5 w-5 text-orange" aria-hidden="true" />
          <p className="mt-2 text-2xl font-bold text-ink">
            {progress.streak} {progress.streak === 1 ? "day" : "days"}
          </p>
          <p className="text-sm text-ink-soft">Current streak</p>
        </div>
        <div className="classroom-card-hover rounded-xl border border-line bg-surface p-5">
          <Award className="h-5 w-5 text-teal" aria-hidden="true" />
          <p className="mt-2 text-2xl font-bold text-ink">
            {earnedBadgeCount}
          </p>
          <p className="text-sm text-ink-soft">Badges earned</p>
        </div>
      </div>

      {/* Overall progress */}
      <ScrollReveal>
        <section className="rounded-xl border border-line bg-surface p-5">
          <ProgressBar
            value={completedCount}
            max={availableLessons.length}
            label={`Overall completion (${completedCount} of ${availableLessons.length} ready lessons)`}
          />
        </section>
      </ScrollReveal>

      {/* Module progress breakdown & Certificates */}
      <ScrollReveal delay={0.04}>
        <section aria-labelledby="modules-progress" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2
              id="modules-progress"
              className="font-heading text-xl font-bold text-ink"
            >
              Module Progress &amp; Certificates
            </h2>
            <div className="flex items-center gap-2">
              <label htmlFor="cert-name" className="text-xs text-ink-soft">
                Certificate name:
              </label>
              <input
                id="cert-name"
                type="text"
                value={certificateName}
                onChange={(e) => setCertificateName(e.target.value)}
                placeholder={user?.email ?? "Your full name"}
                className="rounded-lg border border-line bg-surface px-3 py-1 text-xs text-ink"
              />
            </div>
          </div>
          <div className="flex flex-col gap-3">
            {modules
              .filter((m) => m.lessons.length > 0)
              .map((mod) => {
                const modCompleted = mod.lessons.filter(
                  (l) => progress.lessons[l.id]?.status === "completed"
                ).length;
                const allPassedAndDone =
                  mod.lessons.length > 0 &&
                  mod.lessons.every((l) => {
                    const rec = progress.lessons[l.id];
                    return rec?.status === "completed" && rec.quizPassed;
                  });

                return (
                  <div
                    key={mod.id}
                    className="rounded-xl border border-line bg-surface p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-[200px] flex-1">
                        <ProgressBar
                          value={modCompleted}
                          max={mod.lessons.length}
                          label={`${mod.order}. ${mod.title} (${modCompleted}/${mod.lessons.length})`}
                        />
                      </div>

                      {allPassedAndDone ? (
                        <button
                          type="button"
                          onClick={() =>
                            downloadModuleCertificatePdf({
                              learnerName:
                                certificateName.trim() ||
                                user?.email ||
                                "AI Academy Graduate",
                              moduleTitle: mod.title,
                              lessonCount: mod.lessons.length,
                              completionDate: new Date().toLocaleDateString(),
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-board px-3 py-1.5 text-xs font-semibold text-chalk-yellow transition-transform hover:-translate-y-0.5"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          Download Certificate (PDF)
                        </button>
                      ) : (
                        <span className="text-xs text-ink-soft">
                          Finish all lessons &amp; quizzes for PDF certificate
                        </span>
                      )}
                    </div>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {mod.lessons.map((lesson) => {
                        const rec = progress.lessons[lesson.id];
                        const done = rec?.status === "completed";
                        return (
                          <li key={lesson.id}>
                            <Link
                              href={`/learn/${mod.id}/${lesson.id}`}
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                                done
                                  ? "border-teal bg-teal/10 text-teal"
                                  : "border-line bg-page text-ink-soft hover:text-ink"
                              }`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{lesson.title}</span>
                              {rec?.quizScore !== null &&
                              rec?.quizScore !== undefined ? (
                                <span className="font-mono opacity-80">
                                  ({rec.quizScore}%)
                                </span>
                              ) : null}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
          </div>
        </section>
      </ScrollReveal>

      {/* Badges */}
      <ScrollReveal delay={0.05}>
        <section aria-labelledby="badges-heading" className="flex flex-col gap-3">
          <h2
            id="badges-heading"
            className="font-heading text-xl font-bold text-ink"
          >
            Badges
          </h2>
          <Badges earnedBadges={progress.badges} />
        </section>
      </ScrollReveal>

      {/* Supabase Auth & Sync */}
      <ScrollReveal delay={0.05}>
        <AuthPanel />
      </ScrollReveal>
    </div>
  );
}
