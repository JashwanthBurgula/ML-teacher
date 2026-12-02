"use client";

import { ArrowRight, BookOpenCheck, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { GlossaryEntry } from "@/lib/content";

interface GlossaryClientProps {
  entries: GlossaryEntry[];
}

export function GlossaryClient({ entries }: GlossaryClientProps) {
  const [filter, setFilter] = useState("");

  const visible = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.term.toLowerCase().includes(q) ||
        e.meaning.toLowerCase().includes(q) ||
        e.moduleTitle.toLowerCase().includes(q)
    );
  }, [entries, filter]);

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6 pb-12">
      <header className="border-b border-line pb-5">
        <h1 className="flex items-center gap-2.5 font-heading text-3xl font-bold text-ink">
          <BookOpenCheck className="h-7 w-7 text-teal" aria-hidden="true" />
          AI Glossary
        </h1>
        <p className="mt-1 text-base text-ink-soft">
          Plain-English definitions for all {entries.length} key terms across
          Mister B’s lessons.
        </p>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2.5">
          <Search className="h-4 w-4 text-teal" aria-hidden="true" />
          <label htmlFor="glossary-filter" className="sr-only">
            Filter glossary terms
          </label>
          <input
            id="glossary-filter"
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter terms (e.g., token, gradient, RAG, LoRA)..."
            className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-soft focus:outline-none"
          />
        </div>
      </header>

      <ul className="grid gap-3 sm:grid-cols-2">
        {visible.map((entry) => (
          <li
            key={`${entry.lessonId}-${entry.term}`}
            className="classroom-card-hover flex flex-col justify-between gap-3 rounded-xl border border-line bg-surface p-4"
          >
            <div>
              <h2 className="font-heading text-base font-bold text-teal">
                {entry.term}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">
                {entry.meaning}
              </p>
            </div>

            <Link
              href={`/learn/${entry.moduleId}/${entry.lessonId}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-orange hover:underline"
            >
              From: {entry.lessonTitle}
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
