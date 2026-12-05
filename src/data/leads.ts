import { supabase } from './client';

export interface SubmitResult {
  ref?: string;
  error?: string;
}

/**
 * Client-side spam guard for public forms:
 *  - honeypot: a hidden field humans never fill; if it has a value the
 *    submit is silently rejected.
 *  - throttle: at most one submit per key every 30 seconds.
 * This is basic deterrent only — real rate limiting happens server-side.
 */
export function useFormGuard(key: string) {
  const check = (honeyValue: string): string | null => {
    if (honeyValue) return 'Submission blocked. Please try again.';
    const last = Number(localStorage.getItem(`jmc-form-${key}`) ?? 0);
    if (Date.now() - last < 30_000) {
      return 'You just submitted this form. Please wait a moment before submitting again.';
    }
    return null;
  };
  const stamp = () => localStorage.setItem(`jmc-form-${key}`, String(Date.now()));
  return { check, stamp };
}

export function uploadFormFile(
  bucket: 'boq-files' | 'business-documents' | 'product-media',
  file: File,
  folder: string,
): Promise<{ path?: string; error?: string }> {
  if (!supabase) return Promise.resolve({ error: 'File storage is not configured.' });
  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') ?? 'bin';
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  return supabase.storage
    .from(bucket)
    .upload(path, file, { contentType: file.type || undefined })
    .then(({ error }) => (error ? { error: error.message } : { path }))
    .catch(() => ({ error: 'Could not upload the file. Check its size and type (max 10 MB).' }));
}

// ---- Quote / RFQ submission ----

export interface QuotationItemInput {
  product_id?: string;
  name: string;
  sku?: string;
  qty: number;
}

export async function submitQuotation(payload: {
  customer_name: string;
  mobile: string;
  email?: string;
  company?: string;
  gstin?: string;
  project_name?: string;
  project_location?: string;
  required_date?: string;
  instructions?: string;
  boq_file_path?: string;
  items: QuotationItemInput[];
}): Promise<SubmitResult> {
  if (!supabase) return { error: 'Database is not configured. Please call us instead.' };
  const { data, error } = await supabase.rpc('submit_quotation', { p: payload });
  if (error) return { error: error.message };
  return { ref: (data as string) ?? undefined };
}

// ---- Contact / bulk enquiry submission ----

export async function submitEnquiry(payload: {
  source?: string;
  name: string;
  mobile?: string;
  email?: string;
  subject?: string;
  message?: string;
  preferred_contact?: string;
}): Promise<SubmitResult> {
  if (!supabase) return { error: 'Database is not configured. Please call us instead.' };
  const { data, error } = await supabase.rpc('submit_enquiry', { p: payload });
  if (error) return { error: error.message };
  return { ref: (data as string) ?? undefined };
}

// ---- Dealer application submission ----

export async function submitDealerApplication(payload: {
  business_name: string;
  contact_person: string;
  mobile: string;
  email?: string;
  gstin?: string;
  address?: string;
  business_type?: string;
  expected_volume?: string;
  document_paths?: string[];
}): Promise<SubmitResult> {
  if (!supabase) return { error: 'Database is not configured. Please call us instead.' };
  const { data, error } = await supabase.rpc('submit_dealer_application', { p: payload });
  if (error) return { error: error.message };
  return { ref: (data as string) ?? undefined };
}

// ---- Quotation tracking (reference + mobile) ----

export interface QuotationDetail {
  id: string;
  reference_no: string;
  status: string;
  customer_name: string;
  mobile: string;
  project_name: string | null;
  project_location: string | null;
  total: number;
  discount: number;
  delivery_charge: number;
  valid_until: string | null;
  terms: string | null;
  created_at: string;
  items: {
    name_snapshot: string;
    sku_snapshot: string | null;
    qty: number;
    unit_price: number;
    line_total: number;
  }[];
}

export async function lookupQuotation(
  refNo: string,
  mobile: string,
): Promise<{ data: QuotationDetail | null; error?: string }> {
  if (!supabase) return { data: null, error: 'Database is not configured.' };
  const { data, error } = await supabase.rpc('lookup_quotation', {
    p_ref: refNo.trim(),
    p_mobile: mobile.trim(),
  });
  if (error) return { data: null, error: error.message };
  return { data: (data as QuotationDetail | null) ?? null };
}

export type QuotationAction = 'accepted' | 'rejected' | 'revision_requested';

export async function quotationAction(
  refNo: string,
  mobile: string,
  action: QuotationAction,
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { data, error } = await supabase.rpc('quotation_action', {
    p_ref: refNo.trim(),
    p_mobile: mobile.trim(),
    p_action: action,
  });
  if (error) return { error: error.message };
  const result = data as string;
  return result === 'ok' ? {} : { error: result };
}

// ---- Logged-in user's quotations (Account area) ----

export interface MyQuotationRow {
  id: string;
  reference_no: string;
  status: string;
  project_name: string | null;
  total: number;
  created_at: string;
}

export async function fetchMyQuotations(): Promise<MyQuotationRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('quotations')
    .select('id, reference_no, status, project_name, total, created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as MyQuotationRow[];
}
