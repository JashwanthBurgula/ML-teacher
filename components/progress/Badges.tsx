"use client";

import {
  Award,
  BookOpen,
  Bot,
  Flame,
  GraduationCap,
  Lock,
  Network,
  Sparkles,
} from "lucide-react";
import { BADGE_CATALOG } from "@/lib/progress";

interface BadgesProps {
  earnedBadges: Record<string, string>;
}

function BadgeIcon({ icon, earned }: { icon: string; earned: boolean }) {
  const cls = `h-5 w-5 ${earned ? "text-chalk-yellow" : "text-ink-soft"}`;
  switch (icon) {
    case "graduation-cap":
      return <GraduationCap className={cls} aria-hidden="true" />;
    case "network":
      return <Network className={cls} aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className={cls} aria-hidden="true" />;
    case "book-open":
      return <BookOpen className={cls} aria-hidden="true" />;
    case "bot":
      return <Bot className={cls} aria-hidden="true" />;
    case "flame":
      return <Flame className={cls} aria-hidden="true" />;
    default:
      return <Award className={cls} aria-hidden="true" />;
  }
}

export function Badges({ earnedBadges }: BadgesProps) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {BADGE_CATALOG.map((badge) => {
        const earnedAt = earnedBadges[badge.id];
        const earned = Boolean(earnedAt);

        return (
          <li
            key={badge.id}
            className={`classroom-card-hover flex items-start gap-3 rounded-xl border p-4 ${
              earned
                ? "border-teal bg-surface"
                : "border-line bg-muted/40 opacity-75"
            }`}
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                earned ? "bg-board" : "bg-muted"
              }`}
            >
              {earned ? (
                <BadgeIcon icon={badge.icon} earned />
              ) : (
                <Lock className="h-4 w-4 text-ink-soft" aria-hidden="true" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="font-heading text-sm font-bold text-ink">
                  {badge.title}
                </p>
                {earned ? (
                  <span className="rounded-full bg-teal/15 px-2 py-0.5 text-[11px] font-semibold text-teal">
                    Earned
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-xs text-ink-soft">
                {badge.description}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
