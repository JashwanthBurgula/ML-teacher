import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/caveat/600.css";
import "@fontsource/fraunces/600.css";
import { ClassroomShell } from "@/components/layout/ClassroomShell";
import type { SidebarModuleItem } from "@/components/layout/CourseSidebar";
import { ProgressProvider } from "@/components/progress/ProgressProvider";
import type {
  SearchableLesson,
  SearchableTerm,
} from "@/components/search/GlobalSearch";
import {
  getAllGlossaryEntries,
  loadAllModulesWithLessons,
} from "@/lib/content";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mister B’s AI Academy (MR.B) — Learn AI from First Principles to Agents",
  description:
    "Interactive AI lessons taught in plain English by Mister B (MR.B), with animated chalkboard scenes, quizzes, and real Python in your browser.",
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('mrb-theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  const modules = loadAllModulesWithLessons();
  const sidebarModules: SidebarModuleItem[] = modules.map((mod) => ({
    id: mod.id,
    order: mod.order,
    title: mod.title,
    comingSoon: mod.comingSoon,
    plannedLessonsCount: mod.plannedLessonsCount,
    lessons: mod.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      estimatedMinutes: lesson.estimatedMinutes,
    })),
  }));
  const totalAvailableLessons = sidebarModules.reduce(
    (sum, mod) => sum + mod.lessons.length,
    0
  );
  const searchableLessons: SearchableLesson[] = modules.flatMap((mod) =>
    mod.lessons.map((lesson) => ({
      id: lesson.id,
      moduleId: mod.id,
      moduleTitle: mod.title,
      title: lesson.title,
      definition: lesson.definition,
    }))
  );
  const searchableTerms: SearchableTerm[] = getAllGlossaryEntries().map((e) => ({
    term: e.term,
    meaning: e.meaning,
    lessonId: e.lessonId,
    lessonTitle: e.lessonTitle,
    moduleId: e.moduleId,
  }));

  return (
    <html
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">
        <ProgressProvider>
          <ClassroomShell
            modules={sidebarModules}
            totalAvailableLessons={totalAvailableLessons}
            searchableLessons={searchableLessons}
            searchableTerms={searchableTerms}
          >
            {children}
          </ClassroomShell>
        </ProgressProvider>
        <Analytics />
      </body>
    </html>
  );
}
