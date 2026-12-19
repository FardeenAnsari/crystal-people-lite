<p align="center">
  <img src=".github/assets/banner.svg" alt="Crystal People (Lite): monthly check-ins for the cold chain team" width="100%" />
</p>

<p align="center">
  <a href="https://crystalpeople-lite.vercel.app"><img alt="Live demo" src="https://img.shields.io/badge/live%20demo-open-c5ee37?style=for-the-badge&labelColor=0d1928" /></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-0d1928?style=for-the-badge&logo=nextdotjs&logoColor=white" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Postgres-0d1928?style=for-the-badge&logo=supabase&logoColor=3ecf8e" />
  <img alt="Gemini" src="https://img.shields.io/badge/Gemini-free%20API-0d1928?style=for-the-badge&logo=googlegemini&logoColor=8ab4f8" />
  <img alt="Vercel" src="https://img.shields.io/badge/deployed%20on-Vercel-0d1928?style=for-the-badge&logo=vercel&logoColor=white" />
</p>

A small internal tool for monthly performance check-ins across a 20-person cold-chain operations team. Managers score each person 1 to 5 on **Output Quality**, **Attendance** and **Teamwork** and write one note. Employees see their history as a trend chart and a timeline. Gemini helps in four places, always from the real review data and always labelled as a suggestion.

**Live:** https://crystalpeople-lite.vercel.app

<p align="center">
  <img src=".github/assets/demo.gif" alt="Walkthrough: sign in as a manager, open a review, then the employee dashboard" width="100%" />
</p>

## What it does

| Manager | Employee |
| --- | --- |
| See the month at a glance: one lit cell per person reviewed, team average, pending count and the biggest score drops | See the latest overall score and the change from last month |
| Search, filter and sort the team; every card shows the three latest scores and a trend line (red falling, green rising, blue steady) | Follow each dimension on its own tile and on a combined trend chart |
| Score 1 to 5 on three connected meters (keys 1 to 5 work), write a note, submit or update | Read every month's feedback on an expandable timeline, with tags and the reviewing manager |
| Get an AI pre-review brief and an AI check of the note before saving | Get an AI growth summary: strengths and two or three concrete actions for next month |

## Where AI helps

All four calls run on the server with structured JSON output, a low temperature and a schema. If Gemini is slow or rate-limited, the app keeps working and the card offers a calm retry. A review is written to the database before any AI runs, so a tagging failure never loses it.

| Feature | When | What it adds |
| --- | --- | --- |
| **Pre-review brief** | Manager opens a review | Trends and averages are computed in code, then Gemini narrates them in four short lines: trend, strongest area, recurring themes, last month's note. Cached until reviews change. |
| **Review copilot** | Manager clicks *Improve with AI* | Flags vague words ("always"), personality labels ("bad attitude") and notes that contradict the scores, then offers an editable rewrite. Nothing is applied without a click. |
| **Growth summary** | Employee opens the dashboard | Plain-language strengths and next-month actions drawn only from that person's own reviews. Cached until a new review lands. |
| **Auto-tags** | After a review saves | Up to four tags and a sentiment label, shown on the timeline. If tagging fails, the review is still saved. |

## Screens

<table>
  <tr>
    <td width="50%"><img src=".github/assets/login.png" alt="Sign-in page" /><p align="center"><sub>Sign in</sub></p></td>
    <td width="50%"><img src=".github/assets/manager.png" alt="Manager overview" /><p align="center"><sub>Manager overview</sub></p></td>
  </tr>
  <tr>
    <td width="50%"><img src=".github/assets/review.png" alt="Review screen with AI brief" /><p align="center"><sub>Review with AI brief</sub></p></td>
    <td width="50%"><img src=".github/assets/employee.png" alt="Employee dashboard" /><p align="center"><sub>Employee dashboard</sub></p></td>
  </tr>
</table>

## Stack

- **Next.js 16** (App Router, plain JavaScript) with route handlers for every data and AI call
- **Supabase Postgres**, reached only from the server with the service key; row level security is on with no public policies
- **Gemini** through `@google/genai`; the model name comes from `GEMINI_MODEL`
- **Tailwind CSS v4** with OKLCH design tokens, Base UI primitives, Phosphor icons, Recharts, Sonner
- **Anime.js v4** for count-ups, line draws and staggered reveals, with motion switched off under `prefers-reduced-motion`
- **jose** for the signed, `httpOnly` session cookie and **zod** for validating every request

## Data model

One row per person per month, enforced by a unique key on `(employee_id, period)`:

```sql
reviews (
  id, employee_id, manager_id, period,           -- period = first day of the month
  output_quality, attendance, teamwork,          -- smallint 1 to 5
  comment, ai_tags, created_at
)
```

`users` holds the 2 managers and 20 employees. `ai_summaries` caches the brief and growth summary by a hash of the reviews they were built from. The full schema is in [`schema.sql`](schema.sql).

## Run it locally

```bash
git clone https://github.com/FardeenAnsari/crystal-people-lite.git
cd crystal-people-lite
npm install
cp .env.example .env.local   # then fill in the values below
```

| Variable | What it is |
| --- | --- |
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase secret key (server only) |
| `GEMINI_API_KEY` | Free key from Google AI Studio |
| `GEMINI_MODEL` | Any Gemini Flash model on your key, for example `gemini-3.5-flash-lite` |
| `SESSION_SECRET` | Random string, at least 16 characters (`openssl rand -base64 32`) |
| `DEMO_PASSWORD` | Shared password for the demo accounts, shown on the sign-in page |

1. Run [`schema.sql`](schema.sql) in the Supabase SQL editor. It creates the tables and the 22 users.
2. Seed six months of reviews (safe to run twice): `npm run seed:reviews`
3. Start the app: `npm run dev`, then open http://localhost:3000

## Deploy on Vercel

1. Import the repo at vercel.com → **Add New → Project**. Next.js is detected, so keep the default build settings.
2. Add the six variables above for Production and Preview. Use a fresh `SESSION_SECRET`.
3. Deploy. Every push to `master` ships a new production build.

## Demo accounts

All accounts use the shared `DEMO_PASSWORD` (also shown on the sign-in page).

| Role | Email |
| --- | --- |
| Manager | `meera.iyer@crystal.demo`, `rahul.khanna@crystal.demo` |
| Employee, rising | `diya.patel@crystal.demo`, `aarav.sharma@crystal.demo` |
| Employee, dip and recovery | `kabir.singh@crystal.demo` |
| Employee, declining | `reyansh.joshi@crystal.demo` |

## Project layout

```
src/
  app/            pages (login, manager, review, employee) and API routes
  app/api/        auth, reviews, manager team, employee reviews, ai/{brief,growth,improve-comment}
  components/     tiles, score meters, charts, timeline, review form
  lib/            session, Supabase client, Gemini calls, data access, motion helpers
scripts/          seed-reviews.mjs
schema.sql        tables, constraints and seed users
```

## Security notes

- The browser never talks to Supabase or Gemini; only server routes hold the keys.
- Every API route checks the signed-in role on the server and validates input with zod. Employees can only read their own reviews.
- Sessions are signed JWTs in an `httpOnly`, `SameSite=Lax` cookie (`Secure` in production). The demo password check is timing-safe.
- Responses carry `X-Frame-Options: DENY`, `nosniff`, HSTS and a strict referrer policy.
