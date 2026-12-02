import type { SupabaseClient } from "@supabase/supabase-js";
import {
  createEmptyProgressState,
  mergeProgressStates,
  type LearnerProgressState,
  type LessonProgressRecord,
  type LessonStatus,
} from "./progress";

export async function fetchRemoteProgress(
  supabase: SupabaseClient,
  userId: string
): Promise<LearnerProgressState> {
  const state = createEmptyProgressState();

  const [profileRes, lessonsRes, badgesRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("xp, streak, last_active")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("lesson_progress")
      .select(
        "lesson_id, status, quiz_score, exercise_passed, completed_at, updated_at"
      )
      .eq("user_id", userId),
    supabase.from("badges").select("badge_id, earned_at").eq("user_id", userId),
  ]);

  if (profileRes.data) {
    state.xp = profileRes.data.xp ?? 0;
    state.streak = profileRes.data.streak ?? 0;
    state.lastActiveDate = profileRes.data.last_active ?? null;
  }

  if (Array.isArray(lessonsRes.data)) {
    for (const row of lessonsRes.data) {
      const rec: LessonProgressRecord = {
        lessonId: row.lesson_id,
        status: row.status as LessonStatus,
        quizScore: row.quiz_score,
        quizPassed: (row.quiz_score ?? 0) >= 70,
        exercisePassed: Boolean(row.exercise_passed),
        completedAt: row.completed_at,
        updatedAt: row.updated_at,
      };
      state.lessons[row.lesson_id] = rec;
    }
  }

  if (Array.isArray(badgesRes.data)) {
    for (const row of badgesRes.data) {
      state.badges[row.badge_id] = row.earned_at;
    }
  }

  return state;
}

export async function pushProgressToSupabase(
  supabase: SupabaseClient,
  userId: string,
  state: LearnerProgressState
): Promise<void> {
  await supabase.from("profiles").upsert({
    id: userId,
    xp: state.xp,
    streak: state.streak,
    last_active: state.lastActiveDate,
    updated_at: new Date().toISOString(),
  });

  const lessonRows = Object.values(state.lessons).map((l) => ({
    user_id: userId,
    lesson_id: l.lessonId,
    status: l.status,
    quiz_score: l.quizScore,
    exercise_passed: l.exercisePassed,
    completed_at: l.completedAt,
    updated_at: l.updatedAt,
  }));

  if (lessonRows.length > 0) {
    await supabase
      .from("lesson_progress")
      .upsert(lessonRows, { onConflict: "user_id,lesson_id" });
  }

  const badgeRows = Object.entries(state.badges).map(([badgeId, earnedAt]) => ({
    user_id: userId,
    badge_id: badgeId,
    earned_at: earnedAt,
  }));

  if (badgeRows.length > 0) {
    await supabase
      .from("badges")
      .upsert(badgeRows, { onConflict: "user_id,badge_id" });
  }
}

export async function syncLocalAndRemoteProgress(
  supabase: SupabaseClient,
  userId: string,
  localState: LearnerProgressState
): Promise<LearnerProgressState> {
  const remote = await fetchRemoteProgress(supabase, userId);
  const merged = mergeProgressStates(localState, remote);
  await pushProgressToSupabase(supabase, userId, merged);
  return merged;
}
