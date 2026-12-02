"use client";

import {
  BookOpenCheck,
  CheckCircle2,
  Code2,
  HelpCircle,
  Lightbulb,
} from "lucide-react";
import { useState } from "react";
import { TestRunner } from "@/components/code/TestRunner";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { QuizRunner } from "@/components/quiz/QuizRunner";
import { ClassroomStage } from "@/components/teacher/ClassroomStage";
import type { MrBState } from "@/components/teacher/MrB";
import type { QuizEvaluation } from "@/lib/quiz";
import type { Lesson } from "@/lib/schema";
import { KeyTermsChips } from "./KeyTermsChips";

interface LessonInteractiveProps {
  lesson: Lesson;
}

export function LessonInteractive({ lesson }: LessonInteractiveProps) {
  const [teacherMood, setTeacherMood] = useState<MrBState | null>(null);
  const [quizPassed, setQuizPassed] = useState(false);
  const [exercisePassed, setExercisePassed] = useState(false);

  const handleQuizComplete = (evaluation: QuizEvaluation) => {
    if (evaluation.passed) {
      setQuizPassed(true);
      setTeacherMood("celebrating");
    } else {
      setTeacherMood("encouraging");
    }
  };

  const handleExercisePass = () => {
    setExercisePassed(true);
    setTeacherMood("celebrating");
  };

  return (
    <>
      {/* 1. Stage: animation + Mister B (MR.B) + speech bubble + controls */}
      <ClassroomStage
        title={lesson.title}
        sceneId={lesson.scene}
        steps={lesson.steps}
        teacherMoodOverride={teacherMood}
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
                Passed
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

      {/* 7. Summary */}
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
          </div>
        </section>
      </ScrollReveal>
    </>
  );
}
