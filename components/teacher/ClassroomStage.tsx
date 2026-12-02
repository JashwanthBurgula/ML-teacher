"use client";

import { Loader2, Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SceneRenderer } from "@/components/scenes/SceneRenderer";
import type { ExplainMode } from "@/lib/mrbPrompt";
import type { TeachingStep } from "@/lib/schema";
import {
  createTTSProvider,
  type PlaybackSpeed,
  type TTSProvider,
} from "@/lib/tts";
import { MrB, type MrBState } from "./MrB";
import { SpeechBubble } from "./SpeechBubble";
import { TeachControls, type PlayState } from "./TeachControls";

interface ClassroomStageProps {
  moduleId: string;
  lessonId: string;
  title: string;
  sceneId: string;
  steps: TeachingStep[];
  teacherMoodOverride?: MrBState | null;
}

export function ClassroomStage({
  moduleId,
  lessonId,
  title,
  sceneId,
  steps,
  teacherMoodOverride = null,
}: ClassroomStageProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [playState, setPlayState] = useState<PlayState>("idle");
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [captionsVisible, setCaptionsVisible] = useState(true);
  const [mouthOpen, setMouthOpen] = useState(false);
  const [ttsModeLabel, setTtsModeLabel] = useState("Voice ready");
  const [explainText, setExplainText] = useState<string | null>(null);
  const [explainingMode, setExplainingMode] = useState<ExplainMode | null>(null);

  const providerRef = useRef<TTSProvider | null>(null);
  const lipIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const playStateRef = useRef<PlayState>("idle");
  const speedRef = useRef<PlaybackSpeed>(1);
  const playStepRef = useRef<
    ((index: number, autoAdvance: boolean, customText?: string) => void) | null
  >(null);

  useEffect(() => {
    playStateRef.current = playState;
  }, [playState]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const stopLipSync = useCallback(() => {
    if (lipIntervalRef.current !== null) {
      clearInterval(lipIntervalRef.current);
      lipIntervalRef.current = null;
    }
    setMouthOpen(false);
  }, []);

  const startLipSync = useCallback(() => {
    stopLipSync();
    lipIntervalRef.current = setInterval(() => {
      setMouthOpen((prev) => !prev);
    }, 170);
  }, [stopLipSync]);

  const getProvider = useCallback((): TTSProvider => {
    if (!providerRef.current) {
      providerRef.current = createTTSProvider(true);
      setTtsModeLabel(
        providerRef.current.name === "web-speech"
          ? "Voice + captions"
          : "Timed captions"
      );
    }
    return providerRef.current;
  }, []);

  const playStep = useCallback(
    (index: number, autoAdvance: boolean, customText?: string) => {
      const step = steps[index];
      if (!step) return;

      const provider = getProvider();
      const textToSpeak = customText ?? step.text;
      setStepIndex(index);
      setPlayState("playing");
      playStateRef.current = "playing";

      provider.speak(textToSpeak, {
        rate: speedRef.current,
        pauseMs: step.pauseMs ?? 500,
        onStart: () => {
          startLipSync();
        },
        onWordBoundary: () => {
          setMouthOpen((prev) => !prev);
        },
        onEnd: () => {
          stopLipSync();
          if (playStateRef.current !== "playing") return;
          if (autoAdvance && index < steps.length - 1) {
            playStepRef.current?.(index + 1, true);
          } else if (index >= steps.length - 1) {
            setPlayState("completed");
          } else {
            setPlayState("idle");
          }
        },
        onError: () => {
          stopLipSync();
          // Fall back gracefully to timer pacer if browser voice errors
          const fallback = createTTSProvider(false);
          providerRef.current = fallback;
          setTtsModeLabel("Timed captions");
          fallback.speak(textToSpeak, {
            rate: speedRef.current,
            pauseMs: step.pauseMs ?? 500,
            onStart: () => startLipSync(),
            onEnd: () => {
              stopLipSync();
              if (playStateRef.current !== "playing") return;
              if (autoAdvance && index < steps.length - 1) {
                playStepRef.current?.(index + 1, true);
              } else {
                setPlayState("completed");
              }
            },
          });
        },
      });
    },
    [getProvider, startLipSync, steps, stopLipSync]
  );

  useEffect(() => {
    playStepRef.current = playStep;
  }, [playStep]);

  // Clean up speech and lip-sync timers on unmount
  useEffect(() => {
    return () => {
      providerRef.current?.cancel();
      stopLipSync();
    };
  }, [stopLipSync]);

  const handleTeachOrResume = () => {
    if (playState === "paused") {
      const provider = getProvider();
      setPlayState("playing");
      startLipSync();
      provider.resume();
      return;
    }
    setExplainText(null);
    const startIdx = playState === "completed" ? 0 : stepIndex;
    playStep(startIdx, true);
  };

  const handlePause = () => {
    getProvider().pause();
    stopLipSync();
    setPlayState("paused");
  };

  const handleReplayStep = () => {
    setExplainText(null);
    playStep(stepIndex, false);
  };

  const handlePrevStep = () => {
    setExplainText(null);
    const prevIdx = Math.max(0, stepIndex - 1);
    const shouldKeepPlaying = playState === "playing";
    getProvider().cancel();
    stopLipSync();
    if (shouldKeepPlaying) {
      playStep(prevIdx, true);
    } else {
      setStepIndex(prevIdx);
      setPlayState("idle");
    }
  };

  const handleNextStep = () => {
    setExplainText(null);
    const nextIdx = Math.min(steps.length - 1, stepIndex + 1);
    const shouldKeepPlaying = playState === "playing";
    getProvider().cancel();
    stopLipSync();
    if (shouldKeepPlaying) {
      playStep(nextIdx, true);
    } else {
      setStepIndex(nextIdx);
      setPlayState("idle");
    }
  };

  const handleSpeedChange = (nextSpeed: PlaybackSpeed) => {
    setSpeed(nextSpeed);
    speedRef.current = nextSpeed;
    if (playState === "playing") {
      playStep(stepIndex, true, explainText ?? undefined);
    }
  };

  const handleExplainDifferently = async (mode: ExplainMode) => {
    if (explainingMode) return;
    const step = steps[stepIndex] ?? steps[0];
    if (!step) return;

    getProvider().cancel();
    stopLipSync();
    setExplainingMode(mode);
    setExplainText("Thinking of a fresh explanation...");

    try {
      const res = await fetch("/api/ask-mrb", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moduleId,
          lessonId,
          question: `Explain step ${stepIndex + 1} differently`,
          mode,
          currentStepText: step.text,
        }),
      });

      if (!res.ok || !res.body) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        setExplainText(errData.error ?? step.text);
        setExplainingMode(null);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setExplainText(full);
      }

      setExplainingMode(null);
      if (full.trim()) {
        playStep(stepIndex, false, full);
      }
    } catch {
      setExplainText(step.text);
      setExplainingMode(null);
    }
  };

  const currentStep = steps[stepIndex] ?? steps[0];
  const activeText = explainText ?? currentStep?.text ?? "";

  const mrbState: MrBState =
    explainingMode !== null
      ? "thinking"
      : (teacherMoodOverride ??
        (playState === "playing"
          ? "talking"
          : playState === "completed"
            ? "celebrating"
            : playState === "paused"
              ? "thinking"
              : "idle"));

  return (
    <section aria-label="Mister B Classroom Stage" className="flex flex-col gap-4">
      <div className="chalkboard-frame rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="shrink-0 sm:w-36">
            <MrB state={mrbState} mouthOpen={mouthOpen} />
          </div>

          <div className="flex-1 rounded-xl border border-chalk/20 bg-black/20 p-3 sm:p-4">
            <div className="mb-2 flex items-center justify-between gap-2 text-xs text-chalk/80">
              <span className="font-chalk text-base text-chalk-yellow">
                {title}
              </span>
              <span className="font-mono text-[11px]">
                Step {stepIndex + 1}/{steps.length}
              </span>
            </div>

            <SceneRenderer
              sceneId={sceneId}
              cue={currentStep?.cue}
              stepIndex={stepIndex}
              title={title}
            />
          </div>
        </div>
      </div>

      <SpeechBubble
        text={activeText}
        stepIndex={stepIndex}
        totalSteps={steps.length}
        captionsVisible={captionsVisible}
        isSpeaking={playState === "playing"}
        ttsModeLabel={ttsModeLabel}
      />

      <TeachControls
        playState={playState}
        stepIndex={stepIndex}
        totalSteps={steps.length}
        speed={speed}
        captionsVisible={captionsVisible}
        onTeachOrResume={handleTeachOrResume}
        onPause={handlePause}
        onReplayStep={handleReplayStep}
        onPrevStep={handlePrevStep}
        onNextStep={handleNextStep}
        onSpeedChange={handleSpeedChange}
        onToggleCaptions={() => setCaptionsVisible((v) => !v)}
      />

      {/* Explain differently controls */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 font-medium text-ink-soft">
          <Sparkles className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
          Explain this step differently:
        </span>
        {(
          [
            { mode: "simpler", label: "Simpler" },
            { mode: "another-example", label: "Give another example" },
            { mode: "go-deeper", label: "Go deeper" },
          ] as const
        ).map((item) => (
          <button
            key={item.mode}
            type="button"
            disabled={explainingMode !== null}
            onClick={() => void handleExplainDifferently(item.mode)}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 font-semibold text-ink transition-colors hover:border-teal hover:bg-muted disabled:opacity-50"
          >
            {explainingMode === item.mode ? (
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            ) : null}
            {item.label}
          </button>
        ))}
        {explainText ? (
          <button
            type="button"
            onClick={() => setExplainText(null)}
            className="text-ink-soft underline hover:text-ink"
          >
            Reset to original step
          </button>
        ) : null}
      </div>
    </section>
  );
}
