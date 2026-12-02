"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

const MonacoEditor = dynamic(
  () => import("@monaco-editor/react").then((m) => m.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-56 items-center justify-center rounded-lg border border-line bg-board text-sm text-chalk/80">
        Loading Python code editor...
      </div>
    ),
  }
);

interface EditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  height?: string;
}

export function Editor({ value, onChange, height = "220px" }: EditorProps) {
  const [usePlainEditor, setUsePlainEditor] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-xs text-ink-soft">
        <span className="font-mono">Python 3 (Browser Sandbox)</span>
        <button
          type="button"
          onClick={() => setUsePlainEditor((prev) => !prev)}
          className="underline hover:text-ink"
        >
          {usePlainEditor ? "Switch to Monaco Editor" : "Use plain editor"}
        </button>
      </div>

      {usePlainEditor ? (
        <textarea
          aria-label="Python code editor"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          rows={9}
          className="w-full rounded-lg border border-line bg-board p-4 font-mono text-sm text-chalk focus:outline-none"
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-[#1e1e1e]">
          <MonacoEditor
            height={height}
            defaultLanguage="python"
            theme="vs-dark"
            value={value}
            onChange={(val) => onChange(val ?? "")}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              lineNumbers: "on",
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 4,
              wordWrap: "on",
            }}
          />
        </div>
      )}
    </div>
  );
}
