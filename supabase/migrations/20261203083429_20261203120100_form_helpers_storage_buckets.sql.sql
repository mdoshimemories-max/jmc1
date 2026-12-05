/*
# Form submit/lookup helpers + storage buckets (part 2 of 2)

1. Plain-English summary
   Adds the secure entry points the forms call (guests can submit but not
   read the underlying tables) and creates the file storage buckets with
   type and size limits.

2. New Functions (all validate input server-side; SECURITY DEFINER with
   empty search_path; EXECUTE revoked from public and granted explicitly;
   all table references fully qualified so they resolve under the empty
   search_path)
   - `submit_enquiry(jsonb)` → returns the generated JMC-E-… reference.
   - `submit_quotation(jsonb)` → inserts the quotation + line items,
     computes the total from published product prices, returns JMC-Q-….
   - `submit_dealer_application(jsonb)` → returns JMC-D-….
   - `lookup_quotation(ref, mobile)` → returns the quotation with items
     only when the mobile matches, preventing reference-number guessing.
   - `quotation_action(ref, mobile, action)` → customer accept/reject/
     request-revision; only while status = quoted; records a revision
     snapshot for revision requests.

3. Storage Buckets
   - `boq-files` (private): BOQ uploads on the quote form; anyone can
     upload, admins can read. PDF/Excel/JPG/PNG, max 10 MB.
   - `business-documents` (private): dealer application documents; anyone
     can upload, admins read. PDF/JPG/PNG, max 10 MB.
   - `product-media` (public): product photos/docs; public read, admin
     write. JPG/PNG/WebP/PDF, max 10 MB.

4. Security
   - Guests (anon) can execute only the five helper functions; they cannot
     select from enquiries/quotations/dealer_applications directly.
   - Storage: insert-only for anon on the two private buckets; product-media
     is publicly readable and admin-writable.
*/

