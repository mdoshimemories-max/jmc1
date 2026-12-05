import { supabase } from './client';
import { uploadFormFile } from './leads';

// All functions here assume the signed-in user holds a staff role
// (admin / content / warehouse); RLS enforces this server-side.

// ---- Dashboard counts ----

export interface DashboardCounts {
  totalProducts: number;
  lowStock: number;
  outOfStock: number;
  newEnquiries: number;
  pendingQuotations: number;
  pendingDealers: number;
}

async function countIn(query: { table: string; column: string; values: string[] }): Promise<number> {
  if (!supabase) return 0;
  const { count, error } = await supabase
    .from(query.table)
    .select('id', { count: 'exact', head: true })
    .in(query.column, query.values);
  return error || count === null ? 0 : count;
}

async function countEq(table: string, column: string, value: string): Promise<number> {
  if (!supabase) return 0;
  const { count, error } = await supabase
    .from(table)
    .select('id', { count: 'exact', head: true })
    .eq(column, value);
  return error || count === null ? 0 : count;
}

export async function fetchDashboardCounts(): Promise<DashboardCounts> {
  if (!supabase) {
    return { totalProducts: 0, lowStock: 0, outOfStock: 0, newEnquiries: 0, pendingQuotations: 0, pendingDealers: 0 };
  }
  const [total, low, out, enquiries, quotations, dealers] = await Promise.all([
    countEq('products', 'status', 'published'),
    countEq('products', 'stock_status', 'low-stock'),
    countEq('products', 'stock_status', 'out-of-stock'),
    countEq('enquiries', 'status', 'new'),
    countIn({ table: 'quotations', column: 'status', values: ['submitted', 'under_review'] }),
    countIn({ table: 'dealer_applications', column: 'status', values: ['submitted', 'under_review'] }),
  ]);
  return { totalProducts: total, lowStock: low, outOfStock: out, newEnquiries: enquiries, pendingQuotations: quotations, pendingDealers: dealers };
}

export interface ActivityRow {
  id: string;
  action: string;
  table_name: string;
  record_id: string | null;
  created_at: string;
  user_id: string | null;
}

export async function fetchRecentActivity(limit = 12): Promise<ActivityRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('audit_log')
    .select('id, action, table_name, record_id, created_at, user_id')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) return [];
  return (data ?? []) as ActivityRow[];
}

// ---- Products ----

export interface AdminProductRow {
  id: string;
  sku: string;
  slug: string;
  name: string;
  description: string | null;
  category_id: string | null;
  brand_id: string | null;
  subcategory_slug: string | null;
  material: string | null;
  pressure_rating: string | null;
  color: string | null;
  finish: string | null;
  size: string | null;
  size_mm: number | null;
  unit: string | null;
  pack_size: number;
  moq: number;
  quantity_increment: number;
  retail_price: number;
  gst_rate: number;
  warranty: string | null;
  certifications: string[] | null;
  application: string | null;
  type: string;
  is_featured: boolean;
  is_best_seller: boolean;
  is_new: boolean;
  status: string;
  stock_status: string;
  price_visible: boolean;
  specs: { label: string; value: string }[];
  variants: { label: string; value: string }[];
  video_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
}

export async function fetchAdminProducts(): Promise<AdminProductRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('name');
  if (error) throw new Error(error.message);
  return (data ?? []) as AdminProductRow[];
}

