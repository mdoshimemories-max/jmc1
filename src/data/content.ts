import { execute } from './client';
import { placeholderImage } from './placeholders';
import type { Branch, Project, BlogPost, Testimonial, Certification, ResourceDoc } from '@/types';
import {
  branches as mockBranches,
  projects as mockProjects,
  testimonials as mockTestimonials,
  certifications as mockCertifications,
  blogPosts as mockBlogPosts,
  resourceDocs as mockResourceDocs,
} from './mock/content';

// The database stores content images as NULL for this catalogue; the mock
// layer generates matching SVG placeholders, so we reuse them per row.

interface DbBranch {
  id: string; city: string; district: string; name: string; address: string;
  pincode: string; phone: string | null; whatsapp: string | null; hours: string | null;
  lat: number | null; lng: number | null; is_head_office: boolean;
}

interface DbProject {
  id: string; title: string; location: string; image: string | null; category: string | null;
  year: number | null; products_used: string[] | null; description: string | null;
}

interface DbTestimonial {
  id: string; name: string; role: string | null; company: string | null;
  quote: string; rating: number; avatar: string | null;
}

interface DbCertification { id: string; name: string; issuer: string | null; image: string | null }

interface DbBlogPost {
  id: string; slug: string; title: string; excerpt: string | null; content: string;
  author: string | null; date: string | null; image: string | null; tags: string[] | null;
}

interface DbResource {
  id: string; title: string; type: ResourceDoc['type']; category: string | null;
  format: string; size: string | null; url: string;
}

export async function fetchBranches(): Promise<Branch[]> {
  const rows = await execute<DbBranch[]>(
    async (sb) => {
      const { data, error } = await sb.from('branches').select('*').order('city');
      if (error) throw error;
      return data as DbBranch[];
    },
    mockBranches as unknown as DbBranch[],
  );
  return rows.map((b) => ({
    id: b.id,
    city: b.city,
    district: b.district,
    name: b.name,
    address: b.address,
    pincode: b.pincode,
    phone: b.phone ?? '',
    whatsapp: b.whatsapp ?? '',
    hours: b.hours ?? '',
    lat: Number(b.lat ?? 0),
    lng: Number(b.lng ?? 0),
    isHeadOffice: b.is_head_office,
  }));
}

export async function fetchProjects(): Promise<Project[]> {
  const rows = await execute<DbProject[]>(
    async (sb) => {
      const { data, error } = await sb.from('projects').select('*').order('year', { ascending: false });
      if (error) throw error;
      return data as DbProject[];
    },
    mockProjects as unknown as DbProject[],
  );
  return rows.map((p, i) => ({
    id: p.id,
    title: p.title,
    location: p.location,
    image: p.image ?? placeholderImage('plumbing-accessories', p.title, 101 + i),
    category: p.category ?? '',
    year: p.year ?? 0,
    productsUsed: p.products_used ?? [],
    description: p.description ?? '',
  }));
}

export async function fetchTestimonials(): Promise<Testimonial[]> {
  const rows = await execute<DbTestimonial[]>(
    async (sb) => {
      const { data, error } = await sb.from('testimonials').select('*').order('name');
      if (error) throw error;
      return data as DbTestimonial[];
    },
    mockTestimonials,
  );
  return rows.map((t, i) => ({
    id: t.id,
    name: t.name,
    role: t.role ?? '',
    company: t.company ?? '',
    quote: t.quote,
    rating: t.rating,
    avatar: t.avatar ?? placeholderImage('bathroom-fixtures', t.name.split(' ')[0] ?? t.name, 201 + i),
  }));
}

export async function fetchCertifications(): Promise<Certification[]> {
  const rows = await execute<DbCertification[]>(
    async (sb) => {
      const { data, error } = await sb.from('certifications').select('*').order('name');
      if (error) throw error;
      return data as DbCertification[];
    },
    mockCertifications,
  );
  return rows.map((c, i) => ({
    id: c.id,
    name: c.name,
    issuer: c.issuer ?? '',
    image: c.image ?? placeholderImage('plumbing-accessories', c.name, 301 + i),
  }));
}

export async function fetchBlogPosts(): Promise<BlogPost[]> {
  const rows = await execute<DbBlogPost[]>(
    async (sb) => {
      const { data, error } = await sb.from('blog_posts').select('*').order('date', { ascending: false });
      if (error) throw error;
      return data as DbBlogPost[];
    },
    mockBlogPosts,
  );
  return rows.map((b, i) => ({
    id: b.id,
    slug: b.slug,
    title: b.title,
    excerpt: b.excerpt ?? '',
    content: b.content,
    author: b.author ?? '',
    date: b.date ?? '',
    image: b.image ?? placeholderImage('pipes', b.title, 401 + i),
    tags: b.tags ?? [],
  }));
}

export async function fetchResourceDocs(): Promise<ResourceDoc[]> {
  return execute<ResourceDoc[]>(
    async (sb) => {
      const { data, error } = await sb.from('resources').select('*').order('title');
      if (error) throw error;
      return (data as DbResource[]).map((r) => ({
        id: r.id,
        title: r.title,
        type: r.type,
        category: r.category ?? '',
        format: r.format === 'XLSX' ? 'XLSX' : 'PDF',
        size: r.size ?? '',
        url: r.url,
      }));
    },
    mockResourceDocs,
  );
}
