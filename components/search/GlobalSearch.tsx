"use client";

import { BookOpen, Search, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

export interface SearchableLesson {
  id: string;
  moduleId: string;
  moduleTitle: string;
  title: string;
  definition: string;
}

export interface SearchableTerm {
  term: string;
  meaning: string;
  lessonId: string;
  lessonTitle: string;
  moduleId: string;
}

interface GlobalSearchProps {
  lessons: SearchableLesson[];
  terms: SearchableTerm[];
}

export function GlobalSearch({ lessons, terms }: GlobalSearchProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        lessons: lessons.slice(0, 5),
        terms: terms.slice(0, 5),
      };
    }
    return {
      lessons: lessons
        .filter(
          (l) =>
            l.title.toLowerCase().includes(q) ||
            l.definition.toLowerCase().includes(q) ||
            l.moduleTitle.toLowerCase().includes(q)
        )
        .slice(0, 6),
      terms: terms
        .filter(
          (t) =>
            t.term.toLowerCase().includes(q) ||
            t.meaning.toLowerCase().includes(q)
        )
        .slice(0, 6),
    };
  }, [lessons, query, terms]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search lessons and glossary"
        className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-2.5 py-2 text-sm text-ink-soft transition-colors hover:border-teal hover:text-ink"
      >
        <Search className="h-4 w-4 text-teal" aria-hidden="true" />
        <span className="hidden md:inline">Search</span>
        <kbd className="hidden rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold lg:inline">
          Ctrl+K
        </kbd>
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-16 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Search lessons and glossary"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <Search className="h-4 w-4 text-teal" aria-hidden="true" />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 38 lessons or AI glossary terms..."
                className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-soft focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close search"
                className="rounded-md p-1 text-ink-soft hover:bg-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[65vh] overflow-y-auto p-4 flex flex-col gap-5">
              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-teal">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Lessons
                </h3>
                {filtered.lessons.length === 0 ? (
                  <p className="text-xs text-ink-soft">No matching lessons.</p>
                ) : (
                  <ul className="flex flex-col gap-1.5">
                    {filtered.lessons.map((lesson) => (
                      <li key={lesson.id}>
                        <Link
                          href={`/learn/${lesson.moduleId}/${lesson.id}`}
                          onClick={() => setOpen(false)}
                          className="block rounded-lg border border-transparent px-3 py-2 hover:border-line hover:bg-muted"
                        >
                          <p className="text-sm font-semibold text-ink">
                            {lesson.title}
                          </p>
                          <p className="text-xs text-ink-soft">
                            {lesson.moduleTitle}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-orange">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Glossary Terms
                </h3>
                {filtered.terms.length === 0 ? (
                  <p className="text-xs text-ink-soft">No matching terms.</p>
                ) : (
                  <ul className="flex flex-col gap-1.5">
                    {filtered.terms.map((item) => (
                      <li key={`${item.lessonId}-${item.term}`}>
                        <Link
                          href={`/learn/${item.moduleId}/${item.lessonId}`}
                          onClick={() => setOpen(false)}
                          className="block rounded-lg border border-transparent px-3 py-2 hover:border-line hover:bg-muted"
                        >
                          <p className="text-sm font-semibold text-ink">
                            {item.term}
                          </p>
                          <p className="line-clamp-1 text-xs text-ink-soft">
                            {item.meaning}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
