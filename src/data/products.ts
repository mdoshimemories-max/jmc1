import { execute } from './client';
import { placeholderImage } from './placeholders';
import type { Product, ProductCategory, Material, BulkPricingTier } from '@/types';
import {
  products as mockProducts,
  getProductBySlug as mockGetProductBySlug,
  getProductsByCategory as mockGetProductsByCategory,
  getProductsBySubcategory as mockGetProductsBySubcategory,
  getFeaturedProducts as mockGetFeaturedProducts,
  getNewArrivals as mockGetNewArrivals,
  getBestSellers as mockGetBestSellers,
  getRelatedProducts as mockGetRelatedProducts,
  searchProducts as mockSearchProducts,
  getAutosuggestions as mockGetAutosuggestions,
} from './mock/products';

// ----- Row shapes returned by the database -----

interface DbProductRow {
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
  retail_price: number;
  warranty: string | null;
  certifications: string[] | null;
  application: string | null;
  type: 'residential' | 'commercial' | 'both';
  is_featured: boolean;
  is_best_seller: boolean;
  is_new: boolean;
  stock_status: Product['stock'];
  rating: number;
  review_count: number;
  price_visible: boolean;
  specs: { label: string; value: string }[];
  variants: { label: string; value: string }[];
  video_url: string | null;
}

interface DbImageRow { product_id: string; url: string; alt_text: string | null; sort_order: number }
interface DbDocRow { product_id: string; type: 'datasheet' | 'installation' | 'catalogue'; title: string; file_url: string }
interface DbTierRow { product_id: string; min_qty: number; price: number }

interface DbCategoryRow { id: string; slug: string; name: string; parent_id: string | null }
interface DbBrandRow { id: string; slug: string; name: string }

// Nested relationship payloads when using Supabase joins.
interface DbProductJoined extends DbProductRow {
  categories_parent: DbCategoryRow | DbCategoryRow[] | null;
  categories: DbCategoryRow | DbCategoryRow[] | null;
  brands: DbBrandRow | DbBrandRow[] | null;
  product_images: DbImageRow[] | null;
  product_documents: DbDocRow[] | null;
  bulk_price_tiers: DbTierRow[] | null;
}

const PRODUCT_SELECT = `
  id, sku, slug, name, description, category_id, brand_id, subcategory_slug,
  material, pressure_rating, color, finish, size, size_mm, unit, pack_size, moq,
  retail_price, warranty, certifications, application, type, is_featured,
  is_best_seller, is_new, stock_status, rating, review_count, price_visible,
  specs, variants, video_url,
  categories!products_category_id_fkey ( id, slug, name, parent_id ),
  brands ( id, slug, name ),
  product_images ( url, alt_text, sort_order ),
  product_documents ( type, title, file_url ),
  bulk_price_tiers ( min_qty, price )
` as const;

// The categories relationship resolves by category_id (parent); a second
// embedded name would be ambiguous, so we rely on PostgREST returning the
// row under the `categories` key.

function firstEmbed<T>(v: T | T[] | null | undefined): T | null {
  if (Array.isArray(v)) return v.length ? v[0] : null;
  return v ?? null;
}

function rowToProduct(row: DbProductJoined): Product {
  const parent = firstEmbed(row.categories_parent) ?? firstEmbed(row.categories);
  const brand = firstEmbed(row.brands);
  const images = [...(row.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const gallery = images.map((i) => i.url);
  const catSlug = parent?.slug ?? '';
  const imgFallback =
    gallery[0] ?? placeholderImage(catSlug, row.name, Math.abs(hashCode(row.slug)) % 50 + 1);
  const tiers: BulkPricingTier[] = (row.bulk_price_tiers ?? [])
    .map((t) => ({ minQty: t.min_qty, pricePerUnit: t.price }))
    .sort((a, b) => a.minQty - b.minQty);

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    sku: row.sku,
    brand: brand?.name ?? '',
    brandSlug: brand?.slug ?? '',
    category: catSlug as ProductCategory,
    categorySlug: catSlug,
    subcategory: row.subcategory_slug ?? '',
    subcategorySlug: row.subcategory_slug ?? '',
    image: imgFallback,
    gallery: gallery.length ? gallery : [imgFallback],
    material: (row.material ?? 'PVC') as Material,
    size: row.size ?? '',
    sizeMm: row.size_mm ?? 0,
    pressureRating: row.pressure_rating ?? undefined,
    color: row.color ?? undefined,
    finish: row.finish ?? undefined,
    application: row.application ?? '',
    type: row.type,
    certification: row.certifications ?? undefined,
    price: Number(row.retail_price),
    priceVisible: row.price_visible,
    unitOfSale: row.unit ?? 'per piece',
    packSize: row.pack_size,
    moq: row.moq,
    stock: row.stock_status,
    warranty: row.warranty ?? '',
    bulkPricing: tiers,
    rating: Number(row.rating),
    reviewCount: row.review_count,
    featured: row.is_featured,
    newArrival: row.is_new,
    bestSeller: row.is_best_seller,
    description: row.description ?? '',
    specs: row.specs ?? [],
    downloads: (row.product_documents ?? []).map((d) => ({
      label: d.title,
      type: d.type,
      url: d.file_url,
    })),
    variants: row.variants?.length ? row.variants : undefined,
    video: row.video_url || undefined,
  };
}

function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return h;
}

