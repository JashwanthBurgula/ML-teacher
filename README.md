# Mister B’s AI Academy (MR.B)

An interactive learning website that teaches Artificial Intelligence from first principles to Agentic AI with **Mister B (MR.B)**, an animated 2D teacher in a modern chalkboard classroom.

## Features

- **Animated Classroom & Mister B (MR.B):** 5 emotional states (`idle`, `talking`, `thinking`, `celebrating`, `encouraging`), lip-sync animation, Web Speech API voice + automatic timer fallback, speed controls (`0.75x`, `1x`, `1.25x`), and captions.
- **Cue-Synced SVG + Framer Motion Scenes:** Dedicated interactive chalkboard scenes for core topics plus scroll-reveal and hover classroom interactions.
- **38 Zod-Validated Lessons:** Modules 1–6 fully seeded (Foundations, Python & Math, Classical ML, Deep Learning, NLP & Transformers, Large Language Models) plus RAG & Agentic AI prototype lessons and Coming Soon placeholders for Modules 7, 10, 11, 12.
- **Quiz Engine:** Single-choice, multiple-choice, true/false, and fill-in-the-blank with instant explanations, 70% pass mark, and revisit topics.
- **Browser Python Sandbox:** Lazy-loaded Monaco Editor + Pyodide Web Worker with a 5-second timeout, stdout/stderr capture, automated unit tests, 3-level progressive hints, and Colab fallback links.
- **Progress, XP, Streaks, Badges & PDF Certificates:** Local-first via `localStorage` with optional Supabase Auth (Email magic link & Google) + Postgres RLS (`supabase/schema.sql`) and downloadable PDF certificates.
- **Live "Ask Mister B (MR.B)" Tutor:** Streaming `/api/ask-mrb` Claude endpoint with per-user rate limiting, max tokens, and "Simpler / Give another example / Go deeper" step regenerators (plus graceful offline mode when `ANTHROPIC_API_KEY` is unset).
- **Discovery:** Global `Ctrl+K` search across all lessons and glossary terms plus `/glossary` and `/map`.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in optional API keys:
   ```bash
   cp .env.example .env.local
   ```
3. Validate lesson content and start the dev server:
   ```bash
   npm run validate:content
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Required | Purpose |
|---|---|---|
| `ANTHROPIC_API_KEY` | Optional (Live AI tutor) | Server-only Anthropic Claude API key for `/api/ask-mrb`. Never expose to client code. |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional (Cloud sync) | Supabase project URL for user accounts and cross-device progress sync. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional (Cloud sync) | Supabase public anonymous key for client auth. |

If you enable Supabase cloud sync, run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor to create the tables and Row Level Security policies.

## Scripts

- `npm run dev` — Start local development server
- `npm run validate:content` — Run Zod validation across all curriculum and lesson files
- `npm run build` — Validate content and build production Next.js bundle
- `npm run lint` — Run ESLint
- `npm test` — Run Vitest unit tests (schema, quiz scoring, TTS, progress, rate limiter, and Python exercise reference solutions)

## How to Add a New Lesson

1. Create a JSON file at `content/modules/<module-id>/<lesson-id>.json` matching `LessonSchema` in `lib/schema.ts`.
2. Register `<lesson-id>` inside `lessonIds` of its module in `content/curriculum.json`.
3. Run `npm run validate:content` and `npm test`. Invalid or missing fields will fail the build with exact Zod error locations.
