"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SceneRenderer } from "@/components/scenes/SceneRenderer";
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
  title: string;
  sceneId: string;
  steps: TeachingStep[];
  teacherMoodOverride?: MrBState | null;
  stepOverrideText?: string | null;
  onClearStepOverride?: () => void;
}

export function ClassroomStage({
  title,
  sceneId,
  steps,
  teacherMoodOverride = null,
  stepOverrideText = null,
  onClearStepOverride,
}: ClassroomStageProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [playState, setPlayState] = useState<PlayState>("idle");
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [captionsVisible, setCaptionsVisible] = useState(true);
  const [mouthOpen, setMouthOpen] = useState(false);
  const [ttsModeLabel, setTtsModeLabel] = useState("Voice ready");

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
    onClearStepOverride?.();
    const startIdx = playState === "completed" ? 0 : stepIndex;
    playStep(startIdx, true);
  };

  const handlePause = () => {
    getProvider().pause();
    stopLipSync();
    setPlayState("paused");
  };

  const handleReplayStep = () => {
    onClearStepOverride?.();
    playStep(stepIndex, false);
  };

  const handlePrevStep = () => {
    onClearStepOverride?.();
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
    onClearStepOverride?.();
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
      playStep(stepIndex, true, stepOverrideText ?? undefined);
    }
  };

  const currentStep = steps[stepIndex] ?? steps[0];
  const activeText = stepOverrideText ?? currentStep?.text ?? "";

  const mrbState: MrBState =
    teacherMoodOverride ??
    (playState === "playing"
      ? "talking"
      : playState === "completed"
        ? "celebrating"
        : playState === "paused"
          ? "thinking"
          : "idle");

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
    </section>
  );
}
