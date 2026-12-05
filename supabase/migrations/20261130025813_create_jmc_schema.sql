/*
# JMC Schema — Tables, RLS, Grants, Profiles

## Overview
Creates the full data model for the JMC retail/wholesale catalogue (pipes, fittings,
valves, sanitary ware). The app is quote-led and has NO sign-in screen by default,
so all public catalogue/content data is readable by the anon role (TO anon, authenticated).
Writes are restricted to admin users via a profiles table (role = 'admin'), ready for the
next step when admin auth is added.

## New Tables
1. profiles — maps auth.users to a role (admin/customer). Drives admin-write policies.
2. categories — product categories with parent_id for subcategories.
3. brands — product brands.
4. products — main product catalogue (sku/slug unique, status draft/published/archived).
5. product_variants — size/colour variants of a product.
6. product_images — product gallery images with sort order.
7. product_documents — datasheets, installation guides, catalogues.
8. bulk_price_tiers — tiered bulk pricing per product.
9. inventory — per-branch stock (available/reserved/damaged/min_stock_level).
10. branches — 7 JMC showrooms across Gujarat.
11. pincode_serviceability — which pincodes each branch delivers to.
12. testimonials — customer testimonials.
13. projects — completed project gallery.
14. blog_posts — blog articles.
15. faqs — frequently asked questions.
16. resources — downloadable documents (catalogues, price lists, guides).
17. certifications — company certifications.

## Security
- RLS enabled on every table.
- Public SELECT (anon + authenticated) on all catalogue/content tables for published/active rows.
- Admin-only INSERT/UPDATE/DELETE: gated by EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin').
- profiles: each user reads/updates only their own row; admin can read all.
- Grants match policy roles (anon, authenticated) and verbs (SELECT public; CRUD to authenticated for admin tables).
- product_variants/images/documents/bulk_price_tiers/inventory/pincode_serviceability are read by the same
  join path as their parent product, so they inherit public-read through their own SELECT policy.
*/

-- ---------- profiles ----------
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('admin','customer')),
  display_name text,
  phone text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON profiles TO authenticated;

DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON profiles;
CREATE POLICY "profiles_select_own_or_admin"
ON profiles FOR SELECT TO authenticated
USING (id = auth.uid() OR EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

DROP POLICY IF EXISTS "profiles_insert_self" ON profiles;
CREATE POLICY "profiles_insert_self"
ON profiles FOR INSERT TO authenticated
WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own"
ON profiles FOR UPDATE TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- Helper: admin check used across write policies
DROP FUNCTION IF EXISTS is_admin();
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin');
$$;
REVOKE EXECUTE ON FUNCTION is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION is_admin() TO authenticated;

-- ---------- categories ----------
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid REFERENCES categories(id) ON DELETE CASCADE,
  name text NOT NULL,
  name_guj text,
  slug text NOT NULL UNIQUE,
  icon text,
  description text,
  image_url text,
  display_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON categories TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON categories TO authenticated;

DROP POLICY IF EXISTS "categories_public_read" ON categories;
CREATE POLICY "categories_public_read"
ON categories FOR SELECT TO anon, authenticated
USING (is_active);

DROP POLICY IF EXISTS "categories_admin_write" ON categories;
CREATE POLICY "categories_admin_write"
ON categories FOR INSERT TO authenticated
WITH CHECK (is_admin());
DROP POLICY IF EXISTS "categories_admin_update" ON categories;
CREATE POLICY "categories_admin_update"
ON categories FOR UPDATE TO authenticated
USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "categories_admin_delete" ON categories;
CREATE POLICY "categories_admin_delete"
ON categories FOR DELETE TO authenticated
USING (is_admin());

-- ---------- brands ----------
CREATE TABLE IF NOT EXISTS brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  logo_url text,
  manufacturer text,
  description text,
  website text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON brands TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON brands TO authenticated;

DROP POLICY IF EXISTS "brands_public_read" ON brands;
CREATE POLICY "brands_public_read"
ON brands FOR SELECT TO anon, authenticated
USING (is_active);
DROP POLICY IF EXISTS "brands_admin_write" ON brands;
CREATE POLICY "brands_admin_write" ON brands FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "brands_admin_update" ON brands;
CREATE POLICY "brands_admin_update" ON brands FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "brands_admin_delete" ON brands;
CREATE POLICY "brands_admin_delete" ON brands FOR DELETE TO authenticated USING (is_admin());

-- ---------- products ----------
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sku text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  brand_id uuid REFERENCES brands(id) ON DELETE SET NULL,
  subcategory_slug text,
  material text,
  grade text,
  pressure_rating text,
  color text,
  finish text,
  size text,
  size_mm numeric,
  unit text,
  pack_size int NOT NULL DEFAULT 1,
  moq int NOT NULL DEFAULT 1,
  quantity_increment int NOT NULL DEFAULT 1,
  retail_price numeric NOT NULL DEFAULT 0,
  gst_rate numeric NOT NULL DEFAULT 18,
  warranty text,
  certifications text[] DEFAULT '{}',
  application text,
  type text NOT NULL DEFAULT 'both' CHECK (type IN ('residential','commercial','both')),
  is_featured boolean NOT NULL DEFAULT false,
  is_best_seller boolean NOT NULL DEFAULT false,
  is_new boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft','published','archived')),
  stock_status text NOT NULL DEFAULT 'in-stock' CHECK (stock_status IN ('in-stock','low-stock','out-of-stock','made-to-order')),
  rating numeric NOT NULL DEFAULT 0,
  review_count int NOT NULL DEFAULT 0,
  price_visible boolean NOT NULL DEFAULT true,
  specs jsonb NOT NULL DEFAULT '[]',
  variants jsonb NOT NULL DEFAULT '[]',
  video_url text,
  seo_title text,
  seo_description text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON products TO authenticated;
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_brand ON products(brand_id);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);

