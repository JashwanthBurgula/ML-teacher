"use client";

import { Loader2, MessageCircle, Send, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createTTSProvider, type TTSProvider } from "@/lib/tts";

interface ChatMessage {
  id: string;
  role: "learner" | "mrb";
  text: string;
}

interface AskMrBChatProps {
  moduleId: string;
  lessonId: string;
  lessonTitle: string;
  onMoodChange?: (mood: "thinking" | "talking" | "idle") => void;
}

const STARTER_PROMPTS = [
  "Why does this matter in real life?",
  "Can you explain this even more simply?",
  "What is a common mistake beginners make here?",
];

export function AskMrBChat({
  moduleId,
  lessonId,
  lessonTitle,
  onMoodChange,
}: AskMrBChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [speakReplies, setSpeakReplies] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const ttsRef = useRef<TTSProvider | null>(null);
  const msgCounterRef = useRef(0);

  useEffect(() => {
    return () => {
      ttsRef.current?.cancel();
    };
  }, []);

  const askQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setError(null);
    setLoading(true);
    onMoodChange?.("thinking");

    const nextId = ++msgCounterRef.current;
    const learnerMsg: ChatMessage = {
      id: `q-${nextId}`,
      role: "learner",
      text: trimmed,
    };
    const replyId = `a-${nextId}`;
    setMessages((prev) => [
      ...prev,
      learnerMsg,
      { id: replyId, role: "mrb", text: "" },
    ]);
    setInput("");

    try {
      const response = await fetch("/api/ask-mrb", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moduleId,
          lessonId,
          question: trimmed,
          mode: "ask",
        }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(
          data.error ?? "Mister B could not answer right now. Please try again."
        );
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Streaming response unavailable.");
      }

      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        accumulated += chunk;
        const snapshot = accumulated;
        setMessages((prev) =>
          prev.map((m) => (m.id === replyId ? { ...m, text: snapshot } : m))
        );
      }

      if (speakReplies && accumulated.trim()) {
        if (!ttsRef.current) {
          ttsRef.current = createTTSProvider(true);
        }
        onMoodChange?.("talking");
        ttsRef.current.speak(accumulated, {
          rate: 1,
          onEnd: () => onMoodChange?.("idle"),
          onError: () => onMoodChange?.("idle"),
        });
      } else {
        onMoodChange?.("idle");
      }
    } catch (err) {
      const reason =
        err instanceof Error ? err.message : "Failed to reach Mister B.";
      setError(reason);
      setMessages((prev) => prev.filter((m) => m.id !== replyId));
      onMoodChange?.("idle");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void askQuestion(input);
  };

  return (
    <section
      aria-labelledby="ask-mrb-heading"
      className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-teal" aria-hidden="true" />
          <h2
            id="ask-mrb-heading"
            className="font-heading text-lg font-bold text-ink"
          >
            Ask Mister B (MR.B) about {lessonTitle}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            if (speakReplies) ttsRef.current?.cancel();
            setSpeakReplies((v) => !v);
          }}
          aria-pressed={speakReplies}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-xs font-medium text-ink-soft hover:bg-muted hover:text-ink"
        >
          {speakReplies ? (
            <>
              <Volume2 className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
              Speak replies
            </>
          ) : (
            <>
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              Muted
            </>
          )}
        </button>
      </div>

      {/* Starter prompt chips */}
      {messages.length === 0 ? (
        <div className="flex flex-wrap gap-2">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void askQuestion(prompt)}
              className="rounded-full border border-line bg-page px-3 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-teal hover:text-ink"
            >
              {prompt}
            </button>
          ))}
        </div>
      ) : null}

      {/* Message stream */}
      {messages.length > 0 ? (
        <div
          className="flex max-h-72 flex-col gap-2.5 overflow-y-auto rounded-lg border border-line bg-page p-3"
          role="log"
          aria-live="polite"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`max-w-[90%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${
                msg.role === "learner"
                  ? "self-end bg-teal text-[var(--accent-teal-contrast)]"
                  : "self-start border border-line bg-surface text-ink"
              }`}
            >
              <span className="mb-0.5 block text-[11px] font-bold opacity-80">
                {msg.role === "learner" ? "You" : "Mister B (MR.B)"}
              </span>
              {msg.text || (
                <span className="inline-flex items-center gap-1.5 text-ink-soft">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Thinking...
                </span>
              )}
            </div>
          ))}
        </div>
      ) : null}

      {error ? (
        <p className="text-xs font-medium text-orange" role="alert">
          {error}
        </p>
      ) : null}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <label htmlFor={`ask-input-${lessonId}`} className="sr-only">
          Ask Mister B a question
        </label>
        <input
          id={`ask-input-${lessonId}`}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything about this lesson..."
          maxLength={600}
          disabled={loading}
          className="flex-1 rounded-lg border border-line bg-page px-3.5 py-2 text-sm text-ink placeholder:text-ink-soft"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal px-4 py-2 text-sm font-semibold text-[var(--accent-teal-contrast)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          Ask
        </button>
      </form>
    </section>
  );
}
