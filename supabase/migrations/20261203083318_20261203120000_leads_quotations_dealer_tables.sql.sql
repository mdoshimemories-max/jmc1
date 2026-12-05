/*
# Leads, quotations, dealer applications tables (part 1 of 2)

1. Plain-English summary
   Creates the storage tables behind the public forms: contact/bulk
   enquiries, quote requests with line items and revision history, and
   dealer applications. Each gets an auto-generated reference number
   (JMC-E-YYYY-NNNN, JMC-Q-YYYY-NNNN, JMC-D-YYYY-NNNN).

2. New Tables
   - `enquiries` — contact/bulk enquiries: reference_no, source, name,
     mobile, email, subject, message, preferred_contact, status
     (new/contacted/quoted/won/lost), assigned_to, follow_up_date,
     lost_reason, created_at.
   - `enquiry_notes` — internal notes on an enquiry.
   - `quotations` — quote submissions: reference_no, user_id (nullable —
     guests can submit), customer/company fields, project fields, status
     (submitted/under_review/quoted/accepted/rejected/revision_requested/
     converted), assigned_to, valid_until, discount, delivery_charge,
     terms, total, boq_file_path, created_at.
   - `quotation_items` — line items with name/sku snapshots so history
     survives product changes.
   - `quotation_revisions` — version snapshots (jsonb) of a quotation.
   - `dealer_applications` — reference_no, business fields, status
     (submitted/under_review/approved/rejected), notes, document_paths.

3. Security (part 2 adds the submit/lookup helper functions)
   - RLS enabled on every new table.
   - Public INSERT (anon + authenticated) on enquiries, quotations (+items)
     and dealer_applications because the forms accept guests; SELECT and
     UPDATE for admins only (or the owning customer for quotations).
   - enquiry_notes and quotation_revisions are admin-only.
   - Storage buckets created in part 2.

4. Notes
   - Reference numbers use per-table sequences with the year computed at
     insert time, so they read JMC-Q-2026-0001 and stay unique forever.
*/

create sequence if not exists enquiry_ref_seq;
create sequence if not exists quotation_ref_seq;
create sequence if not exists dealer_ref_seq;

create table if not exists enquiries (
  id uuid primary key default gen_random_uuid(),
  reference_no text unique not null default 'JMC-E-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('enquiry_ref_seq')::text, 4, '0'),
  source text not null default 'contact',
  name text not null,
  mobile text,
  email text,
  subject text,
  message text,
  preferred_contact text not null default 'email',
  status text not null default 'new' check (status in ('new','contacted','quoted','won','lost')),
  assigned_to uuid references profiles(id) on delete set null,
  follow_up_date date,
  lost_reason text,
  created_at timestamptz not null default now()
);

create table if not exists enquiry_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references enquiries(id) on delete cascade,
  author_id uuid references profiles(id) on delete set null,
  note text not null,
  created_at timestamptz not null default now()
);

create table if not exists quotations (
  id uuid primary key default gen_random_uuid(),
  reference_no text unique not null default 'JMC-Q-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('quotation_ref_seq')::text, 4, '0'),
  user_id uuid references profiles(id) on delete set null default auth.uid(),
  customer_name text not null,
  mobile text not null,
  email text,
  company text,
  gstin text,
  project_name text,
  project_location text,
  required_date date,
  instructions text,
  status text not null default 'submitted' check (status in ('submitted','under_review','quoted','accepted','rejected','revision_requested','converted')),
  assigned_to uuid references profiles(id) on delete set null,
  valid_until date,
  discount numeric(12,2) not null default 0,
  delivery_charge numeric(12,2) not null default 0,
  terms text,
  total numeric(12,2) not null default 0,
  boq_file_path text,
  created_at timestamptz not null default now()
);

