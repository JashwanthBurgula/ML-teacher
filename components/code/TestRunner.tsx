"use client";

import {
  CheckCircle2,
  ExternalLink,
  Eye,
  Lightbulb,
  Loader2,
  Play,
  RotateCcw,
  Terminal,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import {
  runPythonInWorker,
  type PythonRunOutcome,
} from "@/lib/pyodideClient";
import type { Exercise } from "@/lib/schema";
import { Editor } from "./Editor";

interface TestRunnerProps {
  exercise: Exercise;
  onExercisePass?: (code: string) => void;
}

export function TestRunner({ exercise, onExercisePass }: TestRunnerProps) {
  const [code, setCode] = useState(exercise.starterCode);
  const [running, setRunning] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<PythonRunOutcome | null>(null);
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  const handleRun = async () => {
    setRunning(true);
    setStatusMessage("Starting Python sandbox...");
    const res = await runPythonInWorker({
      action: "run",
      code,
      packages: exercise.packages,
      onStatus: (msg) => setStatusMessage(msg),
    });
    setOutcome(res);
    setRunning(false);
    setStatusMessage(null);
  };

  const handleSubmitTests = async () => {
    setRunning(true);
    setStatusMessage("Running automated tests...");
    const res = await runPythonInWorker({
      action: "test",
      code,
      tests: exercise.tests,
      packages: exercise.packages,
      onStatus: (msg) => setStatusMessage(msg),
    });
    setOutcome(res);
    setRunning(false);
    setStatusMessage(null);

    if (
      res.ok &&
      res.testResults.length > 0 &&
      res.testResults.every((t) => t.passed)
    ) {
      onExercisePass?.(code);
    }
  };

  const handleReset = () => {
    setCode(exercise.starterCode);
    setOutcome(null);
  };

  const allTestsPassed =
    Boolean(outcome?.ok) &&
    (outcome?.testResults.length ?? 0) > 0 &&
    Boolean(outcome?.testResults.every((t) => t.passed));

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="text-base font-medium text-ink">{exercise.task}</p>
        {exercise.packages && exercise.packages.length > 0 ? (
          <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-xs text-ink-soft">
            Packages: {exercise.packages.join(", ")}
          </span>
        ) : null}
      </div>

      <Editor value={code} onChange={setCode} />

      {/* Action bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRun}
            disabled={running}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-page px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-muted disabled:opacity-50"
          >
            {running ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4 text-teal" aria-hidden="true" />
            )}
            Run
          </button>

          <button
            type="button"
            onClick={handleSubmitTests}
            disabled={running}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal px-4 py-2 text-sm font-bold text-[var(--accent-teal-contrast)] transition-transform hover:-translate-y-0.5 disabled:opacity-50"
          >
            {running ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            )}
            Submit &amp; Test
          </button>

          {exercise.colabUrl ? (
            <a
              href={exercise.colabUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-page px-3.5 py-2 text-sm font-medium text-ink hover:bg-muted"
            >
              Run in Colab
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setHintsRevealed((n) => Math.min(exercise.hints.length, n + 1))
            }
            disabled={hintsRevealed >= exercise.hints.length}
            className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink hover:bg-muted disabled:opacity-45"
          >
            <Lightbulb className="h-3.5 w-3.5 text-orange" aria-hidden="true" />
            Hint ({hintsRevealed}/{exercise.hints.length})
          </button>

          <button
            type="button"
            onClick={() => setShowSolution((s) => !s)}
            className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink hover:bg-muted"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            {showSolution ? "Hide solution" : "Show solution"}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink-soft hover:bg-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      {/* Loading status */}
      {statusMessage ? (
        <p className="text-xs font-medium text-teal" role="status">
          {statusMessage}
        </p>
      ) : null}

      {/* Progressive hints */}
      {hintsRevealed > 0 ? (
        <div className="rounded-lg border border-orange/40 bg-muted p-3.5 text-sm">
          <p className="font-semibold text-orange">Hints</p>
          <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-ink">
            {exercise.hints.slice(0, hintsRevealed).map((hint) => (
              <li key={hint}>{hint}</li>
            ))}
          </ol>
        </div>
      ) : null}

      {/* Solution */}
      {showSolution ? (
        <div className="rounded-lg border border-line bg-page p-3.5">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-ink-soft">
            <span>Reference solution</span>
            <button
              type="button"
              onClick={() => setCode(exercise.solution)}
              className="text-teal hover:underline"
            >
              Load into editor
            </button>
          </div>
          <pre className="overflow-x-auto rounded bg-board p-3 font-mono text-xs text-chalk">
            <code>{exercise.solution}</code>
          </pre>
        </div>
      ) : null}

      {/* Execution output & test results */}
      {outcome ? (
        <div className="flex flex-col gap-3 rounded-lg border border-line bg-page p-4">
          {outcome.error ? (
            <div className="flex items-start gap-2 text-sm text-orange">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <pre className="whitespace-pre-wrap font-mono text-xs">
                {outcome.error}
              </pre>
            </div>
          ) : null}

          {outcome.stdout || outcome.stderr ? (
            <div className="rounded bg-board p-3 font-mono text-xs text-chalk">
              <div className="mb-1 flex items-center gap-1.5 text-chalk-yellow">
                <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Console output</span>
              </div>
              {outcome.stdout ? (
                <pre className="whitespace-pre-wrap">{outcome.stdout}</pre>
              ) : null}
              {outcome.stderr ? (
                <pre className="whitespace-pre-wrap text-orange">
                  {outcome.stderr}
                </pre>
              ) : null}
            </div>
          ) : null}

          {outcome.testResults.length > 0 ? (
            <div className="flex flex-col gap-2">
              <p
                className={`text-sm font-bold ${
                  allTestsPassed ? "text-teal" : "text-orange"
                }`}
              >
                {allTestsPassed
                  ? `All ${outcome.testResults.length} tests passed!`
                  : `${
                      outcome.testResults.filter((t) => t.passed).length
                    } of ${outcome.testResults.length} tests passed`}
              </p>

              <ul className="flex flex-col gap-1.5">
                {outcome.testResults.map((res, idx) => (
                  <li
                    key={`${res.call}-${idx}`}
                    className={`flex flex-wrap items-start justify-between gap-2 rounded-md border px-3 py-2 text-xs ${
                      res.passed
                        ? "border-teal/40 bg-surface"
                        : "border-orange/50 bg-surface"
                    }`}
                  >
                    <span className="flex items-center gap-2 font-mono text-ink">
                      {res.passed ? (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-teal"
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-orange"
                          aria-hidden="true"
                        />
                      )}
                      <span>{res.description}</span>
                    </span>
                    <span className="font-mono text-ink-soft">
                      {res.error
                        ? res.error
                        : `got "${res.actual}" (expected "${res.expected}")`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
