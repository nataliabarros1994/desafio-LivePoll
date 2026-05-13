-- ============================================================================
-- LivePoll — Initial schema
-- ----------------------------------------------------------------------------
-- Tables
--   polls         : a single question with a start/end window
--   poll_options  : 3–10 choices per poll, with a denormalised `votes` counter
--
-- Voting is anonymous. To keep totals accurate under concurrent traffic we
-- expose `register_vote(p_option_id uuid)` as a SECURITY DEFINER function that
-- atomically increments the counter and refuses votes outside the poll window.
--
-- Realtime: both tables are added to the `supabase_realtime` publication so
-- clients can subscribe to INSERT/UPDATE events.
-- ============================================================================

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- polls
-- ---------------------------------------------------------------------------
create table if not exists public.polls (
    id          uuid primary key default gen_random_uuid(),
    title       text not null,
    start_date  timestamptz not null,
    end_date    timestamptz not null,
    created_at  timestamptz not null default now(),

    constraint polls_title_length     check (char_length(title) between 4 and 120),
    constraint polls_dates_consistent check (end_date > start_date)
);

create index if not exists polls_created_at_idx on public.polls (created_at desc);
create index if not exists polls_end_date_idx   on public.polls (end_date);
create index if not exists polls_start_date_idx on public.polls (start_date);

-- ---------------------------------------------------------------------------
-- poll_options
-- ---------------------------------------------------------------------------
create table if not exists public.poll_options (
    id      uuid primary key default gen_random_uuid(),
    poll_id uuid not null references public.polls (id) on delete cascade,
    text    text not null,
    votes   integer not null default 0,

    constraint poll_options_text_length   check (char_length(text) between 1 and 80),
    constraint poll_options_votes_nonneg  check (votes >= 0)
);

create index if not exists poll_options_poll_id_idx on public.poll_options (poll_id);
create unique index if not exists poll_options_unique_per_poll
    on public.poll_options (poll_id, lower(text));

-- ---------------------------------------------------------------------------
-- Atomic vote registration
-- ---------------------------------------------------------------------------
-- Concurrent voters can race a naïve `update ... set votes = votes + 1`. We
-- wrap the increment in a function that also re-checks the poll window so
-- the API can be exposed safely to anonymous users.
create or replace function public.register_vote(p_option_id uuid)
returns public.poll_options
language plpgsql
security definer
set search_path = public
as $$
declare
    v_poll  public.polls%rowtype;
    v_row   public.poll_options%rowtype;
begin
    select po.* into v_row from public.poll_options po where po.id = p_option_id for update;
    if not found then
        raise exception 'option_not_found' using errcode = 'P0002';
    end if;

    select p.* into v_poll from public.polls p where p.id = v_row.poll_id;
    if v_poll.start_date > now() then
        raise exception 'poll_not_started' using errcode = 'P0003';
    end if;
    if v_poll.end_date <= now() then
        raise exception 'poll_closed' using errcode = 'P0004';
    end if;

    update public.poll_options
       set votes = votes + 1
     where id = p_option_id
    returning * into v_row;

    return v_row;
end;
$$;

grant execute on function public.register_vote(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
-- Anyone can read polls + options. Inserts on `polls` and `poll_options` are
-- allowed (the challenge keeps things anonymous); updates/deletes are denied
-- so existing data stays trustworthy. The `register_vote` function bypasses
-- RLS via SECURITY DEFINER, so vote increments still work.
alter table public.polls         enable row level security;
alter table public.poll_options  enable row level security;

drop policy if exists "polls are readable by everyone"        on public.polls;
drop policy if exists "anyone can create a poll"              on public.polls;
drop policy if exists "options are readable by everyone"      on public.poll_options;
drop policy if exists "anyone can create poll options"        on public.poll_options;

create policy "polls are readable by everyone"
    on public.polls for select using (true);

create policy "anyone can create a poll"
    on public.polls for insert with check (true);

create policy "options are readable by everyone"
    on public.poll_options for select using (true);

create policy "anyone can create poll options"
    on public.poll_options for insert with check (true);

-- ---------------------------------------------------------------------------
-- Realtime publication
-- ---------------------------------------------------------------------------
do $$
begin
    if not exists (
        select 1 from pg_publication where pubname = 'supabase_realtime'
    ) then
        create publication supabase_realtime;
    end if;
end$$;

alter publication supabase_realtime add table public.polls;
alter publication supabase_realtime add table public.poll_options;
