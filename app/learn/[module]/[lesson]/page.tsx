import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonView } from "@/components/lesson/LessonView";
import {
  getAdjacentLessons,
  getAllLessons,
  getLessonBySlug,
  getModuleById,
} from "@/lib/content";

export function generateStaticParams() {
  return getAllLessons().map((lesson) => ({
    module: lesson.module,
    lesson: lesson.id,
  }));
}

interface LessonPageProps {
  params: Promise<{ module: string; lesson: string }>;
}

export async function generateMetadata({
  params,
}: LessonPageProps): Promise<Metadata> {
  const { module: moduleId, lesson: lessonId } = await params;
  const lesson = getLessonBySlug(moduleId, lessonId);
  if (!lesson) {
    return { title: "Lesson Not Found — MR.B’s AI Academy" };
  }
  return {
    title: `${lesson.title} — MR.B’s AI Academy`,
    description: lesson.definition,
  };
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { module: moduleId, lesson: lessonId } = await params;
  const mod = getModuleById(moduleId);
  const lesson = getLessonBySlug(moduleId, lessonId);

  if (!mod || !lesson) {
    notFound();
  }

  const { previous, next } = getAdjacentLessons(lesson.id);

  return (
    <LessonView
      lesson={lesson}
      moduleTitle={mod.title}
      previousLesson={previous}
      nextLesson={next}
    />
  );
}
