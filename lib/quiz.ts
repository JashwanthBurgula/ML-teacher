import type { Question } from "./schema";

export type QuizAnswer =
  | { type: "single-choice"; selectedIndex: number }
  | { type: "multiple-choice"; selectedIndices: number[] }
  | { type: "true-false"; value: boolean }
  | { type: "fill-in-the-blank"; text: string };

export type QuizAnswersMap = Record<string, QuizAnswer>;

export interface QuestionResult {
  questionId: string;
  correct: boolean;
  explanation: string;
  topic?: string;
}

export interface QuizEvaluation {
  scorePercent: number;
  correctCount: number;
  totalCount: number;
  passed: boolean;
  results: QuestionResult[];
  topicsToRevisit: string[];
}

export const QUIZ_PASS_PERCENT = 70;

export function isQuestionCorrect(
  question: Question,
  answer: QuizAnswer | undefined
): boolean {
  if (!answer || answer.type !== question.type) {
    return false;
  }

  switch (question.type) {
    case "single-choice":
      return (
        answer.type === "single-choice" &&
        answer.selectedIndex === question.correctIndex
      );

    case "multiple-choice": {
      if (answer.type !== "multiple-choice") return false;
      const expected = new Set(question.correctIndices);
      const actual = new Set(answer.selectedIndices);
      if (expected.size !== actual.size) return false;
      for (const idx of expected) {
        if (!actual.has(idx)) return false;
      }
      return true;
    }

    case "true-false":
      return (
        answer.type === "true-false" && answer.value === question.correctAnswer
      );

    case "fill-in-the-blank": {
      if (answer.type !== "fill-in-the-blank") return false;
      const cleaned = answer.text.trim();
      if (!cleaned) return false;
      return question.acceptedAnswers.some((accepted) =>
        question.caseSensitive
          ? cleaned === accepted.trim()
          : cleaned.toLowerCase() === accepted.trim().toLowerCase()
      );
    }
  }
}

export function scoreQuiz(
  questions: Question[],
  answers: QuizAnswersMap
): QuizEvaluation {
  const results: QuestionResult[] = questions.map((question) => ({
    questionId: question.id,
    correct: isQuestionCorrect(question, answers[question.id]),
    explanation: question.explanation,
    topic: question.topic,
  }));

  const correctCount = results.filter((r) => r.correct).length;
  const totalCount = questions.length;
  const scorePercent =
    totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const passed = scorePercent >= QUIZ_PASS_PERCENT;

  const topicsSet = new Set<string>();
  for (const res of results) {
    if (!res.correct && res.topic) {
      topicsSet.add(res.topic);
    }
  }

  return {
    scorePercent,
    correctCount,
    totalCount,
    passed,
    results,
    topicsToRevisit: Array.from(topicsSet),
  };
}
