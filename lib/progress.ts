export type LessonStatus = "not_started" | "in_progress" | "completed";

export interface LessonProgressRecord {
  lessonId: string;
  status: LessonStatus;
  quizScore: number | null;
  quizPassed: boolean;
  exercisePassed: boolean;
  completedAt: string | null;
  updatedAt: string;
}

export interface QuizAttemptRecord {
  id: string;
  lessonId: string;
  score: number;
  createdAt: string;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface LearnerProgressState {
  xp: number;
  streak: number;
  lastActiveDate: string | null;
  lastLessonId: string | null;
  lessons: Record<string, LessonProgressRecord>;
  quizAttempts: QuizAttemptRecord[];
  badges: Record<string, string>; // badgeId -> earnedAt ISO
}

export const PROGRESS_STORAGE_KEY = "mrb-academy-progress-v1";

export const BADGE_CATALOG: BadgeDefinition[] = [
  {
    id: "first-step",
    title: "First Step",
    description: "Complete your very first AI lesson with Mister B.",
    icon: "graduation-cap",
  },
  {
    id: "first-neural-network",
    title: "First Neural Network",
    description: "Complete the Neural Networks lesson.",
    icon: "network",
  },
  {
    id: "llm-explorer",
    title: "LLM Explorer",
    description: "Complete How Large Language Models Work.",
    icon: "sparkles",
  },
  {
    id: "rag-builder",
    title: "RAG Builder",
    description: "Complete RAG: Retrieval-Augmented Generation.",
    icon: "book-open",
  },
  {
    id: "agent-architect",
    title: "Agent Architect",
    description: "Complete the AI Agents lesson.",
    icon: "bot",
  },
  {
    id: "quiz-ace",
    title: "Quiz Ace",
    description: "Score 100% on any lesson quiz.",
    icon: "award",
  },
  {
    id: "streak-3",
    title: "3-Day Streak",
    description: "Practice AI on 3 consecutive days.",
    icon: "flame",
  },
];

export function createEmptyProgressState(): LearnerProgressState {
  return {
    xp: 0,
    streak: 0,
    lastActiveDate: null,
    lastLessonId: null,
    lessons: {},
    quizAttempts: [],
    badges: {},
  };
}

export function getTodayDateString(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function computeNextStreak(
  lastActiveDate: string | null,
  todayDate: string,
  currentStreak: number
): number {
  if (!lastActiveDate) return 1;
  if (lastActiveDate === todayDate) return Math.max(1, currentStreak);

  const prev = new Date(`${lastActiveDate}T00:00:00Z`).getTime();
  const curr = new Date(`${todayDate}T00:00:00Z`).getTime();
  const diffDays = Math.round((curr - prev) / 86_400_000);

  if (diffDays === 1) {
    return Math.max(1, currentStreak + 1);
  }
  return 1;
}

export function evaluateEarnedBadges(
  state: LearnerProgressState,
  nowIso = new Date().toISOString()
): Record<string, string> {
  const nextBadges = { ...state.badges };
  const grant = (id: string) => {
    if (!nextBadges[id]) {
      nextBadges[id] = nowIso;
    }
  };

  const completedIds = Object.values(state.lessons)
    .filter((l) => l.status === "completed")
    .map((l) => l.lessonId);

  if (completedIds.length >= 1) grant("first-step");
  if (completedIds.includes("neural-networks")) grant("first-neural-network");
  if (completedIds.includes("how-llms-work")) grant("llm-explorer");
  if (completedIds.includes("rag-basics")) grant("rag-builder");
  if (completedIds.includes("ai-agents")) grant("agent-architect");

  if (state.quizAttempts.some((a) => a.score === 100)) {
    grant("quiz-ace");
  }
  if (state.streak >= 3) {
    grant("streak-3");
  }

  return nextBadges;
}

function touchActivity(
  state: LearnerProgressState,
  now = new Date()
): LearnerProgressState {
  const today = getTodayDateString(now);
  const nextStreak = computeNextStreak(
    state.lastActiveDate,
    today,
    state.streak
  );
  return {
    ...state,
    streak: nextStreak,
    lastActiveDate: today,
  };
}

export function recordLessonVisit(
  state: LearnerProgressState,
  lessonId: string,
  now = new Date()
): LearnerProgressState {
  const existing = state.lessons[lessonId];
  const nowIso = now.toISOString();

  const updatedLesson: LessonProgressRecord = existing
    ? { ...existing, updatedAt: nowIso }
    : {
        lessonId,
        status: "in_progress",
        quizScore: null,
        quizPassed: false,
        exercisePassed: false,
        completedAt: null,
        updatedAt: nowIso,
      };

  const next = touchActivity(
    {
      ...state,
      lastLessonId: lessonId,
      lessons: {
        ...state.lessons,
        [lessonId]: updatedLesson,
      },
    },
    now
  );

  return {
    ...next,
    badges: evaluateEarnedBadges(next, nowIso),
  };
}

export function recordQuizResult(
  state: LearnerProgressState,
  lessonId: string,
  score: number,
  passed: boolean,
  now = new Date()
): LearnerProgressState {
  const nowIso = now.toISOString();
  const existing = state.lessons[lessonId] ?? {
    lessonId,
    status: "in_progress" as LessonStatus,
    quizScore: null,
    quizPassed: false,
    exercisePassed: false,
    completedAt: null,
    updatedAt: nowIso,
  };

  const newlyPassed = passed && !existing.quizPassed;
  const bestScore =
    existing.quizScore === null ? score : Math.max(existing.quizScore, score);

  const attempt: QuizAttemptRecord = {
    id: `${lessonId}-${now.getTime()}`,
    lessonId,
    score,
    createdAt: nowIso,
  };

  const next = touchActivity(
    {
      ...state,
      xp: state.xp + (newlyPassed ? 50 : 0),
      lastLessonId: lessonId,
      lessons: {
        ...state.lessons,
        [lessonId]: {
          ...existing,
          quizScore: bestScore,
          quizPassed: existing.quizPassed || passed,
          updatedAt: nowIso,
        },
      },
      quizAttempts: [attempt, ...state.quizAttempts].slice(0, 50),
    },
    now
  );

  return {
    ...next,
    badges: evaluateEarnedBadges(next, nowIso),
  };
}

export function recordExerciseSuccess(
  state: LearnerProgressState,
  lessonId: string,
  now = new Date()
): LearnerProgressState {
  const nowIso = now.toISOString();
  const existing = state.lessons[lessonId] ?? {
    lessonId,
    status: "in_progress" as LessonStatus,
    quizScore: null,
    quizPassed: false,
    exercisePassed: false,
    completedAt: null,
    updatedAt: nowIso,
  };

  const newlyPassed = !existing.exercisePassed;
  const next = touchActivity(
    {
      ...state,
      xp: state.xp + (newlyPassed ? 50 : 0),
      lastLessonId: lessonId,
      lessons: {
        ...state.lessons,
        [lessonId]: {
          ...existing,
          exercisePassed: true,
          updatedAt: nowIso,
        },
      },
    },
    now
  );

  return {
    ...next,
    badges: evaluateEarnedBadges(next, nowIso),
  };
}

export function markLessonCompleted(
  state: LearnerProgressState,
  lessonId: string,
  now = new Date()
): LearnerProgressState {
  const nowIso = now.toISOString();
  const existing = state.lessons[lessonId] ?? {
    lessonId,
    status: "in_progress" as LessonStatus,
    quizScore: null,
    quizPassed: false,
    exercisePassed: false,
    completedAt: null,
    updatedAt: nowIso,
  };

  const newlyCompleted = existing.status !== "completed";
  const next = touchActivity(
    {
      ...state,
      xp: state.xp + (newlyCompleted ? 25 : 0),
      lastLessonId: lessonId,
      lessons: {
        ...state.lessons,
        [lessonId]: {
          ...existing,
          status: "completed",
          completedAt: existing.completedAt ?? nowIso,
          updatedAt: nowIso,
        },
      },
    },
    now
  );

  return {
    ...next,
    badges: evaluateEarnedBadges(next, nowIso),
  };
}

export function mergeProgressStates(
  local: LearnerProgressState,
  remote: LearnerProgressState
): LearnerProgressState {
  const mergedLessons: Record<string, LessonProgressRecord> = {
    ...local.lessons,
  };

  for (const [id, remoteRec] of Object.entries(remote.lessons)) {
    const localRec = mergedLessons[id];
    if (!localRec) {
      mergedLessons[id] = remoteRec;
      continue;
    }
    const statusOrder: Record<LessonStatus, number> = {
      not_started: 0,
      in_progress: 1,
      completed: 2,
    };
    const status =
      statusOrder[remoteRec.status] >= statusOrder[localRec.status]
        ? remoteRec.status
        : localRec.status;

    const bestScore =
      localRec.quizScore === null
        ? remoteRec.quizScore
        : remoteRec.quizScore === null
          ? localRec.quizScore
          : Math.max(localRec.quizScore, remoteRec.quizScore);

    mergedLessons[id] = {
      lessonId: id,
      status,
      quizScore: bestScore,
      quizPassed: localRec.quizPassed || remoteRec.quizPassed,
      exercisePassed: localRec.exercisePassed || remoteRec.exercisePassed,
      completedAt: localRec.completedAt ?? remoteRec.completedAt,
      updatedAt:
        remoteRec.updatedAt > localRec.updatedAt
          ? remoteRec.updatedAt
          : localRec.updatedAt,
    };
  }

  const mergedBadges: Record<string, string> = {
    ...local.badges,
    ...remote.badges,
  };

  const merged: LearnerProgressState = {
    xp: Math.max(local.xp, remote.xp),
    streak: Math.max(local.streak, remote.streak),
    lastActiveDate:
      (remote.lastActiveDate ?? "") > (local.lastActiveDate ?? "")
        ? remote.lastActiveDate
        : local.lastActiveDate,
    lastLessonId: local.lastLessonId ?? remote.lastLessonId,
    lessons: mergedLessons,
    quizAttempts: [...local.quizAttempts, ...remote.quizAttempts].slice(0, 50),
    badges: mergedBadges,
  };

  return {
    ...merged,
    badges: evaluateEarnedBadges(merged),
  };
}

export function loadProgressFromStorage(): LearnerProgressState {
  if (typeof window === "undefined") return createEmptyProgressState();
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createEmptyProgressState();
    const parsed = JSON.parse(raw) as Partial<LearnerProgressState>;
    return {
      ...createEmptyProgressState(),
      ...parsed,
      lessons: parsed.lessons ?? {},
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
      badges: parsed.badges ?? {},
    };
  } catch {
    return createEmptyProgressState();
  }
}

export function saveProgressToStorage(state: LearnerProgressState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private-browsing errors
  }
}
