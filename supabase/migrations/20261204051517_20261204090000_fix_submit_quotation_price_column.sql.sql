/*
# Fix submit_quotation price column

1. Plain-English summary
   Quote submissions failed with "column pr.price does not exist". The
   products table stores its price as `retail_price`; the submit function
   referenced a non-existent `price` column. This corrects the select.

2. Modified Functions
   - `submit_quotation(jsonb)`: now reads `pr.retail_price` (and uses
     `pr.sku_snapshot`-safe naming as before). Grants unchanged.
*/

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
        select pr.name, pr.sku, pr.retail_price into v_name, v_sku, v_price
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

revoke execute on function public.submit_quotation(jsonb) from public, anon;
grant execute on function public.submit_quotation(jsonb) to anon, authenticated;
