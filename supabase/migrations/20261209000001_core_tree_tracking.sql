-- Core tracking tables: projects, their tagged trees, and tree monitoring checks.
-- Columns are final (see PLAN.md §6) so later phases add tables, not rework these.

create extension if not exists pgcrypto;

-- ---------- Enums ----------
create type project_category as enum ('reforestation', 'agroforestry', 'water', 'energy', 'waste');
create type project_status   as enum ('planned', 'active', 'paused', 'completed');
create type tree_status      as enum ('seedling', 'growing', 'established', 'replaced', 'lost');
create type tree_health      as enum ('healthy', 'stressed', 'critical', 'replaced');

-- ---------- updated_at helper ----------
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- projects ----------
create table projects (
  id                      uuid primary key default gen_random_uuid(),
  slug                    text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name                    text not null check (char_length(name) between 3 and 120),
  summary                 text,
  description             text,
  category                project_category not null,
  status                  project_status not null default 'planned',
  region                  text not null,
  location_name           text not null,
  -- Rough bounding box of Ethiopia, to catch swapped or mistyped coordinates.
  lat                     double precision not null check (lat between 3.0 and 15.0),
  lng                     double precision not null check (lng between 33.0 and 48.0),
  trees_target            integer check (trees_target >= 0),
  -- Total reported by the organizer; most planted trees are not individually tagged.
  trees_planted_reported  integer check (trees_planted_reported >= 0),
  start_date              date,
  organizer               text,
  image_url               text,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

create index projects_category_idx on projects (category);
create index projects_status_idx on projects (status);

create trigger projects_set_updated_at
  before update on projects
  for each row execute function set_updated_at();

-- ---------- trees ----------
create table trees (
  id                  uuid primary key default gen_random_uuid(),
  code                text not null unique check (code ~ '^EGX-TR-[0-9]{4}$'),
  project_id          uuid not null references projects (id) on delete cascade,
  species_common      text not null,
  species_scientific  text,
  planted_on          date not null,
  location_name       text not null,
  lat                 double precision not null check (lat between 3.0 and 15.0),
  lng                 double precision not null check (lng between 33.0 and 48.0),
  contributor         text not null,  -- fictional name
  status              tree_status not null default 'seedling',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index trees_project_id_idx on trees (project_id);

create trigger trees_set_updated_at
  before update on trees
  for each row execute function set_updated_at();

-- ---------- tree_monitoring ----------
create table tree_monitoring (
  id           uuid primary key default gen_random_uuid(),
  tree_id      uuid not null references trees (id) on delete cascade,
  checked_on   date not null check (checked_on <= current_date),
  height_cm    integer check (height_cm between 0 and 5000),
  health       tree_health not null,
  note         text,
  recorded_by  text,
  -- Idempotency key from the dashboard form: a retried submit can't add a second check.
  request_id   uuid unique,
  created_at   timestamptz not null default now()
);

create index tree_monitoring_tree_checked_idx on tree_monitoring (tree_id, checked_on desc);

-- ---------- Row Level Security: intentionally OFF for this demo ----------
-- Demo decision: RLS is disabled so the sample data is easy to inspect and edit.
-- Without RLS, table GRANTs are the only gate. 20261209000002_api_grants.sql gives the public anon key
-- SELECT only, so the public can read but not write. If anon is ever granted write privileges,
-- anyone could change the data. Acceptable only because every record is fictional demo data.
--
-- To restore "public read, server-only writes" (recommended for anything real), run:
--   alter table projects        enable row level security;
--   alter table trees           enable row level security;
--   alter table tree_monitoring enable row level security;
--   create policy "Public can read projects" on projects for select to anon, authenticated using (true);
--   create policy "Public can read trees" on trees for select to anon, authenticated using (true);
--   create policy "Public can read tree monitoring" on tree_monitoring for select to anon, authenticated using (true);
alter table projects        disable row level security;
alter table trees           disable row level security;
alter table tree_monitoring disable row level security;