export async function fetchProductFull(id: string): Promise<{
  product: AdminProductRow;
  images: { id: string; url: string; alt_text: string | null; sort_order: number }[];
  documents: { id: string; type: string; title: string; file_url: string }[];
  tiers: { id: string; min_qty: number; price: number }[];
} | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      product_images ( id, url, alt_text, sort_order ),
      product_documents ( id, type, title, file_url ),
      bulk_price_tiers ( id, min_qty, price )
    `)
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const row = data as AdminProductRow & {
    product_images: { id: string; url: string; alt_text: string | null; sort_order: number }[] | null;
    product_documents: { id: string; type: string; title: string; file_url: string }[] | null;
    bulk_price_tiers: { id: string; min_qty: number; price: number }[] | null;
  };
  return {
    product: row,
    images: [...(row.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    documents: row.product_documents ?? [],
    tiers: [...(row.bulk_price_tiers ?? [])].sort((a, b) => a.min_qty - b.min_qty),
  };
}

export interface ProductInput {
  name: string;
  sku: string;
  category_id: string;
  brand_id: string;
  subcategory_slug: string;
  description: string;
  material: string;
  pressure_rating: string;
  color: string;
  finish: string;
  size: string;
  size_mm: number | null;
  unit: string;
  pack_size: number;
  moq: number;
  quantity_increment: number;
  retail_price: number;
  gst_rate: number;
  warranty: string;
  application: string;
  type: string;
  is_featured: boolean;
  is_best_seller: boolean;
  is_new: boolean;
  status: string;
  stock_status: string;
  price_visible: boolean;
  specs: { label: string; value: string }[];
  variants: { label: string; value: string }[];
  video_url: string;
  seo_title: string;
  seo_description: string;
}

function slugify(s: string): string {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || `item-${Date.now()}`;
}

export async function createProduct(input: ProductInput): Promise<{ id?: string; error?: string }> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { data: dup, error: dupErr } = await supabase
    .from('products')
    .select('id')
    .eq('sku', input.sku.trim())
    .maybeSingle();
  if (dupErr) return { error: dupErr.message };
  if (dup) return { error: `SKU "${input.sku}" is already used by another product.` };

  const slugBase = slugify(input.name);
  const { data: slugTaken } = await supabase.from('products').select('id').eq('slug', slugBase).maybeSingle();
  const slug = slugTaken ? `${slugBase}-${Date.now().toString(36)}` : slugBase;

  const { data, error } = await supabase
    .from('products')
    .insert({ ...input, slug, certifications: [] })
    .select('id')
    .single();
  if (error) return { error: error.message };
  return { id: (data as { id: string }).id };
}

export async function updateProduct(
  id: string,
  input: ProductInput,
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { data: dup, error: dupErr } = await supabase
    .from('products')
    .select('id')
    .eq('sku', input.sku.trim())
    .neq('id', id)
    .maybeSingle();
  if (dupErr) return { error: dupErr.message };
  if (dup) return { error: `SKU "${input.sku}" is already used by another product.` };

  const { error } = await supabase.from('products').update({ ...input }).eq('id', id);
  return { error: error ? error.message : undefined };
}

export async function setProductStatus(id: string, status: 'published' | 'draft' | 'archived'): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('products').update({ status }).eq('id', id);
  return { error: error ? error.message : undefined };
}

export async function deleteProduct(id: string): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('products').delete().eq('id', id);
  return { error: error ? error.message : undefined };
}

// ---- Product images / documents / tiers ----

export async function uploadProductImage(file: File, productId: string): Promise<{ url?: string; error?: string }> {
  const up = await uploadFormFile('product-media', file, `products/${productId}`);
  if (up.error || !up.path) return { error: up.error ?? 'Upload failed.' };
  if (!supabase) return { error: 'Database is not configured.' };
  const { data } = supabase.storage.from('product-media').getPublicUrl(up.path);
  return { url: data.publicUrl };
}

export async function replaceProductImages(
  productId: string,
  images: { url: string; alt_text: string; sort_order: number }[],
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Database is not configured.' };
  const del = await supabase.from('product_images').delete().eq('product_id', productId);
  if (del.error) return { error: del.error.message };
  if (!images.length) return {};
  const ins = await supabase.from('product_images').insert(images.map((i) => ({ ...i, product_id: productId })));
  return { error: ins.error ? ins.error.message : undefined };
}

export async function replaceProductDocuments(
  productId: string,
  docs: { type: 'datasheet' | 'installation' | 'catalogue'; title: string; file_url: string }[],
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Database is not configured.' };
  const del = await supabase.from('product_documents').delete().eq('product_id', productId);
  if (del.error) return { error: del.error.message };
  if (!docs.length) return {};
  const ins = await supabase.from('product_documents').insert(docs.map((d) => ({ ...d, product_id: productId })));
  return { error: ins.error ? ins.error.message : undefined };
}

export async function replaceProductTiers(
  productId: string,
  tiers: { min_qty: number; price: number }[],
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Database is not configured.' };
  const del = await supabase.from('bulk_price_tiers').delete().eq('product_id', productId);
  if (del.error) return { error: del.error.message };
  if (!tiers.length) return {};
  const ins = await supabase.from('bulk_price_tiers').insert(tiers.map((t) => ({ ...t, product_id: productId })));
  return { error: ins.error ? ins.error.message : undefined };
}

// ---- Categories & brands ----

export async function fetchAdminCategories(): Promise<
  { id: string; name: string; name_guj: string | null; slug: string; parent_id: string | null; description: string | null; image_url: string | null; display_order: number; is_active: boolean }[]
> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('categories').select('*').order('display_order');
  if (error) throw new Error(error.message);
  return (data ?? []) as never[];
}

export async function upsertCategory(
  row: { id?: string; name: string; slug: string; parent_id: string | null; description: string; image_url: string; display_order: number; is_active: boolean },
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('categories').upsert({ ...row, name_guj: null });
  return { error: error ? error.message : undefined };
}

export async function fetchAdminBrands(): Promise<
  { id: string; name: string; slug: string; logo_url: string | null; description: string | null; is_active: boolean }[]
> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('brands').select('*').order('name');
  if (error) throw new Error(error.message);
  return (data ?? []) as never[];
}

export async function deleteCategory(id: string): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('categories').delete().eq('id', id);
  return { error: error ? error.message : undefined };
}

export async function upsertBrand(
  row: { id?: string; name: string; slug: string; logo_url: string; description: string; is_active: boolean },
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('brands').upsert(row);
  return { error: error ? error.message : undefined };
}

// ---- Inventory ----

export interface InventoryRow {
  id: string;
  product_id: string;
  variant_id: string | null;
  branch_id: string;
  available: number;
  reserved: number;
  damaged: number;
  min_stock_level: number;
  product_name?: string;
  product_sku?: string;
}

export async function fetchInventory(): Promise<InventoryRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('inventory')
    .select('*, products ( name, sku )')
    .order('product_id');
  if (error) throw new Error(error.message);
  return ((data ?? []) as (InventoryRow & { products: { name: string; sku: string } | null })[]).map((r) => ({
    ...r,
    product_name: r.products?.name ?? '',
    product_sku: r.products?.sku ?? '',
  }));
}

export async function upsertInventoryRow(row: {
  id?: string;
  product_id: string;
  variant_id: string | null;
  branch_id: string;
  available: number;
  reserved: number;
  damaged: number;
  min_stock_level: number;
}): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('inventory').upsert(row);
  return { error: error ? error.message : undefined };
}

export interface MovementRow {
  id: string;
  product_id: string;
  branch_id: string;
  change: number;
  reason: string;
  created_at: string;
  user_id: string | null;
}

export async function addStockMovement(row: {
  product_id: string;
  branch_id: string;
  change: number;
  reason: string;
}): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { error } = await supabase.from('stock_movements').insert(row);
  return { error: error ? error.message : undefined };
}

export async function fetchStockMovements(limit = 100): Promise<MovementRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('stock_movements')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) return [];
  return (data ?? []) as MovementRow[];
}

/** Adjusts stock and records the movement in one step. */
export async function adjustStock(row: {
  product_id: string;
  branch_id: string;
  delta: number;
  reason: string;
  min_stock_level?: number;
}): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Database is not configured.' };
  const { data: existing } = await supabase
    .from('inventory')
    .select('id, available')
    .eq('product_id', row.product_id)
    .eq('branch_id', row.branch_id)
    .maybeSingle();

  if (existing) {
    const upd = await supabase
      .from('inventory')
      .update({ available: Math.max(0, (existing as { available: number }).available + row.delta) })
      .eq('id', (existing as { id: string }).id);
    if (upd.error) return { error: upd.error.message };
  } else {
    const ins = await supabase.from('inventory').upsert({
      product_id: row.product_id,
      branch_id: row.branch_id,
      available: Math.max(0, row.delta),
      reserved: 0,
      damaged: 0,
      min_stock_level: row.min_stock_level ?? 0,
    });
    if (ins.error) return { error: ins.error.message };
  }
  return addStockMovement({ product_id: row.product_id, branch_id: row.branch_id, change: row.delta, reason: row.reason });
}

// ---- Lookups ----

export interface BranchLite { id: string; name: string; city: string }

export async function fetchBranchesLite(): Promise<BranchLite[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('branches').select('id, name, city').order('city');
  if (error) return [];
  return (data ?? []) as BranchLite[];
}

// ---- CSV helpers ----

export function toCsv(headers: string[], rows: (string | number | boolean | null)[][]): string {
  const esc = (v: string | number | boolean | null) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
}

export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let cur: string[] = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') { cur.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      cur.push(field);
      rows.push(cur);
      cur = [];
      field = '';
    } else field += c;
  }
  if (field || cur.length) { cur.push(field); rows.push(cur); }
  return rows.filter((r) => r.some((v) => v.trim() !== ''));
}
