-- Optional seed data — handy for local Storybook / Vitest sessions.
-- Run with `supabase db reset` after the migration.

insert into public.polls (id, title, start_date, end_date)
values
  (
    'a8e4f9c0-0000-4000-8000-000000000001',
    'Qual o melhor framework full-stack em 2026?',
    now() - interval '1 hour',
    now() + interval '6 days'
  ),
  (
    'a8e4f9c0-0000-4000-8000-000000000002',
    'Café ou chá durante o code review?',
    now() + interval '2 days',
    now() + interval '14 days'
  ),
  (
    'a8e4f9c0-0000-4000-8000-000000000003',
    'Qual ferramenta de design vocês usam mais?',
    now() - interval '10 days',
    now() - interval '1 hour'
  )
on conflict (id) do nothing;

insert into public.poll_options (poll_id, text, votes)
values
  ('a8e4f9c0-0000-4000-8000-000000000001', 'Next.js',  42),
  ('a8e4f9c0-0000-4000-8000-000000000001', 'Remix',    18),
  ('a8e4f9c0-0000-4000-8000-000000000001', 'SvelteKit', 11),
  ('a8e4f9c0-0000-4000-8000-000000000001', 'Nuxt',      9),

  ('a8e4f9c0-0000-4000-8000-000000000002', 'Café',  0),
  ('a8e4f9c0-0000-4000-8000-000000000002', 'Chá',   0),
  ('a8e4f9c0-0000-4000-8000-000000000002', 'Água',  0),

  ('a8e4f9c0-0000-4000-8000-000000000003', 'Figma',     320),
  ('a8e4f9c0-0000-4000-8000-000000000003', 'Sketch',    24),
  ('a8e4f9c0-0000-4000-8000-000000000003', 'Penpot',    16)
on conflict do nothing;
