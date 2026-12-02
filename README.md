# MR.B’s AI Academy

An interactive learning website that teaches Artificial Intelligence from first principles to Agentic AI with **MR.B**, an animated 2D teacher in a modern chalkboard classroom.

## Tech Stack

- **Framework:** Next.js (App Router) + TypeScript (strict)
- **Styling:** Tailwind CSS + light/dark CSS theme variables
- **Content:** JSON files in `/content`, validated at build time with Zod
- **Testing:** Vitest (unit)

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in values as needed:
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
| `ANTHROPIC_API_KEY` | Phase 5 (Live Ask MR.B) | Server-only Anthropic Claude API key for streaming explanations. Never expose to client code. |
| `NEXT_PUBLIC_SUPABASE_URL` | Phase 4 (Cloud sync) | Supabase project URL for user accounts and progress sync. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Phase 4 (Cloud sync) | Supabase public anonymous key for client auth. |

## Scripts

- `npm run dev` — Start local development server
- `npm run validate:content` — Run Zod validation across all curriculum and lesson files
- `npm run build` — Validate content and build production Next.js bundle
- `npm run lint` — Run ESLint
- `npm test` — Run Vitest unit tests

## How to Add a New Lesson

1. Create a JSON file at `content/modules/<module-id>/<lesson-id>.json` matching the `LessonSchema` in `lib/schema.ts`:
   - `id` (lowercase kebab-case, matching filename)
   - `module` (matching parent module directory and `curriculum.json` entry)
   - `title`, `estimatedMinutes`, `prerequisites`, `scene`
   - `steps`: ordered teaching steps (`text`, optional `cue`, optional `pauseMs`)
   - `definition`: 2–3 plain-English sentences
   - `example`: concrete real-life example
   - `keyTerms`: array of `{ term, meaning }`
   - `quiz`: 3–10 questions (`single-choice`, `multiple-choice`, `true-false`, or `fill-in-the-blank`)
   - `exercise`: Python coding exercise with `id`, `task`, `starterCode`, `tests`, 3 `hints`, and `solution`
   - `summary`: takeaway bullets
2. Register the `<lesson-id>` inside `lessonIds` of its module in `content/curriculum.json`.
3. Run `npm run validate:content` and `npm test`. Invalid or missing fields will fail the build with exact Zod error locations.
