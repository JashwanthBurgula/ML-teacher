import type { ExerciseTest } from "./schema";

export interface PythonTestResult {
  call: string;
  expected: string;
  actual: string;
  passed: boolean;
  description: string;
  error?: string;
}

export interface PythonRunOutcome {
  ok: boolean;
  stdout: string;
  stderr: string;
  error?: string;
  timedOut?: boolean;
  testResults: PythonTestResult[];
}

const EXECUTION_TIMEOUT_MS = 5000;
// Allow longer initial download for Pyodide runtime on slow networks before timing out execution
const COLD_START_TIMEOUT_MS = 25000;

let sharedWorker: Worker | null = null;
let runtimeWarm = false;
let requestCounter = 0;

function resetWorker(): void {
  if (sharedWorker) {
    sharedWorker.terminate();
    sharedWorker = null;
  }
  runtimeWarm = false;
}

function getWorker(): Worker {
  if (!sharedWorker) {
    sharedWorker = new Worker("/workers/pyodide-worker.js");
  }
  return sharedWorker;
}

export function runPythonInWorker(params: {
  action: "run" | "test";
  code: string;
  tests?: ExerciseTest[];
  packages?: string[];
  onStatus?: (message: string) => void;
}): Promise<PythonRunOutcome> {
  if (typeof window === "undefined" || typeof Worker === "undefined") {
    return Promise.resolve({
      ok: false,
      stdout: "",
      stderr: "",
      error: "Web Workers are unavailable in this environment.",
      testResults: [],
    });
  }

  return new Promise((resolve) => {
    const id = ++requestCounter;
    let settled = false;
    const worker = getWorker();
    const timeoutMs = runtimeWarm
      ? EXECUTION_TIMEOUT_MS
      : COLD_START_TIMEOUT_MS;

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      resetWorker();
      resolve({
        ok: false,
        stdout: "",
        stderr: "",
        timedOut: true,
        error:
          "Execution stopped after 5 seconds (check for an infinite loop or slow network).",
        testResults: [],
      });
    }, timeoutMs);

    const handleMessage = (event: MessageEvent) => {
      const data = event.data as {
        id?: number;
        type?: string;
        message?: string;
        ok?: boolean;
        stdout?: string;
        stderr?: string;
        error?: string;
        testResults?: PythonTestResult[];
      };

      if (data.type === "status" && data.message) {
        params.onStatus?.(data.message);
        return;
      }

      if (data.type === "result" && data.id === id) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        worker.removeEventListener("message", handleMessage);
        worker.removeEventListener("error", handleError);
        runtimeWarm = true;

        resolve({
          ok: Boolean(data.ok),
          stdout: data.stdout ?? "",
          stderr: data.stderr ?? "",
          error: data.error,
          testResults: data.testResults ?? [],
        });
      }
    };

    const handleError = (err: ErrorEvent) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.removeEventListener("message", handleMessage);
      worker.removeEventListener("error", handleError);
      resetWorker();
      resolve({
        ok: false,
        stdout: "",
        stderr: "",
        error: err.message || "Python worker failed to initialize.",
        testResults: [],
      });
    };

    worker.addEventListener("message", handleMessage);
    worker.addEventListener("error", handleError);

    worker.postMessage({
      id,
      action: params.action,
      code: params.code,
      tests: params.tests ?? [],
      packages: params.packages ?? [],
    });
  });
}
