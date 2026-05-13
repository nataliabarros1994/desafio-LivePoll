# LivePoll — Architecture

This document explains how the LivePoll codebase is organized, why each layer exists, and the conventions we follow so the project keeps shipping cleanly as it grows.

---

## 1. Guiding principles

1. **Single responsibility per folder.** A file's location tells you what it does. UI lives in `components/`. Data access lives in `services/`. Validation lives in `schemas/`. Domain types live in `types/`.
2. **Domain types are the contract.** `types/database.types.ts` is generated from Supabase. Everything downstream (services, hooks, components) consumes those types so the schema is the single source of truth.
3. **Schemas validate at boundaries.** Zod schemas (`src/schemas/`) validate every untrusted input — form submissions, query params, env vars. Inside the trusted boundary, code can rely on TypeScript alone.
4. **Pure functions over classes.** Services are stateless objects that take a Supabase client. No singletons, no hidden state, easy to test.
5. **`Result<T>` over exceptions.** Services return `Result<T>` so callers branch on outcome instead of wrapping every call in `try/catch`. Hooks unwrap and re-throw inside React Query to play nicely with its error states.
6. **Server-first, hydrate to client.** Default to Server Components. Mark a file `'use client'` only when it needs state, effects, browser APIs, or context.
7. **Status is derived, not stored.** The `polls` table only holds dates. `getPollStatus(poll, now)` is the single function every UI surface calls — UI auto-refreshes via `useCurrentTime`.

---

## 2. Top-level layout

```
.
├── .husky/                # Git hooks (pre-commit lint-staged)
├── .storybook/            # Storybook framework config
├── .vscode/               # Workspace settings + recommended extensions
├── public/                # Static assets served as-is
├── src/                   # All application code (see §3)
├── supabase/              # SQL migrations + seed
├── next.config.ts         # Next.js config (security headers, image domains)
├── tailwind.config.ts     # Tailwind v3 with shadcn/ui CSS variables
├── postcss.config.mjs
├── components.json        # shadcn/ui CLI config
├── tsconfig.json
├── vitest.config.ts
├── vitest.setup.ts
├── .eslintrc.json
├── .prettierrc
└── package.json
```

---

## 3. Inside `src/`

### 3.1 `app/` — Next.js App Router

```
src/app/
├── layout.tsx               # Root layout — providers + global font + Header
├── page.tsx                 # Home (grid + filters + realtime)
├── loading.tsx              # Streaming fallback
├── error.tsx                # Root error boundary
├── not-found.tsx
├── globals.css              # Tailwind + design tokens (light/dark)
├── polls/
│   ├── new/page.tsx         # CreatePollForm
│   └── [id]/
│       ├── page.tsx         # Server Component: prefetch + metadata
│       ├── poll-detail.tsx  # Client Component: realtime + voting
│       ├── loading.tsx
│       └── not-found.tsx
└── api/
    └── health/route.ts
```

`page.tsx` for the detail route runs on the server and prefetches the poll. The client `poll-detail.tsx` receives the data through props and hydrates React Query via `setQueryData` — the first paint already has data, then realtime takes over.

### 3.2 `components/` — UI hierarchy

```
ui/        → primitives          (Button, Input, Textarea, Select, Dialog, Card,
                                    Progress, Badge, Skeleton, Spinner, Segmented)
layout/    → app chrome          (Header, Footer, Container, PageHeader, ThemeToggle)
feedback/  → state communicators (EmptyState, ErrorState, LoadingSpinner)
poll/      → domain widgets      (StatusBadge, PollCard, PollCardSkeleton, PollFilters,
                                    PollGrid, PollHeader, PollStats, PollProgressBar,
                                    VoteOption, PollResults, CopyLinkButton, EmptyPollState)
forms/     → composed forms      (CreatePollForm, FormField)
```

Rules:

- **`ui/`** are shadcn/ui primitives. Don't edit by hand — regenerate via the CLI.
- **`forms/`** is the ONLY place that wires React Hook Form + Zod + services. Page components never instantiate `useForm`.
- **`poll/`** components consume the domain `Poll` shape from `@/types` and call hooks. They never call Supabase directly.
- Every directory ships an `index.ts` barrel. Import from the barrel.

### 3.3 `hooks/`

Two flavors:

- **Data hooks** wrap React Query: `usePollsQuery`, `usePollQuery`, `useCreatePollMutation`, `useVoteMutation` (with optimistic updates + rollback), `useRealtimePolls`, `useRealtimeVotes`.
- **UI hooks**: `useDebounce`, `useMediaQuery`, `useToast`, `useCopyToClipboard`, `useCurrentTime`, `useVotedPolls`, `useSupabase`.

### 3.4 `services/`

```
services/
├── polls.service.ts    # list, getById, create + hydratePoll() helper
├── votes.service.ts    # submit() → register_vote RPC
└── realtime.service.ts # subscribeToPollsList, subscribeToPollVotes
```

Each method receives the Supabase client. That way the same code runs from Server Components, Server Actions, Route Handlers and the browser.

### 3.5 `lib/`

```
lib/
├── supabase/
│   ├── client.ts        # browser singleton
│   └── server.ts        # SSR — fresh client per request
├── env.ts               # Zod-validated environment (server + client schemas)
├── query-client.ts      # TanStack Query client factory (server vs browser)
├── logger.ts            # structured logger; swappable for a remote sink
└── utils.ts             # cn() helper
```

### 3.6 `schemas/`

```
schemas/
├── poll.schema.ts       # createPollSchema (RHF resolver) + pollTitleSchema
├── vote.schema.ts       # voteSchema (UUIDs)
└── filters.schema.ts    # filtersSchema + DEFAULT_FILTERS
```

### 3.7 `types/`

