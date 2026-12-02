import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { getAllLessons } from "@/lib/content";

function hasPython(): boolean {
  try {
    execFileSync("python", ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

describe("Python exercise reference solutions", () => {
  it("passes all unit tests for every lesson exercise using Python", () => {
    if (!hasPython()) {
      return;
    }

    const lessons = getAllLessons();
    for (const lesson of lessons) {
      const checks = lesson.exercise.tests
        .map(
          (t) =>
            `assert str(${t.call}).strip() == ${JSON.stringify(
              t.expected.trim()
            )}, f"Failed ${t.call}: got {str(${t.call})}"`
        )
        .join("\n");

      const script = `${lesson.exercise.solution}\n${checks}\n`;
      execFileSync("python", ["-c", script], { encoding: "utf8" });
    }
    expect(lessons.length).toBeGreaterThanOrEqual(6);
  });
});
