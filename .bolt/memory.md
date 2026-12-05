# Project memory

## Product intent & audience

- B2B industrial product catalog/e-commerce site (JMC) with quote/cart flows (MOQ, quantity increments, bulk pricing tiers, GST rates).
- Target market: India (GST, pincode serviceability, branch districts, pincodes).
- Content sections: projects, blog, resources, testimonials, FAQs, showrooms/branches, About (certifications).
- Features: product browsing, search, compare, wishlist, cart/quote, showroom locator with pincode serviceability, lead/quotation pipeline with customer tracking, and a staff admin panel.

## Brand personality & voice

- Professional, production-grade; "beautiful, not cookie cutter" per `.bolt/prompt`.

## Visual design & UX direction

- Vite + React + Tailwind CSS + Lucide React icons; `@/` path alias maps to `src/`.
- JMC brand colors: charcoal sidebar, blue accents — reused in admin panel.
- Public pages: Home, Products listing, Product detail, Search, Compare, Wishlist, Cart/Quote, Showrooms, Projects, Blog, Resources, About, Account, status/tracking page.
- Admin panel at `/admin`: separate layout (left sidebar, top bar, responsive), routes guarded by `<RequireRole>` for admin/content/warehouse roles; sidebar items shown per role.
- Admin screens: Dashboard (live count cards + recent-activity feed), Products (searchable/filterable table, full editor with variants, bulk tiers, specs, multi-image reorder upload, document uploads, publish/archive, featured/best-seller toggles, CSV import/export with template + row errors), Categories (tree, add/edit/reorder, image, description, show/hide), Brands (logo, enable/disable), Inventory (stock per product/variant/branch, adjust with required reason, min stock levels, low/out-of-stock filters, movement history, CSV import/export), Audit Log (paginated, before/after values).
- Success screens after form submission show the server-generated reference number and hand off to a WhatsApp chat pre-filled with that reference.
- Tracking page requires reference number + mobile number; signed-in users see all their quotations in Account with Accept / Reject / Request Revision actions.

## Decisions, constraints & rationale

- Backend: Supabase (Bolt Database) with migrations and RLS on all tables (17 catalog/content tables + `profiles` for admin roles + enquiries, enquiry notes, quotations, quotation items, quotation revisions, dealer applications, plus new `stock_movements` and audit log tables).
- RLS: public read on published/active content; writes restricted to staff via `profiles.role` (admin/content/warehouse); guests can only submit enquiries/quotes; quotation owners can read their own. Admin panel access enforced at the database level (staff-only rules on every admin table).
- Audit log written on product, price, and stock changes (user_id, action, table, record_id, before, after, created_at).
- Data service layer (`catalog.ts`, `products.ts`, `content.ts`) queries Supabase but keeps original function names so pages are unchanged; mock data in `src/data/mock/` as fallback. Category delete added as a real data-layer helper.
- Admin routes live outside the public header/footer chrome in App.tsx.
- Seeded: 50 products, 50 images, 35 documents, 100 bulk tiers, 34 categories, 10 brands, 7 branches, 6 projects, 4 testimonials, 4 blog posts, 8 resources, 4 certifications.
- File storage live: private bucket for BOQ uploads (quote page) and dealer documents (PDF/Excel/JPG/PNG, max 10 MB); public-read `product-media` bucket for real product photos, admin-only writes.
- All public forms (Request Quote, Contact, Dealer application, bulk/project enquiry) save to DB; quote/contact details pre-filled for signed-in users.
- Reference numbers generated server-side: JMC-Q-YYYY-#### (quotes), JMC-E-… (enquiries), JMC-D-… (dealer applications). Verified end-to-end with a live test submission.
- Spam protection: honeypot field + 30-second throttle on all public forms.
- No design/layout changes during backend integration — only the data layer swapped; typecheck and build pass.
- Schema note: `products` table price column is `retail_price` (not `price`) — DB-side functions must reference it correctly.
- Product editor UX constraint: images/documents upload only after the product is saved once (editor saves, then unlocks uploads).
- `Logo` component takes a `variant` prop (not `light`) — relevant for admin layout theming.

## Open questions & assumptions

- Staff authentication/role assignment flow beyond `profiles.role` not yet detailed; admin panel assumes existing auth sets roles.
- Real product photography pending upload to Supabase Storage `product-media` bucket; product image records need updating.
- User-side verification of the WhatsApp popup handoff after quote submission still pending.
- FAQs seeding status not explicitly confirmed; only 4 certifications seeded — may need expansion.