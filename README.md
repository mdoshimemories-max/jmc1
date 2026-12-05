# JMC — Plumbing & Industrial Supplies Catalog

Vite + React + TypeScript + Tailwind CSS storefront with a Supabase backend
(Bolt Database): product catalog, quote basket, wishlist, compare, branches,
and a customer account area.

## Development

```bash
npm install
npm run dev
```

Environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are
pre-configured. All database access goes through the data layer in
`src/data/`; mock fallbacks live in `src/data/mock/`.

## Authentication

Supabase Auth (email + password) powers the account area. On signup a
database trigger creates a row in `profiles` (roles: `customer`,
`business_customer`, `admin`, `sales`, `warehouse`, `support`, `content` —
default `customer`). Customer addresses, business/GST profiles, and
wishlists are stored per-user with row-level security.

### Create the first admin (manual, one time)

Admins can only be created from the Supabase dashboard — there is no
self-service signup for the admin role.

1. Open your Supabase project dashboard → **Authentication → Users → Add user**.
   Enter an email and password, and confirm the email address.
2. Copy the new user's **UID** from the user list.
3. Go to **SQL Editor** and run (replacing `<UID>` and the name):

```sql
insert into profiles (id, full_name, email, role)
values ('<UID>', 'Admin Name', 'admin@example.com', 'admin')
on conflict (id) do update set role = 'admin';
```

4. Sign in on the site with that email and password. The account now has the
   `admin` role and can write catalog data (products, categories, brands,
   branches, content) subject to the existing RLS policies.

## Database

Schema lives in `supabase/migrations/`. Row-level security is enabled on
every table: public read on the published catalog and content, owner-scoped
access on profiles, addresses, business profiles, and wishlists, with admin
read access via the `is_admin()` helper.
