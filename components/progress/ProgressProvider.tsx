"use client";

import type { User } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  createEmptyProgressState,
  loadProgressFromStorage,
  markLessonCompleted,
  PROGRESS_STORAGE_KEY,
  recordExerciseSuccess,
  recordLessonVisit,
  recordQuizResult,
  saveProgressToStorage,
  type LearnerProgressState,
} from "@/lib/progress";
import { syncLocalAndRemoteProgress } from "@/lib/progressSync";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

const PROGRESS_EVENT = "mrb-progress-change";
const SERVER_SNAPSHOT: LearnerProgressState = createEmptyProgressState();

let cachedRawJson: string | null = null;
let cachedSnapshot: LearnerProgressState = SERVER_SNAPSHOT;

function subscribeProgress(callback: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === PROGRESS_STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener(PROGRESS_EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(PROGRESS_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getProgressSnapshot(): LearnerProgressState {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (raw === cachedRawJson) {
      return cachedSnapshot;
    }
    cachedRawJson = raw;
    cachedSnapshot = loadProgressFromStorage();
    return cachedSnapshot;
  } catch {
    return SERVER_SNAPSHOT;
  }
}

function getServerProgressSnapshot(): LearnerProgressState {
  return SERVER_SNAPSHOT;
}

function commitProgressState(next: LearnerProgressState): void {
  saveProgressToStorage(next);
  cachedRawJson = JSON.stringify(next);
  cachedSnapshot = next;
  window.dispatchEvent(new Event(PROGRESS_EVENT));
}

interface ProgressContextValue {
  progress: LearnerProgressState;
  user: User | null;
  supabaseEnabled: boolean;
  syncing: boolean;
  visitLesson: (lessonId: string) => void;
  submitQuiz: (
    lessonId: string,
    score: number,
    passed: boolean,
    answers: Record<string, unknown>
  ) => void;
  submitExercise: (lessonId: string, code: string) => void;
  completeLesson: (lessonId: string) => void;
  signInWithEmail: (email: string) => Promise<{ error: string | null }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const progress = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getServerProgressSnapshot
  );

  const [user, setUser] = useState<User | null>(null);
  const [syncing, setSyncing] = useState(false);
  const supabaseEnabled = isSupabaseConfigured();

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    let mounted = true;
    const syncUser = async (currentUser: User | null) => {
      if (!mounted) return;
      setUser(currentUser);
      if (!currentUser) return;
      setSyncing(true);
      try {
        const merged = await syncLocalAndRemoteProgress(
          supabase,
          currentUser.id,
          getProgressSnapshot()
        );
        if (mounted) {
          commitProgressState(merged);
        }
      } finally {
        if (mounted) {
          setSyncing(false);
        }
      }
    };

    void supabase.auth.getUser().then(({ data }) => {
      void syncUser(data.user ?? null);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        void syncUser(session?.user ?? null);
      }
    );

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const syncAfterChange = useCallback(
    (next: LearnerProgressState) => {
      commitProgressState(next);
      const supabase = getSupabaseClient();
      if (supabase && user) {
        void syncLocalAndRemoteProgress(supabase, user.id, next);
      }
    },
    [user]
  );

  const visitLesson = useCallback(
    (lessonId: string) => {
      const next = recordLessonVisit(getProgressSnapshot(), lessonId);
      syncAfterChange(next);
    },
    [syncAfterChange]
  );

  const submitQuiz = useCallback(
    (
      lessonId: string,
      score: number,
      passed: boolean,
      answers: Record<string, unknown>
    ) => {
      const next = recordQuizResult(getProgressSnapshot(), lessonId, score, passed);
      syncAfterChange(next);

      const supabase = getSupabaseClient();
      if (supabase && user) {
        void supabase.from("quiz_attempts").insert({
          user_id: user.id,
          lesson_id: lessonId,
          answers,
          score,
        });
      }
    },
    [syncAfterChange, user]
  );

  const submitExercise = useCallback(
    (lessonId: string, code: string) => {
      const next = recordExerciseSuccess(getProgressSnapshot(), lessonId);
      syncAfterChange(next);

      const supabase = getSupabaseClient();
      if (supabase && user) {
        void supabase.from("exercise_attempts").insert({
          user_id: user.id,
          lesson_id: lessonId,
          code,
          passed: true,
        });
      }
    },
    [syncAfterChange, user]
  );

  const completeLesson = useCallback(
    (lessonId: string) => {
      const next = markLessonCompleted(getProgressSnapshot(), lessonId);
      syncAfterChange(next);
    },
    [syncAfterChange]
  );

  const signInWithEmail = useCallback(async (email: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { error: "Supabase is not configured in environment variables." };
    }
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo:
          typeof window !== "undefined"
            ? `${window.location.origin}/dashboard`
            : undefined,
      },
    });
    return { error: error ? error.message : null };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { error: "Supabase is not configured in environment variables." };
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo:
          typeof window !== "undefined"
            ? `${window.location.origin}/dashboard`
            : undefined,
      },
    });
    return { error: error ? error.message : null };
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      user,
      supabaseEnabled,
      syncing,
      visitLesson,
      submitQuiz,
      submitExercise,
      completeLesson,
      signInWithEmail,
      signInWithGoogle,
      signOut,
    }),
    [
      progress,
      user,
      supabaseEnabled,
      syncing,
      visitLesson,
      submitQuiz,
      submitExercise,
      completeLesson,
      signInWithEmail,
      signInWithGoogle,
      signOut,
    ]
  );

  return (
    <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress must be used inside ProgressProvider");
  }
  return ctx;
}