DROP POLICY IF EXISTS "products_public_read" ON products;
CREATE POLICY "products_public_read"
ON products FOR SELECT TO anon, authenticated
USING (status = 'published');
DROP POLICY IF EXISTS "products_admin_write" ON products;
CREATE POLICY "products_admin_write" ON products FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "products_admin_update" ON products;
CREATE POLICY "products_admin_update" ON products FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "products_admin_delete" ON products;
CREATE POLICY "products_admin_delete" ON products FOR DELETE TO authenticated USING (is_admin());

-- ---------- product_variants ----------
CREATE TABLE IF NOT EXISTS product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  label text NOT NULL,
  size text,
  sku text,
  price numeric,
  stock int DEFAULT 0,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON product_variants TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON product_variants TO authenticated;
CREATE INDEX IF NOT EXISTS idx_pv_product ON product_variants(product_id);

DROP POLICY IF EXISTS "pv_public_read" ON product_variants;
CREATE POLICY "pv_public_read" ON product_variants FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "pv_admin_write" ON product_variants;
CREATE POLICY "pv_admin_write" ON product_variants FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "pv_admin_update" ON product_variants;
CREATE POLICY "pv_admin_update" ON product_variants FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "pv_admin_delete" ON product_variants;
CREATE POLICY "pv_admin_delete" ON product_variants FOR DELETE TO authenticated USING (is_admin());

-- ---------- product_images ----------
CREATE TABLE IF NOT EXISTS product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url text NOT NULL,
  alt_text text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON product_images TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON product_images TO authenticated;
CREATE INDEX IF NOT EXISTS idx_pi_product ON product_images(product_id);

DROP POLICY IF EXISTS "pi_public_read" ON product_images;
CREATE POLICY "pi_public_read" ON product_images FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "pi_admin_write" ON product_images;
CREATE POLICY "pi_admin_write" ON product_images FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "pi_admin_update" ON product_images;
CREATE POLICY "pi_admin_update" ON product_images FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "pi_admin_delete" ON product_images;
CREATE POLICY "pi_admin_delete" ON product_images FOR DELETE TO authenticated USING (is_admin());

-- ---------- product_documents ----------
CREATE TABLE IF NOT EXISTS product_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('datasheet','installation','catalogue')),
  title text NOT NULL,
  file_url text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE product_documents ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON product_documents TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON product_documents TO authenticated;
CREATE INDEX IF NOT EXISTS idx_pd_product ON product_documents(product_id);

DROP POLICY IF EXISTS "pd_public_read" ON product_documents;
CREATE POLICY "pd_public_read" ON product_documents FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "pd_admin_write" ON product_documents;
CREATE POLICY "pd_admin_write" ON product_documents FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "pd_admin_update" ON product_documents;
CREATE POLICY "pd_admin_update" ON product_documents FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "pd_admin_delete" ON product_documents;
CREATE POLICY "pd_admin_delete" ON product_documents FOR DELETE TO authenticated USING (is_admin());

