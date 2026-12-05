/*
# Seed: Categories, Subcategories, Brands

## Overview
Seeds the categories table (6 top-level categories) and their subcategories (as child rows
with parent_id pointing to the parent), plus 10 brands. Uses fixed UUIDs so product seed
can reference them. Idempotent: uses ON CONFLICT to skip if already present.

## Inserted data
- 6 parent categories: pipes, fittings, valves, sanitary-ware, bathroom-fixtures, plumbing-accessories
- 28 subcategories as child rows
- 10 brands: Supreme, Finolex, Astral, Prince, Jindal, Jaquar, Hindware, Cera, Parryware, Sintex
*/

-- Parent categories (fixed UUIDs for referential integrity)
INSERT INTO categories (id, name, name_guj, slug, icon, description, display_order, is_active) VALUES
  ('c0000000-0000-0000-0000-000000000001', 'Pipes', 'પાઇપ', 'pipes', 'Cylinder', 'PVC, CPVC, UPVC, HDPE, PPR & GI pipes for water supply, drainage and irrigation.', 1, true),
  ('c0000000-0000-0000-0000-000000000002', 'Fittings', 'ફિટિંગ્સ', 'fittings', 'GitMerge', 'Elbows, tees, reducers, sockets, unions, bends and couplings in all materials.', 2, true),
  ('c0000000-0000-0000-0000-000000000003', 'Valves', 'વાલ્વ', 'valves', 'CircleDot', 'Ball, gate, check, butterfly and pressure-reducing valves.', 3, true),
  ('c0000000-0000-0000-0000-000000000004', 'Sanitary Ware', 'સેનિટરી વેર', 'sanitary-ware', 'Bath', 'Wash basins, toilets, EWCs, urinals and bathroom ceramics.', 4, true),
  ('c0000000-0000-0000-0000-000000000005', 'Bathroom Fixtures', 'બાથરૂમ ફિક્સર્સ', 'bathroom-fixtures', 'ShowerHead', 'Faucets, taps, showers, mixers and bathroom accessories.', 5, true),
  ('c0000000-0000-0000-0000-000000000006', 'Plumbing Accessories', 'પ્લમ્બિંગ એક્સેસરીઝ', 'plumbing-accessories', 'Wrench', 'Water tanks, adhesives, sealants, tapes and installation tools.', 6, true)
ON CONFLICT (slug) DO NOTHING;

