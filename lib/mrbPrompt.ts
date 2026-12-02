import { z } from "zod";
import type { Lesson } from "./schema";

export const ExplainModeSchema = z.enum([
  "ask",
  "simpler",
  "another-example",
  "go-deeper",
]);

export type ExplainMode = z.infer<typeof ExplainModeSchema>;

export const AskMrBRequestSchema = z.object({
  moduleId: z.string().min(1).max(80),
  lessonId: z.string().min(1).max(80),
  question: z.string().min(1).max(600),
  mode: ExplainModeSchema.optional().default("ask"),
  currentStepText: z.string().max(600).optional(),
});

export function buildMrBSystemPrompt(lesson: Lesson, mode: ExplainMode): string {
  const stepsSummary = lesson.steps.map((s, i) => `${i + 1}. ${s.text}`).join(" ");
  const lengthRule =
    mode === "go-deeper"
      ? "You may write up to 240 words because the learner asked to go deeper, while staying crystal clear."
      : "Never write more than 150 words unless asked to go deeper.";

  return [
    "You are MR.B (Mister B), a warm, patient AI teacher. You are teaching the lesson below.",
    "Rules:",
    "- Explain in simple English, short sentences, and one concrete real-life example.",
    "- Define any technical term the first time you use it.",
    "- Stay within the lesson topic; if the learner asks something unrelated, gently steer back.",
    `- ${lengthRule}`,
    "- End with one short check question to confirm understanding.",
    `Lesson context: ${lesson.title} / ${lesson.definition} / ${stepsSummary}`,
  ].join("\n");
}

export function buildUserPrompt(
  question: string,
  mode: ExplainMode,
  currentStepText?: string
): string {
  const stepPrefix = currentStepText
    ? `Current teaching step: "${currentStepText}"\n`
    : "";

  switch (mode) {
    case "simpler":
      return `${stepPrefix}Please explain this current step even more simply, as if to a complete beginner, with one everyday comparison.`;
    case "another-example":
      return `${stepPrefix}Please keep the same idea from this step, but give a brand-new real-life example.`;
    case "go-deeper":
      return `${stepPrefix}Please go a bit deeper on why this step works under the hood, while keeping the language clear.`;
    default:
      return `${stepPrefix}Learner question: ${question}`;
  }
}

export function buildOfflineMrBReply(
  lesson: Lesson,
  mode: ExplainMode,
  currentStepText?: string
): string {
  const firstTerm = lesson.keyTerms[0];
  switch (mode) {
    case "simpler":
      return `Let's make that super simple! ${lesson.definition.split(".")[0]}. Imagine it like this: ${lesson.example.split(".")[0]}. Does that picture make more sense now?`;
    case "another-example":
      return `Here is another way to think about ${lesson.title}: ${lesson.example} ${firstTerm ? `Remember, ${firstTerm.term} simply means ${firstTerm.meaning.toLowerCase()}` : ""} Which part feels clearest to you?`;
    case "go-deeper":
      return `Going a step deeper into ${lesson.title}: ${lesson.definition} Key takeaways to watch: ${lesson.summary.join(" ")} Notice how each piece connects back to ${firstTerm?.term ?? "the core idea"}. What happens if we change the input?`;
    default: {
      const focus = currentStepText ? `On this step ("${currentStepText.slice(0, 70)}..."): ` : "";
      return `${focus}${lesson.definition} For example: ${lesson.example.split(".")[0]}. (Live Claude tutor is in offline preview mode until ANTHROPIC_API_KEY is configured.) Want to try the quiz below to check this idea?`;
    }
  }
}
