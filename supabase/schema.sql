-- Shared live state for a demo: one table, no user data. Apply once to the idea's Supabase project:
--   supabase db query --remote -f supabase/schema.sql        (the project must be linked: supabase link --project-ref REF)
-- or paste it into the project's SQL editor. Safe to run twice.
--
-- Rows are (room, key, value): `room` groups one session or one demo ("demo-1"), `key` names a piece of state
-- ("cursor", "vote:blue"), `value` is any JSON. One row per (room, key), so a write is an upsert.
--
-- SECURITY, on purpose: with these policies anyone who has the anon key can read, write and delete every row. That is the
-- point of a shared demo board, and why this table must never hold user data, emails, names or anything private.
-- Make the anon key and the project disposable: delete the project after the event.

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

-- Live updates to every viewer (Supabase Realtime, supabase-js `channel().on('postgres_changes', ...)`).
do $$
begin
  alter publication supabase_realtime add table public.shared_state;
exception
  when duplicate_object then null;   -- already in the publication
  when undefined_object then null;   -- no realtime publication (a plain Postgres)
end $$;