-- Subcategories (child rows)
INSERT INTO categories (id, parent_id, name, name_guj, slug, display_order, is_active) VALUES
  -- Pipes subcategories
  ('c0000000-0000-0000-0001-000000000001', 'c0000000-0000-0000-0000-000000000001', 'PVC Pipes', 'PVC પાઇપ', 'pvc-pipes', 1, true),
  ('c0000000-0000-0000-0001-000000000002', 'c0000000-0000-0000-0000-000000000001', 'CPVC Pipes', 'CPVC પાઇપ', 'cpvc-pipes', 2, true),
  ('c0000000-0000-0000-0001-000000000003', 'c0000000-0000-0000-0000-000000000001', 'UPVC Pipes', 'UPVC પાઇપ', 'upvc-pipes', 3, true),
  ('c0000000-0000-0000-0001-000000000004', 'c0000000-0000-0000-0000-000000000001', 'HDPE Pipes', 'HDPE પાઇપ', 'hdpe-pipes', 4, true),
  ('c0000000-0000-0000-0001-000000000005', 'c0000000-0000-0000-0000-000000000001', 'PPR Pipes', 'PPR પાઇપ', 'ppr-pipes', 5, true),
  ('c0000000-0000-0000-0001-000000000006', 'c0000000-0000-0000-0000-000000000001', 'GI Pipes', 'GI પાઇપ', 'gi-pipes', 6, true),
  -- Fittings subcategories
  ('c0000000-0000-0000-0002-000000000001', 'c0000000-0000-0000-0000-000000000002', 'Elbows', 'કોણ', 'elbows', 1, true),
  ('c0000000-0000-0000-0002-000000000002', 'c0000000-0000-0000-0000-000000000002', 'Tees', 'ટી', 'tees', 2, true),
  ('c0000000-0000-0000-0002-000000000003', 'c0000000-0000-0000-0000-000000000002', 'Reducers', 'રિડ્યુસર', 'reducers', 3, true),
  ('c0000000-0000-0000-0002-000000000004', 'c0000000-0000-0000-0000-000000000002', 'Sockets & Couplings', 'સોકેટ', 'sockets', 4, true),
  ('c0000000-0000-0000-0002-000000000005', 'c0000000-0000-0000-0000-000000000002', 'Unions', 'યુનિયન', 'unions', 5, true),
  ('c0000000-0000-0000-0002-000000000006', 'c0000000-0000-0000-0000-000000000002', 'Bends', 'વળાંક', 'bends', 6, true),
  -- Valves subcategories
  ('c0000000-0000-0000-0003-000000000001', 'c0000000-0000-0000-0000-000000000003', 'Ball Valves', 'બોલ વાલ્વ', 'ball-valves', 1, true),
  ('c0000000-0000-0000-0003-000000000002', 'c0000000-0000-0000-0000-000000000003', 'Gate Valves', 'ગેટ વાલ્વ', 'gate-valves', 2, true),
  ('c0000000-0000-0000-0003-000000000003', 'c0000000-0000-0000-0000-000000000003', 'Check Valves', 'ચેક વાલ્વ', 'check-valves', 3, true),
  ('c0000000-0000-0000-0003-000000000004', 'c0000000-0000-0000-0000-000000000003', 'Butterfly Valves', 'બટરફ્લાય વાલ્વ', 'butterfly-valves', 4, true),
  ('c0000000-0000-0000-0003-000000000005', 'c0000000-0000-0000-0000-000000000003', 'Pressure Reducing Valves', 'પ્રેશર વાલ્વ', 'pressure-valves', 5, true),
  -- Sanitary Ware subcategories
  ('c0000000-0000-0000-0004-000000000001', 'c0000000-0000-0000-0000-000000000004', 'Wash Basins', 'વોશ બેસિન', 'wash-basins', 1, true),
  ('c0000000-0000-0000-0004-000000000002', 'c0000000-0000-0000-0000-000000000004', 'Toilets / EWC', 'ટોઇલેટ', 'toilets-ewc', 2, true),
  ('c0000000-0000-0000-0004-000000000003', 'c0000000-0000-0000-0000-000000000004', 'Urinals', 'યુરિનલ', 'urinals', 3, true),
  ('c0000000-0000-0000-0004-000000000004', 'c0000000-0000-0000-0000-000000000004', 'Seat Covers', 'સીટ કવર', 'seat-covers', 4, true),
  -- Bathroom Fixtures subcategories
  ('c0000000-0000-0000-0005-000000000001', 'c0000000-0000-0000-0000-000000000005', 'Faucets & Taps', 'ફોસેટ', 'faucets', 1, true),
  ('c0000000-0000-0000-0005-000000000002', 'c0000000-0000-0000-0000-000000000005', 'Showers', 'શાવર', 'showers', 2, true),
  ('c0000000-0000-0000-0005-000000000003', 'c0000000-0000-0000-0000-000000000005', 'Mixers', 'મિક્સર', 'mixers', 3, true),
  ('c0000000-0000-0000-0005-000000000004', 'c0000000-0000-0000-0000-000000000005', 'Bathroom Accessories', 'બાથરૂમ એક્સેસરીઝ', 'accessories', 4, true),
  -- Plumbing Accessories subcategories
  ('c0000000-0000-0000-0006-000000000001', 'c0000000-0000-0000-0000-000000000006', 'Water Tanks', 'વોટર ટેંક', 'water-tanks', 1, true),
  ('c0000000-0000-0000-0006-000000000002', 'c0000000-0000-0000-0000-000000000006', 'Adhesives & Sealants', 'એડહેસિવ', 'adhesives', 2, true),
  ('c0000000-0000-0000-0006-000000000003', 'c0000000-0000-0000-0000-000000000006', 'Tools & Tape', 'ટૂલ્સ', 'tools', 3, true)
ON CONFLICT (slug) DO NOTHING;

-- Brands (fixed UUIDs)
INSERT INTO brands (id, name, slug, is_active) VALUES
  ('b0000000-0000-0000-0000-000000000001', 'Supreme', 'supreme', true),
  ('b0000000-0000-0000-0000-000000000002', 'Finolex', 'finolex', true),
  ('b0000000-0000-0000-0000-000000000003', 'Astral', 'astral', true),
  ('b0000000-0000-0000-0000-000000000004', 'Prince', 'prince', true),
  ('b0000000-0000-0000-0000-000000000005', 'Jindal', 'jindal', true),
  ('b0000000-0000-0000-0000-000000000006', 'Jaquar', 'jaquar', true),
  ('b0000000-0000-0000-0000-000000000007', 'Hindware', 'hindware', true),
  ('b0000000-0000-0000-0000-000000000008', 'Cera', 'cera', true),
  ('b0000000-0000-0000-0000-000000000009', 'Parryware', 'parryware', true),
  ('b0000000-0000-0000-0000-000000000010', 'Sintex', 'sirocco', true)
ON CONFLICT (slug) DO NOTHING;
