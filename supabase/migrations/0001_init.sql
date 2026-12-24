-- LOTUS ONLINE SERVICES: initial schema (PostgreSQL / Supabase)
create extension if not exists "pgcrypto";

-- ---------- helpers ----------
create or replace function set_updated_at() returns trigger as $$
begin new.updated_at = now(); return new; end; $$ language plpgsql;

-- ---------- admin users (linked to Supabase auth.users) ----------
create type admin_role as enum ('owner','editor');
create table admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role admin_role not null default 'editor',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function is_admin() returns boolean as $$
  select exists (select 1 from admin_users where id = auth.uid() and is_active);
$$ language sql stable security definer;

create or replace function is_owner() returns boolean as $$
  select exists (select 1 from admin_users where id = auth.uid() and is_active and role='owner');
$$ language sql stable security definer;

-- ---------- services ----------
create table service_categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_en text not null,
  name_hi text,
  icon text,
  sort_order int not null default 0
);

create table services (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references service_categories(id) on delete set null,
  slug text unique not null,
  title_en text not null,
  title_hi text,
  summary_en text,
  summary_hi text,
  details_en text,
  details_hi text,
  icon text,
  image_url text,
  price_text text,               -- shown ONLY if owner enters it
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_services_upd before update on services for each row execute function set_updated_at();

-- ---------- content categories ----------
create table content_categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_en text not null,
  name_hi text,
  kind text not null check (kind in ('scheme','vacancy','admission','scholarship','result','exam','business','announcement','article')),
  sort_order int not null default 0
);

-- ---------- unified updates table ----------
-- One table for all information types keeps search, admin UI and SEO simple.
create type content_kind as enum ('scheme','vacancy','admission','scholarship','result','exam','admit_card','form','tender','business','announcement','article');
create type publish_status as enum ('draft','scheduled','published','unpublished');
create type origin_type as enum ('manual','imported');
create type govt_level as enum ('central','state','other');

create table updates (
  id uuid primary key default gen_random_uuid(),
  kind content_kind not null,
  slug text not null,
  title text not null,
  title_hi text,
  category_id uuid references content_categories(id) on delete set null,
  department text,
  govt_level govt_level not null default 'state',
  short_description text,
  detailed_description text,
  eligibility text,
  benefits text,
  required_documents text,
  how_to_apply text,
  important_dates jsonb not null default '[]',   -- [{label, date}]
  start_date date,
  last_date date,
  location text,
  total_posts text,
  qualification text,
  age_limit text,
  application_fee text,
  selection_process text,
  salary text,
  application_link text,
  official_link text,
  source_url text,
  image_url text,
  pdf_url text,
  last_verified_at date,
  publish_at timestamptz,
  expires_at timestamptz,
  status publish_status not null default 'draft',
  origin origin_type not null default 'manual',
  import_log_id uuid,
  is_featured boolean not null default false,
  view_count int not null default 0,
  created_by uuid references admin_users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search tsvector generated always as (
    to_tsvector('simple', coalesce(title,'')||' '||coalesce(title_hi,'')||' '||coalesce(department,'')||' '||coalesce(short_description,''))
  ) stored,
  unique (kind, slug)
);
create index updates_kind_status_idx on updates (kind, status, publish_at desc);
create index updates_last_date_idx on updates (last_date);
create index updates_search_idx on updates using gin (search);
create trigger trg_updates_upd before update on updates for each row execute function set_updated_at();

-- Public view: only live, verified-by-owner content. Scheduled items go live automatically.
create or replace view public_updates as
select * from updates
where status in ('published','scheduled')
  and (publish_at is null or publish_at <= now())
  and (expires_at is null or expires_at > now() - interval '30 days');

-- ---------- banners ----------
create table banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  image_url text,
  cta_label text,
  cta_url text,
  starts_on date,
  ends_on date,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- enquiries ----------
create type enquiry_status as enum ('new','contacted','in_progress','completed','cancelled');
create table enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  mobile text not null check (mobile ~ '^[6-9][0-9]{9}$'),
  email text,
  service_id uuid references services(id) on delete set null,
  service_label text,
  message text check (char_length(message) <= 1000),
  status enquiry_status not null default 'new',
  notes text,
  created_at timestamptz not null default now()
);
create index enquiries_status_idx on enquiries (status, created_at desc);

