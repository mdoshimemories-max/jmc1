import { supabase } from './client';

// Admin extension data layer: enquiries, quotations, dealers, customers,
// pricing, branches, content, reports, settings. Staff-only; RLS enforces.

type Err = { error?: string };
const msg = (e: unknown): string => (e instanceof Error ? e.message : String(e));

// ---- Staff list (for assignment dropdowns) ----

export interface StaffRow { id: string; full_name: string | null; role: string }

export async function fetchStaff(): Promise<StaffRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role')
    .in('role', ['admin', 'sales', 'support'])
    .order('full_name');
  if (error) throw new Error(error.message);
  return (data ?? []) as StaffRow[];
}

// ---- Enquiries ----

export interface AdminEnquiryRow {
  id: string;
  reference_no: string;
  source: string | null;
  name: string;
  mobile: string | null;
  email: string | null;
  subject: string | null;
  message: string | null;
  preferred_contact: string | null;
  status: string;
  assigned_to: string | null;
  follow_up_date: string | null;
  lost_reason: string | null;
  created_at: string;
}

export async function fetchAdminEnquiries(): Promise<AdminEnquiryRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('enquiries')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as AdminEnquiryRow[];
}

export async function updateEnquiry(
  id: string,
  patch: Partial<Pick<AdminEnquiryRow, 'status' | 'assigned_to' | 'follow_up_date' | 'lost_reason'>>,
): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('enquiries').update(patch).eq('id', id);
  return { error: error?.message };
}

export interface EnquiryNoteRow {
  id: string;
  enquiry_id: string;
  body: string;
  created_at: string;
  author_id: string | null;
}

export async function fetchEnquiryNotes(enquiryId: string): Promise<EnquiryNoteRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('enquiry_notes')
    .select('*')
    .eq('enquiry_id', enquiryId)
    .order('created_at', { ascending: true });
  if (error) return [];
  return (data ?? []) as EnquiryNoteRow[];
}

export async function addEnquiryNote(enquiryId: string, body: string): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('enquiry_notes').insert({ enquiry_id: enquiryId, body });
  return { error: error?.message };
}

// ---- Quotations ----

export interface AdminQuotationRow {
  id: string;
  reference_no: string;
  user_id: string | null;
  customer_name: string;
  mobile: string | null;
  email: string | null;
  company: string | null;
  gstin: string | null;
  project_name: string | null;
  project_location: string | null;
  required_date: string | null;
  instructions: string | null;
  status: string;
  assigned_to: string | null;
  valid_until: string | null;
  discount: number;
  delivery_charge: number;
  terms: string | null;
  total: number;
  boq_file_path: string | null;
  created_at: string;
}

export async function fetchAdminQuotations(): Promise<AdminQuotationRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('quotations')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as AdminQuotationRow[];
}

export interface AdminQuotationItemRow {
  id?: string;
  product_id: string | null;
  name_snapshot: string;
  sku_snapshot: string;
  qty: number;
  unit_price: number;
  gst_rate: number;
  line_total: number;
}

export interface AdminRevisionRow {
  id: string;
  quotation_id: string;
  version_no: number;
  note: string | null;
  snapshot: Record<string, unknown> | null;
  created_at: string;
}

export async function fetchAdminQuotationDetail(quotationId: string): Promise<{
  quotation: AdminQuotationRow;
  items: AdminQuotationItemRow[];
  revisions: AdminRevisionRow[];
} | null> {
  if (!supabase) return null;
  const { data: quotation, error } = await supabase
    .from('quotations')
    .select('*')
    .eq('id', quotationId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!quotation) return null;
  const [itemsRes, revRes] = await Promise.all([
    supabase.from('quotation_items').select('*').eq('quotation_id', quotationId).order('name_snapshot'),
    supabase.from('quotation_revisions').select('*').eq('quotation_id', quotationId).order('version_no', { ascending: false }),
  ]);
  return {
    quotation: quotation as AdminQuotationRow,
    items: (itemsRes.data ?? []) as AdminQuotationItemRow[],
    revisions: (revRes.data ?? []) as AdminRevisionRow[],
  };
}

