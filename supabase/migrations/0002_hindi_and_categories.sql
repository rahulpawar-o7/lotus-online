-- LOTUS ONLINE SERVICES: 0002 - full Hindi content columns & expanded content_categories kinds

-- 1. Add Hindi columns to updates so full pages can be published in Hindi too.
alter table updates
  add column if not exists department_hi text,
  add column if not exists short_description_hi text,
  add column if not exists detailed_description_hi text,
  add column if not exists eligibility_hi text,
  add column if not exists benefits_hi text,
  add column if not exists required_documents_hi text,
  add column if not exists how_to_apply_hi text,
  add column if not exists location_hi text,
  add column if not exists qualification_hi text,
  add column if not exists age_limit_hi text,
  add column if not exists application_fee_hi text,
  add column if not exists selection_process_hi text,
  add column if not exists salary_hi text;

-- 2. Recreate public_updates view so SELECT * includes all newly added columns.
create or replace view public_updates as
select * from updates
where status in ('published','scheduled')
  and (publish_at is null or publish_at <= now())
  and (expires_at is null or expires_at > now() - interval '30 days');

-- 3. Allow admit_card, form and tender in content_categories.kind (matching content_kind enum).
alter table content_categories drop constraint if exists content_categories_kind_check;
alter table content_categories
  add constraint content_categories_kind_check
  check (kind in ('scheme','vacancy','admission','scholarship','result','exam','admit_card','form','tender','business','announcement','article'));

-- 4. Index for Hindi/department search speed on updates.
create index if not exists updates_kind_last_date_idx on updates (kind, last_date);
create index if not exists audit_logs_created_at_idx on audit_logs (created_at desc);
