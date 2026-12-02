import type { SidebarModuleItem } from "@/components/layout/CourseSidebar";
import { DashboardClient } from "@/components/progress/DashboardClient";
import { loadAllModulesWithLessons } from "@/lib/content";

export default function DashboardPage() {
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

  return <DashboardClient modules={sidebarModules} />;
}
