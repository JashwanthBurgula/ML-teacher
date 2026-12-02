import { loadAllModulesWithLessons } from "../lib/content";

try {
  const modules = loadAllModulesWithLessons();
  const totalLessons = modules.reduce((sum, mod) => sum + mod.lessons.length, 0);
  console.log(
    `Content validation passed: ${modules.length} modules, ${totalLessons} lessons validated.`
  );
} catch (error) {
  console.error("Content validation failed!");
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
