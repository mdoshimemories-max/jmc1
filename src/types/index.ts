// ----- Core domain types for JMC -----

export type Material =
  | 'PVC' | 'CPVC' | 'UPVC' | 'HDPE' | 'PPR' | 'GI' | 'Ceramic'
  | 'Brass' | 'Stainless Steel' | 'ABS' | 'Acrylic';

export type ProductCategory =
  | 'pipes'
  | 'fittings'
  | 'valves'
  | 'sanitary-ware'
  | 'bathroom-fixtures'
  | 'plumbing-accessories';

export interface Category {
  slug: string;
  name: string;
  nameGuj: string;
  icon: string; // lucide icon name
  description: string;
  subcategories: { slug: string; name: string; nameGuj: string }[];
}

export interface Brand {
  slug: string;
  name: string;
}

export interface BulkPricingTier {
  minQty: number;
  pricePerUnit: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  sku: string;
  brand: string;
  brandSlug: string;
  category: ProductCategory;
  categorySlug: string;
  subcategory: string;
  subcategorySlug: string;
  image: string;
  gallery: string[];
  material: Material;
  size: string; // e.g. "25mm"
  sizeMm: number;
  pressureRating?: string;
  color?: string;
  finish?: string;
  application: string;
  type: 'residential' | 'commercial' | 'both';
  certification?: string[];
  price: number;
  priceVisible: boolean;
  unitOfSale: string;
  packSize: number;
  moq: number;
  stock: 'in-stock' | 'low-stock' | 'out-of-stock' | 'made-to-order';
  warranty: string;
  bulkPricing: BulkPricingTier[];
  rating: number;
  reviewCount: number;
  featured: boolean;
  newArrival: boolean;
  bestSeller: boolean;
  description: string;
  specs: { label: string; value: string }[];
  downloads: { label: string; type: 'datasheet' | 'installation' | 'catalogue'; url: string }[];
  variants?: { label: string; value: string }[];
  video?: string;
}

export interface Branch {
  id: string;
  city: string;
  district: string;
  name: string;
  address: string;
  pincode: string;
  phone: string;
  whatsapp: string;
  hours: string;
  lat: number;
  lng: number;
  isHeadOffice?: boolean;
}

export interface Project {
  id: string;
  title: string;
  location: string;
  image: string;
  category: string;
  year: number;
  productsUsed: string[];
  description: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  date: string;
  image: string;
  tags: string[];
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  quote: string;
  rating: number;
  avatar: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  image: string;
}

export interface ResourceDoc {
  id: string;
  title: string;
  type: 'catalogue' | 'installation-guide' | 'technical-spec' | 'price-list';
  category: string;
  format: 'PDF' | 'XLSX';
  size: string;
  url: string;
}
