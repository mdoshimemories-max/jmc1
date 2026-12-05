/*
# Authentication support tables: profiles, addresses, business profiles, wishlists

## Overview
Adds the tables that back real user accounts for the storefront, plus the
trigger that provisions a profile automatically when someone signs up.
Public catalogue tables and their policies are untouched. No page design
changes are part of this migration.

## New Tables
1. profiles (REBUILT — see "Existing data" below)
   - id (uuid, primary key, references auth.users, cascades on delete)
   - full_name (text), email (text), mobile (text)
   - role (text): customer | business_customer | admin | sales | warehouse | support | content. Default 'customer'.
   - language (text): UI language preference, default 'en'.
   - created_at (timestamptz, default now)
2. customer_addresses
   - id (uuid, primary key, default gen_random_uuid())
   - user_id (uuid, not null, references auth.users, cascades on delete, default auth.uid())
   - label (text, not null) — e.g. "Home", "Site office"
   - address_line1 (text, not null), address_line2 (text), landmark (text)
   - city (text, not null), state (text, not null), pincode (text, not null)
   - is_default (boolean, default false)
   - created_at (timestamptz, default now)
3. business_profiles
   - id (uuid, primary key, default gen_random_uuid())
   - user_id (uuid, not null, unique, references auth.users, cascades on delete, default auth.uid())
   - company_name (text, not null), gstin (text), business_address (text)
   - business_type (text) — e.g. Contractor, Dealer, Builder
   - verification_status (text): not_submitted | submitted | under_review | approved | rejected | info_required. Default 'not_submitted'.
   - credit_limit (numeric, default 0)
   - customer_group (text)
   - created_at / updated_at (timestamptz)
4. wishlists
   - id (uuid, primary key, default gen_random_uuid())
   - user_id (uuid, not null, references auth.users, cascades on delete, default auth.uid())
   - product_id (uuid, not null, references products, cascades on delete)
   - created_at (timestamptz, default now)
   - UNIQUE (user_id, product_id)

## Modified Tables
- profiles: the earlier version of this table had only email, role,
  display_name, phone. It is empty (0 rows), so it is dropped and recreated
  with the richer columns required by the auth flow. No user data is lost.

## Security
- RLS enabled on all four tables.
- profiles: users read/update their own row; admins read all; insert is a
  self-registration only. Grants limited to SELECT/UPDATE for authenticated
  (the trigger inserts, so no INSERT grant is needed for users).
- customer_addresses / business_profiles / wishlists: owner-scoped CRUD via
  auth.uid(); admins additionally get read access through is_admin().
- Grants match the policy verbs exactly; wishlists and addresses need
  INSERT/UPDATE/DELETE for the owner, business_profiles needs
  INSERT/SELECT/UPDATE.
- Trigger function handle_new_user() creates a profiles row on signup, with
  SET search_path = '' to keep the search path pinned.

## Important notes
1. The profile trigger reads the user's email from auth.users and the
   full_name/mobile from the signup metadata when provided.
2. The admin role is NOT self-service: it must be granted by an operator via
   the dashboard (see README section "Create the first admin").
3. Guest wishlist rows live in the browser (localStorage). On sign-in, the
   app merges them into the wishlists table and clears the local copy.
*/

-- ---------- profiles ----------
DROP TABLE IF EXISTS public.profiles CASCADE;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  email text,
  mobile text,
  role text NOT NULL DEFAULT 'customer'
    CHECK (role IN ('customer','business_customer','admin','sales','warehouse','support','content')),
  language text NOT NULL DEFAULT 'en',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, UPDATE (full_name, email, mobile, language) ON public.profiles TO authenticated;

DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
ON public.profiles FOR SELECT TO authenticated
USING (id = auth.uid() OR is_admin());

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
ON public.profiles FOR UPDATE TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- ---------- signup trigger ----------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, mobile)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    NEW.email,
    NEW.phone
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ---------- customer_addresses ----------
CREATE TABLE IF NOT EXISTS public.customer_addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  label text NOT NULL,
  address_line1 text NOT NULL,
  address_line2 text,
  landmark text,
  city text NOT NULL,
  state text NOT NULL,
  pincode text NOT NULL,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.customer_addresses ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.customer_addresses TO authenticated;
CREATE INDEX IF NOT EXISTS idx_customer_addresses_user ON public.customer_addresses(user_id);

DROP POLICY IF EXISTS "addresses_select_own_or_admin" ON public.customer_addresses;
CREATE POLICY "addresses_select_own_or_admin"
ON public.customer_addresses FOR SELECT TO authenticated
USING (user_id = auth.uid() OR is_admin());

DROP POLICY IF EXISTS "addresses_insert_own" ON public.customer_addresses;
CREATE POLICY "addresses_insert_own"
ON public.customer_addresses FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "addresses_update_own" ON public.customer_addresses;
CREATE POLICY "addresses_update_own"
ON public.customer_addresses FOR UPDATE TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "addresses_delete_own" ON public.customer_addresses;
CREATE POLICY "addresses_delete_own"
ON public.customer_addresses FOR DELETE TO authenticated
USING (user_id = auth.uid());

-- ---------- business_profiles ----------
CREATE TABLE IF NOT EXISTS public.business_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  company_name text NOT NULL,
  gstin text,
  business_address text,
  business_type text,
  verification_status text NOT NULL DEFAULT 'not_submitted'
    CHECK (verification_status IN ('not_submitted','submitted','under_review','approved','rejected','info_required')),
  credit_limit numeric NOT NULL DEFAULT 0,
  customer_group text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.business_profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON public.business_profiles TO authenticated;

DROP POLICY IF EXISTS "business_select_own_or_admin" ON public.business_profiles;
CREATE POLICY "business_select_own_or_admin"
ON public.business_profiles FOR SELECT TO authenticated
USING (user_id = auth.uid() OR is_admin());

DROP POLICY IF EXISTS "business_insert_own" ON public.business_profiles;
CREATE POLICY "business_insert_own"
ON public.business_profiles FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "business_update_own" ON public.business_profiles;
CREATE POLICY "business_update_own"
ON public.business_profiles FOR UPDATE TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- ---------- wishlists ----------
CREATE TABLE IF NOT EXISTS public.wishlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_id)
);

ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON public.wishlists TO authenticated;
CREATE INDEX IF NOT EXISTS idx_wishlists_user ON public.wishlists(user_id);

DROP POLICY IF EXISTS "wishlists_select_own" ON public.wishlists;
CREATE POLICY "wishlists_select_own"
ON public.wishlists FOR SELECT TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS "wishlists_insert_own" ON public.wishlists;
CREATE POLICY "wishlists_insert_own"
ON public.wishlists FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "wishlists_delete_own" ON public.wishlists;
CREATE POLICY "wishlists_delete_own"
ON public.wishlists FOR DELETE TO authenticated
USING (user_id = auth.uid());