-- Cadet Sea Report — documents, pay summaries, and allowed email domains.
-- Run AFTER 0001_init.sql. Adds: student/company email-domain allow-list,
-- private document uploads, admin-entered structured pay summaries, and a
-- private Storage bucket for uploaded documents.

-- Allowed email domains -----------------------------------------------------
-- When a user confirms an email whose domain is listed and active, they are
-- automatically granted the given reviewer type (cadet access by default).
create table if not exists allowed_email_domains (
  id            uuid primary key default gen_random_uuid(),
  domain        text unique not null,
  reviewer_type text not null default 'cadet',
  is_active     boolean not null default true,
  note          text,
  created_at    timestamptz not null default now()
);

-- Document uploads ----------------------------------------------------------
-- Metadata for files stored in the private `document_uploads` Storage bucket.
-- The raw file is NEVER public; admins view it via short-lived signed URLs.
create table if not exists document_uploads (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references profiles(user_id) on delete cascade,
  ship_id           uuid references ships(id) on delete set null,
  company_id        uuid references companies(id) on delete set null,
  storage_path      text not null,
  original_filename text not null,
  content_type      text not null default 'application/octet-stream',
  document_type     text not null default 'other',
  status            text not null default 'pending'
                    check (status in ('pending','approved','rejected','needs_redaction')),
  admin_notes       text not null default '',
  created_at        timestamptz not null default now()
);

-- Pay summaries -------------------------------------------------------------
-- Structured, admin-verified pay data extracted from an uploaded document.
-- Only rows with is_published = true are shown on public/cadet pages.
create table if not exists pay_summaries (
  id                 uuid primary key default gen_random_uuid(),
  document_id        uuid references document_uploads(id) on delete set null,
  ship_id            uuid not null references ships(id) on delete cascade,
  company_id         uuid references companies(id) on delete set null,
  role_label         text not null default '',
  reviewer_type      text not null default 'cadet',
  sailing_year       int,
  currency           text not null default 'USD',
  daily_pay_rate     numeric,
  monthly_pay_rate   numeric,
  overtime_available boolean not null default false,
  notes              text not null default '',
  is_published       boolean not null default false,
  created_at         timestamptz not null default now()
);

create index if not exists idx_document_uploads_status on document_uploads(status);
create index if not exists idx_document_uploads_user on document_uploads(user_id);
create index if not exists idx_pay_summaries_ship on pay_summaries(ship_id);
create index if not exists idx_pay_summaries_published on pay_summaries(is_published);

-- Row Level Security --------------------------------------------------------
-- These tables are accessed server-side via the service-role key (which bypasses
-- RLS). RLS is enabled so that the public anon key can never read private data.
alter table allowed_email_domains enable row level security;
alter table document_uploads enable row level security;
alter table pay_summaries enable row level security;

-- The only public read allowed here is published pay summaries.
drop policy if exists "public read published pay summaries" on pay_summaries;
create policy "public read published pay summaries" on pay_summaries
  for select using (is_published = true);

-- Private Storage bucket for uploaded documents -----------------------------
insert into storage.buckets (id, name, public)
values ('document_uploads', 'document_uploads', false)
on conflict (id) do nothing;

-- No public policies are added on storage.objects for this bucket, so anon and
-- authenticated keys cannot read it. Uploads and signed URLs are handled
-- server-side with the service-role key, which bypasses RLS.
