import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createTTSProvider,
  estimateStepDurationMs,
  TimerFallbackTTSProvider,
} from "@/lib/tts";

describe("TTS engine and fallback pacer", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("scales estimated duration with playback speed and adds pauseMs", () => {
    const sample = "Welcome to Mister B's class where we learn AI clearly.";
    const normal = estimateStepDurationMs(sample, 1, 0);
    const slower = estimateStepDurationMs(sample, 0.75, 0);
    const faster = estimateStepDurationMs(sample, 1.25, 0);
    const withPause = estimateStepDurationMs(sample, 1, 700);

    expect(slower).toBeGreaterThan(normal);
    expect(faster).toBeLessThan(normal);
    expect(withPause).toBe(normal + 700);
  });

  it("advances, pauses, resumes, and cancels cleanly in TimerFallbackTTSProvider", () => {
    const provider = new TimerFallbackTTSProvider();
    const onStart = vi.fn();
    const onEnd = vi.fn();

    provider.speak("Short test sentence for Mister B.", {
      rate: 1,
      pauseMs: 0,
      onStart,
      onEnd,
    });

    expect(onStart).toHaveBeenCalledTimes(1);
    expect(onEnd).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1000);
    provider.pause();
    vi.advanceTimersByTime(5000);
    expect(onEnd).not.toHaveBeenCalled();

    provider.resume();
    vi.advanceTimersByTime(2500);
    expect(onEnd).toHaveBeenCalledTimes(1);

    // Cancel prevents onEnd from firing
    const onEndCanceled = vi.fn();
    provider.speak("Another sentence.", {
      rate: 1,
      onEnd: onEndCanceled,
    });
    provider.cancel();
    vi.advanceTimersByTime(5000);
    expect(onEndCanceled).not.toHaveBeenCalled();
  });

  it("falls back to TimerFallbackTTSProvider in non-browser environments", () => {
    const provider = createTTSProvider(true);
    expect(provider.name).toBe("timer-fallback");
    expect(provider.isAvailable()).toBe(true);
  });
});
