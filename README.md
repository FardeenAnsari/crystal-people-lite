# Crystal People (Lite)

Monthly performance check-in tool for Crystal Group's 20-person cold-chain operations team. Managers score each person 1–5 on Output Quality, Attendance and Teamwork with a written note; employees see their history as a trend chart and a timeline. Gemini adds four grounded assists. Built with Next.js 16 App Router (plain JavaScript), Tailwind CSS v4, Supabase Postgres, Recharts and Gemini via `@google/genai`.

- **Live app:** https://crystal-people-lite-alpha-three.vercel.app
- **Repository:** https://github.com/FardeenAnsari/crystal-people-lite

## What is inside

- **Login & role guard (`/login`, `src/proxy.js`)**: dark grid page with the brand story on the left and the sign-in card on the right: Manager / Employee role cards, a demo credentials list, signed `httpOnly` JWT cookies via `jose`, and role checks in both the proxy and every API route.
- **Manager overview (`/manager`)**: an ink control-panel tile with the month's progress as one lit cell per person, team average, Reviewed / Pending counts, a **Needs attention** list of score drops, then search, status filter, sort, grid/list toggle and team cards with five-cell score meters and trend lines coloured by direction.
- **Review screen (`/manager/review/[employeeId]`)**: profile, AI pre-review brief and review history on the left; overall readout, three connected 1–5 score meters (keys 1–5 work), feedback notes with **Improve with AI** (flags, draft, score-mismatch warning) and a sticky submit bar on the right.
- **Employee dashboard (`/employee`)**: hero with the latest overall score, three dimension tiles, a trend chart, the AI **Growth summary** and a **Monthly route** timeline with expandable months.
- **Look**: palette "Reefer LED" (polar-night ink, cold steel floor, acid-lime accent) in OKLCH tokens, Bricolage Grotesque / Instrument Sans / Saira Stencil, Phosphor icons, Base UI primitives, Anime.js v4 and Transitions.dev motion with a central reduced-motion guard.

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

## Deploy (Vercel)

1. Import the GitHub repo at vercel.com → Add New → Project. Next.js is detected; keep the default build settings.
2. Add these environment variables for Production (and Preview): `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `SESSION_SECRET` (fresh random value: `openssl rand -base64 32`) and `DEMO_PASSWORD`.
3. Deploy. Every push to `master` redeploys production.
4. Supabase needs no extra setup for hosting: the browser never talks to Supabase or Gemini, only the server routes do.

## Demo logins

All accounts share the `DEMO_PASSWORD` configured in your environment (also shown on `/login`).

- **Manager**: `meera.iyer@crystal.demo` or `rahul.khanna@crystal.demo`
- **Employee (rising star)**: `diya.patel@crystal.demo` or `aarav.sharma@crystal.demo`
- **Employee (dip and recovery)**: `kabir.singh@crystal.demo`
- **Employee (declining trend)**: `reyansh.joshi@crystal.demo`

## Verification scripts

- `npm run dev` — start the Next.js development server
- `npm run build` — production build
- `npm run lint` — ESLint checks
- `npm run seed:reviews` — idempotently seed 120 monthly reviews across all 20 employees
- `node scripts/color-audit.mjs` — verify OKLCH WCAG AA contrast ratios (27/27 passing)
- `node --env-file=.env.local scripts/color-audit.mjs --shoot` — with the dev server running, sign in as both roles, capture every screen at 1280 and 390 into `docs/screenshots`, and check the 60/30/10 pixel share

## Screenshots

| Login (desktop) | Manager overview (desktop) |
| --- | --- |
| ![Login split Bento layout](docs/screenshots/login-desktop.png) | ![Manager Bento overview](docs/screenshots/manager-desktop.png) |

| Employee dashboard (desktop) | Review screen (desktop) |
| --- | --- |
| ![Employee dashboard](docs/screenshots/employee-desktop.png) | ![Review screen with Logged stamp](docs/screenshots/review-desktop.png) |

| Manager overview (mobile) | Review screen (mobile) |
| --- | --- |
| ![Manager overview on mobile](docs/screenshots/manager-mobile.png) | ![Review screen on mobile](docs/screenshots/review-mobile.png) |
