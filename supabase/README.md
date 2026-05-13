# Supabase

This folder contains the database surface area LivePoll relies on.

```
supabase/
├── migrations/0001_init.sql   # tables, indexes, RLS, register_vote() RPC
├── seed.sql                   # optional sample data for local dev
└── README.md                  # you are here
```

## First-time setup

```bash
# 1. Install the Supabase CLI (once per machine)
npm i -g supabase

# 2. Authenticate
supabase login

# 3. Link to your Supabase project
supabase link --project-ref <YOUR_PROJECT_REF>

# 4. Apply the schema
supabase db push

# 5. (Optional) seed sample polls
psql "$DATABASE_URL" -f supabase/seed.sql
```

## Realtime

The migration adds both tables to the `supabase_realtime` publication, so the
browser client can subscribe to:

- `INSERT` on `public.polls` → new polls appear in the grid immediately
- `UPDATE` on `public.poll_options` → vote counters tick in real time

See `src/services/realtime.service.ts` for the channel factory and
`src/hooks/use-realtime-polls.ts` / `use-realtime-votes.ts` for the React
bindings.

## Voting safely

Use the `register_vote(p_option_id uuid)` RPC instead of `update poll_options
set votes = votes + 1`. The function:

- locks the row inside a transaction (no race conditions),
- re-checks the poll window (`start_date <= now() < end_date`),
- returns the fresh option row so the client can reconcile its cache.

It's exposed to both `anon` and `authenticated` Supabase roles.

## Regenerate types

After any schema change, regenerate the TypeScript bindings:

```bash
SUPABASE_PROJECT_ID=<ref> npm run supabase:types
```

This rewrites `src/types/database.types.ts`. Commit the result.
