-- Vessel catalog: MARAD fleet fields, ship requests (missing/foreign-flag
-- vessels), and support for ships without a known IMO number.

-- Ships: MARAD fleet-report fields --------------------------------------------
alter table ships
  add column if not exists document_of_compliance_holder text,
  add column if not exists build_location text,
  add column if not exists msp boolean,
  add column if not exists tsp boolean,
  add column if not exists visa boolean,
  add column if not exists vta boolean,
  add column if not exists msc_charter boolean,
  add column if not exists jones_act_eligible boolean,
  add column if not exists militarily_useful boolean,
  add column if not exists source_file_name text,
  add column if not exists imported_at timestamptz;

-- Allow ships without a known IMO number (cadet-requested / foreign-flag
-- vessels). Uniqueness is still enforced when an IMO is present.
alter table ships alter column imo_number drop not null;
alter table ships drop constraint if exists ships_imo_number_key;
create unique index if not exists idx_ships_imo_unique
  on ships (imo_number) where imo_number is not null;

-- Fallback duplicate check when no IMO: name + operator + flag.
create unique index if not exists idx_ships_name_operator_flag_unique
  on ships (upper(name), coalesce(upper(operator), ''), coalesce(upper(flag), ''))
  where imo_number is null;

create index if not exists idx_ships_data_source on ships (data_source);
create index if not exists idx_ships_name on ships (upper(name));

-- Ship requests: cadet-submitted missing/foreign-flag vessels ------------------
create table if not exists ship_requests (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid references profiles(user_id) on delete set null,
  ship_id        uuid references ships(id) on delete set null, -- hidden pending ship record
  review_id      uuid references reviews(id) on delete set null,
  vessel_name    text not null,
  imo_number     text,
  flag_country   text,
  operator       text,
  ship_type      text,
  year_sailed    int,
  cadet_school   text,
  notes          text not null default '',
  status         text not null default 'pending'
                 check (status in ('pending','approved','rejected')),
  admin_notes    text not null default '',
  created_at     timestamptz not null default now()
);

create index if not exists idx_ship_requests_status on ship_requests (status);

alter table ship_requests enable row level security;
create policy "users read own ship requests" on ship_requests
  for select using (auth.uid() = user_id);