-- ---------- bulk_price_tiers ----------
CREATE TABLE IF NOT EXISTS bulk_price_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  min_qty int NOT NULL,
  price numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE bulk_price_tiers ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON bulk_price_tiers TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON bulk_price_tiers TO authenticated;
CREATE INDEX IF NOT EXISTS idx_bpt_product ON bulk_price_tiers(product_id);

DROP POLICY IF EXISTS "bpt_public_read" ON bulk_price_tiers;
CREATE POLICY "bpt_public_read" ON bulk_price_tiers FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "bpt_admin_write" ON bulk_price_tiers;
CREATE POLICY "bpt_admin_write" ON bulk_price_tiers FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "bpt_admin_update" ON bulk_price_tiers;
CREATE POLICY "bpt_admin_update" ON bulk_price_tiers FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "bpt_admin_delete" ON bulk_price_tiers;
CREATE POLICY "bpt_admin_delete" ON bulk_price_tiers FOR DELETE TO authenticated USING (is_admin());

-- ---------- branches ----------
CREATE TABLE IF NOT EXISTS branches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  city text NOT NULL,
  district text NOT NULL,
  pincode text NOT NULL,
  address text NOT NULL,
  phone text,
  whatsapp text,
  hours text,
  lat numeric,
  lng numeric,
  is_head_office boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON branches TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON branches TO authenticated;

DROP POLICY IF EXISTS "branches_public_read" ON branches;
CREATE POLICY "branches_public_read" ON branches FOR SELECT TO anon, authenticated USING (is_active);
DROP POLICY IF EXISTS "branches_admin_write" ON branches;
CREATE POLICY "branches_admin_write" ON branches FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "branches_admin_update" ON branches;
CREATE POLICY "branches_admin_update" ON branches FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "branches_admin_delete" ON branches;
CREATE POLICY "branches_admin_delete" ON branches FOR DELETE TO authenticated USING (is_admin());

-- ---------- pincode_serviceability ----------
CREATE TABLE IF NOT EXISTS pincode_serviceability (
  pincode text NOT NULL,
  branch_id uuid NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  is_serviceable boolean NOT NULL DEFAULT true,
  delivery_charge numeric NOT NULL DEFAULT 0,
  eta_days int,
  PRIMARY KEY (pincode, branch_id)
);
ALTER TABLE pincode_serviceability ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON pincode_serviceability TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON pincode_serviceability TO authenticated;

DROP POLICY IF EXISTS "ps_public_read" ON pincode_serviceability;
CREATE POLICY "ps_public_read" ON pincode_serviceability FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "ps_admin_write" ON pincode_serviceability;
CREATE POLICY "ps_admin_write" ON pincode_serviceability FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "ps_admin_update" ON pincode_serviceability;
CREATE POLICY "ps_admin_update" ON pincode_serviceability FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "ps_admin_delete" ON pincode_serviceability;
CREATE POLICY "ps_admin_delete" ON pincode_serviceability FOR DELETE TO authenticated USING (is_admin());

-- ---------- inventory ----------
CREATE TABLE IF NOT EXISTS inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id uuid REFERENCES product_variants(id) ON DELETE CASCADE,
  branch_id uuid NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  available int NOT NULL DEFAULT 0,
  reserved int NOT NULL DEFAULT 0,
  damaged int NOT NULL DEFAULT 0,
  min_stock_level int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON inventory TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON inventory TO authenticated;
CREATE INDEX IF NOT EXISTS idx_inv_product ON inventory(product_id);
CREATE INDEX IF NOT EXISTS idx_inv_branch ON inventory(branch_id);

DROP POLICY IF EXISTS "inv_public_read" ON inventory;
CREATE POLICY "inv_public_read" ON inventory FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "inv_admin_write" ON inventory;
CREATE POLICY "inv_admin_write" ON inventory FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "inv_admin_update" ON inventory;
CREATE POLICY "inv_admin_update" ON inventory FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "inv_admin_delete" ON inventory;
CREATE POLICY "inv_admin_delete" ON inventory FOR DELETE TO authenticated USING (is_admin());

-- ---------- testimonials ----------
CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text,
  company text,
  quote text NOT NULL,
  rating int NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  avatar text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON testimonials TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON testimonials TO authenticated;

