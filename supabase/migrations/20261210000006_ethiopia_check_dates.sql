-- Check dates use Ethiopia's calendar day (UTC+3), like planting dates in the app.
-- Before this, "today" here was the database's UTC date: between 21:00 and 24:00 UTC a tree planted
-- "today" (Ethiopia) couldn't get any check, because its planting date was a day after UTC today.

create or replace function ethiopia_today()
returns date
language sql
stable
as $$ select (now() at time zone 'Africa/Addis_Ababa')::date $$;

grant execute on function ethiopia_today() to anon, authenticated, service_role;

alter table tree_monitoring drop constraint if exists tree_monitoring_checked_on_check;
alter table tree_monitoring add constraint tree_monitoring_checked_on_check check (checked_on <= ethiopia_today());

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
  if p_checked_on > ethiopia_today() then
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
