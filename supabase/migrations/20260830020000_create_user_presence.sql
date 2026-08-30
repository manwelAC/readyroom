create table if not exists public.user_presence (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  last_seen timestamptz not null default now()
);

create index if not exists user_presence_last_seen_idx
  on public.user_presence (last_seen desc);

alter table public.user_presence enable row level security;

create policy "Authenticated users can read presence"
  on public.user_presence for select
  to authenticated
  using (true);

create policy "Users can create their own presence"
  on public.user_presence for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own presence"
  on public.user_presence for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
