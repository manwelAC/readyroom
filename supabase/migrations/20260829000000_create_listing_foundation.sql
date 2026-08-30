create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  caption text,
  status text not null default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz,
  constraint posts_type_check check (type in ('scrim', 'clan_promotion', 'tournament_promotion')),
  constraint posts_status_check check (status in ('draft', 'published', 'closed', 'cancelled', 'expired')),
  constraint posts_caption_length check (caption is null or char_length(caption) <= 500)
);

create table if not exists public.scrim_listings (
  post_id uuid primary key references public.posts(id) on delete cascade,
  team_name text not null,
  clan_name text,
  server text not null,
  country_code text,
  region text,
  contact_url text,
  constraint scrim_listings_team_name_length check (char_length(team_name) between 2 and 60),
  constraint scrim_listings_clan_name_length check (clan_name is null or char_length(clan_name) <= 60),
  constraint scrim_listings_server_check check (server in ('global', 'garena', 'china', 'vietnam', 'korea')),
  constraint scrim_listings_country_code_check check (country_code is null or country_code ~ '^[A-Z]{2}$'),
  constraint scrim_listings_region_length check (region is null or char_length(region) <= 80),
  constraint scrim_listings_contact_url_length check (contact_url is null or char_length(contact_url) <= 500)
);

create table if not exists public.scrim_slots (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.scrim_listings(post_id) on delete cascade,
  scheduled_at timestamptz not null,
  category text not null,
  ruleset text not null,
  details text not null default '',
  status text not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint scrim_slots_category_check check (category in ('mixed', 'boys', 'girls')),
  constraint scrim_slots_ruleset_length check (char_length(ruleset) between 1 and 40),
  constraint scrim_slots_details_length check (char_length(details) <= 300),
  constraint scrim_slots_status_check check (status in ('open', 'matched', 'closed', 'cancelled', 'expired'))
);

create index if not exists posts_discovery_idx
  on public.posts (status, type, created_at desc, id desc);

create index if not exists posts_author_idx
  on public.posts (author_id, created_at desc);

create index if not exists scrim_listings_discovery_idx
  on public.scrim_listings (server, country_code, region);

create index if not exists scrim_slots_discovery_idx
  on public.scrim_slots (status, scheduled_at, category);

alter table public.posts enable row level security;
alter table public.scrim_listings enable row level security;
alter table public.scrim_slots enable row level security;

grant select on public.posts, public.scrim_listings, public.scrim_slots to anon, authenticated;
grant insert, update, delete on public.posts, public.scrim_listings, public.scrim_slots to authenticated;

create policy "Published posts are readable"
  on public.posts for select
  using (status = 'published' or author_id = auth.uid());

create policy "Users can create their own posts"
  on public.posts for insert
  with check (author_id = auth.uid());

create policy "Authors can update their posts"
  on public.posts for update
  using (author_id = auth.uid())
  with check (author_id = auth.uid());

create policy "Authors can delete their posts"
  on public.posts for delete
  using (author_id = auth.uid());

create policy "Readable scrim listings follow their post"
  on public.scrim_listings for select
  using (exists (select 1 from public.posts where posts.id = post_id and (posts.status = 'published' or posts.author_id = auth.uid())));

create policy "Authors can create scrim listings"
  on public.scrim_listings for insert
  with check (exists (select 1 from public.posts where posts.id = post_id and posts.author_id = auth.uid() and posts.type = 'scrim'));

create policy "Authors can update scrim listings"
  on public.scrim_listings for update
  using (exists (select 1 from public.posts where posts.id = post_id and posts.author_id = auth.uid()))
  with check (exists (select 1 from public.posts where posts.id = post_id and posts.author_id = auth.uid()));

create policy "Authors can delete scrim listings"
  on public.scrim_listings for delete
  using (exists (select 1 from public.posts where posts.id = post_id and posts.author_id = auth.uid()));

create policy "Readable scrim slots follow their post"
  on public.scrim_slots for select
  using (exists (select 1 from public.posts where posts.id = post_id and (posts.status = 'published' or posts.author_id = auth.uid())));

create policy "Authors can create scrim slots"
  on public.scrim_slots for insert
  with check (exists (select 1 from public.posts where posts.id = post_id and posts.author_id = auth.uid() and posts.type = 'scrim'));

create policy "Authors can update scrim slots"
  on public.scrim_slots for update
  using (exists (select 1 from public.posts where posts.id = post_id and posts.author_id = auth.uid()))
  with check (exists (select 1 from public.posts where posts.id = post_id and posts.author_id = auth.uid()));

create policy "Authors can delete scrim slots"
  on public.scrim_slots for delete
  using (exists (select 1 from public.posts where posts.id = post_id and posts.author_id = auth.uid()));

create or replace function public.set_listing_updated_at()
returns trigger
language plpgsql
security invoker
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger posts_set_updated_at before update on public.posts
for each row execute function public.set_listing_updated_at();

create trigger scrim_slots_set_updated_at before update on public.scrim_slots
for each row execute function public.set_listing_updated_at();

create or replace function public.create_scrim_listing(
  p_team_name text,
  p_clan_name text,
  p_server text,
  p_country_code text,
  p_region text,
  p_caption text,
  p_contact_url text,
  p_slots jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_post_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if jsonb_typeof(p_slots) <> 'array' or jsonb_array_length(p_slots) < 1 or jsonb_array_length(p_slots) > 6 then
    raise exception 'A Scrim listing requires between 1 and 6 slots';
  end if;

  insert into public.posts (author_id, type, caption, status)
  values (auth.uid(), 'scrim', nullif(trim(p_caption), ''), 'published')
  returning id into v_post_id;

  insert into public.scrim_listings (post_id, team_name, clan_name, server, country_code, region, contact_url)
  values (
    v_post_id,
    trim(p_team_name),
    nullif(trim(p_clan_name), ''),
    p_server,
    nullif(upper(trim(p_country_code)), ''),
    nullif(trim(p_region), ''),
    nullif(trim(p_contact_url), '')
  );

  insert into public.scrim_slots (post_id, scheduled_at, category, ruleset, details)
  select
    v_post_id,
    slot.scheduled_at,
    slot.category,
    trim(slot.ruleset),
    coalesce(trim(slot.details), '')
  from jsonb_to_recordset(p_slots) as slot(
    scheduled_at timestamptz,
    category text,
    ruleset text,
    details text
  );

  return v_post_id;
end;
$$;

revoke all on function public.create_scrim_listing(text, text, text, text, text, text, text, jsonb) from public;
grant execute on function public.create_scrim_listing(text, text, text, text, text, text, text, jsonb) to authenticated;
