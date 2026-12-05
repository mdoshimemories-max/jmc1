/*
# Harden is_admin helper function

## Overview
The `is_admin()` helper is used inside RLS write policies to determine whether
the signed-in user has the 'admin' role. The security linter flagged two issues:

1. Its search path was mutable, which could let an attacker redirect function
   lookups to a hostile schema.
2. It is a SECURITY DEFINER function executable by any authenticated user
   through the public RPC endpoint.

## Changes
1. Functions
   - Replace `is_admin()` body with `SET search_path = ''` (fully qualified
     table references) so the search path cannot be hijacked. Using CREATE OR
     REPLACE keeps the existing policy dependencies intact.
2. Security
   - Keep SECURITY DEFINER (policies need it to read profiles regardless of
     the caller's own RLS policies).
   - Revoke EXECUTE from PUBLIC and anon; grant EXECUTE only to authenticated.

## Notes
- The function is used by RLS policies; revoking public EXECUTE does not
  affect policy evaluation, which runs with definer rights internally.
*/

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;