create or replace function public.submit_enquiry(p jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ref text;
  v_name text := left(trim(coalesce(p->>'name', '')), 120);
  v_mobile text := nullif(regexp_replace(coalesce(p->>'mobile', ''), '\D', '', 'g'), '');
  v_email text := nullif(left(trim(coalesce(p->>'email', '')), 200), '');
begin
  if v_name = '' then raise exception 'Please enter your name.'; end if;
  if v_mobile is null and v_email is null then raise exception 'Please provide a mobile number or email.'; end if;

  insert into public.enquiries (source, name, mobile, email, subject, message, preferred_contact)
  values (
    left(coalesce(p->>'source', 'contact'), 40),
    v_name,
    right(v_mobile, 10),
    v_email,
    left(coalesce(p->>'subject', ''), 200),
    left(coalesce(p->>'message', ''), 5000),
    left(coalesce(p->>'preferred_contact', 'email'), 20)
  )
  returning public.enquiries.reference_no into v_ref;

  return v_ref;
end;
$$;

create or replace function public.submit_quotation(p jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_ref text;
  v_total numeric(12,2) := 0;
  v_item jsonb;
  v_pid uuid;
  v_name text;
  v_sku text;
  v_price numeric(12,2);
  v_qty integer;
begin
  if coalesce(trim(p->>'customer_name'), '') = '' then raise exception 'Please enter your name.'; end if;
  if coalesce(regexp_replace(p->>'mobile', '\D', '', 'g'), '') = '' then raise exception 'Please enter a valid mobile number.'; end if;

  insert into public.quotations (
    customer_name, mobile, email, company, gstin, project_name, project_location,
    required_date, instructions, boq_file_path
  ) values (
    left(trim(p->>'customer_name'), 120),
    right(regexp_replace(p->>'mobile', '\D', '', 'g'), 10),
    nullif(left(trim(coalesce(p->>'email', '')), 200), ''),
    nullif(left(trim(coalesce(p->>'company', '')), 160), ''),
    nullif(left(coalesce(p->>'gstin', ''), 15), ''),
    nullif(left(trim(coalesce(p->>'project_name', '')), 200), ''),
    nullif(left(trim(coalesce(p->>'project_location', '')), 200), ''),
    case when coalesce(p->>'required_date', '') ~ '^\d{4}-\d{2}-\d{2}$' then (p->>'required_date')::date else null end,
    left(coalesce(p->>'instructions', ''), 5000),
    nullif(left(coalesce(p->>'boq_file_path', ''), 500), '')
  )
  returning public.quotations.id, public.quotations.reference_no into v_id, v_ref;

  if jsonb_typeof(p->'items') = 'array' then
    for v_item in select * from jsonb_array_elements(p->'items')
    loop
      v_pid := null;
      if coalesce(v_item->>'product_id', '') ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
        v_pid := (v_item->>'product_id')::uuid;
      end if;
      v_qty := greatest(1, least(100000, coalesce((v_item->>'qty')::int, 1)));
      v_name := left(trim(coalesce(v_item->>'name', 'Item')), 200);
      v_sku := nullif(left(coalesce(v_item->>'sku', ''), 60), '');
      v_price := 0;
      if v_pid is not null then
        select pr.name, pr.sku, pr.price into v_name, v_sku, v_price
        from public.products pr where pr.id = v_pid and pr.status = 'published';
        v_name := coalesce(v_name, 'Item');
        v_price := coalesce(v_price, 0);
      end if;
      insert into public.quotation_items (quotation_id, product_id, name_snapshot, sku_snapshot, qty, unit_price, gst_rate, line_total)
      values (v_id, v_pid, v_name, v_sku, v_qty, v_price, 0, round(v_qty * v_price, 2));
      v_total := v_total + round(v_qty * v_price, 2);
    end loop;
  end if;

  update public.quotations set total = v_total where id = v_id;
  return v_ref;
end;
$$;

create or replace function public.submit_dealer_application(p jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ref text;
  v_mobile text := nullif(regexp_replace(coalesce(p->>'mobile', ''), '\D', '', 'g'), '');
begin
  if coalesce(trim(p->>'business_name'), '') = '' then raise exception 'Please enter your business name.'; end if;
  if coalesce(trim(p->>'contact_person'), '') = '' then raise exception 'Please enter a contact person.'; end if;
  if v_mobile is null or length(v_mobile) < 10 then raise exception 'Please enter a valid 10-digit mobile number.'; end if;

  insert into public.dealer_applications (
    business_name, contact_person, mobile, email, gstin, address,
    business_type, expected_volume, document_paths
  ) values (
    left(trim(p->>'business_name'), 160),
    left(trim(p->>'contact_person'), 120),
    right(v_mobile, 10),
    nullif(left(trim(coalesce(p->>'email', '')), 200), ''),
    nullif(left(coalesce(p->>'gstin', ''), 15), ''),
    left(coalesce(p->>'address', ''), 1000),
    left(coalesce(p->>'business_type', ''), 40),
    left(coalesce(p->>'expected_volume', ''), 100),
    coalesce(p->'document_paths', '[]'::jsonb)
  )
  returning public.dealer_applications.reference_no into v_ref;

  return v_ref;
end;
$$;

-- Customer tracking: reference + mobile verification (no public table reads)
create or replace function public.lookup_quotation(p_ref text, p_mobile text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select to_jsonb(q) - 'user_id' - 'assigned_to'
    || jsonb_build_object(
      'items', coalesce((
        select jsonb_agg(to_jsonb(i) - 'id' - 'quotation_id' - 'product_id' - 'variant_id' order by i.name_snapshot)
        from public.quotation_items i where i.quotation_id = q.id
      ), '[]'::jsonb)
    )
  from public.quotations q
  where upper(q.reference_no) = upper(trim(p_ref))
    and right(regexp_replace(q.mobile, '\D', '', 'g'), 10) = right(regexp_replace(trim(p_mobile), '\D', '', 'g'), 10);
$$;

create or replace function public.quotation_action(p_ref text, p_mobile text, p_action text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_status text;
begin
  if p_action not in ('accepted', 'rejected', 'revision_requested') then
    return 'Invalid action.';
  end if;

  select q.id, q.status into v_id, v_status
  from public.quotations q
  where upper(q.reference_no) = upper(trim(p_ref))
    and right(regexp_replace(q.mobile, '\D', '', 'g'), 10) = right(regexp_replace(trim(p_mobile), '\D', '', 'g'), 10);

  if v_id is null then
    return 'Quotation not found. Check the reference number and mobile number.';
  end if;
  if v_status <> 'quoted' then
    return 'This quotation is currently "' || v_status || '" and can no longer be changed online. Contact our team for help.';
  end if;

  update public.quotations set status = p_action where id = v_id;

  if p_action = 'revision_requested' then
    insert into public.quotation_revisions (quotation_id, version, snapshot)
    select v_id,
      coalesce((select max(version) from public.quotation_revisions r where r.quotation_id = v_id), 0) + 1,
      (select to_jsonb(q2) - 'user_id' || jsonb_build_object(
        'items', (select coalesce(jsonb_agg(to_jsonb(i)), '[]'::jsonb) from public.quotation_items i where i.quotation_id = q2.id)
      ) from public.quotations q2 where q2.id = v_id);
  end if;

  return 'ok';
end;
$$;

revoke execute on function public.submit_enquiry(jsonb) from public, anon;
grant execute on function public.submit_enquiry(jsonb) to anon, authenticated;

revoke execute on function public.submit_quotation(jsonb) from public, anon;
grant execute on function public.submit_quotation(jsonb) to anon, authenticated;

revoke execute on function public.submit_dealer_application(jsonb) from public, anon;
grant execute on function public.submit_dealer_application(jsonb) to anon, authenticated;

revoke execute on function public.lookup_quotation(text, text) from public;
grant execute on function public.lookup_quotation(text, text) to anon, authenticated;

revoke execute on function public.quotation_action(text, text, text) from public;
grant execute on function public.quotation_action(text, text, text) to anon, authenticated;

-- ============ Storage buckets ============

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'boq-files', 'boq-files', false, 10485760,
  array['application/pdf','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','image/jpeg','image/png']
)
on conflict (id) do update
set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'business-documents', 'business-documents', false, 10485760,
  array['application/pdf','image/jpeg','image/png']
)
on conflict (id) do update
set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-media', 'product-media', true, 10485760,
  array['image/jpeg','image/png','image/webp','application/pdf']
)
on conflict (id) do update
set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- BOQ uploads: anyone can upload (guest quotes), admins can read
drop policy if exists "boq_public_upload" on storage.objects;
create policy "boq_public_upload" on storage.objects for insert
to anon, authenticated with check (bucket_id = 'boq-files');

drop policy if exists "boq_admin_read" on storage.objects;
create policy "boq_admin_read" on storage.objects for select
to authenticated using (bucket_id = 'boq-files' and is_admin());

-- Business documents: dealer applicants upload, only admins read
drop policy if exists "bizdocs_public_upload" on storage.objects;
create policy "bizdocs_public_upload" on storage.objects for insert
to anon, authenticated with check (bucket_id = 'business-documents');

drop policy if exists "bizdocs_admin_read" on storage.objects;
create policy "bizdocs_admin_read" on storage.objects for select
to authenticated using (bucket_id = 'business-documents' and is_admin());

-- Product media: public read, admin write
drop policy if exists "product_media_public_read" on storage.objects;
create policy "product_media_public_read" on storage.objects for select
to anon, authenticated using (bucket_id = 'product-media');

drop policy if exists "product_media_admin_insert" on storage.objects;
create policy "product_media_admin_insert" on storage.objects for insert
to authenticated with check (bucket_id = 'product-media' and is_admin());

drop policy if exists "product_media_admin_update" on storage.objects;
create policy "product_media_admin_update" on storage.objects for update
to authenticated using (bucket_id = 'product-media' and is_admin());

drop policy if exists "product_media_admin_delete" on storage.objects;
create policy "product_media_admin_delete" on storage.objects for delete
to authenticated using (bucket_id = 'product-media' and is_admin());
