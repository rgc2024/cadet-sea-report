-- Cadet Sea Report — seed data. Run AFTER 0001 and 0002.
-- Seeds the vessel catalog (companies + ships), a few allowed email domains,
-- and the inactive monetization slots. NO reviews are seeded — reviews only
-- come from real submissions. Safe to re-run (idempotent via fixed ids / imo).

-- Companies -----------------------------------------------------------------
insert into companies (id, name, company_type, website, claimed_status, created_at) values
  ('00000000-0000-0000-0000-0000000000c1', 'Horizon Maritime Lines', 'Container operator', 'https://example.com/horizon', 'unclaimed', '2025-01-10T00:00:00Z'),
  ('00000000-0000-0000-0000-0000000000c2', 'Meridian Tankers', 'Tanker operator', 'https://example.com/meridian', 'unclaimed', '2025-01-12T00:00:00Z'),
  ('00000000-0000-0000-0000-0000000000c3', 'Polaris Offshore', 'Offshore support', 'https://example.com/polaris', 'pending', '2025-02-01T00:00:00Z'),
  ('00000000-0000-0000-0000-0000000000c4', 'Anchor State Academy Fleet', 'Training fleet', null, 'unclaimed', '2025-02-15T00:00:00Z')
on conflict (id) do nothing;

-- Ships ---------------------------------------------------------------------
insert into ships (id, imo_number, name, mmsi, call_sign, flag, ship_type, year_built, gross_tonnage, deadweight, length, beam, owner_manager, operator, class_society, company_id, data_source, data_last_updated, created_at) values
  ('00000000-0000-0000-0000-0000000000a1', '9123456', 'MV Northern Aurora', '366998001', 'WABC', 'United States', 'Container Ship', 2014, 74000, 82000, 300, 40, 'Horizon Maritime Lines', 'Horizon Maritime Lines', 'ABS', '00000000-0000-0000-0000-0000000000c1', 'mock', '2025-03-01T00:00:00Z', '2025-01-10T00:00:00Z'),
  ('00000000-0000-0000-0000-0000000000a2', '9234567', 'MT Meridian Spirit', '538007123', 'V7AB2', 'Marshall Islands', 'Crude Oil Tanker', 2010, 81000, 159000, 274, 48, 'Meridian Tankers', 'Meridian Tankers', 'DNV', '00000000-0000-0000-0000-0000000000c2', 'mock', '2025-03-02T00:00:00Z', '2025-01-12T00:00:00Z'),
  ('00000000-0000-0000-0000-0000000000a3', '9345678', 'PSV Polaris Guardian', '257012345', 'LADP', 'Norway', 'Platform Supply Vessel', 2018, 4200, 4800, 88, 19, 'Polaris Offshore', 'Polaris Offshore', 'DNV', '00000000-0000-0000-0000-0000000000c3', 'mock', '2025-03-05T00:00:00Z', '2025-02-01T00:00:00Z'),
  ('00000000-0000-0000-0000-0000000000a4', '9456789', 'TS State Pride', '366998777', 'WTSP', 'United States', 'Training Ship', 2023, 28000, 9000, 160, 26, 'Anchor State Academy Fleet', 'Anchor State Academy Fleet', 'ABS', '00000000-0000-0000-0000-0000000000c4', 'mock', '2025-03-06T00:00:00Z', '2025-02-15T00:00:00Z'),
  ('00000000-0000-0000-0000-0000000000a5', '9567890', 'MV Horizon Voyager', '366998002', 'WHVG', 'United States', 'Container Ship', 2008, 65000, 72000, 280, 38, 'Horizon Maritime Lines', 'Horizon Maritime Lines', 'ABS', '00000000-0000-0000-0000-0000000000c1', 'mock', '2025-03-07T00:00:00Z', '2025-01-20T00:00:00Z'),
  ('00000000-0000-0000-0000-0000000000a6', '9678901', 'MT Meridian Dawn', '538007124', 'V7AB3', 'Marshall Islands', 'Product Tanker', 2016, 29000, 50000, 183, 32, 'Meridian Tankers', 'Meridian Tankers', 'LR', '00000000-0000-0000-0000-0000000000c2', 'mock', '2025-03-08T00:00:00Z', '2025-01-25T00:00:00Z')
on conflict (imo_number) do nothing;

-- Allowed email domains -----------------------------------------------------
-- Domains here auto-grant cadet access on email confirmation. Replace/extend
-- with your real maritime academy domains.
insert into allowed_email_domains (domain, reviewer_type, is_active, note) values
  ('usmma.edu', 'cadet', true, 'US Merchant Marine Academy'),
  ('anchorstate.edu', 'cadet', true, 'Example state maritime academy'),
  ('cadetseareport-demo.test', 'cadet', true, 'Reserved for automated end-to-end testing')
on conflict (domain) do nothing;

-- Monetization slots (inactive placeholders) --------------------------------
insert into monetization_slots (slot_name, slot_type, page_location, is_active, notes, created_at) values
  ('Homepage Top Banner', 'ad_banner', 'home', false, 'Reserved for future sponsor banner. Inactive in MVP.', '2025-01-01T00:00:00Z'),
  ('Ship Profile Sidebar', 'sponsored_jobs', 'ship_profile', false, 'Reserved for future sponsored maritime job listings.', '2025-01-01T00:00:00Z'),
  ('Premium Company Analytics', 'premium_analytics', 'company_profile', false, 'Reserved for future premium company analytics.', '2025-01-01T00:00:00Z')
on conflict do nothing;
