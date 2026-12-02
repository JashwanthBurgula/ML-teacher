import { describe, expect, it } from "vitest";
import {
  computeNextStreak,
  createEmptyProgressState,
  markLessonCompleted,
  mergeProgressStates,
  recordExerciseSuccess,
  recordQuizResult,
} from "@/lib/progress";

describe("learner progress, streaks, XP, and badges", () => {
  it("computes consecutive, same-day, and reset streaks accurately", () => {
    expect(computeNextStreak(null, "2026-12-02", 0)).toBe(1);
    expect(computeNextStreak("2026-12-02", "2026-12-02", 4)).toBe(4);
    expect(computeNextStreak("2026-12-01", "2026-12-02", 2)).toBe(3);
    expect(computeNextStreak("2026-11-28", "2026-12-02", 5)).toBe(1);
  });

  it("awards XP idempotently and unlocks badges on completion", () => {
    const now = new Date("2026-12-02T10:00:00Z");
    let state = createEmptyProgressState();

    state = recordQuizResult(state, "neural-networks", 100, true, now);
    expect(state.xp).toBe(50);
    expect(state.badges["quiz-ace"]).toBeDefined();

    // Retaking quiz does not double-award pass XP
    state = recordQuizResult(state, "neural-networks", 100, true, now);
    expect(state.xp).toBe(50);

    state = recordExerciseSuccess(state, "neural-networks", now);
    expect(state.xp).toBe(100);

    state = markLessonCompleted(state, "neural-networks", now);
    expect(state.xp).toBe(125);
    expect(state.badges["first-step"]).toBeDefined();
    expect(state.badges["first-neural-network"]).toBeDefined();
  });

  it("merges local and remote progress keeping highest completion and XP", () => {
    const d1 = new Date("2026-12-01T10:00:00Z");
    const d2 = new Date("2026-12-02T10:00:00Z");

    let local = createEmptyProgressState();
    local = markLessonCompleted(local, "ai-vs-ml-vs-dl", d1);

    let remote = createEmptyProgressState();
    remote = recordQuizResult(remote, "linear-regression", 80, true, d2);

    const merged = mergeProgressStates(local, remote);
    expect(merged.lessons["ai-vs-ml-vs-dl"]?.status).toBe("completed");
    expect(merged.lessons["linear-regression"]?.quizPassed).toBe(true);
    expect(merged.xp).toBe(50);
  });
});
