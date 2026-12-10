-- Traceability, safe dashboard writes and assistant search (PLAN.md §6).
-- Run once in the Supabase SQL Editor, after migrations 0001 and 0002.

-- =====================================================================
-- 1. Status history
-- =====================================================================
create type entity_type as enum ('project', 'tree');

create table status_events (
  id           bigint generated always as identity primary key,
  entity_type  entity_type not null,
  entity_id    uuid not null,
  from_status  text,           -- null when the record was created
  to_status    text not null,
  note         text,
  -- Idempotency key created when the status dialog opens; null for seed rows.
  request_id   uuid unique,
  created_at   timestamptz not null default now()
);

create index status_events_entity_idx on status_events (entity_type, entity_id, created_at desc);

alter table status_events disable row level security;  -- demo decision, see migration 0001

-- =====================================================================
-- 2. Latest check per tree (current health shown on lists and the map)
-- =====================================================================
create view tree_latest_check as
select distinct on (tree_id)
  tree_id, checked_on, health, height_cm
from tree_monitoring
order by tree_id, checked_on desc, created_at desc;

-- =====================================================================
-- 3. Assistant knowledge base (v1: Postgres full-text search)
-- =====================================================================
create table kb_chunks (
  id           bigint generated always as identity primary key,
  source_file  text not null,
  doc_title    text not null,
  section      text not null,
  content      text not null,
  -- Section titles weigh more than body text.
  fts          tsvector generated always as (
                 setweight(to_tsvector('english', section), 'A') ||
                 setweight(to_tsvector('english', content), 'B')
               ) stored
);

create index kb_chunks_fts_idx on kb_chunks using gin (fts);

alter table kb_chunks disable row level security;

-- Question words → OR query. A section only qualifies if it covers enough of the question's words,
-- so a passage that merely shares one topic word ("Green Hills") doesn't count as an answer.
create or replace function search_kb(q text, max_results int default 3)
returns table (
  id bigint, source_file text, doc_title text, section text, content text,
  rank real, coverage real
)
language sql
stable
set search_path = public
as $$
  with terms as (
    select distinct unnest(tsvector_to_array(to_tsvector('english', q))) as t
  ),
  query as (
    select string_agg(quote_literal(t), ' | ')::tsquery as tsq, count(*) as n
    from terms
  )
  select k.id, k.source_file, k.doc_title, k.section, k.content,
         ts_rank_cd(k.fts, query.tsq) as rank,
         (select count(*) from terms where k.fts @@ quote_literal(terms.t)::tsquery)::real
           / nullif(query.n, 0) as coverage
  from kb_chunks k, query
  where k.fts @@ query.tsq
  order by coverage desc, rank desc
  limit max_results;
$$;

-- =====================================================================
-- 4. Safe writes: one transaction each, safe to retry
-- =====================================================================

-- Updates a project or tree status AND records the history row together.
create or replace function change_status(
  p_entity        entity_type,
  p_id            uuid,
  p_expected_from text,   -- the status the user saw when opening the dialog
  p_to            text,
  p_note          text,
  p_request_id    uuid    -- created when the dialog opens; reused on retry
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_current text;
begin
  -- Retry of a request that already succeeded: write nothing, report success.
  if exists (select 1 from status_events where request_id = p_request_id) then
    return jsonb_build_object('result', 'already_applied');
  end if;

  if p_entity = 'project' then
    select status::text into v_current from projects where id = p_id for update;
  else
    select status::text into v_current from trees where id = p_id for update;
  end if;

  if v_current is null then
    return jsonb_build_object('result', 'not_found');
  end if;
  if v_current <> p_expected_from then   -- someone else changed it meanwhile
    return jsonb_build_object('result', 'conflict', 'current', v_current);
  end if;
  if v_current = p_to then
    return jsonb_build_object('result', 'unchanged');
  end if;

  if p_entity = 'project' then
    update projects set status = p_to::project_status where id = p_id;
  else
    update trees set status = p_to::tree_status where id = p_id;
  end if;

  insert into status_events (entity_type, entity_id, from_status, to_status, note, request_id)
  values (p_entity, p_id, v_current, p_to, nullif(trim(p_note), ''), p_request_id);

  return jsonb_build_object('result', 'applied');
exception
  when unique_violation then   -- two identical retries raced; the other one won
    return jsonb_build_object('result', 'already_applied');
end;
$$;

-- Adds one monitoring check. A double tap or a retried submit adds exactly one row.
create or replace function add_monitoring_check(
  p_tree_id      uuid,
  p_checked_on   date,
  p_height_cm    integer,
  p_health       tree_health,
  p_note         text,
  p_recorded_by  text,
  p_request_id   uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_planted date;
  v_id      uuid;
begin
  select id into v_id from tree_monitoring where request_id = p_request_id;
  if v_id is not null then
    return jsonb_build_object('result', 'already_applied', 'id', v_id);
  end if;

  select planted_on into v_planted from trees where id = p_tree_id;
  if v_planted is null then
    return jsonb_build_object('result', 'not_found');
  end if;
  if p_checked_on < v_planted then
    return jsonb_build_object('result', 'invalid', 'field', 'checked_on',
      'message', 'The check date can''t be before the planting date (' || to_char(v_planted, 'DD Mon YYYY') || ').');
  end if;
  if p_checked_on > current_date then
    return jsonb_build_object('result', 'invalid', 'field', 'checked_on',
      'message', 'The check date can''t be in the future.');
  end if;

  insert into tree_monitoring (tree_id, checked_on, height_cm, health, note, recorded_by, request_id)
  values (p_tree_id, p_checked_on, p_height_cm, p_health,
          nullif(trim(p_note), ''), nullif(trim(p_recorded_by), ''), p_request_id)
  on conflict (request_id) do nothing
  returning id into v_id;

  if v_id is null then   -- an identical retry inserted it a moment ago
    select id into v_id from tree_monitoring where request_id = p_request_id;
    return jsonb_build_object('result', 'already_applied', 'id', v_id);
  end if;

  return jsonb_build_object('result', 'applied', 'id', v_id);
end;
$$;

-- =====================================================================
-- 5. Access
-- =====================================================================
-- Postgres lets everyone (PUBLIC) execute new functions by default. Write functions are server-only.
revoke execute on function change_status(entity_type, uuid, text, text, text, uuid) from public, anon, authenticated;
revoke execute on function add_monitoring_check(uuid, date, integer, tree_health, text, text, uuid) from public, anon, authenticated;
grant execute on function change_status(entity_type, uuid, text, text, text, uuid) to service_role;
grant execute on function add_monitoring_check(uuid, date, integer, tree_health, text, text, uuid) to service_role;

-- Search is read-only and safe for the public site.
grant execute on function search_kb(text, int) to anon, authenticated, service_role;

-- Read access for the public site, full access for the server.
grant select on status_events, kb_chunks, tree_latest_check to anon, authenticated;
grant select, insert, update, delete on status_events, kb_chunks to service_role;
grant select on tree_latest_check to service_role;
grant usage, select on all sequences in schema public to service_role;  -- identity columns
