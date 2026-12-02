import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ContentValidationError,
  getAdjacentLessons,
  getAllLessons,
  getLessonBySlug,
  loadAllModulesWithLessons,
} from "@/lib/content";
import { LessonSchema } from "@/lib/schema";

describe("curriculum and lesson content validation", () => {
  it("loads all 12 curriculum modules and the 6 seeded prototype lessons", () => {
    const modules = loadAllModulesWithLessons();
    expect(modules).toHaveLength(12);

    const lessons = getAllLessons();
    expect(lessons.length).toBe(38);
    expect(lessons[0]?.id).toBe("ai-vs-ml-vs-dl");
    expect(lessons.some((l) => l.id === "linear-regression")).toBe(true);
    expect(lessons.some((l) => l.id === "neural-networks")).toBe(true);
    expect(lessons.some((l) => l.id === "how-llms-work")).toBe(true);
    expect(lessons.some((l) => l.id === "rag-basics")).toBe(true);
    expect(lessons.some((l) => l.id === "ai-agents")).toBe(true);
  });

  it("retrieves lessons by module and slug and computes adjacent navigation", () => {
    const lesson = getLessonBySlug("classical-machine-learning", "linear-regression");
    expect(lesson).not.toBeNull();
    expect(lesson?.title).toBe("Linear Regression");

    const adj = getAdjacentLessons("linear-regression");
    expect(adj.previous?.id).toBe("calculus-gradients");
    expect(adj.next?.id).toBe("classification-basics");

    const firstAdj = getAdjacentLessons("ai-vs-ml-vs-dl");
    expect(firstAdj.previous).toBeNull();
    expect(firstAdj.next?.id).toBe("history-of-ai");
  });

  it("rejects an invalid lesson schema with clear Zod field messages", () => {
    const badLesson = {
      id: "Bad_ID",
      module: "foundations",
      title: "",
      estimatedMinutes: 0,
      prerequisites: [],
      scene: "demo",
      steps: [],
      definition: "",
      example: "",
      keyTerms: [],
      quiz: [],
      exercise: {
        id: "ex-1",
        task: "Do work",
        starterCode: "pass",
        tests: [],
        hints: ["only one"],
        solution: "pass",
      },
      summary: [],
    };

    const result = LessonSchema.safeParse(badLesson);
    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((issue) => issue.path.join("."));
      expect(paths).toContain("id");
      expect(paths).toContain("steps");
      expect(paths).toContain("quiz");
      expect(paths).toContain("exercise.hints");
    }
  });

  it("throws ContentValidationError when a lesson file is missing or malformed", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "mrb-bad-content-"));
    try {
      fs.writeFileSync(
        path.join(tmpDir, "curriculum.json"),
        JSON.stringify({
          modules: [
            {
              id: "foundations",
              order: 1,
              title: "Foundations",
              description: "Desc",
              comingSoon: false,
              plannedLessonsCount: 6,
              lessonIds: ["missing-lesson"],
            },
          ],
        }),
        "utf8"
      );

      expect(() => loadAllModulesWithLessons(tmpDir)).toThrowError(
        ContentValidationError
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
