"use client";

import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { useState } from "react";
import {
  QUIZ_PASS_PERCENT,
  scoreQuiz,
  type QuizAnswersMap,
  type QuizEvaluation,
} from "@/lib/quiz";
import type { Question } from "@/lib/schema";

interface QuizRunnerProps {
  questions: Question[];
  onQuizComplete?: (
    evaluation: QuizEvaluation,
    answers: QuizAnswersMap
  ) => void;
}

export function QuizRunner({ questions, onQuizComplete }: QuizRunnerProps) {
  const [answers, setAnswers] = useState<QuizAnswersMap>({});
  const [evaluation, setEvaluation] = useState<QuizEvaluation | null>(null);

  const setSingle = (questionId: string, selectedIndex: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: { type: "single-choice", selectedIndex },
    }));
  };

  const toggleMultiple = (questionId: string, optionIndex: number) => {
    setAnswers((prev) => {
      const existing = prev[questionId];
      const current =
        existing?.type === "multiple-choice" ? existing.selectedIndices : [];
      const next = current.includes(optionIndex)
        ? current.filter((i) => i !== optionIndex)
        : [...current, optionIndex];
      return {
        ...prev,
        [questionId]: { type: "multiple-choice", selectedIndices: next },
      };
    });
  };

  const setTrueFalse = (questionId: string, value: boolean) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: { type: "true-false", value },
    }));
  };

  const setFillBlank = (questionId: string, text: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: { type: "fill-in-the-blank", text },
    }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const result = scoreQuiz(questions, answers);
    setEvaluation(result);
    onQuizComplete?.(result, answers);
  };

  const handleRetake = () => {
    setAnswers({});
    setEvaluation(null);
  };

  const answeredCount = questions.filter((q) => {
    const ans = answers[q.id];
    if (!ans) return false;
    if (ans.type === "multiple-choice") return ans.selectedIndices.length > 0;
    if (ans.type === "fill-in-the-blank") return ans.text.trim().length > 0;
    return true;
  }).length;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <ol className="flex flex-col gap-4">
        {questions.map((question, qIndex) => {
          const currentAnswer = answers[question.id];
          const result = evaluation?.results.find(
            (r) => r.questionId === question.id
          );

          return (
            <li
              key={question.id}
              className={`rounded-xl border p-4 transition-colors sm:p-5 ${
                result
                  ? result.correct
                    ? "border-teal bg-surface"
                    : "border-orange bg-surface"
                  : "border-line bg-surface"
              }`}
            >
              <p className="font-medium text-ink">
                {qIndex + 1}. {question.prompt}
              </p>

              {/* Single choice */}
              {question.type === "single-choice" ? (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {question.options.map((opt, idx) => {
                    const checked =
                      currentAnswer?.type === "single-choice" &&
                      currentAnswer.selectedIndex === idx;
                    return (
                      <label
                        key={opt}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm transition-colors ${
                          checked
                            ? "border-teal bg-muted font-semibold text-ink"
                            : "border-line bg-page text-ink-soft hover:border-teal/60 hover:text-ink"
                        }`}
                      >
                        <input
                          type="radio"
                          name={question.id}
                          checked={checked}
                          disabled={Boolean(evaluation)}
                          onChange={() => setSingle(question.id, idx)}
                          className="accent-[var(--accent-teal)]"
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                </div>
              ) : null}

              {/* Multiple choice */}
              {question.type === "multiple-choice" ? (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {question.options.map((opt, idx) => {
                    const checked =
                      currentAnswer?.type === "multiple-choice" &&
                      currentAnswer.selectedIndices.includes(idx);
                    return (
                      <label
                        key={opt}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm transition-colors ${
                          checked
                            ? "border-teal bg-muted font-semibold text-ink"
                            : "border-line bg-page text-ink-soft hover:border-teal/60 hover:text-ink"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={Boolean(evaluation)}
                          onChange={() => toggleMultiple(question.id, idx)}
                          className="accent-[var(--accent-teal)]"
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                </div>
              ) : null}

              {/* True / False */}
              {question.type === "true-false" ? (
                <div className="mt-3 flex flex-wrap gap-3">
                  {[
                    { label: "True", value: true },
                    { label: "False", value: false },
                  ].map((choice) => {
                    const checked =
                      currentAnswer?.type === "true-false" &&
                      currentAnswer.value === choice.value;
                    return (
                      <button
                        key={choice.label}
                        type="button"
                        disabled={Boolean(evaluation)}
                        onClick={() => setTrueFalse(question.id, choice.value)}
                        aria-pressed={checked}
                        className={`rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
                          checked
                            ? "border-teal bg-teal text-[var(--accent-teal-contrast)]"
                            : "border-line bg-page text-ink hover:bg-muted"
                        }`}
                      >
                        {choice.label}
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {/* Fill in the blank */}
              {question.type === "fill-in-the-blank" ? (
                <div className="mt-3">
                  <label className="sr-only" htmlFor={`blank-${question.id}`}>
                    Your answer for question {qIndex + 1}
                  </label>
                  <input
                    id={`blank-${question.id}`}
                    type="text"
                    value={
                      currentAnswer?.type === "fill-in-the-blank"
                        ? currentAnswer.text
                        : ""
                    }
                    disabled={Boolean(evaluation)}
                    onChange={(e) => setFillBlank(question.id, e.target.value)}
                    placeholder="Type your answer..."
                    className="w-full max-w-sm rounded-lg border border-line bg-page px-3.5 py-2 text-sm text-ink placeholder:text-ink-soft"
                  />
                </div>
              ) : null}

              {/* Instant feedback explanation */}
              {result ? (
                <div
                  className={`mt-3 flex items-start gap-2 rounded-lg p-3 text-sm ${
                    result.correct
                      ? "bg-teal/10 text-ink"
                      : "bg-orange/10 text-ink"
                  }`}
                >
                  {result.correct ? (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-teal"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-orange"
                      aria-hidden="true"
                    />
                  )}
                  <p>{result.explanation}</p>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {!evaluation ? (
          <>
            <span className="text-xs text-ink-soft">
              {answeredCount} of {questions.length} answered (Pass mark:{" "}
              {QUIZ_PASS_PERCENT}%)
            </span>
            <button
              type="submit"
              disabled={answeredCount === 0}
              className="rounded-lg bg-teal px-5 py-2.5 text-sm font-bold text-[var(--accent-teal-contrast)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Check Answers
            </button>
          </>
        ) : (
          <div
            className={`flex w-full flex-wrap items-center justify-between gap-4 rounded-xl border p-4 ${
              evaluation.passed
                ? "border-teal bg-teal/10"
                : "border-orange bg-orange/10"
            }`}
            role="status"
            aria-live="polite"
          >
            <div>
              <p className="font-heading text-lg font-bold text-ink">
                Score: {evaluation.scorePercent}% ({evaluation.correctCount}/
                {evaluation.totalCount}) —{" "}
                {evaluation.passed ? "Passed!" : "Keep practicing!"}
              </p>
              {evaluation.topicsToRevisit.length > 0 ? (
                <p className="mt-1 text-sm text-ink-soft">
                  Topics to revisit:{" "}
                  <span className="font-medium text-ink">
                    {evaluation.topicsToRevisit.join(", ")}
                  </span>
                </p>
              ) : null}
            </div>

            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-muted"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Retake Quiz
            </button>
          </div>
        )}
      </div>
    </form>
  );
}
