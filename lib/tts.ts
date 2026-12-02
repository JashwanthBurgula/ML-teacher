export type PlaybackSpeed = 0.75 | 1 | 1.25;

export interface TTSSpeakOptions {
  rate: PlaybackSpeed;
  pauseMs?: number;
  onStart?: () => void;
  onWordBoundary?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

export interface TTSProvider {
  readonly name: string;
  isAvailable(): boolean;
  speak(text: string, options: TTSSpeakOptions): void;
  pause(): void;
  resume(): void;
  cancel(): void;
}

/**
 * Estimates spoken duration in milliseconds for fallback timer pacing.
 */
export function estimateStepDurationMs(
  text: string,
  rate: PlaybackSpeed = 1,
  pauseMs = 0
): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const baseSpeechMs = Math.max(2200, Math.min(13000, Math.round((words / 2.5) * 1000)));
  const scaledMs = Math.round(baseSpeechMs / rate);
  return scaledMs + Math.max(0, pauseMs);
}

/**
 * Timer-based caption pacer used when Web Speech API is unavailable or muted.
 */
export class TimerFallbackTTSProvider implements TTSProvider {
  readonly name = "timer-fallback";
  private timerId: ReturnType<typeof setTimeout> | null = null;
  private remainingMs = 0;
  private startedAt = 0;
  private activeOnEnd: (() => void) | undefined;

  isAvailable(): boolean {
    return true;
  }

  speak(text: string, options: TTSSpeakOptions): void {
    this.cancel();
    this.remainingMs = estimateStepDurationMs(text, options.rate, options.pauseMs ?? 0);
    this.activeOnEnd = options.onEnd;
    options.onStart?.();
    this.schedule();
  }

  private schedule(): void {
    if (this.remainingMs <= 0) {
      const done = this.activeOnEnd;
      this.activeOnEnd = undefined;
      done?.();
      return;
    }
    this.startedAt = Date.now();
    this.timerId = setTimeout(() => {
      this.timerId = null;
      this.remainingMs = 0;
      const done = this.activeOnEnd;
      this.activeOnEnd = undefined;
      done?.();
    }, this.remainingMs);
  }

  pause(): void {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
      const elapsed = Date.now() - this.startedAt;
      this.remainingMs = Math.max(0, this.remainingMs - elapsed);
    }
  }

  resume(): void {
    if (this.timerId === null && this.activeOnEnd) {
      this.schedule();
    }
  }

  cancel(): void {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.remainingMs = 0;
    this.activeOnEnd = undefined;
  }
}

/**
 * Browser Web Speech API provider with pause-timer fallback when speech stalls.
 */
export class WebSpeechTTSProvider implements TTSProvider {
  readonly name = "web-speech";
  private activeToken = 0;
  private pauseTimerId: ReturnType<typeof setTimeout> | null = null;
  private fallbackWatchdogId: ReturnType<typeof setTimeout> | null = null;

  isAvailable(): boolean {
    return (
      typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      typeof SpeechSynthesisUtterance !== "undefined"
    );
  }

  private pickVoice(): SpeechSynthesisVoice | null {
    if (!this.isAvailable()) return null;
    const voices = window.speechSynthesis.getVoices();
    if (voices.length === 0) return null;
    return (
      voices.find((v) => v.lang.startsWith("en") && v.localService) ??
      voices.find((v) => v.lang.startsWith("en")) ??
      voices[0]
    );
  }

  speak(text: string, options: TTSSpeakOptions): void {
    if (!this.isAvailable()) {
      options.onError?.("Speech synthesis unavailable in this browser.");
      return;
    }

    this.cancel();
    const token = ++this.activeToken;
    const utterance = new SpeechSynthesisUtterance(text);
    const preferred = this.pickVoice();
    if (preferred) {
      utterance.voice = preferred;
    }
    utterance.lang = "en-US";
    utterance.rate = options.rate;
    utterance.pitch = 1;

    let started = false;

    const completeStep = () => {
      if (token !== this.activeToken) return;
      this.clearTimers();
      const extraPause = Math.max(0, options.pauseMs ?? 0);
      if (extraPause > 0) {
        this.pauseTimerId = setTimeout(() => {
          if (token === this.activeToken) {
            options.onEnd?.();
          }
        }, extraPause);
      } else {
        options.onEnd?.();
      }
    };

    utterance.onstart = () => {
      if (token !== this.activeToken) return;
      started = true;
      options.onStart?.();
    };

    utterance.onboundary = () => {
      if (token !== this.activeToken) return;
      options.onWordBoundary?.();
    };

    utterance.onend = () => {
      completeStep();
    };

    utterance.onerror = (event) => {
      if (token !== this.activeToken) return;
      if (event.error === "interrupted" || event.error === "canceled") {
        return;
      }
      this.clearTimers();
      options.onError?.(`Speech error: ${event.error}`);
    };

    // Guard against browsers that swallow speech events silently
    const maxExpectedMs = estimateStepDurationMs(text, options.rate, 3500);
    this.fallbackWatchdogId = setTimeout(() => {
      if (token !== this.activeToken) return;
      if (!started) {
        options.onStart?.();
      }
      completeStep();
    }, maxExpectedMs);

    window.speechSynthesis.speak(utterance);
  }

  pause(): void {
    if (this.isAvailable()) {
      window.speechSynthesis.pause();
    }
  }

  resume(): void {
    if (this.isAvailable()) {
      window.speechSynthesis.resume();
    }
  }

  private clearTimers(): void {
    if (this.pauseTimerId !== null) {
      clearTimeout(this.pauseTimerId);
      this.pauseTimerId = null;
    }
    if (this.fallbackWatchdogId !== null) {
      clearTimeout(this.fallbackWatchdogId);
      this.fallbackWatchdogId = null;
    }
  }

  cancel(): void {
    this.activeToken += 1;
    this.clearTimers();
    if (this.isAvailable()) {
      window.speechSynthesis.cancel();
    }
  }
}

export function createTTSProvider(preferSpeech = true): TTSProvider {
  if (preferSpeech) {
    const webSpeech = new WebSpeechTTSProvider();
    if (webSpeech.isAvailable()) {
      return webSpeech;
    }
  }
  return new TimerFallbackTTSProvider();
}