- `database.types.ts` — generated by `supabase gen types`.
- `poll.types.ts` — domain `Poll`, `PollOption`, `PollStatus` built on top of the Supabase rows.
- `vote.types.ts` — payload + ack shapes.
- `api.types.ts` — `Result<T>`, `ApiError`, `Paginated<T>`.

### 3.8 `constants/`

- `config.ts` — `POLL_LIMITS`, `QUERY_KEYS`, `POLL_STATUS_META`, `STATUS_FILTERS`, `SORT_OPTIONS`.
- `routes.ts` — `ROUTES.home`, `ROUTES.newPoll`, `ROUTES.poll(id)`.
- `messages.ts` — User-facing pt-BR strings (errors, toasts, empty states).

### 3.9 `utils/`

`poll-status.ts`, `format-date.ts`, `calculate-percentage.ts`, `slugify.ts`, `copy-to-clipboard.ts`, `result.ts` — all pure, all unit-tested.

### 3.10 `providers/`

```
ThemeProvider
  └─ QueryProvider
       └─ SupabaseProvider
            └─ <ToastProvider /> (inside theme + supabase)
            └─ {children}
```

`SupabaseProvider` is stateless — it just memoizes the browser client.

### 3.11 `stories/`, `tests/`, `styles/`

- `stories/` — Storybook stories grouped by component family. Use the same fixtures as the unit tests.
- `tests/` — `test-utils.tsx` (`renderWithProviders`) + `fixtures/poll.fixture.ts`. Component/util tests live next to the file they test.
- `styles/themes.css` — optional theme overlays (`globals.css` lives in `app/`).

---

## 4. Data flow — voting end-to-end

```
PollVote button (client)
  └─ useVoteMutation                       optimistic update on cache
        └─ votesService.submit             ── RPC register_vote (atomic)
              └─ Postgres                  ── trava linha, valida janela, votes++
                    │
                    │  publication: supabase_realtime
                    ▼
        useRealtimeVotes (this tab + others)
              └─ queryClient.setQueryData  ── PollResults re-renders with new %.
```

If the RPC errors (`poll_closed`, `poll_not_started`, …), `useVoteMutation.onError` rolls the cache back to the snapshot taken in `onMutate`.

---

## 5. Theming & dark mode

- Design tokens are CSS variables defined in `globals.css` under `:root` (light) and `.dark` (dark).
- `next-themes` toggles the `dark` class on `<html>`. Default is `system`; `<ThemeToggle />` flips between light/dark explicitly.
- Tailwind config maps the tokens (`bg-primary`, `text-muted-foreground`, etc.). Avoid raw hex in JSX.
- Result bars use `--chart-1..5` and a primary gradient — see `<PollProgressBar />`.

---

## 6. Testing strategy

- **Pure utilities** (`utils/`, `schemas/`) → unit-tested with Vitest.
- **Components** → behavior assertions via React Testing Library + `userEvent`.
- **Hooks** → exercise through component tests + `renderWithProviders`.
- **Services** → can be unit-tested by passing a mocked Supabase client.

Coverage isn't enforced yet — set thresholds in `vitest.config.ts` once the suite stabilizes.

---

## 7. Naming conventions

| Kind                     | Convention                       | Example                       |
| ------------------------ | -------------------------------- | ----------------------------- |
| Files / folders          | `kebab-case`                     | `poll-card.tsx`, `use-vote-mutation.ts` |
| React components         | `PascalCase`                     | `PollCard`, `CreatePollForm`  |
| Hooks                    | `useCamelCase`                   | `usePollsQuery`               |
| Functions & variables    | `camelCase`                      | `formatRelativeTime`          |
| Constants                | `SCREAMING_SNAKE_CASE`           | `POLL_LIMITS`, `ROUTES`       |
| Types & interfaces       | `PascalCase`                     | `Poll`, `CreatePollInput`     |
| Zod schemas              | `camelCaseSchema`                | `createPollSchema`            |
| Test files               | colocated `*.test.ts(x)`         | `poll-status.test.ts`         |
| Story files              | `*.stories.tsx`                  | `PollCard.stories.tsx`        |
| Server-only modules      | `import 'server-only'` at top    | `lib/supabase/server.ts`      |

---

## 8. Adding a new feature — checklist

Say we're adding **voto múltiplo** (`allow_multiple`).

1. **Migration** — add `allow_multiple boolean not null default false` to `polls`; update `register_vote` to allow multiple inserts per `voter_fingerprint` if needed.
2. **Types** — regenerate `database.types.ts`. Extend `Poll` if a UI flag is exposed.
3. **Schemas** — add `allowMultiple` to `createPollSchema`. Update `voteSchema` to accept an array.
4. **Services** — extend `pollsService.create` and `votesService.submit` accordingly.
5. **Hooks** — adapt `useVoteMutation` to handle arrays of optionIds.
6. **UI** — toggle in `CreatePollForm`; checkbox-style selection in `VoteOption` / `PollResults`.
7. **Tests + stories** — extend fixtures, add a "multi-choice" story, add schema tests.
8. **Messages** — add toast copy to `MESSAGES.poll`.

Every layer has one job; the change ripples in a predictable order.

---

## 9. What's intentionally NOT here

- **No authentication.** Voting is anonymous by design. Auth is on the roadmap.
- **No `src/features/`.** Kept the structure literal to the brief. If the surface area grows past ~5 domains, splitting into feature folders (`features/poll/`, `features/auth/`) is the natural next step.
- **No global state library.** React Query owns server state; component-local `useState` covers the rest.
- **No CSS-in-JS.** Tailwind + CSS variables cover the design system without runtime cost.
- **No custom Webpack config.** Turbopack handles dev; the default Next.js build pipeline handles prod.
