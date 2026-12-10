-- reset_demo_data(): wipes the demo tables and restores the fictional sample data.
-- One source of truth for the seed: supabase/seed.sql just calls it, and `npm run reset-demo` calls it via RPC.
-- All names, organizations and records are fictional and illustrative.
-- Fixed UUIDs keep URLs and QR codes stable across resets.

create or replace function reset_demo_data()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  truncate table status_events, tree_monitoring, trees, projects restart identity cascade;

  -- ---------------------------------------------------------------- projects
  insert into projects (
    id, slug, name, summary, description, category, status, region, location_name,
    lat, lng, trees_target, trees_planted_reported, start_date, organizer
  ) values
  ('0b7e5f3a-1c2d-4e5f-8a9b-000000000001', 'green-hills-restoration', 'Green Hills Restoration',
   'Restoring native tree cover on degraded hillsides near Lake Tana.',
   'A community reforestation initiative planting native species on eroded hillsides above Bahir Dar. '
     || 'Volunteers plant seedlings at the start of the rainy season, and field officers record each tagged '
     || 'tree''s growth and health over time.',
   'reforestation', 'active', 'Amhara', 'Bahir Dar, Lake Tana hillsides',
   11.5742, 37.3614, 1000, 640, '2025-03-01', 'Tana Green Futures Collective (fictional)'),

  ('0b7e5f3a-1c2d-4e5f-8a9b-000000000002', 'lake-hawassa-watershed-care', 'Lake Hawassa Watershed Care',
   'Planting a riparian buffer to slow runoff into Lake Hawassa.',
   'Native trees and grasses are planted along streams that feed Lake Hawassa, to hold soil in place and '
     || 'filter runoff before it reaches the lake. Each tagged tree is checked after the rainy seasons.',
   'water', 'active', 'Sidama', 'Hawassa, Lake Hawassa eastern shore',
   7.0621, 38.4764, 500, 220, '2025-05-15', 'Hawassa Blue Shores Network (fictional)'),

  ('0b7e5f3a-1c2d-4e5f-8a9b-000000000003', 'sunlit-schools', 'Sunlit Schools',
   'Small solar systems powering lights and laptops in four primary schools.',
   'Rooftop solar panels with battery storage give four primary schools reliable lighting for evening '
     || 'classes and power for shared laptops, replacing diesel generators.',
   'energy', 'completed', 'Tigray', 'Mekelle, four primary schools',
   13.4967, 39.4753, null, null, '2024-09-01', 'Bright Classrooms Initiative (fictional)'),

  ('0b7e5f3a-1c2d-4e5f-8a9b-000000000004', 'coffee-shade-agroforestry', 'Coffee Shade Agroforestry',
   'Shade trees for smallholder coffee farms, improving soil and yields.',
   'Smallholder coffee farmers plant native shade trees between coffee rows. Shade protects coffee plants '
     || 'from heat stress, adds leaf litter to the soil and gives farmers fruit and timber.',
   'agroforestry', 'active', 'Oromia', 'Jimma, smallholder coffee farms',
   7.6738, 36.8344, 25000, 18500, '2024-06-10', 'Jimma Shade Growers Cooperative (fictional)'),

  ('0b7e5f3a-1c2d-4e5f-8a9b-000000000005', 'fasil-urban-canopy', 'Fasil Urban Canopy',
   'Street and school-yard trees to cool central Gondar.',
   'A planned urban greening project to plant shade trees along busy streets and in school yards, '
     || 'reducing heat and dust in central Gondar.',
   'reforestation', 'planned', 'Amhara', 'Gondar, city streets and school yards',
   12.6030, 37.4521, 300, 0, '2027-06-15', 'Gondar Green Streets Club (fictional)'),

  ('0b7e5f3a-1c2d-4e5f-8a9b-000000000006', 'adama-clean-streets', 'Adama Clean Streets',
   'Sorting stations and collection days for market waste.',
   'Waste sorting stations and weekly collection days in the central market district, separating '
     || 'compostable, recyclable and residual waste.',
   'waste', 'paused', 'Oromia', 'Adama, central market district',
   8.5400, 39.2700, null, null, '2025-01-20', 'Adama Circular City Volunteers (fictional)'),

  ('0b7e5f3a-1c2d-4e5f-8a9b-000000000007', 'arba-minch-riverbank-green-belt',
   'Arba Minch Riverbank Green Belt and Community Nursery Programme',
   'A planned green belt and seedling nursery along the Kulfo River.',
   'A community nursery will grow native seedlings to plant along the Kulfo River banks, stabilising '
     || 'the banks and reducing flood damage.',
   'water', 'planned', 'South Ethiopia', 'Arba Minch, Kulfo River banks',
   6.0333, 37.5500, 400, 0, '2027-03-01', 'Forty Springs Riverside Alliance (fictional)');

  -- ---------------------------------------------------------------- trees
  insert into trees (
    id, code, project_id, species_common, species_scientific, planted_on,
    location_name, lat, lng, contributor, status
  ) values
  -- Green Hills Restoration
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000001', 'EGX-TR-0001', '0b7e5f3a-1c2d-4e5f-8a9b-000000000001',
   'Wanza', 'Cordia africana', '2025-07-12', 'Bahir Dar, Lake Tana hillsides · plot A', 11.5768, 37.3589, 'Selam T.', 'growing'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000002', 'EGX-TR-0002', '0b7e5f3a-1c2d-4e5f-8a9b-000000000001',
   'Kosso', 'Hagenia abyssinica', '2025-07-12', 'Bahir Dar, Lake Tana hillsides · plot A', 11.5771, 37.3594, 'Abebe K.', 'growing'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000003', 'EGX-TR-0003', '0b7e5f3a-1c2d-4e5f-8a9b-000000000001',
   'Tid', 'Juniperus procera', '2025-07-19', 'Bahir Dar, Lake Tana hillsides · plot B', 11.5752, 37.3631, 'Hana G.', 'seedling'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000004', 'EGX-TR-0004', '0b7e5f3a-1c2d-4e5f-8a9b-000000000001',
   'Zigba', 'Podocarpus falcatus', '2025-07-19', 'Bahir Dar, Lake Tana hillsides · plot B', 11.5749, 37.3638, 'Mekdes A.', 'growing'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000005', 'EGX-TR-0005', '0b7e5f3a-1c2d-4e5f-8a9b-000000000001',
   'Girar', 'Vachellia abyssinica', '2025-08-02', 'Bahir Dar, Lake Tana hillsides · plot C', 11.5733, 37.3655, 'Yonas B.', 'growing'),
  -- Lake Hawassa Watershed Care
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000006', 'EGX-TR-0006', '0b7e5f3a-1c2d-4e5f-8a9b-000000000002',
   'Shola', 'Ficus sycomorus', '2025-06-20', 'Hawassa, eastern shore · riparian strip 1', 7.0650, 38.4810, 'Liya W.', 'growing'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000007', 'EGX-TR-0007', '0b7e5f3a-1c2d-4e5f-8a9b-000000000002',
   'Dokma', 'Syzygium guineense', '2025-06-20', 'Hawassa, eastern shore · riparian strip 1', 7.0655, 38.4815, 'Tesfaye D.', 'growing'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000008', 'EGX-TR-0008', '0b7e5f3a-1c2d-4e5f-8a9b-000000000002',
   'Bisana', 'Croton macrostachyus', '2025-07-05', 'Hawassa, eastern shore · riparian strip 2', 7.0602, 38.4831, 'Ruth M.', 'growing'),
  -- Coffee Shade Agroforestry
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000009', 'EGX-TR-0009', '0b7e5f3a-1c2d-4e5f-8a9b-000000000004',
   'Sesa', 'Albizia gummifera', '2024-07-01', 'Jimma, Seka farm cluster', 7.6810, 36.8290, 'Biniam H.', 'established'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000010', 'EGX-TR-0010', '0b7e5f3a-1c2d-4e5f-8a9b-000000000004',
   'Sesa', 'Albizia gummifera', '2024-07-01', 'Jimma, Seka farm cluster', 7.6812, 36.8296, 'Sara F.', 'established'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000011', 'EGX-TR-0011', '0b7e5f3a-1c2d-4e5f-8a9b-000000000004',
   'Avocado', 'Persea americana', '2024-07-08', 'Jimma, Shebe farm cluster', 7.6650, 36.8420, 'Kidus N.', 'established'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000012', 'EGX-TR-0012', '0b7e5f3a-1c2d-4e5f-8a9b-000000000004',
   'Grevillea', 'Grevillea robusta', '2024-07-08', 'Jimma, Shebe farm cluster', 7.6655, 36.8426, 'Meron E.', 'replaced');

  -- ---------------------------------------------------------------- monitoring checks
  insert into tree_monitoring (tree_id, checked_on, height_cm, health, note, recorded_by) values
  -- EGX-TR-0001 Wanza: the hero-story tree
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000001', '2025-07-12',  30, 'healthy',  'Planted at the start of the rainy season.', 'Field officer Dawit M.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000001', '2025-09-20',  61, 'stressed', 'Dry spell; watered twice this week.', 'Field officer Dawit M.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000001', '2025-11-15',  92, 'healthy',  'New leaves after the short rains.', 'Field officer Dawit M.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000001', '2026-06-10', 138, 'healthy',  'Strong growth; first side branches.', 'Field officer Dawit M.'),
  -- EGX-TR-0002 Kosso: currently stressed
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000002', '2025-07-12',  25, 'healthy',  'Planted.', 'Field officer Dawit M.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000002', '2025-10-02',  40, 'healthy',  'Settling in well.', 'Field officer Dawit M.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000002', '2026-05-18',  52, 'stressed', 'Leaf browning on lower branches; soil moisture low.', 'Field officer Dawit M.'),
  -- EGX-TR-0003 Tid
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000003', '2025-07-19',  20, 'healthy',  'Planted.', 'Field officer Dawit M.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000003', '2026-01-14',  34, 'healthy',  'Slow but steady, typical for Tid.', 'Field officer Dawit M.'),
  -- EGX-TR-0004 Zigba
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000004', '2025-07-19',  28, 'healthy',  'Planted.', 'Field officer Dawit M.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000004', '2025-12-03',  55, 'healthy',  'Healthy needles, no pests.', 'Field officer Dawit M.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000004', '2026-07-22',  81, 'healthy',  'Growing well in partial shade.', 'Field officer Dawit M.'),
  -- EGX-TR-0005 Girar
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000005', '2025-08-02',  35, 'healthy',  'Planted.', 'Field officer Dawit M.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000005', '2026-02-11',  78, 'healthy',  'Thorny growth is keeping grazing goats away.', 'Field officer Dawit M.'),
  -- EGX-TR-0006 Shola
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000006', '2025-06-20',  60, 'healthy',  'Planted on the stream bank.', 'Field officer Almaz Y.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000006', '2025-12-12', 120, 'healthy',  'Roots holding the bank after heavy rain.', 'Field officer Almaz Y.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000006', '2026-08-30', 190, 'healthy',  'Wide canopy forming.', 'Field officer Almaz Y.'),
  -- EGX-TR-0007 Dokma: currently critical
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000007', '2025-06-20',  45, 'healthy',  'Planted.', 'Field officer Almaz Y.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000007', '2026-01-09',  58, 'stressed', 'Waterlogged after the lake level rose.', 'Field officer Almaz Y.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000007', '2026-09-14',  60, 'critical', 'Root rot suspected; replacement seedling ordered.', 'Field officer Almaz Y.'),
  -- EGX-TR-0008 Bisana
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000008', '2025-07-05',  50, 'healthy',  'Planted.', 'Field officer Almaz Y.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000008', '2026-03-03', 104, 'healthy',  'Fast growth, as expected for Bisana.', 'Field officer Almaz Y.'),
  -- EGX-TR-0009 Sesa
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000009', '2024-07-01',  80, 'healthy',  'Planted between coffee rows.', 'Field officer Getachew L.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000009', '2025-01-15', 140, 'healthy',  'Good growth through the dry season.', 'Field officer Getachew L.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000009', '2025-08-20', 210, 'healthy',  'Starting to shade nearby coffee plants.', 'Field officer Getachew L.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000009', '2026-07-01', 290, 'healthy',  'Canopy now shades two coffee rows.', 'Field officer Getachew L.'),
  -- EGX-TR-0010 Sesa
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000010', '2024-07-01',  75, 'healthy',  'Planted between coffee rows.', 'Field officer Getachew L.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000010', '2025-08-20', 195, 'healthy',  'Healthy; lower branches pruned.', 'Field officer Getachew L.'),
  -- EGX-TR-0011 Avocado
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000011', '2024-07-08',  60, 'healthy',  'Planted at the farm edge.', 'Field officer Getachew L.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000011', '2025-06-30', 130, 'healthy',  'First flowering.', 'Field officer Getachew L.'),
  -- EGX-TR-0012 Grevillea: lost and replaced
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000012', '2024-07-08',  70, 'healthy',  'Planted at the farm edge.', 'Field officer Getachew L.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000012', '2025-02-10',  85, 'critical', 'Termite damage at the base.', 'Field officer Getachew L.'),
  ('0b7e5f3a-1c2d-4e5f-8a9b-100000000012', '2025-04-01',  30, 'replaced', 'Replaced with a new Grevillea seedling in the same spot.', 'Field officer Getachew L.');

  -- ---------------------------------------------------------------- status history
  insert into status_events (entity_type, entity_id, from_status, to_status, note, created_at) values
  ('project', '0b7e5f3a-1c2d-4e5f-8a9b-000000000001', null,      'planned',   'Project registered.', '2025-01-10'),
  ('project', '0b7e5f3a-1c2d-4e5f-8a9b-000000000001', 'planned', 'active',    'First 200 seedlings delivered.', '2025-03-01'),
  ('project', '0b7e5f3a-1c2d-4e5f-8a9b-000000000002', null,      'planned',   'Project registered.', '2025-03-20'),
  ('project', '0b7e5f3a-1c2d-4e5f-8a9b-000000000002', 'planned', 'active',    'Riparian planting season opened.', '2025-05-15'),
  ('project', '0b7e5f3a-1c2d-4e5f-8a9b-000000000003', null,      'planned',   'Project registered.', '2024-06-01'),
  ('project', '0b7e5f3a-1c2d-4e5f-8a9b-000000000003', 'planned', 'active',    'Installation started at the first school.', '2024-09-01'),
  ('project', '0b7e5f3a-1c2d-4e5f-8a9b-000000000003', 'active',  'completed', 'All four schools running on solar power.', '2025-02-28'),
  ('project', '0b7e5f3a-1c2d-4e5f-8a9b-000000000004', null,      'planned',   'Project registered.', '2024-03-01'),
  ('project', '0b7e5f3a-1c2d-4e5f-8a9b-000000000004', 'planned', 'active',    'First shade-tree seedlings distributed to farmers.', '2024-06-10'),
  ('project', '0b7e5f3a-1c2d-4e5f-8a9b-000000000005', null,      'planned',   'Street survey finished; planting planned for the 2027 rains.', '2026-10-05'),
  ('project', '0b7e5f3a-1c2d-4e5f-8a9b-000000000006', null,      'planned',   'Project registered.', '2024-11-01'),
  ('project', '0b7e5f3a-1c2d-4e5f-8a9b-000000000006', 'planned', 'active',    'First sorting station opened.', '2025-01-20'),
  ('project', '0b7e5f3a-1c2d-4e5f-8a9b-000000000006', 'active',  'paused',    'Paused while the market is renovated.', '2026-04-12'),
  ('project', '0b7e5f3a-1c2d-4e5f-8a9b-000000000007', null,      'planned',   'Nursery site agreed with the community.', '2026-11-18'),
  ('tree',    '0b7e5f3a-1c2d-4e5f-8a9b-100000000012', 'growing', 'replaced',  'Original tree lost to termites; replanted.', '2025-04-01');

  return jsonb_build_object(
    'projects', (select count(*) from projects),
    'trees', (select count(*) from trees),
    'checks', (select count(*) from tree_monitoring),
    'events', (select count(*) from status_events)
  );
end;
$$;

revoke execute on function reset_demo_data() from public, anon, authenticated;
grant execute on function reset_demo_data() to service_role;