// In-memory cache so multiple components calling the same helper in one render
// pass share a single request.
const cache = new Map<string, Promise<unknown>>();

function cached<T>(key: string, fn: () => Promise<T>): Promise<T> {
  if (!cache.has(key)) {
    cache.set(key, fn());
    // On failure, drop the cached promise so a later mount can retry.
    cache.get(key)!.catch(() => cache.delete(key));
  }
  return cache.get(key) as Promise<T>;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
async function fetchProductsWhere(
  key: string,
  build: (q: any, full: import('@supabase/supabase-js').SupabaseClient) => void,
  fallback: Product[],
): Promise<Product[]> {
  return cached(key, () =>
    execute<Product[]>(async (sb) => {
      const q = sb.from('products').select(PRODUCT_SELECT);
      build(q, sb);
      const { data, error } = await q;
      if (error) throw error;
      return (data as unknown as DbProductJoined[]).map(rowToProduct);
    }, fallback),
  );
}
/* eslint-enable @typescript-eslint/no-explicit-any */

// ---- Public helpers (same names as the original mock layer) ----

export function getProductBySlug(slug: string): Promise<Product | undefined> {
  return cached(`slug:${slug}`, () =>
    execute<Product[]>(
      async (sb) => {
        const { data, error } = await sb.from('products').select(PRODUCT_SELECT).eq('slug', slug).limit(1);
        if (error) throw error;
        return (data as unknown as DbProductJoined[]).map(rowToProduct);
      },
      mockProducts.filter((p) => p.slug === slug),
    ).then((rows) => rows[0]),
  );
}

export function getProductsByCategory(categorySlug: string): Promise<Product[]> {
  return fetchProductsWhere(
    `cat:${categorySlug}`,
    (q) => q.eq('categories.slug', categorySlug),
    mockGetProductsByCategory(categorySlug),
  );
}

export function getProductsBySubcategory(categorySlug: string, subcategorySlug: string): Promise<Product[]> {
  return fetchProductsWhere(
    `sub:${categorySlug}:${subcategorySlug}`,
    (q) => q.eq('categories.slug', categorySlug).eq('subcategory_slug', subcategorySlug),
    mockGetProductsBySubcategory(categorySlug, subcategorySlug),
  );
}

export function getFeaturedProducts(): Promise<Product[]> {
  return fetchProductsWhere('featured', (q) => q.eq('is_featured', true), mockGetFeaturedProducts());
}

export function getNewArrivals(): Promise<Product[]> {
  return fetchProductsWhere('new', (q) => q.eq('is_new', true), mockGetNewArrivals());
}

export function getBestSellers(): Promise<Product[]> {
  return fetchProductsWhere('best', (q) => q.eq('is_best_seller', true), mockGetBestSellers());
}

export function getRelatedProducts(product: Product, count = 4): Promise<Product[]> {
  return fetchProductsWhere(
    `rel:${product.slug}:${count}`,
    (q) => q.or(`categories.slug.eq.${product.categorySlug},brands.slug.eq.${product.brandSlug}`).neq('slug', product.slug).limit(count),
    mockGetRelatedProducts(product, count),
  );
}

export function searchProducts(query: string): Promise<Product[]> {
  const q = query.trim();
  if (!q) return Promise.resolve([]);
  return cached(`search:${q.toLowerCase()}`, () =>
    execute<Product[]>(
      async (sb) => {
        const { data, error } = await sb
          .from('products')
          .select(PRODUCT_SELECT)
          .or(`name.ilike.%${q}%,sku.ilike.%${q}%,brands.name.ilike.%${q}%,material.ilike.%${q}%,size.ilike.%${q}%`);
        if (error) throw error;
        return (data as unknown as DbProductJoined[]).map(rowToProduct);
      },
      mockSearchProducts(query),
    ),
  );
}

export function getAutosuggestions(
  query: string,
  limit = 6,
): Promise<{ type: 'product' | 'category' | 'brand'; label: string; slug?: string }[]> {
  if (!query.trim() || query.trim().length < 2) return Promise.resolve([]);
  return searchProducts(query).then((rows) =>
    rows.slice(0, limit).map((p) => ({ type: 'product' as const, label: p.name, slug: p.slug })),
  );
}

// Full catalogue fetch used by the products listing page, which filters and
// paginates client-side. `category` is the parent category slug; products
// store their parent category through the categories join.
export function fetchProductsPage(opts: {
  category?: string;
  subcategory?: string;
  query?: string;
}): Promise<Product[]> {
  const { category = '', subcategory = '', query = '' } = opts;
  if (category && subcategory) return getProductsBySubcategory(category, subcategory);
  if (category) return getProductsByCategory(category);
  if (query) return searchProducts(query);
  return fetchProductsWhere('all', () => {}, mockProducts);
}

// Resolves a list of product ids in one query (wishlist / compare baskets).
export function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (!ids.length) return Promise.resolve([]);
  return execute<Product[]>(
    async (sb) => {
      const { data, error } = await sb.from('products').select(PRODUCT_SELECT).in('id', ids);
      if (error) throw error;
      return (data as unknown as DbProductJoined[]).map(rowToProduct);
    },
    mockProducts.filter((p) => ids.includes(p.id)),
  );
}
