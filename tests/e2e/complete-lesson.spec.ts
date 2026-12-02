/**
 * End-to-End Playwright specification: Complete a lesson end-to-end.
 * Run with: npx playwright test tests/e2e/complete-lesson.spec.ts
 * (Install @playwright/test in CI/e2e environment before running.)
 */
import { expect, test } from "@playwright/test";

test("learner can complete a lesson end-to-end and persist progress", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByText("Mister B (MR.B)")).toBeVisible();

  await page.getByRole("link", { name: /Start Lesson 1/i }).click();
  await expect(page).toHaveURL(/\/learn\/foundations\/ai-vs-ml-vs-dl/);

  // 1. Play lesson teaching step
  await page.getByRole("button", { name: /Teach me/i }).click();
  await expect(page.getByRole("region", { name: /speech captions/i })).toBeVisible();
  await page.getByRole("button", { name: /Pause/i }).click();

  // 2. Tap a glossary key term chip
  await page.getByRole("button", { name: /Machine Learning \(ML\)/i }).click();
  await expect(page.getByText(/patterns in training data/i)).toBeVisible();

  // 3. Answer quiz and verify score
  await page.getByLabel(/Deep Learning is inside Machine Learning/i).check();
  await page.getByRole("button", { name: "False", exact: true }).click();
  await page.getByLabel(/spam filter trained/i).check();
  await page.getByLabel(/Deep Learning model recognizing cats/i).check();
  await page.getByLabel(/house-price predictor/i).check();
  await page.getByPlaceholder("Type your answer...").fill("data");
  await page.getByRole("button", { name: /Check Answers/i }).click();
  await expect(page.getByText(/Score: 100%/i)).toBeVisible();

  // 4. Mark complete and check persistence after reload
  await page.getByRole("button", { name: /Mark complete/i }).click();
  await expect(page.getByRole("button", { name: /Completed/i })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("button", { name: /Completed/i })).toBeVisible();
});
