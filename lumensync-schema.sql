-- Execute uma vez no SQL Editor de um projeto Supabase próprio.
create table public.lumensync_snapshots (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision integer not null check (revision > 0),
 envelope jsonb not null check (jsonb_typeof(envelope)='object' and octet_length(envelope::text) <= 12000000),
 updated_at timestamptz not null default now()
);
alter table public.lumensync_snapshots enable row level security;
revoke all on public.lumensync_snapshots from public, anon, authenticated;
grant select, insert, update on public.lumensync_snapshots to authenticated;
create policy sync_select on public.lumensync_snapshots for select to authenticated using ((select auth.uid())=user_id);
create policy sync_insert on public.lumensync_snapshots for insert to authenticated with check ((select auth.uid())=user_id);
create policy sync_update on public.lumensync_snapshots for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
