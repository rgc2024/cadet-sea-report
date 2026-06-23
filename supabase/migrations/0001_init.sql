-- Cadet Sea Report — initial Supabase schema
-- Run this in the Supabase SQL editor (Project → SQL Editor → New query) when
-- you are ready to move from the built-in mock data to a real database.
-- The columns mirror the TypeScript types in src/lib/types.ts.

-- Extensions ----------------------------------------------------------------
create extension if not exists "pgcrypto";

-- Companies -----------------------------------------------------------------
create table if not exists companies (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  company_type  text,
  website       text,
  notes         text,
  claimed_status text not null default 'unclaimed'
                 check (claimed_status in ('unclaimed','pending','claimed')),
  created_at    timestamptz not null default now()
);

-- Ships ---------------------------------------------------------------------
create table if not exists ships (
  id                uuid primary key default gen_random_uuid(),
  imo_number        text unique not null,
  name              text not null,
  mmsi              text,
  call_sign         text,
  flag              text,
  ship_type         text,
  year_built        int,
  gross_tonnage     numeric,
  deadweight        numeric,
  length            numeric,
  beam              numeric,
  owner_manager     text,
  operator          text,
  class_society     text,
  company_id        uuid references companies(id) on delete set null,
  data_source       text not null default 'user_suggested',
  data_last_updated timestamptz not null default now(),
  created_at        timestamptz not null default now()
);

-- Profiles (1:1 with auth.users) -------------------------------------------
create table if not exists profiles (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null unique references auth.users(id) on delete cascade,
  email               text not null,
  display_type        text not null default 'cadet',
  verified_status     text not null default 'unverified'
                      check (verified_status in ('unverified','pending','verified','rejected')),
  verification_method text,
  is_admin            boolean not null default false,
  is_company_rep      boolean not null default false,
  created_at          timestamptz not null default now()
);

-- Reviews -------------------------------------------------------------------
create table if not exists reviews (
  id                          uuid primary key default gen_random_uuid(),
  ship_id                     uuid not null references ships(id) on delete cascade,
  company_id                  uuid references companies(id) on delete set null,
  user_id                     uuid references profiles(user_id) on delete set null,
  reviewer_type               text not null,
  public_role_label           text not null,
  department                  text not null,
  role                        text not null,
  sailing_season              text not null,
  sailing_year                int not null,
  daily_pay_rate              numeric,
  currency                    text not null default 'USD',
  overtime_available          boolean not null default false,
  ammo_pay                    boolean not null default false,
  restriction_port_pay        boolean not null default false,
  hazard_pay                  boolean not null default false,
  bonus_pay                   boolean not null default false,
  travel_reimbursed           boolean not null default false,
  vaccine_or_medical_reimbursed boolean not null default false,
  pay_explained_clearly       boolean not null default false,
  pay_matched_expectations    boolean not null default false,
  pay_accuracy_rating         int not null,
  training_quality_rating     int not null,
  safety_culture_rating       int not null,
  workload_fatigue_rating     int not null,
  food_rating                 int not null,
  berthing_rating             int not null,
  internet_rating             int not null,
  port_time_rating            int not null,
  professionalism_rating      int not null,
  overall_rating              int not null,
  would_recommend             text not null,
  review_text                 text not null default '',
  moderation_status           text not null default 'pending'
                              check (moderation_status in ('pending','approved','rejected','needs_review')),
  auto_flagged                boolean not null default false,
  flag_reasons                text[] not null default '{}',
  admin_notes                 text not null default '',
  created_at                  timestamptz not null default now()
);

-- Verification requests -----------------------------------------------------
create table if not exists verification_requests (
  id                     uuid primary key default gen_random_uuid(),
  user_id                uuid not null references profiles(user_id) on delete cascade,
  verification_type      text not null,
  country                text not null default 'us' check (country in ('us','non_us')),
  credential_type        text,
  credential_hash        text,        -- never store raw credential numbers
  credential_redacted    text,        -- e.g. ••••1234
  school_email_domain    text,
  company_email_domain   text,
  document_upload_status text not null default 'none'
                         check (document_upload_status in ('none','uploaded','placeholder')),
  admin_status           text not null default 'pending'
                         check (admin_status in ('unverified','pending','verified','rejected')),
  admin_notes            text not null default '',
  created_at             timestamptz not null default now()
);

-- Monetization slots --------------------------------------------------------
create table if not exists monetization_slots (
  id            uuid primary key default gen_random_uuid(),
  slot_name     text not null,
  slot_type     text not null,
  page_location text not null,
  is_active     boolean not null default false,
  notes         text,
  created_at    timestamptz not null default now()
);

-- Company claims ------------------------------------------------------------
create table if not exists company_claims (
  id           uuid primary key default gen_random_uuid(),
  company_id   uuid not null references companies(id) on delete cascade,
  user_id      uuid not null references profiles(user_id) on delete cascade,
  claim_status text not null default 'pending'
               check (claim_status in ('pending','approved','rejected')),
  proof_method text,
  admin_notes  text not null default '',
  created_at   timestamptz not null default now()
);

-- Helpful indexes -----------------------------------------------------------
create index if not exists idx_reviews_ship on reviews(ship_id);
create index if not exists idx_reviews_company on reviews(company_id);
create index if not exists idx_reviews_status on reviews(moderation_status);
create index if not exists idx_ships_company on ships(company_id);

-- Row Level Security --------------------------------------------------------
-- Enable RLS; only approved reviews are publicly readable, ships/companies are
-- public, and verification data is private. Tighten these to your needs.
alter table ships enable row level security;
alter table companies enable row level security;
alter table reviews enable row level security;
alter table profiles enable row level security;
alter table verification_requests enable row level security;

create policy "public read ships" on ships for select using (true);
create policy "public read companies" on companies for select using (true);
create policy "public read approved reviews" on reviews
  for select using (moderation_status = 'approved');
create policy "users read own profile" on profiles
  for select using (auth.uid() = user_id);
create policy "users insert own profile" on profiles
  for insert with check (auth.uid() = user_id);
create policy "users manage own verification" on verification_requests
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
