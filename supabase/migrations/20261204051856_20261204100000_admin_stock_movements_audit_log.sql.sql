/*
# Admin panel: stock movements, audit log, staff access

1. Plain-English summary
   Adds the database foundation for the /admin panel: a stock-movement
   ledger for inventory changes, an audit log that automatically records
   every product/price/stock change (with before/after snapshots), and
   row-level-security rules letting the three staff roles (admin, content,
   warehouse) work in the panel.

2. New Tables
   - `stock_movements` — one row per stock change: product_id, variant_id,
     branch_id, change (signed quantity), reason, user_id (who did it),
     created_at.
   - `audit_log` — written automatically by triggers on `products`,
     `bulk_price_tiers` (prices) and `inventory` (stock): user_id, action
     (insert/update/delete), table_name, record_id, before_data, after_data,
     created_at.

3. New Functions
   - `is_staff()` — SECURITY DEFINER, empty search_path; true when the
     caller's profile.role is admin, content, or warehouse.
   - `fn_audit_row_change()` — generic audit trigger function capturing
     before/after row images and the acting user.

4. Security changes
   - RLS enabled on stock_movements and audit_log.
   - Staff (admin/content/warehouse) can SELECT/INSERT stock_movements and
     SELECT audit_log; grants scoped accordingly.
   - Staff write policies added for products, categories, brands,
     product_images, product_documents, bulk_price_tiers, inventory so the
     panel works for all three roles (existing admin policies unchanged;
     public read unchanged).
   - Staff get SELECT on enquiries, quotations, quotation_items,
     dealer_applications (needed for dashboard counts).
   - Storage: staff can upload to the product-media bucket.
   - Audit triggers installed on products, bulk_price_tiers, inventory.

4. Notes
   - audit_log rows are created by triggers under the caller's auth; the
     columns are named before_data/after_data to avoid keyword clashes.
   - `table` is a reserved-ish name so the column is `table_name`.
*/

-- ============ Helper: staff check ============

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.role in ('admin', 'content', 'warehouse')
  );
$$;

revoke execute on function public.is_staff() from public, anon;
grant execute on function public.is_staff() to authenticated;

-- ============ Tables ============

create table if not exists stock_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  variant_id uuid,
  branch_id uuid not null references branches(id) on delete cascade,
  change integer not null,
  reason text not null,
  user_id uuid references profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

create index if not exists stock_movements_product_idx on stock_movements(product_id, created_at desc);

create table if not exists audit_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete set null default auth.uid(),
  action text not null,
  table_name text not null,
  record_id text,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_log_created_idx on audit_log(created_at desc);

-- ============ RLS ============

alter table stock_movements enable row level security;
alter table audit_log enable row level security;

grant select, insert on stock_movements to authenticated;
grant select on audit_log to authenticated;

drop policy if exists "stock_movements_staff_select" on stock_movements;
create policy "stock_movements_staff_select" on stock_movements for select
to authenticated using (is_staff());

drop policy if exists "stock_movements_staff_insert" on stock_movements;
create policy "stock_movements_staff_insert" on stock_movements for insert
to authenticated with check (is_staff());

drop policy if exists "audit_log_staff_select" on audit_log;
create policy "audit_log_staff_select" on audit_log for select
to authenticated using (is_staff());

-- ============ Staff write policies (panel roles) ============

drop policy if exists "products_staff_update" on products;
create policy "products_staff_update" on products for update
to authenticated using (is_staff()) with check (is_staff());

drop policy if exists "products_staff_insert" on products;
create policy "products_staff_insert" on products for insert
to authenticated with check (is_staff());

drop policy if exists "products_staff_delete" on products;
create policy "products_staff_delete" on products for delete
to authenticated using (is_staff());

drop policy if exists "categories_staff_write" on categories;
create policy "categories_staff_write" on categories for update
to authenticated using (is_staff()) with check (is_staff());

drop policy if exists "categories_staff_insert" on categories;
create policy "categories_staff_insert" on categories for insert
to authenticated with check (is_staff());

drop policy if exists "categories_staff_delete" on categories;
create policy "categories_staff_delete" on categories for delete
to authenticated using (is_staff());

drop policy if exists "brands_staff_write" on brands;
create policy "brands_staff_write" on brands for update
to authenticated using (is_staff()) with check (is_staff());

drop policy if exists "brands_staff_insert" on brands;
create policy "brands_staff_insert" on brands for insert
to authenticated with check (is_staff());