create table if not exists quotation_items (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references quotations(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  variant_id uuid,
  name_snapshot text not null,
  sku_snapshot text,
  qty integer not null default 1 check (qty > 0),
  unit_price numeric(12,2) not null default 0,
  gst_rate numeric(5,2) not null default 0,
  line_total numeric(12,2) not null default 0
);

create index if not exists quotation_items_quotation_idx on quotation_items(quotation_id);
create index if not exists quotations_user_idx on quotations(user_id);
create index if not exists quotations_mobile_idx on quotations(mobile);
create index if not exists enquiries_status_idx on enquiries(status);

create table if not exists quotation_revisions (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references quotations(id) on delete cascade,
  version integer not null default 1,
  snapshot jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists dealer_applications (
  id uuid primary key default gen_random_uuid(),
  reference_no text unique not null default 'JMC-D-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('dealer_ref_seq')::text, 4, '0'),
  business_name text not null,
  contact_person text not null,
  mobile text not null,
  email text,
  gstin text,
  address text,
  business_type text,
  expected_volume text,
  status text not null default 'submitted' check (status in ('submitted','under_review','approved','rejected')),
  notes text,
  document_paths jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- ============ RLS ============

alter table enquiries enable row level security;
alter table enquiry_notes enable row level security;
alter table quotations enable row level security;
alter table quotation_items enable row level security;
alter table quotation_revisions enable row level security;
alter table dealer_applications enable row level security;

-- grants: public forms are insert-only for anon; admins manage everything.
grant insert on enquiries to anon, authenticated;
grant select, update, delete on enquiries to authenticated;

grant select, insert, update, delete on enquiry_notes to authenticated;

grant insert on quotations to anon, authenticated;
grant select, update, delete on quotations to authenticated;
grant select on quotation_items to authenticated;

grant select, insert, update, delete on quotation_revisions to authenticated;

grant insert on dealer_applications to anon, authenticated;
grant select, update, delete on dealer_applications to authenticated;

-- enquiries: public submit, admin manage
drop policy if exists "enquiries_public_insert" on enquiries;
create policy "enquiries_public_insert" on enquiries for insert
to anon, authenticated with check (true);

drop policy if exists "enquiries_admin_read" on enquiries;
create policy "enquiries_admin_read" on enquiries for select
to authenticated using (is_admin());

drop policy if exists "enquiries_admin_update" on enquiries;
create policy "enquiries_admin_update" on enquiries for update
to authenticated using (is_admin()) with check (is_admin());

drop policy if exists "enquiries_admin_delete" on enquiries;
create policy "enquiries_admin_delete" on enquiries for delete
to authenticated using (is_admin());

-- enquiry_notes: admin only
drop policy if exists "enquiry_notes_admin_read" on enquiry_notes;
create policy "enquiry_notes_admin_read" on enquiry_notes for select
to authenticated using (is_admin());

drop policy if exists "enquiry_notes_admin_insert" on enquiry_notes;
create policy "enquiry_notes_admin_insert" on enquiry_notes for insert
to authenticated with check (is_admin());

drop policy if exists "enquiry_notes_admin_update" on enquiry_notes;
create policy "enquiry_notes_admin_update" on enquiry_notes for update
to authenticated using (is_admin()) with check (is_admin());

drop policy if exists "enquiry_notes_admin_delete" on enquiry_notes;
create policy "enquiry_notes_admin_delete" on enquiry_notes for delete
to authenticated using (is_admin());

-- quotations: public submit; owner or admin read; admin update
drop policy if exists "quotations_public_insert" on quotations;
create policy "quotations_public_insert" on quotations for insert
to anon, authenticated with check (user_id is null or user_id = auth.uid());

drop policy if exists "quotations_select_own_or_admin" on quotations;
create policy "quotations_select_own_or_admin" on quotations for select
to authenticated using (user_id = auth.uid() or is_admin());

drop policy if exists "quotations_admin_update" on quotations;
create policy "quotations_admin_update" on quotations for update
to authenticated using (is_admin()) with check (is_admin());

drop policy if exists "quotations_admin_delete" on quotations;
create policy "quotations_admin_delete" on quotations for delete
to authenticated using (is_admin());

-- quotation_items: follow the parent quotation
drop policy if exists "quotation_items_public_insert" on quotation_items;
create policy "quotation_items_public_insert" on quotation_items for insert
to anon, authenticated with check (true);

drop policy if exists "quotation_items_select_via_parent" on quotation_items;
create policy "quotation_items_select_via_parent" on quotation_items for select
to authenticated using (
  exists (
    select 1 from quotations q
    where q.id = quotation_id and (q.user_id = auth.uid() or is_admin())
  )
);

-- quotation_revisions: admin only (customer actions go through quotation_action)
drop policy if exists "quotation_revisions_admin_read" on quotation_revisions;
create policy "quotation_revisions_admin_read" on quotation_revisions for select
to authenticated using (is_admin());

drop policy if exists "quotation_revisions_admin_write" on quotation_revisions;
create policy "quotation_revisions_admin_write" on quotation_revisions for insert
to authenticated with check (is_admin());

-- dealer_applications: public submit, admin manage
drop policy if exists "dealer_public_insert" on dealer_applications;
create policy "dealer_public_insert" on dealer_applications for insert
to anon, authenticated with check (true);

drop policy if exists "dealer_admin_read" on dealer_applications;
create policy "dealer_admin_read" on dealer_applications for select
to authenticated using (is_admin());

drop policy if exists "dealer_admin_update" on dealer_applications;
create policy "dealer_admin_update" on dealer_applications for update
to authenticated using (is_admin()) with check (is_admin());

drop policy if exists "dealer_admin_delete" on dealer_applications;
create policy "dealer_admin_delete" on dealer_applications for delete
to authenticated using (is_admin());
