# Crystal People (Lite)

Monthly performance check-in tool for a 20-person cold-chain operations team. Built with Next.js 16 App Router (plain JavaScript), Tailwind CSS v4, Supabase Postgres, Recharts, and Gemini via `@google/genai`.

## What is inside

- **Login & role guard (`/login`, `src/proxy.js`)**: Two role cards (Manager / Employee) with seeded demo accounts, signed `httpOnly` JWT cookies via `jose`, and role-based route protection.
- **Manager team overview (`/manager`)**: Live search, status filter tabs (`All`, `Pending`, `Reviewed`), monthly progress bar, per-person latest scores, inline SVG 6-month sparklines, and responsive card layout on mobile.
- **Manager review workspace (`/manager/review/[employeeId]`)**: Split layout with employee summary, AI pre-review brief, historical check-ins, and a 3-dimension segmented scoring form (1–5 scale with full labels) plus the Review Copilot.
- **Employee dashboard (`/employee`)**: Latest overall score with month-over-month delta, multi-series Recharts trend line (distinct solid/dashed/dotted strokes and legend toggles), AI growth summary card, and an expandable monthly review timeline with sentiment badges and AI tags.

## Gemini AI features (server-side only)

All four features enforce `responseMimeType: "application/json"` with an explicit `responseSchema`, read the model strictly from `GEMINI_MODEL`, and degrade cleanly without blocking core workflows.

1. **Review Copilot** (`POST /api/ai/improve-comment`): Reviews a manager's rough notes alongside their chosen scores. Flags vague generalizations, personality labels, and score-vs-comment mismatches, and returns an editable draft that never auto-saves.
2. **Pre-review brief** (`GET /api/ai/brief?employeeId=`): Computes dimension averages and deltas in code first, then asks Gemini for 4 short narrative lines. Cached in `ai_summaries` by SHA-256 `input_hash`.
3. **Growth summary** (`GET /api/ai/growth`): Gives the signed-in employee a friendly summary, 2–3 strengths, and 2–3 concrete next-month actions grounded solely in their own reviews. Cached in `ai_summaries`.
4. **Auto-tagging** (`POST /api/reviews`): Extracts up to 4 hyphenated tags and a sentiment label (`positive`, `mixed`, `negative`) after the review saves. Uses a 9-second timeout; if Gemini fails, the review still saves.

## Architecture

Open [docs/architecture.html](docs/architecture.html) in a browser for the interactive system diagram (source spec in [docs/architecture.json](docs/architecture.json)).

Key boundaries:
- The browser never talks to Supabase or Gemini directly.
- No `NEXT_PUBLIC_*` variables hold secrets.
- Row Level Security (RLS) is enabled on `users`, `reviews`, and `ai_summaries` with zero public policies.
- Server route handlers validate every input with `zod` and re-verify the session cookie.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in every variable:
   ```env
   SUPABASE_URL=
   SUPABASE_SERVICE_ROLE_KEY=
   GEMINI_API_KEY=
   GEMINI_MODEL=
   SESSION_SECRET=
   DEMO_PASSWORD=
   ```
   - `SUPABASE_SERVICE_ROLE_KEY`: Supabase secret key (`sb_secret_...` or legacy `service_role` key).
   - `GEMINI_MODEL`: any active Gemini Flash model enabled on your key (tested with `gemini-3.5-flash-lite`).
   - `SESSION_SECRET`: random string of at least 16 characters (for example, `openssl rand -base64 32`).
   - `DEMO_PASSWORD`: shared password displayed on the login page for demo reviewers.
3. Run [schema.sql](schema.sql) once in the Supabase SQL Editor to create the tables and seed the 2 managers and 20 employees.
4. Seed 6 months of realistic historical reviews (120 rows, idempotent):
   ```bash
   npm run seed:reviews
   ```
5. Start the app:
   ```bash
   npm run dev
   ```

## Demo logins

All accounts share the `DEMO_PASSWORD` configured in your environment (also shown on `/login`).

- **Manager**: `meera.iyer@crystal.demo` or `rahul.khanna@crystal.demo`
- **Employee (rising star)**: `diya.patel@crystal.demo` or `aarav.sharma@crystal.demo`
- **Employee (dip and recovery)**: `kabir.singh@crystal.demo`
- **Employee (declining trend)**: `reyansh.joshi@crystal.demo`

## Scripts

- `npm run dev` — start the Next.js development server
- `npm run build` — production build
- `npm run lint` — ESLint checks
- `npm run seed:reviews` — idempotently seed 120 monthly reviews across all 20 employees

## Screenshots

| Employee growth & chart (mobile) | Manager check-in form (mobile) | Employee empty state (desktop) |
| --- | --- | --- |
| ![Employee growth summary and chart on mobile](docs/screenshots/employee-growth-mobile.png) | ![Manager review form on mobile](docs/screenshots/manager-review-mobile.png) | ![Employee empty state on desktop](docs/screenshots/employee-empty-desktop.png) |
