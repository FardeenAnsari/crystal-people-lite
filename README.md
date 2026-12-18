# Crystal People (Lite) — Reefer Yard

Monthly performance check-in console for Crystal Group's 20-person cold-chain operations team. Designed around an industrial refrigerated-container terminal ("Reefer Yard") with corrugated steel surfaces, dot-matrix LCD score readouts, ISO-6346 unit IDs, DiceBear lanyard badges, and waybill manifests. Built with Next.js 16 App Router (plain JavaScript), Tailwind CSS v4, Supabase Postgres, Recharts, and Gemini via `@google/genai`.

## What is inside

- **Terminal Gate Pass (`/login`, `src/proxy.js`)**: Stacked reefer hero with frost edges and subtle breath mist, door-styled Manager Gate and Employee Gate buttons with DiceBear avatars, visible demo credentials plate, signed `httpOnly` JWT cookies via `jose`, and role-based route protection.
- **Manager Yard (`/manager`)**: Dark LCD status band (`Units Reviewed`, `Pending`, `Team Avg`), 20-unit container silhouette progress bar, unit tiles with corrugated painted rails, ISO-6346 `CRYU` IDs, LED indicators (`Reviewed`, `Pending`, `Pending · Attention`), sparklines, search by name/role/CRYU ID, status filter, sort, Grid/List toggle, and `Next pending`.
- **Manager Review Screen (`/manager/review/[employeeId]`)**: Split layout with dark unit profile plate, AI **Inspector's Note**, 6-month LCD strip chart, historical manifests with `FILED` stamps, 4-step stepper, chunky mechanical `1–5` score keys (keyboard `1–5` supported), waybill textarea, inline AI Copilot flags with hazard-striped mismatch banner + comparison view, and sticky bottom submit bar with `LOGGED` stamp.
- **Employee My Journey (`/employee`)**: Dark unit header with lanyard avatar and LCD readouts, graph-paper **Unit Telemetry Log** Recharts line chart (solid red / dashed blue / dotted green lines + LCD tooltip), AI **Inspector's Report**, and vertical **Tracking Journey** with expandable waybill manifests, stamps, and `#tag` stencil chips.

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

| Manager Yard (mobile) | Manager check-in (mobile) | Employee journey (mobile) |
| --- | --- | --- |
| ![Manager Yard overview on mobile](docs/screenshots/manager-yard-mobile.png) | ![Manager review screen on mobile](docs/screenshots/manager-review-mobile.png) | ![Employee tracking journey on mobile](docs/screenshots/employee-journey-mobile.png) |
