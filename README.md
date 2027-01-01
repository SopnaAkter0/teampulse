# TeamPulse — Project Dependency and Risk Simulator

Plan tasks, wire their dependencies, see the critical path, and simulate delays before they happen.

**Stack:** Next.js 16 (App Router, Server Actions, Cache Components) · TypeScript · Tailwind CSS 4 · PostgreSQL · Prisma 6 · Vitest

## Features

- **Auth:** sign up, sign in, sign out with email + password (bcrypt hashes, signed `httpOnly` JWT session cookie). New accounts get a demo project.
- **Plan:** add, edit and delete tasks; link tasks (finish-to-start). Links that would create a loop are rejected with the exact chain that would loop.
- **Timeline:** working-day Gantt (weekends skipped) with critical tasks, slack tails, and the full CPM table (early/late start/finish, slack).
- **What-if simulator:** delay any task and see the new finish date, how much slack absorbed, which tasks moved and which became critical. Save as a scenario.
- **Scenarios:** compare saved scenarios side by side, with a finish-shift heatmap. Scenarios store only their delays, so they stay valid when the plan changes.
- **Live reviews:** anyone can rate and review TeamPulse on the landing page, with or without an account. New reviews appear for other visitors within about 5 seconds. To take one down, set `hidden` to true in `npm run db:studio`.
- **Risk scores:** explainable 0–100 score per task from slack (40%), downstream share (30%) and estimate uncertainty (30%).

## Getting started

1. **Install**

   ```bash
   npm install
   ```

2. **Start PostgreSQL.** With Docker:

   ```bash
   docker compose up -d
   ```

   Or use a hosted Postgres. With **Neon**, take the project's connection string from the Neon console:
   - `DATABASE_URL`: the **pooled** URL (its host contains `-pooler`) with `&pgbouncer=true` added at the end.
   - `DIRECT_URL`: the same URL without `-pooler`. Prisma uses it for `db:push` and migrations, which can't run through the pooler.

   With Docker or any other single Postgres, set both to the same URL.

3. **Configure:** copy `.env.example` to `.env`, set `DATABASE_URL` and `DIRECT_URL`, and set `SESSION_SECRET` to 32+ random characters:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. **Create the tables and seed a demo account**

   ```bash
   npm run db:push
   npm run db:checks
   npm run db:seed
   ```

   The seed creates `demo@teampulse.test` / `teampulse-demo` (local development only).

5. **Run**

   ```bash
   npm run dev
   ```

   Open http://localhost:3000.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / server |
| `npm test` | Engine unit tests (Vitest) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run db:push` | Sync the Prisma schema to the database |
| `npm run db:checks` | Add the CHECK constraints in `prisma/check-constraints.sql` |
| `npm run db:migrate` | Create a migration (use this once you deploy) |
| `npm run db:seed` | Seed the demo account |
| `npm run db:studio` | Browse data in Prisma Studio |

## Project structure

```
prisma/
  schema.prisma          User, Project, Task, Dependency, Scenario, ScenarioDelay, Review
  seed.ts                demo account
src/
  lib/engine/            pure scheduling engine (no I/O), shared by server and browser
    graph.ts             topological sort, cycle detection, downstream counts
    schedule.ts          CPM forward/backward pass, simulate()
    risk.ts              rule-based risk scores
    calendar.ts          working-day date maths
    engine.test.ts       unit tests
  lib/dal.ts             data access + auth guard (requireUser, getProject)
  lib/session.ts         signed session cookie
  app/actions/           server actions (auth, projects/tasks/dependencies/scenarios, reviews)
  app/(auth)/            sign in, sign up, reset password
  app/(app)/             dashboard and project pages (plan, timeline, simulator, scenarios)
  app/page.tsx           landing page
  components/            UI kit, Gantt, simulator, forms
```

## Design notes

- **Store inputs, compute outputs.** Dates, slack and critical flags are never stored; they're computed from tasks and dependencies, so they can't go stale.
- **The simulator runs in the browser.** The same pure `simulate()` the server uses runs client-side, so dragging the slider updates instantly.
- **Every action checks ownership.** Server actions re-verify the session and that the project belongs to the user; `proxy.ts` only does an optimistic redirect.

## Not in this MVP

- Password reset emails: the reset page validates the address and shows a confirmation, but no email provider is wired up yet.
- Other dependency types (start-to-start, finish-to-finish), lag, holidays.
- Team sharing and roles: each project belongs to one user.
- Monte Carlo / probability-based risk.
