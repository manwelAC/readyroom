create table public.scrim_teams (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.scrim_listings(post_id) on delete cascade,
  saved_team_id uuid references public.saved_teams(id) on delete set null,
  name text not null,
  clan_name text,
  server text not null,
  country_code text,
  region text,
  contact_url text,
  position smallint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint scrim_teams_name_length check (char_length(name) between 2 and 60),
  constraint scrim_teams_clan_name_length check (clan_name is null or char_length(clan_name) <= 60),
  constraint scrim_teams_server_check check (server in ('global', 'garena', 'china', 'vietnam', 'korea')),
  constraint scrim_teams_country_code_check check (country_code is null or country_code ~ '^[A-Z]{2}$'),
  constraint scrim_teams_region_length check (region is null or char_length(region) <= 80),
  constraint scrim_teams_contact_url_length check (contact_url is null or char_length(contact_url) <= 500),
  constraint scrim_teams_position_check check (position between 0 and 5),
  constraint scrim_teams_post_position_unique unique (post_id, position)
);

insert into public.scrim_teams (post_id, saved_team_id, name, clan_name, server, country_code, region, contact_url, position)
select post_id, saved_team_id, team_name, clan_name, server, country_code, region, contact_url, 0
from public.scrim_listings;

alter table public.scrim_slots add column scrim_team_id uuid references public.scrim_teams(id) on delete cascade;
update public.scrim_slots s set scrim_team_id = t.id from public.scrim_teams t where t.post_id = s.post_id;
alter table public.scrim_slots alter column scrim_team_id set not null;

drop policy "Readable scrim slots follow their post" on public.scrim_slots;
drop policy "Authors can create scrim slots" on public.scrim_slots;
drop policy "Authors can update scrim slots" on public.scrim_slots;
drop policy "Authors can delete scrim slots" on public.scrim_slots;

alter table public.scrim_slots drop column post_id;
alter table public.scrim_listings
  drop column saved_team_id,
  drop column team_name,
  drop column clan_name,
  drop column server,
  drop column country_code,
  drop column region,
  drop column contact_url;

drop index if exists public.scrim_listings_discovery_idx;
create index scrim_teams_post_idx on public.scrim_teams (post_id, position);
create index scrim_teams_discovery_idx on public.scrim_teams (server, country_code, region);
create index scrim_slots_team_idx on public.scrim_slots (scrim_team_id, scheduled_at);

alter table public.scrim_teams enable row level security;
grant select on public.scrim_teams to anon, authenticated;
grant insert, update, delete on public.scrim_teams to authenticated;

create policy "Readable scrim teams follow their post" on public.scrim_teams for select
  using (exists (select 1 from public.posts where posts.id = post_id and (posts.status = 'published' or posts.author_id = auth.uid())));
create policy "Authors can create scrim teams" on public.scrim_teams for insert
  with check (exists (select 1 from public.posts where posts.id = post_id and posts.author_id = auth.uid() and posts.type = 'scrim'));
create policy "Authors can update scrim teams" on public.scrim_teams for update
  using (exists (select 1 from public.posts where posts.id = post_id and posts.author_id = auth.uid()))
  with check (exists (select 1 from public.posts where posts.id = post_id and posts.author_id = auth.uid()));
create policy "Authors can delete scrim teams" on public.scrim_teams for delete
  using (exists (select 1 from public.posts where posts.id = post_id and posts.author_id = auth.uid()));

create policy "Readable scrim slots follow their team" on public.scrim_slots for select
  using (exists (select 1 from public.scrim_teams join public.posts on posts.id = scrim_teams.post_id where scrim_teams.id = scrim_team_id and (posts.status = 'published' or posts.author_id = auth.uid())));
create policy "Authors can create scrim slots" on public.scrim_slots for insert
  with check (exists (select 1 from public.scrim_teams join public.posts on posts.id = scrim_teams.post_id where scrim_teams.id = scrim_team_id and posts.author_id = auth.uid() and posts.type = 'scrim'));
create policy "Authors can update scrim slots" on public.scrim_slots for update
  using (exists (select 1 from public.scrim_teams join public.posts on posts.id = scrim_teams.post_id where scrim_teams.id = scrim_team_id and posts.author_id = auth.uid()))
  with check (exists (select 1 from public.scrim_teams join public.posts on posts.id = scrim_teams.post_id where scrim_teams.id = scrim_team_id and posts.author_id = auth.uid()));
create policy "Authors can delete scrim slots" on public.scrim_slots for delete
  using (exists (select 1 from public.scrim_teams join public.posts on posts.id = scrim_teams.post_id where scrim_teams.id = scrim_team_id and posts.author_id = auth.uid()));

create trigger scrim_teams_set_updated_at before update on public.scrim_teams
for each row execute function public.set_listing_updated_at();

drop function public.create_scrim_listing(text, text, text, text, text, text, text, jsonb);

create function public.create_scrim_listing(p_caption text, p_teams jsonb)
returns uuid language plpgsql security invoker set search_path = public as $$
declare
  v_post_id uuid;
  v_team_id uuid;
  v_team jsonb;
  v_slots jsonb;
  v_position integer := 0;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if jsonb_typeof(p_teams) <> 'array' or jsonb_array_length(p_teams) < 1 or jsonb_array_length(p_teams) > 6 then
    raise exception 'A Scrim listing requires between 1 and 6 teams';
  end if;

  insert into public.posts (author_id, type, caption, status)
  values (auth.uid(), 'scrim', nullif(trim(p_caption), ''), 'published') returning id into v_post_id;
  insert into public.scrim_listings (post_id) values (v_post_id);

  for v_team in select value from jsonb_array_elements(p_teams) loop
    v_slots := v_team -> 'slots';
    if jsonb_typeof(v_slots) <> 'array' or jsonb_array_length(v_slots) < 1 or jsonb_array_length(v_slots) > 6 then
      raise exception 'Every team requires between 1 and 6 slots';
    end if;
    if nullif(v_team->>'saved_team_id', '') is not null and not exists (
      select 1 from public.saved_teams
      where id = (v_team->>'saved_team_id')::uuid and owner_id = auth.uid() and is_active = true
    ) then
      raise exception 'Saved team is not owned by the authenticated user';
    end if;
    insert into public.scrim_teams (post_id, saved_team_id, name, clan_name, server, country_code, region, contact_url, position)
    values (v_post_id, nullif(v_team->>'saved_team_id', '')::uuid, trim(v_team->>'name'), nullif(trim(v_team->>'clan_name'), ''), v_team->>'server', nullif(upper(trim(v_team->>'country_code')), ''), nullif(trim(v_team->>'region'), ''), nullif(trim(v_team->>'contact_url'), ''), v_position)
    returning id into v_team_id;
    insert into public.scrim_slots (scrim_team_id, scheduled_at, category, ruleset, details)
    select v_team_id, slot.scheduled_at, slot.category, trim(slot.ruleset), coalesce(trim(slot.details), '')
    from jsonb_to_recordset(v_slots) as slot(scheduled_at timestamptz, category text, ruleset text, details text);
    v_position := v_position + 1;
  end loop;
  return v_post_id;
end;
$$;

revoke all on function public.create_scrim_listing(text, jsonb) from public;
grant execute on function public.create_scrim_listing(text, jsonb) to authenticated;
