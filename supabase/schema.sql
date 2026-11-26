-- Shared live state for Indore Saathi: one table, no user data. It lives in a BORROWED project: the founder's
-- tutor-grandma Supabase project (ref kojmjmxnpaiuhswavarm), because the free plan allows no new project (DECISIONS 14).
-- Apply once (safe to run twice):
--   supabase db query --remote=kojmjmxnpaiuhswavarm -f supabase/schema.sql
--
-- Rows are (room, key, value): `room` groups one session or one demo ("demo-1"), `key` names a piece of state
-- ("cursor", "vote:blue"), `value` is any JSON. One row per (room, key), so a write is an upsert.
--
-- The key stays server-side: only our /api functions talk to Supabase; the browser polls /api and never sees the key,
-- so no Supabase Realtime and nothing is added to the project's realtime publication.
-- The policies below still let the anon key read and write every row of THIS table only, so it must never hold user
-- data, emails, names or anything private. After the event: drop this table; never delete or pause the project.

create table if not exists public.shared_state (
  id uuid primary key default gen_random_uuid(),
  room text not null,
  key text not null,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  unique (room, key)
);

alter table public.shared_state enable row level security;

drop policy if exists "demo read" on public.shared_state;
drop policy if exists "demo insert" on public.shared_state;
drop policy if exists "demo update" on public.shared_state;
drop policy if exists "demo delete" on public.shared_state;
create policy "demo read"   on public.shared_state for select to anon, authenticated using (true);
create policy "demo insert" on public.shared_state for insert to anon, authenticated with check (true);
create policy "demo update" on public.shared_state for update to anon, authenticated using (true) with check (true);
create policy "demo delete" on public.shared_state for delete to anon, authenticated using (true);