export async function updateQuotation(
  id: string,
  patch: Partial<Pick<AdminQuotationRow, 'status' | 'assigned_to' | 'valid_until' | 'discount' | 'delivery_charge' | 'terms' | 'total' | 'gstin'>>,
): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('quotations').update(patch).eq('id', id);
  return { error: error?.message };
}

export async function replaceQuotationItems(
  quotationId: string,
  items: AdminQuotationItemRow[],
): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  const del = await supabase.from('quotation_items').delete().eq('quotation_id', quotationId);
  if (del.error) return { error: del.error.message };
  if (!items.length) return {};
  const ins = await supabase
    .from('quotation_items')
    .insert(items.map((i) => ({ ...i, quotation_id: quotationId })));
  return { error: ins.error?.message };
}

export async function addQuotationRevision(
  quotationId: string,
  versionNo: number,
  note: string,
  snapshot: Record<string, unknown>,
): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase
    .from('quotation_revisions')
    .insert({ quotation_id: quotationId, version_no: versionNo, note, snapshot });
  return { error: error?.message };
}

export async function convertQuotationToOrder(quotationId: string): Promise<{ orderNo?: string; error?: string }> {
  if (!supabase) return { error: 'Database is not configured.' };
  const detail = await fetchAdminQuotationDetail(quotationId);
  if (!detail) return { error: 'Quotation not found.' };
  const q = detail.quotation;
  const ins = await supabase
    .from('orders')
    .insert({
      quotation_id: q.id,
      user_id: q.user_id,
      customer_name: q.customer_name,
      mobile: q.mobile ?? '',
      total: q.total,
      status: 'placed',
    })
    .select('order_no')
    .single();
  if (ins.error) return { error: ins.error.message };
  const orderNo = (ins.data as { order_no: string }).order_no;
  if (detail.items.length) {
    const orderIdRes = await supabase.from('orders').select('id').eq('order_no', orderNo).maybeSingle();
    const orderId = (orderIdRes.data as { id: string } | null)?.id;
    if (orderId) {
      await supabase.from('order_items').insert(
        detail.items.map((i) => ({
          order_id: orderId,
          product_id: i.product_id,
          name_snapshot: i.name_snapshot,
          sku_snapshot: i.sku_snapshot,
          qty: i.qty,
          unit_price: i.unit_price,
          line_total: i.line_total,
        })),
      );
    }
  }
  const upd = await updateQuotation(quotationId, { status: 'converted' });
  if (upd.error) return { error: upd.error };
  return { orderNo };
}

export async function signBoqUrl(path: string): Promise<{ url?: string; error?: string }> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { data, error } = await supabase.storage.from('boq-files').createSignedUrl(path, 300);
  if (error) return { error: error.message };
  return { url: data?.signedUrl };
}

// ---- Dealer applications ----

export interface AdminDealerRow {
  id: string;
  reference_no: string;
  business_name: string;
  contact_person: string;
  mobile: string | null;
  email: string | null;
  gstin: string | null;
  address: string | null;
  business_type: string | null;
  expected_volume: string | null;
  status: string;
  notes: string | null;
  document_paths: string[] | null;
  reviewed_at: string | null;
  created_at: string;
}

export async function fetchDealerApplications(): Promise<AdminDealerRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('dealer_applications')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as AdminDealerRow[];
}

