# Users Dashboard

Test task: a small but production-quality users dashboard backed by
[dummyjson.com/users](https://dummyjson.com/docs/users).

Built as a SPA with **React 19 + TypeScript + Vite**, styled with **Tailwind v4** and
shadcn-style primitives, data layer on **TanStack Query**, table on **TanStack Table**,
routing on **react-router 7**, charts on **recharts**, validation on **zod**.

> The README is intentionally detailed — half of the test is the rationale
> behind the choices.

---

## Live preview

The app has three screens — a dashboard with aggregate widgets, a paginated/searchable/filterable users
list, and a full user detail page. All filters, search, sort, and pagination state live in the URL.

| | |
|---|---|
| ![Dashboard — light](./docs/screenshots/01-dashboard-light.png) | ![Dashboard — dark](./docs/screenshots/05-dashboard-dark.png) |
| ![Users list](./docs/screenshots/02-users-list-light.png) | ![Search active](./docs/screenshots/03-users-search.png) |
| ![User detail](./docs/screenshots/04-user-detail.png) | ![Mobile cards](./docs/screenshots/06-users-mobile.png) |

---

## Quick start

Requires **Node 22** and npm 10.

```bash
npm install
npm run dev          # http://localhost:5173
```

Other scripts:

```bash
npm run build        # type-check + production build
npm run preview      # serve the production build locally
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
```

CI runs lint + typecheck + build on every push / PR
(`.github/workflows/ci.yml`).

---

## Feature tour

### Dashboard (`/`)

- Four headline stat cards: total users, average age, unique countries, unique
  departments — computed from a 100-user sample.
- Donut chart for gender split.
- Histogram for age buckets (`<20`, `20–29`, `30–39`, `40–49`, `50+`).
- Top-5 departments and countries with horizontal bars.

### Users list (`/users`)

- Server-side **pagination** (`limit` / `skip`) with smooth transitions thanks to
  TanStack Query's `placeholderData: keepPreviousData`.
- **Debounced search** (300 ms) wired into `/users/search`.
- **Sorting** by name, age, email, username (`sortBy` / `order`).
- **Filtering** by gender / role / department / country (`/users/filter`).
- **Sticky URL state**: every filter, search query, sort and page is reflected
  in the query string, so a tab share or page refresh restores the exact view.
- **Adaptive layout**: dense table on ≥ md, single-column cards on mobile.
- Per-row loading skeletons, empty and error states with retry.

### User detail (`/users/:id`)

- Avatar, identity badges (role, gender, title · department).
- Four info groups: Contact, Personal, Address, Company.
- Suspense fallback during code-split chunk load, skeleton during query.

### Cross-cutting

- **Dark mode** (light / dark / follow system) via a tiny `useTheme` hook
  persisted to `localStorage`.
- **Code-split routes** (lazy `import()` per page) — keeps the first chunk
  under 70 kB gzip; charts only download with the dashboard route.
- **Error boundary** wrapping the whole app.
- **Zod** parses every API response — schema violations become typed errors
  surfaced through TanStack Query's error state, not silent runtime bugs.

---

## Architecture

The folder layout is a pragmatic, light-weight take on Feature-Sliced Design.
The point is **clear ownership of responsibilities**, not ideological purity.

```
src/
├── app/                         # composition root
│   ├── providers.tsx           # QueryClientProvider + retry policy
│   ├── router.tsx              # lazy routes + suspense fallbacks
│   ├── error-boundary.tsx
│   └── layout/                 # shell (header, footer, outlet)
│
├── pages/                       # route components — wiring only
│   ├── dashboard-page.tsx
│   ├── users-list-page.tsx
│   ├── user-detail-page.tsx
│   └── not-found-page.tsx
│
├── features/                    # use-cases composed from entities
│   ├── users-list/
│   │   ├── use-users-list-url-state.ts   # ← URL is the source of truth
│   │   ├── users-search.tsx              # debounced, controlled
│   │   ├── users-filters.tsx             # dynamic value options
│   │   ├── users-table.tsx               # TanStack Table on ≥md
│   │   ├── users-cards.tsx               # mobile fallback
│   │   └── pagination-bar.tsx
│   ├── users-stats/
│   │   ├── stat-card.tsx
│   │   ├── gender-chart.tsx
│   │   ├── age-chart.tsx
│   │   └── top-list.tsx
│   └── theme-toggle/
│       ├── use-theme.ts
│       └── theme-toggle.tsx
│
├── entities/
│   └── user/                    # the domain entity
│       ├── user.schema.ts       # zod schemas (single source of truth)
│       ├── user.api.ts          # fetchUsersList / fetchUserById / lite
│       ├── user.queries.ts      # useUsersList / useUser / useUsersStats
│       └── index.ts
│
├── shared/
│   ├── api/http.ts              # tiny typed fetch + HttpError
│   ├── lib/                     # cn, formatNumber, useDebouncedValue
│   └── ui/                      # shadcn-style primitives (button, card, …)
```

**Reading rule:** dependencies flow strictly downward —
`pages → features → entities → shared`. No upward imports.

---

## Decisions and trade-offs

### Why React SPA (Vite) — and not Next.js, despite the brief

The brief recommends Next.js. I went with a plain React SPA on Vite because:

- The task has no SEO requirement, no auth, no per-user personalization on
  first paint — none of Next's strengths are exercised.
- Vite + Browser-only React keeps the toolchain small: no two render passes to
  reason about, no RSC/Client Component boundary, no `'use client'` rituals.
- The same bundle can be hosted on any static host (S3, Pages, Netlify) without
  a Node runtime.

In a real product I would still pick Next when SEO or streaming RSC matters.
That decision is honestly stated in this README — that's the point.

### No global state manager (Redux / Zustand / MobX)

There is intentionally **no client-state store**. The audit:

| Candidate state | Where it actually lives |
|---|---|
| Filters, sort, page, search | URL via `useSearchParams` |
| Server data | TanStack Query cache |
| Theme | `localStorage` + the `useTheme` hook |
| Open menus / dialogs | local `useState` |

Adding Redux/Zustand/MobX "in case it scales" would be **anti-signal** for a
senior take-home — it'd add boilerplate without solving a real problem in this
codebase. If a feature appeared that required cross-tree client state (cart,
auth session, notifications stack), I'd reach for **Zustand** first for
lightweight slices.

### URL state via `useSearchParams`, not a library

A small typed wrapper (`useUsersListUrlState`) parses every query param,
validates enums, and exposes setters that update the URL with `replace: true`.
Libraries like `nuqs` are nicer ergonomically but add a dependency for a
five-parameter form.

### TanStack Query, not RTK Query

dummyjson has one resource and ~five endpoints. RTK Query asks for a store +
slice + endpoint definitions before doing anything useful. Query gives me
`useQuery` + `keepPreviousData` and is already on most senior teams' radar.

### Tailwind v4 + shadcn-**style** components — *not* the shadcn CLI

There is no `npx shadcn add` in this repo. The primitives in
`src/shared/ui/` (`Button`, `Card`, `Input`, `Select`, `Table`, `Avatar`,
`Skeleton`, `Badge`, `Separator`) are **hand-written**, but follow the
shadcn conventions:

- **CVA** (`class-variance-authority`) for variant APIs — see `button.tsx`,
  `badge.tsx`.
- **Radix primitives** under the hood for the components that need a11y /
  keyboard semantics — `Avatar` wraps `@radix-ui/react-avatar`, `Select`
  wraps `@radix-ui/react-select`, `Separator` wraps `@radix-ui/react-separator`,
  `Button` uses `@radix-ui/react-slot` for `asChild`.
- A **`cn()`** helper composed from `clsx + tailwind-merge` — the shadcn
  idiom for resolving Tailwind class conflicts.
- `forwardRef` + `displayName` on every primitive.

Why hand-write instead of `npx shadcn add`:

- Tailwind v4 is still fresh; the shadcn CLI's v4 path is in flux at the
  time of writing.
- Hand-rolling these primitives demonstrates familiarity with the *pattern*,
  not just the CLI.
- The repo only depends on the four Radix packages it actually uses
  (`avatar`, `select`, `separator`, `slot`) — no installed-but-unused
  components.

### Zod at the API boundary

Every API response goes through `userSchema.parse(...)`. This is the **only**
place runtime validation lives, and it catches dummyjson's occasional schema
drift (e.g. the `select` query strips required fields — see
`fetchAllUsersLite` for the workaround). Inside the app, the inferred TS types
are trusted without re-validation.

### Server-side pagination, not infinite scroll

Dashboards are scanned, not browsed. Pagination beats infinite scroll for:
predictable rows, deep-linking to a specific page, and a discoverable total
count. `keepPreviousData` keeps the previous page visible while the next one
loads — no layout flicker.

### What I deliberately did **not** build

- **CRUD mutations** — dummyjson's `POST/PUT/DELETE` returns fake data without
  persistence. Implementing optimistic updates against a fake mutation is
  hollow demo-ware.
- **Authentication** — dummyjson supports it, but the task doesn't ask.
- **Full FSD with slices/widgets/segments** — overkill for 30 files.

---

## What I'd do next

1. **Playwright e2e** for the search → filter → detail flow.
2. **Save searches** — small per-tab toolbar of recent queries (would justify
   pulling in Zustand).
3. **Server-side filtering by `address.country`** — dummyjson currently filters
   nested keys only via `/users/filter?key=...&value=...` and the value must
   match exactly. A small UX hint about that.
4. **Skeletons matching the rendered cell sizes** for a smoother shimmer.
5. **`@tanstack/react-query-devtools`** behind an env flag for dev builds.

---

## Tech stack at a glance

| Concern | Choice |
|---|---|
| Build | Vite 7 |
| Language | TypeScript 5 (strict, `erasableSyntaxOnly`) |
| UI | React 19 + Tailwind v4 + shadcn-style primitives + Radix |
| Routing | react-router 7 |
| Server state | @tanstack/react-query 5 |
| Table | @tanstack/react-table 8 |
| Charts | recharts |
| Validation | zod |
| Quality gates | ESLint, Prettier, tsc, CI |
