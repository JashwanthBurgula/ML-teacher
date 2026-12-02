"use client";

import {
  BookOpenCheck,
  CheckCircle2,
  Code2,
  HelpCircle,
  Lightbulb,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { TestRunner } from "@/components/code/TestRunner";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { useProgress } from "@/components/progress/ProgressProvider";
import { QuizRunner } from "@/components/quiz/QuizRunner";
import { AskMrBChat } from "@/components/teacher/AskMrBChat";
import { ClassroomStage } from "@/components/teacher/ClassroomStage";
import type { MrBState } from "@/components/teacher/MrB";
import type { QuizAnswersMap, QuizEvaluation } from "@/lib/quiz";
import type { Lesson } from "@/lib/schema";
import { KeyTermsChips } from "./KeyTermsChips";

interface LessonInteractiveProps {
  lesson: Lesson;
}

export function LessonInteractive({ lesson }: LessonInteractiveProps) {
  const { progress, visitLesson, submitQuiz, submitExercise, completeLesson } =
    useProgress();
  const [teacherMood, setTeacherMood] = useState<MrBState | null>(null);
  const visitedLessonRef = useRef<string | null>(null);

  useEffect(() => {
    if (visitedLessonRef.current !== lesson.id) {
      visitedLessonRef.current = lesson.id;
      visitLesson(lesson.id);
    }
  }, [lesson.id, visitLesson]);

  const record = progress.lessons[lesson.id];
  const quizPassed = Boolean(record?.quizPassed);
  const exercisePassed = Boolean(record?.exercisePassed);
  const isCompleted = record?.status === "completed";

  const handleQuizComplete = (
    evaluation: QuizEvaluation,
    answers: QuizAnswersMap
  ) => {
    submitQuiz(lesson.id, evaluation.scorePercent, evaluation.passed, answers);
    setTeacherMood(evaluation.passed ? "celebrating" : "encouraging");
  };

  const handleExercisePass = (code: string) => {
    submitExercise(lesson.id, code);
    setTeacherMood("celebrating");
  };

  const handleMarkComplete = () => {
    completeLesson(lesson.id);
    setTeacherMood("celebrating");
  };

  return (
    <>
      {/* 1. Stage: animation + Mister B (MR.B) + speech bubble + controls */}
      <ClassroomStage
        moduleId={lesson.module}
        lessonId={lesson.id}
        title={lesson.title}
        sceneId={lesson.scene}
        steps={lesson.steps}
        teacherMoodOverride={teacherMood}
      />

      {/* Live Ask Mister B tutor */}
      <AskMrBChat
        moduleId={lesson.module}
        lessonId={lesson.id}
        lessonTitle={lesson.title}
        onMoodChange={(mood) => setTeacherMood(mood === "idle" ? null : mood)}
      />

      {/* 2. Easy definition */}
      <ScrollReveal>
        <section
          aria-labelledby="section-definition"
          className="flex flex-col gap-3"
        >
          <h2
            id="section-definition"
            className="font-heading text-xl font-bold text-ink"
          >
            In plain English
          </h2>
          <p className="classroom-card-hover font-editorial rounded-xl border border-line bg-surface p-5 text-base leading-relaxed text-ink sm:text-lg">
            {lesson.definition}
          </p>
        </section>
      </ScrollReveal>

      {/* 3. Real-life example */}
      <ScrollReveal delay={0.04}>
        <section
          aria-labelledby="section-example"
          className="flex flex-col gap-3"
        >
          <h2
            id="section-example"
            className="flex items-center gap-2 font-heading text-xl font-bold text-ink"
          >
            <Lightbulb className="h-5 w-5 text-orange" aria-hidden="true" />
            Real-life example
          </h2>
          <div className="classroom-card-hover rounded-xl border-l-4 border-orange bg-muted p-5 text-base leading-relaxed text-ink">
            {lesson.example}
          </div>
        </section>
      </ScrollReveal>

      {/* 4. Key terms */}
      <ScrollReveal delay={0.04}>
        <section
          aria-labelledby="section-key-terms"
          className="flex flex-col gap-3"
        >
          <h2
            id="section-key-terms"
            className="flex items-center gap-2 font-heading text-xl font-bold text-ink"
          >
            <BookOpenCheck className="h-5 w-5 text-teal" aria-hidden="true" />
            Key terms
          </h2>
          <p className="text-sm text-ink-soft">
            Tap any term below to read its meaning.
          </p>
          <KeyTermsChips terms={lesson.keyTerms} />
        </section>
      </ScrollReveal>

      {/* 5. Quiz */}
      <ScrollReveal delay={0.04}>
        <section aria-labelledby="section-quiz" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="section-quiz"
              className="flex items-center gap-2 font-heading text-xl font-bold text-ink"
            >
              <HelpCircle className="h-5 w-5 text-teal" aria-hidden="true" />
              Quick check ({lesson.quiz.length} questions)
            </h2>
            {quizPassed ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal/15 px-3 py-0.5 text-xs font-semibold text-teal">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Passed ({record?.quizScore}%)
              </span>
            ) : null}
          </div>

          <QuizRunner
            questions={lesson.quiz}
            onQuizComplete={handleQuizComplete}
          />
        </section>
      </ScrollReveal>

      {/* 6. Coding exercise */}
      <ScrollReveal delay={0.04}>
        <section
          aria-labelledby="section-exercise"
          className="flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="section-exercise"
              className="flex items-center gap-2 font-heading text-xl font-bold text-ink"
            >
              <Code2 className="h-5 w-5 text-orange" aria-hidden="true" />
              Hands-on Python exercise
            </h2>
            {exercisePassed ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal/15 px-3 py-0.5 text-xs font-semibold text-teal">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Tests passed
              </span>
            ) : null}
          </div>

          <TestRunner
            exercise={lesson.exercise}
            onExercisePass={handleExercisePass}
          />
        </section>
      </ScrollReveal>

      {/* 7. Summary & Mark complete */}
      <ScrollReveal delay={0.04}>
        <section
          aria-labelledby="section-summary"
          className="flex flex-col gap-4"
        >
          <h2
            id="section-summary"
            className="font-heading text-xl font-bold text-ink"
          >
            Lesson summary
          </h2>
          <div className="rounded-xl border border-line bg-surface p-5">
            <ul className="flex flex-col gap-2.5">
              {lesson.summary.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-ink">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-teal"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <span className="text-sm text-ink-soft">
                {isCompleted
                  ? "Lesson completed! Next lesson is ready."
                  : "Finish the summary to earn +25 XP and unlock your progress."}
              </span>
              <button
                type="button"
                onClick={handleMarkComplete}
                disabled={isCompleted}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition-transform ${
                  isCompleted
                    ? "bg-teal/15 text-teal cursor-default"
                    : "bg-teal text-[var(--accent-teal-contrast)] hover:-translate-y-0.5"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {isCompleted ? "Completed" : "Mark complete (+25 XP)"}
              </button>
            </div>
          </div>
        </section>
      </ScrollReveal>
    </>
  );
}
