import { describe, expect, it } from "vitest";
import { scoreQuiz, type QuizAnswersMap } from "@/lib/quiz";
import type { Question } from "@/lib/schema";

const SAMPLE_QUESTIONS: Question[] = [
  {
    id: "q1",
    type: "single-choice",
    prompt: "Pick A",
    options: ["A", "B"],
    correctIndex: 0,
    explanation: "A is right",
    topic: "Topic One",
  },
  {
    id: "q2",
    type: "multiple-choice",
    prompt: "Pick 0 and 2",
    options: ["X", "Y", "Z"],
    correctIndices: [0, 2],
    explanation: "X and Z",
    topic: "Topic Two",
  },
  {
    id: "q3",
    type: "true-false",
    prompt: "True?",
    correctAnswer: true,
    explanation: "Yes",
    topic: "Topic Three",
  },
  {
    id: "q4",
    type: "fill-in-the-blank",
    prompt: "Fill ____",
    acceptedAnswers: ["token", "tokens"],
    caseSensitive: false,
    explanation: "Tokens!",
    topic: "Topic Four",
  },
];

describe("quiz scoring engine", () => {
  it("scores 100% and passes when all 4 question types are answered correctly", () => {
    const answers: QuizAnswersMap = {
      q1: { type: "single-choice", selectedIndex: 0 },
      q2: { type: "multiple-choice", selectedIndices: [2, 0] },
      q3: { type: "true-false", value: true },
      q4: { type: "fill-in-the-blank", text: "  Tokens  " },
    };

    const result = scoreQuiz(SAMPLE_QUESTIONS, answers);
    expect(result.scorePercent).toBe(100);
    expect(result.passed).toBe(true);
    expect(result.correctCount).toBe(4);
    expect(result.topicsToRevisit).toEqual([]);
  });

  it("fails below 70% and lists missed topics to revisit", () => {
    const answers: QuizAnswersMap = {
      q1: { type: "single-choice", selectedIndex: 0 },
      q2: { type: "multiple-choice", selectedIndices: [0] },
      q3: { type: "true-false", value: false },
      q4: { type: "fill-in-the-blank", text: "wrong" },
    };

    const result = scoreQuiz(SAMPLE_QUESTIONS, answers);
    expect(result.scorePercent).toBe(25);
    expect(result.passed).toBe(false);
    expect(result.topicsToRevisit).toEqual([
      "Topic Two",
      "Topic Three",
      "Topic Four",
    ]);
  });

  it("passes at 75% (above 70% pass mark)", () => {
    const answers: QuizAnswersMap = {
      q1: { type: "single-choice", selectedIndex: 0 },
      q2: { type: "multiple-choice", selectedIndices: [0, 2] },
      q3: { type: "true-false", value: true },
      q4: { type: "fill-in-the-blank", text: "wrong" },
    };

    const result = scoreQuiz(SAMPLE_QUESTIONS, answers);
    expect(result.scorePercent).toBe(75);
    expect(result.passed).toBe(true);
    expect(result.topicsToRevisit).toEqual(["Topic Four"]);
  });
});
