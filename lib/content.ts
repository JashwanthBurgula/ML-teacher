import fs from "node:fs";
import path from "node:path";
import { ZodError } from "zod";
import {
  CurriculumSchema,
  LessonSchema,
  type Curriculum,
  type Lesson,
  type ModuleMeta,
} from "./schema";

export interface ModuleWithLessons extends ModuleMeta {
  lessons: Lesson[];
}

export class ContentValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContentValidationError";
  }
}

function formatZodError(filePath: string, error: ZodError): string {
  const details = error.issues
    .map((issue) => {
      const loc = issue.path.length > 0 ? issue.path.join(".") : "<root>";
      return `  - [${loc}]: ${issue.message}`;
    })
    .join("\n");
  return `Invalid content in ${filePath}:\n${details}`;
}

function readJsonFile(filePath: string): unknown {
  if (!fs.existsSync(filePath)) {
    throw new ContentValidationError(`Missing required content file: ${filePath}`);
  }
  const raw = fs.readFileSync(filePath, "utf8");
  try {
    return JSON.parse(raw) as unknown;
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    throw new ContentValidationError(`Malformed JSON in ${filePath}: ${reason}`);
  }
}

export function getDefaultContentRoot(): string {
  return path.join(process.cwd(), "content");
}

export function loadCurriculum(contentRoot = getDefaultContentRoot()): Curriculum {
  const curriculumPath = path.join(contentRoot, "curriculum.json");
  const raw = readJsonFile(curriculumPath);
  const parsed = CurriculumSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ContentValidationError(formatZodError(curriculumPath, parsed.error));
  }
  return parsed.data;
}

export function loadLessonFile(filePath: string): Lesson {
  const raw = readJsonFile(filePath);
  const parsed = LessonSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ContentValidationError(formatZodError(filePath, parsed.error));
  }
  return parsed.data;
}

export function loadAllModulesWithLessons(
  contentRoot = getDefaultContentRoot()
): ModuleWithLessons[] {
  const curriculum = loadCurriculum(contentRoot);
  const seenLessonIds = new Set<string>();
  const allModules: ModuleWithLessons[] = [];

  const sortedModules = [...curriculum.modules].sort((a, b) => a.order - b.order);

  for (const mod of sortedModules) {
    const lessons: Lesson[] = [];
    for (const lessonId of mod.lessonIds) {
      const lessonPath = path.join(contentRoot, "modules", mod.id, `${lessonId}.json`);
      const lesson = loadLessonFile(lessonPath);

      if (lesson.id !== lessonId) {
        throw new ContentValidationError(
          `Lesson id mismatch in ${lessonPath}: expected "${lessonId}", found "${lesson.id}"`
        );
      }
      if (lesson.module !== mod.id) {
        throw new ContentValidationError(
          `Lesson module mismatch in ${lessonPath}: expected "${mod.id}", found "${lesson.module}"`
        );
      }
      if (seenLessonIds.has(lesson.id)) {
        throw new ContentValidationError(`Duplicate lesson id "${lesson.id}" across curriculum`);
      }

      seenLessonIds.add(lesson.id);
      lessons.push(lesson);
    }

    allModules.push({
      ...mod,
      lessons,
    });
  }

  for (const mod of allModules) {
    for (const lesson of mod.lessons) {
      for (const prereq of lesson.prerequisites) {
        if (!seenLessonIds.has(prereq)) {
          throw new ContentValidationError(
            `Lesson "${lesson.id}" references unknown prerequisite "${prereq}"`
          );
        }
      }
    }
  }

  return allModules;
}

export function getAllLessons(contentRoot = getDefaultContentRoot()): Lesson[] {
  return loadAllModulesWithLessons(contentRoot).flatMap((m) => m.lessons);
}

export function getModuleById(
  moduleId: string,
  contentRoot = getDefaultContentRoot()
): ModuleWithLessons | null {
  const modules = loadAllModulesWithLessons(contentRoot);
  return modules.find((m) => m.id === moduleId) ?? null;
}

export function getLessonBySlug(
  moduleId: string,
  lessonId: string,
  contentRoot = getDefaultContentRoot()
): Lesson | null {
  const mod = getModuleById(moduleId, contentRoot);
  if (!mod) return null;
  return mod.lessons.find((l) => l.id === lessonId) ?? null;
}

export function getAdjacentLessons(
  lessonId: string,
  contentRoot = getDefaultContentRoot()
): { previous: Lesson | null; next: Lesson | null } {
  const ordered = getAllLessons(contentRoot);
  const idx = ordered.findIndex((l) => l.id === lessonId);
  if (idx === -1) {
    return { previous: null, next: null };
  }
  return {
    previous: idx > 0 ? ordered[idx - 1] : null,
    next: idx < ordered.length - 1 ? ordered[idx + 1] : null,
  };
}

export interface GlossaryEntry {
  term: string;
  meaning: string;
  lessonId: string;
  lessonTitle: string;
  moduleId: string;
  moduleTitle: string;
}

export function getAllGlossaryEntries(
  contentRoot = getDefaultContentRoot()
): GlossaryEntry[] {
  const modules = loadAllModulesWithLessons(contentRoot);
  const entries: GlossaryEntry[] = [];

  for (const mod of modules) {
    for (const lesson of mod.lessons) {
      for (const kt of lesson.keyTerms) {
        entries.push({
          term: kt.term,
          meaning: kt.meaning,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          moduleId: mod.id,
          moduleTitle: mod.title,
        });
      }
    }
  }

  return entries.sort((a, b) => a.term.localeCompare(b.term));
}