export async function reviewDealerApplication(input: {
  id: string;
  status: 'approved' | 'rejected' | 'info_requested';
  notes?: string;
  userId?: string | null;
  customerGroup?: string;
  creditLimit?: number;
  paymentTerms?: string;
}): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error: updErr } = await supabase
    .from('dealer_applications')
    .update({ status: input.status, notes: input.notes ?? null, reviewed_at: new Date().toISOString() })
    .eq('id', input.id);
  if (updErr) return { error: updErr.message };

  if (input.status === 'approved' && input.userId) {
    const { error: roleErr } = await supabase
      .from('profiles')
      .update({ role: 'business_customer' })
      .eq('id', input.userId);
    if (roleErr) return { error: `Approved, but role upgrade failed: ${roleErr.message}` };
    const { error: bizErr } = await supabase.from('business_profiles').upsert({
      user_id: input.userId,
      customer_group: input.customerGroup ?? 'standard',
      credit_limit: input.creditLimit ?? 0,
      payment_terms: input.paymentTerms ?? '',
      verification_status: 'verified',
    });
    if (bizErr) return { error: `Approved, but saving credit terms failed: ${bizErr.message}` };
  }
  return {};
}

/** Links a dealer application to an existing signed-in account by email. */
export async function findUserIdByEmail(email: string): Promise<string | null> {
  if (!supabase || !email) return null;
  const { data } = await supabase.from('profiles').select('id').eq('email', email.trim().toLowerCase()).maybeSingle();
  return (data as { id: string } | null)?.id ?? null;
}

// ---- Customers ----

export interface AdminCustomerRow {
  id: string;
  email: string;
  full_name: string | null;
  mobile: string | null;
  role: string;
  is_blocked: boolean;
  created_at: string;
  company_name: string | null;
  customer_group: string | null;
  credit_limit: number | null;
  payment_terms: string | null;
  price_list_id: string | null;
}

export async function fetchCustomers(): Promise<AdminCustomerRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('profiles')
    .select(`
      id, email, full_name, mobile, role, is_blocked, created_at,
      business_profiles ( company_name, customer_group, credit_limit, payment_terms ),
      price_list_assignments ( price_list_id )
    `)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return ((data ?? []) as (Omit<AdminCustomerRow, 'company_name' | 'customer_group' | 'credit_limit' | 'payment_terms' | 'price_list_id'> & {
    business_profiles: { company_name: string; customer_group: string; credit_limit: number; payment_terms: string }[] | null;
    price_list_assignments: { price_list_id: string }[] | null;
  })[]).map((r) => ({
    ...r,
    company_name: r.business_profiles?.[0]?.company_name ?? null,
    customer_group: r.business_profiles?.[0]?.customer_group ?? null,
    credit_limit: r.business_profiles?.[0]?.credit_limit ?? null,
    payment_terms: r.business_profiles?.[0]?.payment_terms ?? null,
    price_list_id: r.price_list_assignments?.[0]?.price_list_id ?? null,
  }));
}

export async function updateCustomer(id: string, patch: { role?: string; is_blocked?: boolean }): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('profiles').update(patch).eq('id', id);
  return { error: error?.message };
}

export async function upsertCustomerBusiness(userId: string, patch: {
  customer_group?: string;
  credit_limit?: number;
  payment_terms?: string;
  company_name?: string;
}): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('business_profiles').upsert({ user_id: userId, ...patch });
  return { error: error?.message };
}

export async function fetchCustomerQuotations(userId: string): Promise<{ reference_no: string; status: string; total: number; created_at: string }[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('quotations')
    .select('reference_no, status, total, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) return [];
  return (data ?? []) as { reference_no: string; status: string; total: number; created_at: string }[];
}

export async function fetchCustomerOrders(userId: string): Promise<{ order_no: string; status: string; total: number; created_at: string }[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('orders')
    .select('order_no, status, total, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) return [];
  return (data ?? []) as { order_no: string; status: string; total: number; created_at: string }[];
}

// ---- Price lists ----

export interface PriceListRow {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
  item_count?: number;
}

export async function fetchPriceLists(): Promise<PriceListRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('price_lists')
    .select('id, name, description, is_active, price_list_items ( count )')
    .order('name');
  if (error) throw new Error(error.message);
  return ((data ?? []) as (PriceListRow & { price_list_items: { count: number }[] | null })[]).map((r) => ({
    id: r.id, name: r.name, description: r.description, is_active: r.is_active,
    item_count: r.price_list_items?.[0]?.count ?? 0,
  }));
}

export async function upsertPriceList(row: { id?: string; name: string; description: string; is_active: boolean }): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('price_lists').upsert(row);
  return { error: error?.message };
}

