-- This Supabase project does not grant table access to its API roles automatically,
-- so the API returned "permission denied" even with RLS off. Grant it explicitly:
--   anon / authenticated → read only (the public site)
--   service_role         → full access (server-side dashboard writes and seed resets)

grant usage on schema public to anon, authenticated, service_role;

grant select on projects, trees, tree_monitoring to anon, authenticated;
grant select, insert, update, delete on projects, trees, tree_monitoring to service_role;

-- Tables created later in this schema get the same access by default.
alter default privileges in schema public grant select on tables to anon, authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
