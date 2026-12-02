"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import type { KeyTerm } from "@/lib/schema";

interface KeyTermsChipsProps {
  terms: KeyTerm[];
}

export function KeyTermsChips({ terms }: KeyTermsChipsProps) {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const activeTerm = terms[selectedIndex];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2" role="list" aria-label="Key terms">
        {terms.map((item, idx) => {
          const isSelected = idx === selectedIndex;
          return (
            <button
              key={item.term}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              aria-expanded={isSelected}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                isSelected
                  ? "border-teal bg-teal text-[var(--accent-teal-contrast)]"
                  : "border-line bg-surface text-ink hover:bg-muted"
              }`}
            >
              <span>{item.term}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  isSelected ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      {activeTerm ? (
        <div
          className="rounded-lg border border-line bg-surface p-4 text-sm text-ink"
          role="region"
          aria-live="polite"
        >
          <p className="font-semibold text-teal">{activeTerm.term}</p>
          <p className="mt-1 text-ink-soft">{activeTerm.meaning}</p>
        </div>
      ) : null}
    </div>
  );
}