DROP POLICY IF EXISTS "testimonials_public_read" ON testimonials;
CREATE POLICY "testimonials_public_read" ON testimonials FOR SELECT TO anon, authenticated USING (is_active);
DROP POLICY IF EXISTS "testimonials_admin_write" ON testimonials;
CREATE POLICY "testimonials_admin_write" ON testimonials FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "testimonials_admin_update" ON testimonials;
CREATE POLICY "testimonials_admin_update" ON testimonials FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "testimonials_admin_delete" ON testimonials;
CREATE POLICY "testimonials_admin_delete" ON testimonials FOR DELETE TO authenticated USING (is_admin());

-- ---------- projects ----------
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  location text NOT NULL,
  image text,
  category text,
  year int,
  products_used text[] DEFAULT '{}',
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON projects TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON projects TO authenticated;

DROP POLICY IF EXISTS "projects_public_read" ON projects;
CREATE POLICY "projects_public_read" ON projects FOR SELECT TO anon, authenticated USING (is_active);
DROP POLICY IF EXISTS "projects_admin_write" ON projects;
CREATE POLICY "projects_admin_write" ON projects FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "projects_admin_update" ON projects;
CREATE POLICY "projects_admin_update" ON projects FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "projects_admin_delete" ON projects;
CREATE POLICY "projects_admin_delete" ON projects FOR DELETE TO authenticated USING (is_admin());

-- ---------- blog_posts ----------
CREATE TABLE IF NOT EXISTS blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  excerpt text,
  content text NOT NULL,
  author text,
  date date,
  image text,
  tags text[] DEFAULT '{}',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON blog_posts TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON blog_posts TO authenticated;
CREATE INDEX IF NOT EXISTS idx_blog_slug ON blog_posts(slug);

DROP POLICY IF EXISTS "blog_public_read" ON blog_posts;
CREATE POLICY "blog_public_read" ON blog_posts FOR SELECT TO anon, authenticated USING (is_active);
DROP POLICY IF EXISTS "blog_admin_write" ON blog_posts;
CREATE POLICY "blog_admin_write" ON blog_posts FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "blog_admin_update" ON blog_posts;
CREATE POLICY "blog_admin_update" ON blog_posts FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "blog_admin_delete" ON blog_posts;
CREATE POLICY "blog_admin_delete" ON blog_posts FOR DELETE TO authenticated USING (is_admin());

-- ---------- faqs ----------
CREATE TABLE IF NOT EXISTS faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  category text,
  sort_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON faqs TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON faqs TO authenticated;

DROP POLICY IF EXISTS "faqs_public_read" ON faqs;
CREATE POLICY "faqs_public_read" ON faqs FOR SELECT TO anon, authenticated USING (is_active);
DROP POLICY IF EXISTS "faqs_admin_write" ON faqs;
CREATE POLICY "faqs_admin_write" ON faqs FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "faqs_admin_update" ON faqs;
CREATE POLICY "faqs_admin_update" ON faqs FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "faqs_admin_delete" ON faqs;
CREATE POLICY "faqs_admin_delete" ON faqs FOR DELETE TO authenticated USING (is_admin());

-- ---------- resources ----------
CREATE TABLE IF NOT EXISTS resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  type text NOT NULL CHECK (type IN ('catalogue','installation-guide','technical-spec','price-list')),
  category text,
  format text NOT NULL DEFAULT 'PDF',
  size text,
  url text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON resources TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON resources TO authenticated;

DROP POLICY IF EXISTS "resources_public_read" ON resources;
CREATE POLICY "resources_public_read" ON resources FOR SELECT TO anon, authenticated USING (is_active);
DROP POLICY IF EXISTS "resources_admin_write" ON resources;
CREATE POLICY "resources_admin_write" ON resources FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "resources_admin_update" ON resources;
CREATE POLICY "resources_admin_update" ON resources FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "resources_admin_delete" ON resources;
CREATE POLICY "resources_admin_delete" ON resources FOR DELETE TO authenticated USING (is_admin());

-- ---------- certifications ----------
CREATE TABLE IF NOT EXISTS certifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  issuer text,
  image text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE certifications ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON certifications TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON certifications TO authenticated;

DROP POLICY IF EXISTS "cert_public_read" ON certifications;
CREATE POLICY "cert_public_read" ON certifications FOR SELECT TO anon, authenticated USING (is_active);
DROP POLICY IF EXISTS "cert_admin_write" ON certifications;
CREATE POLICY "cert_admin_write" ON certifications FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "cert_admin_update" ON certifications;
CREATE POLICY "cert_admin_update" ON certifications FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "cert_admin_delete" ON certifications;
CREATE POLICY "cert_admin_delete" ON certifications FOR DELETE TO authenticated USING (is_admin());
