alter table public.saved_teams
  add column is_active boolean not null default true;

create index saved_teams_owner_active_idx
  on public.saved_teams (owner_id, is_active, updated_at desc);