export async function deletePriceList(id: string): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('price_lists').delete().eq('id', id);
  return { error: error?.message };
}

export interface PriceListItemRow {
  id?: string;
  product_id: string;
  unit_price: number;
  min_qty: number;
  product_name?: string;
  product_sku?: string;
}

export async function fetchPriceListItems(listId: string): Promise<PriceListItemRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('price_list_items')
    .select('id, product_id, unit_price, min_qty, products ( name, sku )')
    .eq('price_list_id', listId)
    .order('product_id');
  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as (PriceListItemRow & { products: { name: string; sku: string } | null })[]).map((r) => ({
    ...r,
    product_name: r.products?.name ?? '',
    product_sku: r.products?.sku ?? '',
  }));
}

export async function upsertPriceListItem(listId: string, row: { product_id: string; unit_price: number; min_qty: number }): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('price_list_items').upsert(
    { ...row, price_list_id: listId },
    { onConflict: 'price_list_id,product_id' },
  );
  return { error: error?.message };
}

export async function deletePriceListItem(id: string): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('price_list_items').delete().eq('id', id);
  return { error: error?.message };
}

export async function assignPriceList(userId: string, listId: string | null): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  if (!listId) {
    const { error } = await supabase.from('price_list_assignments').delete().eq('user_id', userId);
    return { error: error?.message };
  }
  const { error } = await supabase.from('price_list_assignments').upsert({ user_id: userId, price_list_id: listId }, { onConflict: 'user_id' });
  return { error: error?.message };
}

// ---- Branches & delivery ----

export interface AdminBranchRow {
  id: string;
  name: string;
  city: string;
  district: string | null;
  pincode: string | null;
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  hours: string | null;
  is_head_office: boolean;
  is_active: boolean;
}

export async function fetchAdminBranches(): Promise<AdminBranchRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('branches').select('*').order('city');
  if (error) throw new Error(error.message);
  return (data ?? []) as AdminBranchRow[];
}

export async function upsertBranch(row: AdminBranchRow): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('branches').upsert(row);
  return { error: error?.message };
}

export interface PincodeRow {
  pincode: string;
  branch_id: string | null;
  is_serviceable: boolean;
  delivery_charge: number;
  eta_days: number;
}

export async function fetchPincodes(): Promise<PincodeRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('pincode_serviceability')
    .select('*')
    .order('pincode');
  if (error) throw new Error(error.message);
  return (data ?? []) as PincodeRow[];
}

export async function upsertPincode(row: PincodeRow): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('pincode_serviceability').upsert(row, { onConflict: 'pincode' });
  return { error: error?.message };
}

export async function deletePincode(pincode: string): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('pincode_serviceability').delete().eq('pincode', pincode);
  return { error: error?.message };
}

// ---- Content management (generic per table) ----

export const CONTENT_TABLES = ['homepage_banners', 'testimonials', 'faqs', 'projects', 'blog_posts', 'resources'] as const;
export type ContentTable = (typeof CONTENT_TABLES)[number];

export async function fetchContentRows<T>(table: ContentTable): Promise<T[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from(table).select('*').limit(200);
  if (error) throw new Error(error.message);
  return (data ?? []) as T[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function upsertContentRow(table: ContentTable, row: any): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from(table).upsert(row);
  return { error: error?.message };
}

export async function deleteContentRow(table: ContentTable, id: string): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from(table).delete().eq('id', id);
  return { error: error?.message };
}

