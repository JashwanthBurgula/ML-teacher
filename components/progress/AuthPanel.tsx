"use client";

import { Cloud, CloudOff, LogOut, Mail } from "lucide-react";
import { useState } from "react";
import { useProgress } from "./ProgressProvider";

export function AuthPanel() {
  const {
    user,
    supabaseEnabled,
    syncing,
    signInWithEmail,
    signInWithGoogle,
    signOut,
  } = useProgress();

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!supabaseEnabled) {
    return (
      <div className="rounded-xl border border-line bg-surface p-5">
        <div className="flex items-start gap-3">
          <CloudOff className="mt-0.5 h-5 w-5 shrink-0 text-ink-soft" aria-hidden="true" />
          <div>
            <h2 className="font-heading text-lg font-bold text-ink">
              Local-First Progress Active
            </h2>
            <p className="mt-1 text-sm text-ink-soft">
              Your XP, streaks, quiz scores, and badges are automatically saved
              in this browser. Configure{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                NEXT_PUBLIC_SUPABASE_URL
              </code>{" "}
              and{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                NEXT_PUBLIC_SUPABASE_ANON_KEY
              </code>{" "}
              to enable cross-device cloud sync with Email and Google login.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (user) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-teal bg-surface p-5">
        <div className="flex items-center gap-3">
          <Cloud className="h-5 w-5 text-teal" aria-hidden="true" />
          <div>
            <p className="font-heading text-base font-bold text-ink">
              Cloud Sync Connected
            </p>
            <p className="text-sm text-ink-soft">
              Signed in as {user.email ?? user.id}
              {syncing ? " • Syncing..." : ""}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-page px-3.5 py-2 text-sm font-semibold text-ink hover:bg-muted"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </button>
      </div>
    );
  }

  const handleEmailSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    setError(null);
    setMessage(null);
    const res = await signInWithEmail(email.trim());
    setBusy(false);
    if (res.error) {
      setError(res.error);
    } else {
      setMessage("Check your inbox for your sign-in link!");
    }
  };

  const handleGoogle = async () => {
    setBusy(true);
    setError(null);
    const res = await signInWithGoogle();
    setBusy(false);
    if (res.error) {
      setError(res.error);
    }
  };

  return (
    <div className="rounded-xl border border-line bg-surface p-5">
      <h2 className="font-heading text-lg font-bold text-ink">
        Sync Progress Across Devices
      </h2>
      <p className="mt-1 text-sm text-ink-soft">
        Sign in with email or Google to back up your XP, streaks, and badges.
      </p>

      <form onSubmit={handleEmailSubmit} className="mt-4 flex flex-wrap gap-2">
        <label htmlFor="sync-email" className="sr-only">
          Email address
        </label>
        <input
          id="sync-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="min-w-[220px] flex-1 rounded-lg border border-line bg-page px-3.5 py-2 text-sm text-ink"
        />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal px-4 py-2 text-sm font-semibold text-[var(--accent-teal-contrast)] hover:opacity-90 disabled:opacity-50"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          Email magic link
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={handleGoogle}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-page px-4 py-2 text-sm font-semibold text-ink hover:bg-muted disabled:opacity-50"
        >
          Continue with Google
        </button>
      </form>

      {message ? <p className="mt-2 text-sm text-teal">{message}</p> : null}
      {error ? <p className="mt-2 text-sm text-orange">{error}</p> : null}
    </div>
  );
}