-- ---------- website settings (single row key/value) ----------
create table site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------- uploads ----------
create table uploaded_files (
  id uuid primary key default gen_random_uuid(),
  bucket text not null,
  path text not null,
  mime_type text not null,
  size_bytes int not null,
  uploaded_by uuid references admin_users(id),
  created_at timestamptz not null default now()
);

-- ---------- external sources & import logs ----------
create table external_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  base_url text not null,
  source_type text not null check (source_type in ('rss','api','manual_link')),
  endpoint text,
  terms_checked boolean not null default false,  -- must be true before enabling
  is_enabled boolean not null default false,
  default_kind content_kind,
  last_run_at timestamptz,
  created_at timestamptz not null default now()
);

create table import_logs (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references external_sources(id) on delete cascade,
  external_id text,
  source_url text not null,
  raw_title text,
  raw_payload jsonb,
  review_status text not null default 'pending' check (review_status in ('pending','approved','rejected')),
  update_id uuid references updates(id) on delete set null,
  fetched_at timestamptz not null default now(),
  unique (source_id, external_id)
);

-- ---------- audit log ----------
create table audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references admin_users(id),
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb,
  ip text,
  created_at timestamptz not null default now()
);

-- ---------- Row Level Security ----------
alter table admin_users enable row level security;
alter table service_categories enable row level security;
alter table services enable row level security;
alter table content_categories enable row level security;
alter table updates enable row level security;
alter table banners enable row level security;
alter table enquiries enable row level security;
alter table site_settings enable row level security;
alter table uploaded_files enable row level security;
alter table external_sources enable row level security;
alter table import_logs enable row level security;
alter table audit_logs enable row level security;

-- public read
create policy pub_read_cat on service_categories for select using (true);
create policy pub_read_ccat on content_categories for select using (true);
create policy pub_read_services on services for select using (is_active);
create policy pub_read_updates on updates for select using (
  status in ('published','scheduled') and (publish_at is null or publish_at <= now()));
create policy pub_read_banners on banners for select using (
  is_active and (starts_on is null or starts_on <= current_date) and (ends_on is null or ends_on >= current_date));
create policy pub_read_settings on site_settings for select using (true);

-- visitors may create an enquiry but never read one
create policy pub_insert_enquiry on enquiries for insert with check (true);

-- admins: full access to content tables
create policy adm_all_cat on service_categories for all using (is_admin()) with check (is_admin());
create policy adm_all_ccat on content_categories for all using (is_admin()) with check (is_admin());
create policy adm_all_services on services for all using (is_admin()) with check (is_admin());
create policy adm_all_updates on updates for all using (is_admin()) with check (is_admin());
create policy adm_all_banners on banners for all using (is_admin()) with check (is_admin());
create policy adm_all_enq on enquiries for all using (is_admin()) with check (is_admin());
create policy adm_all_settings on site_settings for all using (is_admin()) with check (is_admin());
create policy adm_all_files on uploaded_files for all using (is_admin()) with check (is_admin());
create policy adm_all_sources on external_sources for all using (is_owner()) with check (is_owner());
create policy adm_all_imports on import_logs for all using (is_admin()) with check (is_admin());
create policy adm_read_audit on audit_logs for select using (is_admin());
create policy adm_insert_audit on audit_logs for insert with check (is_admin());
create policy adm_read_users on admin_users for select using (is_admin());
create policy owner_manage_users on admin_users for all using (is_owner()) with check (is_owner());

-- ---------- storage buckets ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
 ('images','images', true, 3145728, array['image/jpeg','image/png','image/webp']),
 ('documents','documents', true, 10485760, array['application/pdf'])
on conflict (id) do nothing;

create policy storage_public_read on storage.objects for select using (bucket_id in ('images','documents'));
create policy storage_admin_write on storage.objects for insert with check (bucket_id in ('images','documents') and is_admin());
create policy storage_admin_delete on storage.objects for delete using (bucket_id in ('images','documents') and is_admin());