// ---- Reports ----

export interface ReportResult {
  quotationByStatus: { status: string; count: number }[];
  enquiriesBySource: { source: string; count: number }[];
  topQuotedProducts: { name: string; sku: string; quoted_times: number; total_qty: number }[];
  lowStock: { name: string; sku: string; available: number; min_stock_level: number }[];
  totals: { quotations: number; orders: number; conversionPct: number };
}

export async function fetchReports(): Promise<ReportResult> {
  const empty: ReportResult = {
    quotationByStatus: [], enquiriesBySource: [], topQuotedProducts: [], lowStock: [],
    totals: { quotations: 0, orders: 0, conversionPct: 0 },
  };
  if (!supabase) return empty;
  try {
    const [qStatus, enqSrc, items, low, qCount, oCount] = await Promise.all([
      supabase.from('quotations').select('status'),
      supabase.from('enquiries').select('source'),
      supabase.from('quotation_items').select('name_snapshot, sku_snapshot, qty'),
      supabase.from('inventory').select('available, min_stock_level, products ( name, sku )').lt('available', 1),
      supabase.from('quotations').select('id', { count: 'exact', head: true }),
      supabase.from('orders').select('id', { count: 'exact', head: true }),
    ]);

    const statusCounts = new Map<string, number>();
    (qStatus.data ?? []).forEach((r) => {
      const s = (r as { status: string }).status;
      statusCounts.set(s, (statusCounts.get(s) ?? 0) + 1);
    });

    const sourceCounts = new Map<string, number>();
    (enqSrc.data ?? []).forEach((r) => {
      const s = (r as { source: string | null }).source ?? 'unknown';
      sourceCounts.set(s, (sourceCounts.get(s) ?? 0) + 1);
    });

    const prodCounts = new Map<string, { name: string; sku: string; quoted_times: number; total_qty: number }>();
    (items.data ?? []).forEach((r) => {
      const it = r as { name_snapshot: string; sku_snapshot: string; qty: number };
      const key = it.sku_snapshot || it.name_snapshot;
      const cur = prodCounts.get(key) ?? { name: it.name_snapshot, sku: it.sku_snapshot, quoted_times: 0, total_qty: 0 };
      cur.quoted_times++;
      cur.total_qty += it.qty;
      prodCounts.set(key, cur);
    });

    const quotations = qCount.count ?? 0;
    const orders = oCount.count ?? 0;

    return {
      quotationByStatus: [...statusCounts.entries()].map(([status, count]) => ({ status, count })).sort((a, b) => b.count - a.count),
      enquiriesBySource: [...sourceCounts.entries()].map(([source, count]) => ({ source, count })).sort((a, b) => b.count - a.count),
      topQuotedProducts: [...prodCounts.values()].sort((a, b) => b.quoted_times - a.quoted_times).slice(0, 10),
      lowStock: ((low.data ?? []) as unknown as { available: number; min_stock_level: number; products: { name: string; sku: string } | null }[])
        .map((r) => ({ name: r.products?.name ?? '', sku: r.products?.sku ?? '', available: r.available, min_stock_level: r.min_stock_level })),
      totals: {
        quotations,
        orders,
        conversionPct: quotations > 0 ? Math.round((orders / quotations) * 1000) / 10 : 0,
      },
    };
  } catch (e) {
    throw new Error(msg(e));
  }
}

// ---- Site settings ----

export interface SiteSettings {
  company_name: string;
  gstin: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  enable_checkout: boolean;
  show_public_prices: boolean;
  free_delivery_threshold: number;
  default_delivery_charge: number;
  default_eta_days: number;
}

export async function fetchSiteSettings(): Promise<SiteSettings | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as SiteSettings | null) ?? null;
}

export async function updateSiteSettings(patch: Partial<SiteSettings>): Promise<Err> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('site_settings').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', 1);
  return { error: error?.message };
}
