create table if not exists public.saved_teams (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  clan_name text,
  server text not null,
  country_code text,
  region text,
  contact_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint saved_teams_name_length check (char_length(name) between 2 and 60),
  constraint saved_teams_clan_name_length check (clan_name is null or char_length(clan_name) <= 60),
  constraint saved_teams_server_check check (server in ('global', 'garena', 'china', 'vietnam', 'korea')),
  constraint saved_teams_country_code_check check (country_code is null or country_code ~ '^[A-Z]{2}$'),
  constraint saved_teams_region_length check (region is null or char_length(region) <= 80),
  constraint saved_teams_contact_url_length check (contact_url is null or char_length(contact_url) <= 500),
  constraint saved_teams_owner_name_unique unique (owner_id, name)
);

alter table public.scrim_listings
  add column if not exists saved_team_id uuid references public.saved_teams(id) on delete set null;

create index if not exists saved_teams_owner_idx
  on public.saved_teams (owner_id, updated_at desc);

alter table public.saved_teams enable row level security;

grant select, insert, update, delete on public.saved_teams to authenticated;

create policy "Users can read their saved teams"
  on public.saved_teams for select
  using (owner_id = auth.uid());

create policy "Users can create their saved teams"
  on public.saved_teams for insert
  with check (owner_id = auth.uid());

create policy "Users can update their saved teams"
  on public.saved_teams for update
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "Users can delete their saved teams"
  on public.saved_teams for delete
  using (owner_id = auth.uid());

create trigger saved_teams_set_updated_at before update on public.saved_teams
for each row execute function public.set_listing_updated_at();
