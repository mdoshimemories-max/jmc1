import { execute } from './client';
import type { Brand, Category } from '@/types';
import { categories as mockCategories, brands as mockBrands } from './mock/catalog';

export const materials = [
  'PVC', 'CPVC', 'UPVC', 'HDPE', 'PPR', 'GI', 'Ceramic', 'Brass', 'Stainless Steel', 'ABS', 'Acrylic',
];

export const sizes = ['15mm', '20mm', '25mm', '32mm', '40mm', '50mm', '63mm', '75mm', '90mm', '110mm', '160mm'];

export const pressureRatings = ['PN 2.5', 'PN 4', 'PN 6', 'PN 8', 'PN 10', 'PN 12.5', 'PN 16', 'Class 150'];

export const finishes = ['Glossy', 'Matte', 'Chrome', 'Brushed', 'White', 'Ivory'];

export const applications = [
  'Water Supply', 'Drainage', 'Irrigation', 'Hot Water', 'Cold Water', 'Sewage', 'Industrial', 'Domestic',
];

export const certifications = ['ISI', 'ISO 9001', 'BIS', 'NSF', 'CE', 'IGBC'];

interface DbCategory {
  id: string;
  parent_id: string | null;
  name: string;
  name_guj: string | null;
  slug: string;
  icon: string | null;
  description: string | null;
  display_order: number;
}

interface DbBrand {
  slug: string;
  name: string;
}

// The mock catalog stores the same shape as DbCategory; a cast on the shared
// fields keeps the fallback path type-safe.
const mockAsDb = mockCategories as unknown as DbCategory[];

function mapCategories(rows: DbCategory[]): Category[] {
  const parents = rows.filter((r) => r.parent_id === null);
  return parents.map((p) => ({
    slug: p.slug,
    name: p.name,
    nameGuj: p.name_guj ?? p.name,
    icon: p.icon ?? 'Cylinder',
    description: p.description ?? '',
    subcategories: rows
      .filter((r) => r.parent_id === p.id)
      .map((s) => ({ slug: s.slug, name: s.name, nameGuj: s.name_guj ?? s.name })),
  }));
}

export async function fetchCategories(): Promise<Category[]> {
  const rows = await execute<DbCategory[]>(
    async (sb) => {
      const { data, error } = await sb.from('categories').select('id, parent_id, name, name_guj, slug, icon, description, display_order').order('display_order');
      if (error) throw error;
      return data as DbCategory[];
    },
    mockAsDb,
  );
  return mapCategories(rows);
}

export async function fetchBrands(): Promise<Brand[]> {
  return execute<Brand[]>(
    async (sb) => {
      const { data, error } = await sb.from('brands').select('slug, name').order('name');
      if (error) throw error;
      return data as Brand[];
    },
    mockBrands,
  );
}
