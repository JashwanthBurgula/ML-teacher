import { z } from "zod";

export const TeachingStepSchema = z.object({
  text: z.string().min(1, "Step text cannot be empty"),
  cue: z.string().min(1).optional(),
  pauseMs: z.number().int().min(0).max(10000).optional(),
});

export const KeyTermSchema = z.object({
  term: z.string().min(1, "Key term cannot be empty"),
  meaning: z.string().min(1, "Key term meaning cannot be empty"),
});

const BaseQuestionSchema = z.object({
  id: z.string().min(1, "Question id is required"),
  prompt: z.string().min(1, "Question prompt is required"),
  explanation: z.string().min(1, "Question explanation is required"),
  topic: z.string().min(1).optional(),
});

export const SingleChoiceQuestionSchema = BaseQuestionSchema.extend({
  type: z.literal("single-choice"),
  options: z.array(z.string().min(1)).min(2, "At least 2 options are required"),
  correctIndex: z.number().int().min(0),
}).refine((q) => q.correctIndex < q.options.length, {
  message: "correctIndex must be within options bounds",
  path: ["correctIndex"],
});

export const MultipleChoiceQuestionSchema = BaseQuestionSchema.extend({
  type: z.literal("multiple-choice"),
  options: z.array(z.string().min(1)).min(2, "At least 2 options are required"),
  correctIndices: z.array(z.number().int().min(0)).min(1, "At least 1 correct index is required"),
}).refine((q) => q.correctIndices.every((idx) => idx < q.options.length), {
  message: "All correctIndices must be within options bounds",
  path: ["correctIndices"],
});

export const TrueFalseQuestionSchema = BaseQuestionSchema.extend({
  type: z.literal("true-false"),
  correctAnswer: z.boolean(),
});

export const FillBlankQuestionSchema = BaseQuestionSchema.extend({
  type: z.literal("fill-in-the-blank"),
  acceptedAnswers: z.array(z.string().min(1)).min(1, "At least 1 accepted answer is required"),
  caseSensitive: z.boolean().optional(),
});

export const QuestionSchema = z.union([
  SingleChoiceQuestionSchema,
  MultipleChoiceQuestionSchema,
  TrueFalseQuestionSchema,
  FillBlankQuestionSchema,
]);

export const ExerciseTestSchema = z.object({
  call: z.string().min(1, "Test call expression is required"),
  expected: z.string(),
  description: z.string().min(1).optional(),
});

export const ExerciseSchema = z.object({
  id: z.string().min(1, "Exercise id is required"),
  task: z.string().min(1, "Exercise task is required"),
  starterCode: z.string().min(1, "Exercise starterCode is required"),
  tests: z.array(ExerciseTestSchema).min(1, "At least 1 unit test is required"),
  hints: z.array(z.string().min(1)).length(3, "Exactly 3 progressive hints are required"),
  solution: z.string().min(1, "Exercise solution is required"),
  packages: z.array(z.string().min(1)).optional(),
  colabUrl: z.string().url().optional(),
});

export const LessonSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, "Lesson id must be lowercase kebab-case"),
  module: z.string().regex(/^[a-z0-9-]+$/, "Module slug must be lowercase kebab-case"),
  title: z.string().min(1, "Lesson title is required"),
  estimatedMinutes: z.number().int().min(1).max(120),
  prerequisites: z.array(z.string().min(1)),
  scene: z.string().min(1, "Scene id is required"),
  steps: z.array(TeachingStepSchema).min(1, "At least 1 teaching step is required"),
  definition: z.string().min(1, "Definition is required"),
  example: z.string().min(1, "Example is required"),
  keyTerms: z.array(KeyTermSchema).min(1, "At least 1 key term is required"),
  quiz: z.array(QuestionSchema).min(3, "Quiz must have at least 3 questions").max(10),
  exercise: ExerciseSchema,
  summary: z.array(z.string().min(1)).min(1, "Summary must have at least 1 bullet"),
});

export const ModuleMetaSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, "Module id must be lowercase kebab-case"),
  order: z.number().int().min(1).max(20),
  title: z.string().min(1),
  description: z.string().min(1),
  comingSoon: z.boolean(),
  plannedLessonsCount: z.number().int().min(1).max(20),
  lessonIds: z.array(z.string().min(1)),
});

export const CurriculumSchema = z.object({
  modules: z.array(ModuleMetaSchema).min(1),
});

export type TeachingStep = z.infer<typeof TeachingStepSchema>;
export type KeyTerm = z.infer<typeof KeyTermSchema>;
export type Question = z.infer<typeof QuestionSchema>;
export type ExerciseTest = z.infer<typeof ExerciseTestSchema>;
export type Exercise = z.infer<typeof ExerciseSchema>;
export type Lesson = z.infer<typeof LessonSchema>;
export type ModuleMeta = z.infer<typeof ModuleMetaSchema>;
export type Curriculum = z.infer<typeof CurriculumSchema>;