drop policy if exists "brands_staff_delete" on brands;
create policy "brands_staff_delete" on brands for delete
to authenticated using (is_staff());

drop policy if exists "product_images_staff_write" on product_images;
create policy "product_images_staff_write" on product_images for update
to authenticated using (is_staff()) with check (is_staff());

drop policy if exists "product_images_staff_insert" on product_images;
create policy "product_images_staff_insert" on product_images for insert
to authenticated with check (is_staff());

drop policy if exists "product_images_staff_delete" on product_images;
create policy "product_images_staff_delete" on product_images for delete
to authenticated using (is_staff());

drop policy if exists "product_documents_staff_write" on product_documents;
create policy "product_documents_staff_write" on product_documents for update
to authenticated using (is_staff()) with check (is_staff());

drop policy if exists "product_documents_staff_insert" on product_documents;
create policy "product_documents_staff_insert" on product_documents for insert
to authenticated with check (is_staff());

drop policy if exists "product_documents_staff_delete" on product_documents;
create policy "product_documents_staff_delete" on product_documents for delete
to authenticated using (is_staff());

drop policy if exists "bpt_staff_write" on bulk_price_tiers;
create policy "bpt_staff_write" on bulk_price_tiers for update
to authenticated using (is_staff()) with check (is_staff());

drop policy if exists "bpt_staff_insert" on bulk_price_tiers;
create policy "bpt_staff_insert" on bulk_price_tiers for insert
to authenticated with check (is_staff());

drop policy if exists "bpt_staff_delete" on bulk_price_tiers;
create policy "bpt_staff_delete" on bulk_price_tiers for delete
to authenticated using (is_staff());

drop policy if exists "inv_staff_write" on inventory;
create policy "inv_staff_write" on inventory for update
to authenticated using (is_staff()) with check (is_staff());

drop policy if exists "inv_staff_insert" on inventory;
create policy "inv_staff_insert" on inventory for insert
to authenticated with check (is_staff());

drop policy if exists "inv_staff_delete" on inventory;
create policy "inv_staff_delete" on inventory for delete
to authenticated using (is_staff());

-- Staff read on lead tables (dashboard counts)
drop policy if exists "enquiries_staff_read" on enquiries;
create policy "enquiries_staff_read" on enquiries for select
to authenticated using (is_staff());

drop policy if exists "quotations_staff_read" on quotations;
create policy "quotations_staff_read" on quotations for select
to authenticated using (is_staff());

drop policy if exists "quotation_items_staff_read" on quotation_items;
create policy "quotation_items_staff_read" on quotation_items for select
to authenticated using (is_staff());

drop policy if exists "dealer_staff_read" on dealer_applications;
create policy "dealer_staff_read" on dealer_applications for select
to authenticated using (is_staff());

-- Storage: staff upload to product-media
drop policy if exists "product_media_staff_insert" on storage.objects;
create policy "product_media_staff_insert" on storage.objects for insert
to authenticated with check (bucket_id = 'product-media' and is_staff());

drop policy if exists "product_media_staff_update" on storage.objects;
create policy "product_media_staff_update" on storage.objects for update
to authenticated using (bucket_id = 'product-media' and is_staff());

-- ============ Audit triggers ============

create or replace function public.fn_audit_row_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
  v_new jsonb;
  v_id text;
begin
  if tg_op = 'DELETE' then
    v_old := to_jsonb(old);
    v_id := to_jsonb(old) ->> 'id';
  elsif tg_op = 'INSERT' then
    v_new := to_jsonb(new);
    v_id := to_jsonb(new) ->> 'id';
  else
    v_old := to_jsonb(old);
    v_new := to_jsonb(new);
    v_id := to_jsonb(new) ->> 'id';
  end if;

  insert into public.audit_log (user_id, action, table_name, record_id, before_data, after_data)
  values (auth.uid(), lower(tg_op), tg_table_name, v_id, v_old, v_new);

  return coalesce(new, old);
end;
$$;

drop trigger if exists audit_products on products;
create trigger audit_products
after insert or update or delete on products
for each row execute function public.fn_audit_row_change();

drop trigger if exists audit_bulk_price_tiers on bulk_price_tiers;
create trigger audit_bulk_price_tiers
after insert or update or delete on bulk_price_tiers
for each row execute function public.fn_audit_row_change();

drop trigger if exists audit_inventory on inventory;
create trigger audit_inventory
after insert or update or delete on inventory
for each row execute function public.fn_audit_row_change();
