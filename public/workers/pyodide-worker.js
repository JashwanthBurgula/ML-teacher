const PYODIDE_INDEX = "https://cdn.jsdelivr.net/pyodide/v0.27.4/full/";

let pyodideInstance = null;

async function ensurePyodide(packages) {
  if (!pyodideInstance) {
    self.postMessage({ type: "status", message: "Loading Python runtime..." });
    importScripts(`${PYODIDE_INDEX}pyodide.js`);
    pyodideInstance = await self.loadPyodide({ indexURL: PYODIDE_INDEX });
  }
  if (Array.isArray(packages) && packages.length > 0) {
    self.postMessage({
      type: "status",
      message: `Loading packages: ${packages.join(", ")}...`,
    });
    await pyodideInstance.loadPackage(packages);
  }
  return pyodideInstance;
}

self.onmessage = async (event) => {
  const { id, action, code, tests, packages } = event.data;

  try {
    const py = await ensurePyodide(packages);

    const setupOut = `
import sys, io
_mrb_stdout = io.StringIO()
_mrb_stderr = io.StringIO()
_mrb_old_out, _mrb_old_err = sys.stdout, sys.stderr
sys.stdout, sys.stderr = _mrb_stdout, _mrb_stderr
`;
    const restoreOut = `
sys.stdout, sys.stderr = _mrb_old_out, _mrb_old_err
`;

    await py.runPythonAsync(setupOut);
    let execError = null;
    try {
      await py.runPythonAsync(code);
    } catch (err) {
      execError = err && err.message ? err.message : String(err);
    }

    const stdout = py.runPython("_mrb_stdout.getvalue()");
    const stderr = py.runPython("_mrb_stderr.getvalue()");
    await py.runPythonAsync(restoreOut);

    if (execError) {
      self.postMessage({
        id,
        type: "result",
        ok: false,
        stdout,
        stderr,
        error: execError,
        testResults: [],
      });
      return;
    }

    if (action === "test" && Array.isArray(tests)) {
      const testResults = [];
      for (const t of tests) {
        try {
          const pyVal = await py.runPythonAsync(`str(${t.call})`);
          const actual = String(pyVal);
          const passed = actual.trim() === String(t.expected).trim();
          testResults.push({
            call: t.call,
            expected: t.expected,
            actual,
            passed,
            description: t.description || t.call,
          });
        } catch (err) {
          testResults.push({
            call: t.call,
            expected: t.expected,
            actual: "",
            passed: false,
            description: t.description || t.call,
            error: err && err.message ? err.message : String(err),
          });
        }
      }

      self.postMessage({
        id,
        type: "result",
        ok: true,
        stdout,
        stderr,
        testResults,
      });
      return;
    }

    self.postMessage({
      id,
      type: "result",
      ok: true,
      stdout,
      stderr,
      testResults: [],
    });
  } catch (err) {
    self.postMessage({
      id,
      type: "result",
      ok: false,
      stdout: "",
      stderr: "",
      error: err && err.message ? err.message : String(err),
      testResults: [],
    });
  }
};
