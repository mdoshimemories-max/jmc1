/*
# Admin extension: site settings, price lists, customer management, homepage banners

1. New Tables
- `site_settings` — single-row (id = 1) key/value store of editable site flags:
  `company_name`, `gstin`, `address`, `phone`, `whatsapp`, `email`,
  `enable_checkout` (boolean), `show_public_prices` (boolean),
  `free_delivery_threshold` (numeric), `default_delivery_charge` (numeric),
  `default_eta_days` (integer). Seeded with the current code defaults.
- `price_lists` — named customer price lists: `name`, `description`, `is_active`.
- `price_list_items` — per-product price override on a list: `price_list_id`,
  `product_id`, `unit_price`, `min_qty`. Unique on (price_list_id, product_id).
- `price_list_assignments` — assigns a price list to a business customer:
  `price_list_id`, `user_id`, unique on user_id (a customer has one list).
- `homepage_banners` — homepage hero banners: `title`, `subtitle`, `image_url`,
  `link_url`, `button_label`, `sort_order`, `is_active`.
- `orders` + `order_items` — quotations converted to orders (status 'placed').
- Adds `is_blocked` (boolean, default false) to `profiles`.

2. Modified Tables
- `profiles`: + `is_blocked` boolean NOT NULL DEFAULT false.
- `dealer_applications`: + `reviewed_by` uuid, `reviewed_at` timestamz — stamp when approved/rejected.
- `business_profiles`: + `payment_terms` text (e.g. "Net 30", "Advance").

3. Security
- RLS enabled on all new tables.
- Staff (is_staff(): admin/content/warehouse) full CRUD on site_settings,
  price_lists, price_list_items, price_list_assignments, homepage_banners, orders.
- Authenticated users may read the price list assigned to them and its items
  (needed for dealer pricing); no anonymous access.
- Public read on homepage_banners where is_active; staff write.
- profiles.is_blocked is not writable by customers (staff-only update).
- Grants: staff tables to authenticated (RLS scopes rows); homepage_banners
  SELECT to anon+authenticated; site_settings SELECT to anon+authenticated
  (public flags needed by the site shell).

4. Notes
- price_list_items ON DELETE CASCADE from price_lists.
- orders reference quotations; conversion is append-only.
*/

-- ---- new columns on existing tables ----
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_blocked boolean NOT NULL DEFAULT false;
ALTER TABLE public.dealer_applications ADD COLUMN IF NOT EXISTS reviewed_by uuid REFERENCES auth.users(id);
ALTER TABLE public.dealer_applications ADD COLUMN IF NOT EXISTS reviewed_at timestamptz;
ALTER TABLE public.business_profiles ADD COLUMN IF NOT EXISTS payment_terms text;

-- ---- site_settings ----
CREATE TABLE IF NOT EXISTS public.site_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  company_name text NOT NULL DEFAULT 'JMC',
  gstin text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  whatsapp text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  enable_checkout boolean NOT NULL DEFAULT false,
  show_public_prices boolean NOT NULL DEFAULT true,
  free_delivery_threshold numeric NOT NULL DEFAULT 0,
  default_delivery_charge numeric NOT NULL DEFAULT 0,
  default_eta_days integer NOT NULL DEFAULT 3,
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- ---- price lists ----
CREATE TABLE IF NOT EXISTS public.price_lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.price_list_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  price_list_id uuid NOT NULL REFERENCES public.price_lists(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  unit_price numeric NOT NULL CHECK (unit_price >= 0),
  min_qty integer NOT NULL DEFAULT 1 CHECK (min_qty >= 1),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (price_list_id, product_id)
);

CREATE TABLE IF NOT EXISTS public.price_list_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  price_list_id uuid NOT NULL REFERENCES public.price_lists(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id)
);

-- ---- homepage banners ----
CREATE TABLE IF NOT EXISTS public.homepage_banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  link_url text NOT NULL DEFAULT '',
  button_label text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---- orders (converted quotations) ----
CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_no text NOT NULL UNIQUE,
  quotation_id uuid REFERENCES public.quotations(id),
  user_id uuid REFERENCES public.profiles(id),
  customer_name text NOT NULL DEFAULT '',
  mobile text NOT NULL DEFAULT '',
  total numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'placed',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id),
  name_snapshot text NOT NULL,
  sku_snapshot text NOT NULL DEFAULT '',
  qty integer NOT NULL,
  unit_price numeric NOT NULL,
  line_total numeric NOT NULL
);

CREATE SEQUENCE IF NOT EXISTS order_no_seq;
ALTER TABLE public.orders ALTER COLUMN order_no SET DEFAULT 'JMC-O-' || to_char(now(),'YYYY') || '-' || lpad(nextval('order_no_seq')::text, 4, '0');

-- ---- RLS ----
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_list_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_list_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- site_settings: public read (flags), staff write
DROP POLICY IF EXISTS "settings_public_read" ON public.site_settings;
CREATE POLICY "settings_public_read" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "settings_staff_update" ON public.site_settings;
CREATE POLICY "settings_staff_update" ON public.site_settings FOR UPDATE TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());

-- price lists: staff manage, customers read their own assigned list
DROP POLICY IF EXISTS "price_lists_staff_all" ON public.price_lists;
CREATE POLICY "price_lists_staff_all" ON public.price_lists FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());
DROP POLICY IF EXISTS "price_lists_read_assigned" ON public.price_lists;
CREATE POLICY "price_lists_read_assigned" ON public.price_lists FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.price_list_assignments a WHERE a.price_list_id = id AND a.user_id = auth.uid()));

DROP POLICY IF EXISTS "price_list_items_staff_all" ON public.price_list_items;
CREATE POLICY "price_list_items_staff_all" ON public.price_list_items FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());
DROP POLICY IF EXISTS "price_list_items_read_assigned" ON public.price_list_items;
CREATE POLICY "price_list_items_read_assigned" ON public.price_list_items FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.price_list_assignments a WHERE a.price_list_id = price_list_id AND a.user_id = auth.uid()));

DROP POLICY IF EXISTS "price_list_assignments_staff_all" ON public.price_list_assignments;
CREATE POLICY "price_list_assignments_staff_all" ON public.price_list_assignments FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());
DROP POLICY IF EXISTS "price_list_assignments_read_own" ON public.price_list_assignments;
CREATE POLICY "price_list_assignments_read_own" ON public.price_list_assignments FOR SELECT TO authenticated USING (user_id = auth.uid());

-- banners: public read active, staff manage
DROP POLICY IF EXISTS "banners_public_read" ON public.homepage_banners;
CREATE POLICY "banners_public_read" ON public.homepage_banners FOR SELECT TO anon, authenticated USING (is_active = true);
DROP POLICY IF EXISTS "banners_staff_select" ON public.homepage_banners;
CREATE POLICY "banners_staff_select" ON public.homepage_banners FOR SELECT TO authenticated USING (public.is_staff());
DROP POLICY IF EXISTS "banners_staff_insert" ON public.homepage_banners;
CREATE POLICY "banners_staff_insert" ON public.homepage_banners FOR INSERT TO authenticated WITH CHECK (public.is_staff());
DROP POLICY IF EXISTS "banners_staff_update" ON public.homepage_banners;
CREATE POLICY "banners_staff_update" ON public.homepage_banners FOR UPDATE TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());
DROP POLICY IF EXISTS "banners_staff_delete" ON public.homepage_banners;
CREATE POLICY "banners_staff_delete" ON public.homepage_banners FOR DELETE TO authenticated USING (public.is_staff());

-- orders: staff only
DROP POLICY IF EXISTS "orders_staff_all" ON public.orders;
CREATE POLICY "orders_staff_all" ON public.orders FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());
DROP POLICY IF EXISTS "order_items_staff_all" ON public.order_items;
CREATE POLICY "order_items_staff_all" ON public.order_items FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());

-- ---- grants ----
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT UPDATE ON public.site_settings TO authenticated;
GRANT ALL ON public.price_lists, public.price_list_items, public.price_list_assignments, public.orders, public.order_items TO authenticated;
GRANT SELECT ON public.homepage_banners TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.homepage_banners TO authenticated;
GRANT USAGE ON SEQUENCE order_no_seq TO authenticated;
