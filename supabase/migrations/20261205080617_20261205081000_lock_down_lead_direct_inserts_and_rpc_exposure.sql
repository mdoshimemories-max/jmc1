/*
# Lock down direct writes to lead tables and helper function exposure

1. Purpose
- Lead intake (enquiries, quotation_items rows, dealer_applications) must happen
  only through the SECURITY DEFINER RPCs (submit_enquiry, submit_quotation,
  submit_dealer_application) which validate and stamp reference numbers.
- Direct table INSERT grants for anon/authenticated let a caller bypass the
  reference-number generation and validation. This migration replaces those
  broad insert policies with staff-only write rules.

2. Changes
- DROP broad public INSERT policies on enquiries, quotation_items,
  dealer_applications (and quotation_revisions if present).
- Staff retain full access via existing is_staff() policies.
- REVOKE EXECUTE on internal SECURITY DEFINER helpers that must never be
  called through the API: fn_audit_row_change, handle_new_user, is_admin,
  is_staff. Public intake RPCs (submit_*, lookup_quotation, quotation_action)
  keep their explicit grants.
- Explicitly re-grant EXECUTE on the intake RPCs to anon + authenticated so
  the public forms keep working.

3. Notes
- No data is removed; only privilege surface is reduced.
*/

DROP POLICY IF EXISTS "enquiries_public_insert" ON public.enquiries;
DROP POLICY IF EXISTS "dealer_public_insert" ON public.dealer_applications;
DROP POLICY IF EXISTS "quotation_items_public_insert" ON public.quotation_items;
DROP POLICY IF EXISTS "quotation_revisions_public_insert" ON public.quotation_revisions;

REVOKE EXECUTE ON FUNCTION public.fn_audit_row_change() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.is_staff() FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.submit_enquiry(jsonb) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_quotation(jsonb) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_dealer_application(jsonb) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lookup_quotation(text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.quotation_action(text, text, text) TO anon, authenticated;
