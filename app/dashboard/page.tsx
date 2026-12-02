import { Award, Flame, Sparkles } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6 pb-12">
      <header className="border-b border-line pb-4">
        <h1 className="font-heading text-3xl font-bold text-ink">
          Learner Dashboard
        </h1>
        <p className="mt-1 text-base text-ink-soft">
          XP, daily streaks, badges, and cross-device sync arrive in Phase 4.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface p-5">
          <Sparkles className="h-5 w-5 text-teal" aria-hidden="true" />
          <p className="mt-2 text-2xl font-bold text-ink">0 XP</p>
          <p className="text-sm text-ink-soft">Total experience</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5">
          <Flame className="h-5 w-5 text-orange" aria-hidden="true" />
          <p className="mt-2 text-2xl font-bold text-ink">0 days</p>
          <p className="text-sm text-ink-soft">Current streak</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5">
          <Award className="h-5 w-5 text-teal" aria-hidden="true" />
          <p className="mt-2 text-2xl font-bold text-ink">0</p>
          <p className="text-sm text-ink-soft">Badges earned</p>
        </div>
      </div>

      <div>
        <Link
          href="/map"
          className="inline-flex rounded-lg bg-teal px-4 py-2.5 text-sm font-semibold text-[var(--accent-teal-contrast)] hover:opacity-90"
        >
          Back to Course Map
        </Link>
      </div>
    </div>
  );
}
