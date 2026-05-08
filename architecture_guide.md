# PFC-CRM Architecture Guide

**Project:** AI-Powered Real Estate CRM (PFC Command)
**Stack:** Next.js 16 (App Router) · React 19 · TypeScript 5.7 · Tailwind 4 · Supabase · Prisma · n8n
**Repo type:** Fullstack monolith — frontend, backend, database schema, and automation in one repo
**Hosting target:** Scala Hosting (per SOW)

---

## How to read this guide

For every directory in the repo this guide answers three questions:

1. **Purpose** — what the folder is for in one sentence.
2. **When to use** — what triggers a developer to put a file here.
3. **Why** — the reason this folder exists as a separate concern, and what would break if files leaked into the wrong place.

CTO-owned folders are marked **[CTO-owned]**. Developers do not edit those directly — they raise a schema-change PR. See the developer guide for the schema-change workflow.

---

## Top-level layout

```
crm-realstate/
├── app/                  Next.js App Router — pages, layouts, API routes
├── components/           Reusable UI components
├── contexts/             React Context providers (client-side global state)
├── hooks/                Reusable React hooks
├── lib/                  Backend service wrappers and shared server utilities
├── mock/                 Split mock data files for parallel development
├── n8n/                  Versioned n8n workflow JSON exports
├── prisma/               Database schema and migrations [CTO-owned]
├── public/               Static assets served at the root URL
├── styles/               Global stylesheet entry
├── types/                Shared TypeScript interfaces [CTO-owned]
├── .github/              CI pipeline and PR templates
├── middleware.ts         (To be added) Request-level auth and routing logic
├── next.config.mjs       Next.js build configuration
├── tailwind.config.js    Tailwind theme and content paths
├── tsconfig.json         TypeScript compiler config (path alias `@/*` → repo root)
├── postcss.config.mjs    PostCSS plugins for Tailwind
├── package.json          Dependencies and scripts
└── components.json       shadcn/ui generator config
```

---

# `app/` — Next.js App Router

**Purpose:** Every URL the application serves. Each folder under `app/` becomes a route segment automatically. Pages, layouts, loading states, error boundaries, and API route handlers all live here.

**When to use:** Whenever you create a new page or a new HTTP endpoint. If it has a URL, it lives in `app/`.

**Why:** Next.js App Router uses convention-based routing. Putting routes anywhere else means Next.js cannot find them. The structure also colocates server and client code per route, which is the whole reason this is a monolith.

## `app/layout.tsx`

The root layout. Wraps every page with `<html>`, `<body>`, font loading, theme handling, and the top-level `<Providers>` from `components/providers.jsx`. Edit only when changing global concerns: fonts, top-level metadata, providers, body classes.

## `app/page.tsx`

The root route (`/`). Currently redirects to `/dashboard`. Edit only if the landing behavior changes.

## `app/globals.css`

Tailwind directives + global CSS variables (theme tokens). Imported once by `app/layout.tsx`. New utility classes go in `tailwind.config.js`, not here.

## `app/(auth)/` — Authentication route group

**Purpose:** All authentication-related pages. The parentheses make this a Next.js *route group* — the segment does not appear in the URL. So `app/(auth)/login/page.jsx` serves at `/login`, not `/auth/login`.

**When to use:** Any page a user visits when they are NOT yet authenticated.

**Why:** Route groups let us share an auth-specific layout (centered card, theme toggle, no sidebar) without dirtying every other route. Keeps unauthenticated routes physically separate from the authenticated app.

| Subdirectory | URL | Purpose |
|---|---|---|
| `app/(auth)/login/` | `/login` | Email + password login form. |
| `app/(auth)/forgot-password/` | `/forgot-password` | User requests a password reset email. |
| `app/(auth)/reset-password/` | `/reset-password` | User completes a password reset using a token from email. |
| `app/(auth)/invite/[token]/` | `/invite/<token>` | Team-member accepts an invite using a per-invite token. |

## `app/(app)/` — Authenticated app route group

**Purpose:** Every page behind the login wall. Sidebar, header, and authenticated layout are applied here.

**When to use:** Any page that requires the user to be logged in.

**Why:** A second route group lets us apply a single shared layout (sidebar, header, mobile nav) to every authenticated page. The `middleware.ts` (when added) will redirect unauthenticated users away from this entire subtree at the request level.

| Subdirectory | URL | SOW Module | Purpose |
|---|---|---|---|
| `app/(app)/layout.jsx` | — | — | Authenticated layout: sidebar + header + main content area. |
| `app/(app)/dashboard/` | `/dashboard` | — | Landing page after login. Stat cards, recent activity, quick actions. |
| `app/(app)/leads/` | `/leads` | Module 1 | Leads list view (table, filters, search). Replaces Excel/Google Sheets. |
| `app/(app)/leads/[id]/` | `/leads/<id>` | Module 1 | Single lead profile: property info, communication history, activity log, notes, status tags (Hot/Warm/Not Ready/Dormant). |
| `app/(app)/pipeline/` | `/pipeline` | Module 2 | Visual Kanban board with 6 stages: New → Contacted → Warm → Hot → Booked → Closed. Drag-and-drop. |
| `app/(app)/ai-sdr/` | `/ai-sdr` | Module 3 | AI SDR monitoring dashboard. Active conversations, classification confidence, edge case queue, cadence settings. |
| `app/(app)/inbox/` | `/inbox` | Module 4 | Two-way email communication. Reply composer, thread view, real-time inbound/outbound logging. |
| `app/(app)/scheduling/` | `/scheduling` | Module 5 | Google Calendar integration. AI-booked appointments, agent confirmation, weekly/daily view. |
| `app/(app)/contracts/` | `/contracts` | Module 5 | Contract preview, e-signature dispatch status, signed contract archive. |
| `app/(app)/tasks/` | `/tasks` | Module 6 | Task list, create-task dialog (door knock, cold call, cold email, other). Role-scoped: team members see only their own tasks. |
| `app/(app)/analytics/` | `/analytics` | Module 7 | Admin-only analytics. Open rate, reply rate, tasks by member, bookings by channel. |
| `app/(app)/settings/` | `/settings` | — | User preferences, profile, notifications. |
| `app/(app)/settings/admin/` | `/settings/admin` | — | Admin-only settings: integrations, billing, system config. |
| `app/(app)/admin/` | `/admin` | — | Admin home: links into territories, team, sales. |
| `app/(app)/admin/territories/` | `/admin/territories` | Module 2 | Territory management: ZIP-to-territory mapping, agent assignment per territory. |
| `app/(app)/admin/team/` | `/admin/team` | Module 6 | Team member management: invite, deactivate, change roles. |
| `app/(app)/admin/sales/` | `/admin/sales` | Module 10 (add-on, pending) | Units closed and sales tracking. Conditional on client sign-off. |

## `app/api/` — Backend HTTP endpoints (Route Handlers)

**Purpose:** Server-side HTTP routes. Each `route.ts` (or `route.js`) defines GET/POST/PUT/DELETE handlers for one URL.

**When to use:** Whenever a client (the FE, n8n, or an external service) needs to talk to the backend over HTTP.

**Why:** Server Components and Server Actions cover most data needs in the App Router, but anything that needs to be called from outside (n8n webhooks, future mobile app, third-party callbacks) must be a real HTTP endpoint. This folder is the only place where that traffic enters the system.

| Subdirectory | Purpose |
|---|---|
| `app/api/leads/` | Existing leads endpoint. Currently backed by mock data; will be migrated to Prisma + Supabase. |
| `app/api/auth/` (to be added) | Login, logout, refresh, invite, reset-password endpoints. **Skipped if Supabase Auth is the choice — Supabase serves these.** |
| `app/api/me/` (to be added) | Returns the current user + permissions. Called by `contexts/auth-context.jsx` on mount. |
| `app/api/webhooks/` | Container for inbound webhook routes from external services. |
| `app/api/webhooks/n8n/` | All n8n callback endpoints. n8n calls these after completing automations. |
| `app/api/webhooks/n8n/lead-classified/` | n8n notifies CRM that AI classified a lead (Hot/Warm/Not Ready). |
| `app/api/webhooks/n8n/lead-ingested/` | n8n notifies CRM of a new lead from the Multi Source Pre Foreclosure Data API. |
| `app/api/webhooks/n8n/email-reply/` | n8n notifies CRM of an inbound email reply from a lead. |
| `app/api/webhooks/n8n/booking-created/` | n8n notifies CRM that AI booked a Google Calendar appointment. |
| `app/api/webhooks/n8n/contract-signed/` | n8n notifies CRM that an e-signature contract was signed. |
| `app/api/webhooks/n8n/task-assigned/` | n8n notifies CRM that a task was assigned to a team member. |

**Webhook discipline:**
- Every webhook handler must verify an HMAC signature using `lib/webhook-signature.ts` before doing anything else.
- Webhook handlers must be **thin** — they parse the payload, verify the signature, then delegate to a service function in `lib/`. No business logic in `route.ts` directly.
- Webhooks are not user auth — they are service-to-service. Do not call `requireAuth()` here.

---

# `components/` — Reusable UI components

**Purpose:** React components used in more than one place, or generic enough to belong to a design system.

**When to use:** A UI element appears on more than one page, OR is generic enough that it could.

**Why:** Components inside `app/` are coupled to specific routes. The moment a UI element is reused, it must move here. This is what keeps the app from becoming a graveyard of copy-pasted JSX.

**Rule:** Components do NOT call third-party APIs directly. They go through `lib/` functions. This makes testing and error handling consistent.

| Subdirectory | Purpose |
|---|---|
| `components/ui/` | shadcn/ui primitives. Buttons, dialogs, dropdowns, inputs, etc. Generated by the shadcn CLI. Edit only when changing the design system itself. |
| `components/layout/` | Top-level layout shell: `app-sidebar.jsx`, `header.jsx`, `mobile-nav.jsx`. Used by `app/(app)/layout.jsx`. |
| `components/dashboard/` | Dashboard-specific shared components: contract preview modal, contract status bar. |
| `components/pipeline/` | Kanban board components: `kanban-board.jsx`, `kanban-column.jsx`, `kanban-card.jsx`. Used by Module 2. |
| `components/providers.jsx` | Composes all client-side providers (theme, auth, data, toaster). Mounted once in `app/layout.tsx`. |
| `components/theme-provider.tsx` | Wraps `next-themes` for light/dark mode. |

**Future subdirectories** (per developer guide, will be created as modules ship):
- `components/leads/` — lead-card, status-badge, profile-header, communication-tab, notes-tab, activity-timeline, property-info-tab.
- `components/email/` — reply-composer, email-message bubble.
- `components/calendar/` — booking-dialog, time-slot-grid, booking-confirmation-card.
- `components/contracts/` — contract-preview-dialog, signature-status-badge.
- `components/tasks/` — task-list, create-task-dialog, task-type-badge.
- `components/analytics/` — outreach-bar-chart, emails-line-chart, lead-funnel-chart, tasks-by-member-chart, bookings-by-channel-chart, stat-card.
- `components/notifications/` — notification-bell, notification-item.

---

# `contexts/` — Client-side React Context providers

**Purpose:** Global state shared across the React tree without prop drilling. Each file exports a `Provider` and a `useX()` hook.

**When to use:** State that many components need to read OR write. Avoid for state that lives on one page — that goes in `useState` locally.

**Why:** Centralized client-side state means components subscribe through hooks rather than threading data through props. The `Provider` composition lives in `components/providers.jsx`.

| File | Purpose |
|---|---|
| `contexts/auth-context.jsx` | Current user, role checks (`isAdmin`, `isAgent`, `isTeamMember`), permission checks (`hasPermission()`), role/user switching for testing. **Currently mocked** — `users[0]` is hardcoded. Will be rewritten to fetch real session from `/api/me` once auth lands. The hook surface (`useAuth()`) does not change. |
| `contexts/data-context.jsx` | Application-wide data store: leads, tasks, messages, threads, sequences, templates, meetings, contracts, activity log. Currently seeded from `lib/mock-data.js`. Will be migrated entity-by-entity to fetch from real `app/api/*` routes. |

**Migration pattern:** When a backend endpoint is ready for an entity, replace the mock import in `data-context.jsx` with a `fetch('/api/<entity>')` inside the relevant operation. The component layer never knows.

---

# `hooks/` — Reusable React hooks

**Purpose:** Custom hooks used across multiple components.

**When to use:** Logic that involves React state or effects and is reused. If it doesn't use React internals, it goes in `lib/` instead.

**Why:** Hooks are React-specific. `lib/` is for pure functions and server code. Mixing them makes imports confusing and prevents `lib/` from being safely imported on the server.

| File | Purpose |
|---|---|
| `hooks/use-mobile.ts` | Detects mobile viewport (375px breakpoint). Used to switch between desktop and mobile navigation. |
| `hooks/use-toast.ts` | Toast notification helper used across the app. |

---

# `lib/` — Backend service wrappers and shared utilities

**Purpose:** Two things live here: (1) wrappers around third-party APIs, (2) shared server-side utilities.

**When to use:**
- A new third-party API integration → one file per provider.
- Shared server-side logic that multiple route handlers need → utility file.
- Helper functions that are NOT React (no hooks, no JSX).

**Why:** Centralizing third-party API calls means error handling, auth, retries, and rate limiting are consistent. It also means swapping providers (e.g. Smartlead → SendGrid) is a single-file change. **Never call a third-party API directly from a component or route handler — always go through `lib/`.**

| File | Status | Purpose |
|---|---|---|
| `lib/utils.ts` | Existing | `cn()` helper for merging Tailwind class names. |
| `lib/mock-data.js` | Existing | 733-line mock seed data driving both contexts. Will be split into `mock/*.mock.ts` incrementally and removed once real data lands. |
| `lib/prisma.ts` | To be added | Prisma client singleton. Imported by every server-side database query. |
| `lib/supabase.ts` | To be added | Supabase client (server + browser variants). Used for realtime subscriptions and Supabase Auth if chosen. |
| `lib/auth.ts` | To be added | Server-side auth helpers: `getSession`, `requireAuth`, `requireRole`, `requirePermission`. |
| `lib/webhook-signature.ts` | To be added | HMAC signature verification for inbound n8n webhooks. |
| `lib/smartlead.ts` | To be added | Smartlead API: send emails, check delivery status. Primary email provider per SOW. |
| `lib/mailgun.ts` | To be added | Mailgun fallback stub — SOW names Smartlead OR Mailgun. Kept in case of provider switch. |
| `lib/google-calendar.ts` | To be added | Google Calendar: check availability, book slots, create events. |
| `lib/multi-source-api.ts` | To be added | Multi Source Pre Foreclosure Data API: import leads (Mortgage + Foreclosure types). |
| `lib/twilio.ts` | To be added (stub only) | SMS is **out of scope** per developer guide despite appearing in SOW cost table. Stub kept to flag scope ambiguity. **Do not build SMS features.** |

---

# `mock/` — Split mock data files

**Purpose:** Realistic fake data for development, split into one file per entity.

**When to use:** A developer needs data for a UI or flow before the real backend is ready.

**Why:** This is the parallel-development unblock pattern. Dev 1 builds the lead ingestion API while Dev 2 builds the Kanban board. Dev 2 cannot wait — so they import from `mock/leads.mock.ts` and build the full UI. When Dev 1's real API ships, Dev 2 swaps the import for a `fetch()` call. One-line change, no blocking, no waiting.

**Migration plan:** The existing `lib/mock-data.js` (one giant file) will be split here progressively as each module gets a real backend. Files to be added: `leads.mock.ts`, `territories.mock.ts`, `messages.mock.ts`, `tasks.mock.ts`, `bookings.mock.ts`, `analytics.mock.ts`, etc.

**Rule:** Never reference `mock/*` from production server code (route handlers, lib service functions). Mock data is a development affordance only.

---

# `n8n/workflows/` — Versioned n8n workflow JSONs

**Purpose:** Source-controlled exports of every n8n automation that powers the CRM.

**When to use:** A developer finishes a module that triggers or consumes an n8n workflow. They export the workflow JSON from n8n's UI and commit it here in the same PR as their UI/backend code.

**Why:** n8n workflows are part of the application's logic. If they live only in n8n's UI, they cannot be reviewed, version-controlled, or restored after n8n is reset. Treating them as source files alongside TypeScript means rollbacks and code review work the same way.

**Module-to-workflow mapping** (per developer guide):

| Module | Workflow JSON |
|---|---|
| Module 1 — Lead Ingestion | `lead-ingestion.json` |
| Module 2 — Pipeline & Territory | `territory-routing.json` |
| Module 3 — AI SDR | `ai-sdr-classification.json`, `drip-campaign.json` |
| Module 4 — Communication | `email-reply-handler.json` |
| Module 5 — Scheduling & Contracts | `booking-automation.json`, `contract-dispatch.json` |
| Module 6 — Task Assignment | `task-notification.json` |
| Module 8 — Notifications | `notification-dispatch.json` |
| Module 9 — CRM Logging | `activity-logger.json` |
| Module 7 — Analytics | None — read-only |

**Export procedure:** In n8n UI → open workflow → three-dot menu → Download → save to `n8n/workflows/<workflow-name>.json` → commit with the related code.

---

# `prisma/` — Database schema and migrations [CTO-owned]

**Purpose:** The single source of truth for the database. `schema.prisma` defines every table, column, and relationship. Migrations are the auditable history of how the schema changed over time.

**When to use:** Only the CTO edits this folder. Developers who need a new field or table follow the **schema-change process** in the developer guide: open a `schema/...` branch, edit only `schema.prisma`, fill the schema PR template, raise it in standup. CTO reviews, runs the migration, updates `types/`, and merges within 24 hours.

**Why:** The schema affects every module. If two developers edit `schema.prisma` in parallel branches with different changes, merging them produces a corrupted database. Single ownership prevents that. It also means migrations are reviewed before they touch production data.

| Subdirectory | Purpose |
|---|---|
| `prisma/schema.prisma` (to be created by CTO) | All model definitions: User, Org, Territory, Lead, Task, Message, Thread, Booking, Contract, Notification, ActivityLog, etc. |
| `prisma/migrations/` | Auto-generated migration files. Each migration is a timestamped folder with a `migration.sql` and a `migration_lock.toml`. Never hand-edited. |

---

# `types/` — Shared TypeScript interfaces [CTO-owned]

**Purpose:** All TypeScript types used across modules.

**When to use:** Whenever a type would be shared between two or more files. Single-file local types stay where they are used.

**Why:** If two developers define `Lead` differently in their branches, TypeScript breaks the moment those branches merge. Centralizing all shared types prevents that. The CTO commits these on Day 1 from the SOW data model so every developer imports from the same source.

**Files (to be created by CTO):**

| File | Exports |
|---|---|
| `types/user.ts` | `User`, `UserRole` (`super_admin` / `agent` / `team_member`), `Permission`, `Session` |
| `types/lead.ts` | `Lead`, `LeadStatus` (`Hot` / `Warm` / `Not Ready` / `Dormant`), `PipelineStage` |
| `types/territory.ts` | `Territory` |
| `types/message.ts` | `Message`, `MessageDirection`, `MessageSource`, `MessageStatus`, `Thread` |
| `types/task.ts` | `Task`, `TaskType` (`door_knock` / `cold_call` / `cold_email` / `other`), `TaskStatus` |
| `types/booking.ts` | `Booking` |
| `types/contract.ts` | `Contract`, `SignatureStatus` |
| `types/notification.ts` | `Notification`, `NotificationType` |
| `types/activity-log.ts` | `ActivityLog` |
| `types/analytics.ts` | Analytics response shapes |

**Import convention:** Always `import { Lead } from '@/types/lead'`. Never define a duplicate `Lead` type in your own file.

---

# `public/` — Static assets

**Purpose:** Files served directly at the root URL. Anything in `public/foo.png` is reachable at `/foo.png`.

**When to use:** Icons, manifest, robots.txt, favicons, OpenGraph images, anything a browser fetches by URL.

**Why:** Next.js serves this folder as-is at the root. It is the only way to expose static files without going through the build pipeline.

---

# `styles/` — Global stylesheet entry

**Purpose:** Stylesheet entry points that exist outside `app/`. The main one is `app/globals.css` already; this folder holds anything else (legacy, or shared style imports).

**When to use:** Rare. Most styling is Tailwind utility classes inline; tokens are CSS variables in `globals.css`; theme is in `tailwind.config.js`.

**Why:** Kept for completeness in case design system extensions need a non-Tailwind global stylesheet.

---

# `.github/` — Repository automation

**Purpose:** GitHub-native automation: CI pipelines and PR templates.

**When to use:** Edited only when CI rules change or the PR review checklist evolves.

**Why:** Lives outside the application code so it can run before code is merged. The CI pipeline is the gatekeeper — every PR is blocked until lint, typecheck, schema-validate, migration-check, and build all pass.

| Subdirectory | Purpose |
|---|---|
| `.github/workflows/` | GitHub Actions YAMLs. `ci.yml` runs on every PR. |
| `.github/PULL_REQUEST_TEMPLATE/` | PR description templates: `module_pr.md` (for module work), `schema_pr.md` (for schema changes). |

**CI jobs in `ci.yml`:**
1. **Lint** — code style.
2. **Type check** — TypeScript compilation.
3. **Prisma validate** — schema syntax check.
4. **Migration check** — fail if `schema.prisma` changed without a corresponding migration.
5. **Build** — `next build` must succeed.

All five must pass before merge.

---

# Root files

| File | Purpose |
|---|---|
| `middleware.ts` (to be added) | Runs on every request before route handlers. Reads the session token, redirects unauthenticated users from `/(app)/*` to `/login`, sets request-scoped context. Edit when adding global request-level concerns: auth, locale, A/B test bucket, request logging. |
| `next.config.mjs` | Next.js build config. Currently has `typescript.ignoreBuildErrors: true` — this should be removed before go-live so the CI typecheck rule is actually enforced. |
| `tsconfig.json` | TypeScript config. Path alias `@/*` → repo root (so `@/components/...` resolves to `./components/...`). |
| `jsconfig.json` | Inert — claims `@/*` → `./src/*` but tsconfig overrides. Should be deleted in a cleanup pass. |
| `tailwind.config.js` | Tailwind theme tokens, content scan paths, plugins. |
| `postcss.config.mjs` | PostCSS plugins (Tailwind, autoprefixer). |
| `components.json` | shadcn/ui generator config. Edited only by the `npx shadcn add` command. |
| `package.json` | Dependencies, dev dependencies, scripts (`dev`, `build`, `start`, `lint`). |
| `package-lock.json` / `pnpm-lock.yaml` | Both currently exist — pick one and delete the other before adding new dependencies, otherwise different developers will resolve to different versions. |
| `.eslintrc.json` | ESLint config. |
| `.gitignore` | Standard Next.js ignores plus `.env*.local` for secrets. |
| `next-env.d.ts` | Next.js auto-generated type declarations. Do not edit — auto-regenerated. |
| `README.md` | Project README (currently the default Next.js boilerplate — replace with project-specific intro). |

---

# Cheat sheet — where does my new file go?

| I'm adding... | It goes in... |
|---|---|
| A new page | `app/(app)/<route>/page.jsx` |
| An auth-related page | `app/(auth)/<route>/page.jsx` |
| A backend endpoint | `app/api/<route>/route.ts` |
| An n8n callback | `app/api/webhooks/n8n/<event>/route.ts` |
| A reusable UI element | `components/<domain>/<name>.tsx` |
| A shadcn/ui primitive | `components/ui/` (use `npx shadcn add`) |
| Global state | `contexts/<name>-context.jsx` (sparingly) |
| A custom React hook | `hooks/use-<name>.ts` |
| A third-party API wrapper | `lib/<provider>.ts` |
| Server-side utility (no React) | `lib/<name>.ts` |
| Mock seed data | `mock/<entity>.mock.ts` |
| A new database model | **Schema-change PR** — only CTO edits `prisma/schema.prisma` |
| A shared TypeScript type | **Schema-change PR** — only CTO edits `types/` |
| An n8n workflow | Export JSON from n8n → `n8n/workflows/<name>.json` |
| A static asset | `public/` |

---

# Forbidden patterns

These break the architecture even if they "work":

1. **Components calling third-party APIs directly.** Always go through `lib/`.
2. **Webhook handlers with business logic inline.** Webhook routes verify the signature and delegate to a `lib/` function.
3. **Defining a duplicate type that already exists in `types/`.** Always import from `@/types/*`.
4. **Editing `prisma/schema.prisma` or `types/` outside a schema-change PR.** Single-ownership keeps migrations safe.
5. **Importing from `mock/` in server-side code.** Mocks are a development affordance only.
6. **Building SMS features.** Despite the SOW cost table, the developer guide is explicit: SMS is out of scope.
7. **Committing `.env`, `.env.local`, `node_modules/`, or `.next/`.** `.gitignore` covers them — double-check anyway.
