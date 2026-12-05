import { supabase } from './client';
import type { Profile, UserRole } from '@/lib/auth';

// ---- Profiles (account dashboard) ----

export async function updateProfile(
  userId: string,
  patch: { full_name?: string; mobile?: string; language?: string },
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('id', userId);
  return { error: error ? error.message : null };
}

export async function updateProfileRole(userId: string, role: UserRole): Promise<{ error: string | null }> {
  // Admin-only in practice (RLS allows only admins to change other rows, and
  // role changes on your own row are an admin operation done via dashboard).
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('profiles').update({ role }).eq('id', userId);
  return { error: error ? error.message : null };
}

// ---- Customer addresses ----

export interface AddressRow {
  id: string;
  label: string;
  address_line1: string;
  address_line2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
}

export async function fetchAddresses(): Promise<AddressRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('customer_addresses')
    .select('*')
    .order('is_default', { ascending: false })
    .order('created_at');
  if (error) throw error;
  return (data ?? []) as AddressRow[];
}

export interface AddressInput {
  label: string;
  address_line1: string;
  address_line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  is_default?: boolean;
}

export async function saveAddress(input: AddressInput): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Database is not configured.' };
  if (input.is_default) {
    // Clear the current default first; RLS scopes this to the signed-in user.
    await supabase.from('customer_addresses').update({ is_default: false }).eq('is_default', true);
  }
  const { error } = await supabase.from('customer_addresses').insert(input);
  return { error: error ? error.message : null };
}

export async function updateAddress(id: string, input: AddressInput): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Database is not configured.' };
  if (input.is_default) {
    await supabase.from('customer_addresses').update({ is_default: false }).eq('is_default', true);
  }
  const { error } = await supabase.from('customer_addresses').update(input).eq('id', id);
  return { error: error ? error.message : null };
}

export async function deleteAddress(id: string): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('customer_addresses').delete().eq('id', id);
  return { error: error ? error.message : null };
}

// ---- Business profile ----

export type VerificationStatus =
  | 'not_submitted' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'info_required';

export interface BusinessProfileRow {
  id: string;
  company_name: string;
  gstin: string | null;
  business_address: string | null;
  business_type: string | null;
  verification_status: VerificationStatus;
  credit_limit: number;
  customer_group: string | null;
}

export async function fetchBusinessProfile(): Promise<BusinessProfileRow | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('business_profiles')
    .select('*')
    .maybeSingle();
  if (error) throw error;
  return (data as BusinessProfileRow) ?? null;
}

export async function saveBusinessProfile(input: {
  company_name: string;
  gstin: string;
  business_address: string;
  business_type: string;
}): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Database is not configured.' };
  // First submission moves the record into "submitted"; later edits keep it
  // there unless an admin has already taken action.
  const existing = await fetchBusinessProfile();
  const status: VerificationStatus =
    existing && existing.verification_status !== 'not_submitted'
      ? existing.verification_status
      : 'submitted';
  const { error } = await supabase
    .from('business_profiles')
    .upsert({ ...input, verification_status: status, updated_at: new Date().toISOString() });
  return { error: error ? error.message : null };
}

// ---- Wishlist persistence ----

export async function fetchWishlistIds(): Promise<string[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('wishlists').select('product_id');
  if (error) return [];
  return (data ?? []).map((r: { product_id: string }) => r.product_id);
}

export async function addWishlistItem(productId: string): Promise<void> {
  if (!supabase) return;
  await supabase.from('wishlists').insert({ product_id: productId });
}

export async function removeWishlistItem(productId: string): Promise<void> {
  if (!supabase) return;
  await supabase.from('wishlists').delete().eq('product_id', productId);
}

/**
 * Merges a guest's local wishlist into the database after sign-in, then
 * returns the merged list. Local-only ids are inserted; the union is the
 * result. The caller clears localStorage afterwards.
 */
export async function mergeWishlistOnLogin(localIds: string[]): Promise<string[]> {
  const remote = await fetchWishlistIds();
  const merged = Array.from(new Set([...remote, ...localIds]));
  const toAdd = localIds.filter((id) => !remote.includes(id));
  if (toAdd.length && supabase) {
    await supabase.from('wishlists').insert(toAdd.map((product_id) => ({ product_id })));
  }
  return merged;
}
