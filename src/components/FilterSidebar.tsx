import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { materials, sizes, pressureRatings, finishes, applications, certifications, fetchBrands } from '@/data/catalog';
import { useAsyncData } from '@/lib/useAsyncData';

export interface FilterState {
  category: string;
  brands: string[];
  materials: string[];
  sizes: string[];
  pressureRatings: string[];
  finishes: string[];
  applications: string[];
  type: string;
  certifications: string[];
  availability: string;
  priceMin: number;
  priceMax: number;
}

export const defaultFilters: FilterState = {
  category: '',
  brands: [],
  materials: [],
  sizes: [],
  pressureRatings: [],
  finishes: [],
  applications: [],
  type: '',
  certifications: [],
  availability: '',
  priceMin: 0,
  priceMax: 20000,
};

interface FilterSidebarProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  isMobileOpen: boolean;
  onMobileClose: () => void;
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b border-charcoal/10 py-4">
      <button onClick={() => setOpen(!open)} className="flex items-center justify-between w-full text-sm font-semibold text-charcoal mb-2" aria-expanded={open}>
        {title}
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? '' : '-rotate-90'}`} />
      </button>
      {open && <div className="space-y-1.5">{children}</div>}
    </div>
  );
}

function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex items-center gap-2 text-sm text-charcoal/70 cursor-pointer hover:text-charcoal py-0.5">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 rounded border-charcoal/20 text-primary focus:ring-primary" />
      {label}
    </label>
  );
}

export default function FilterSidebar({ filters, onChange, isMobileOpen, onMobileClose }: FilterSidebarProps) {
  const { t } = useTranslation();
  const brandsState = useAsyncData(() => fetchBrands(), []);
  const brands = brandsState.data ?? [];

  const toggleArray = (key: keyof FilterState, value: string) => {
    const arr = filters[key] as string[];
    const updated = arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
    onChange({ ...filters, [key]: updated });
  };

  const content = (
    <div className="p-5">
      <div className="flex items-center justify-between mb-4 lg:hidden">
        <h2 className="font-heading font-semibold text-lg flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5" /> {t('common.filters')}
        </h2>
        <button onClick={onMobileClose} aria-label="Close filters">
          <X className="h-5 w-5" />
        </button>
      </div>

      <FilterSection title={t('common.priceRange')}>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={filters.priceMin}
            onChange={(e) => onChange({ ...filters, priceMin: Number(e.target.value) })}
            className="input w-full text-xs"
            placeholder="Min"
          />
          <span className="text-charcoal/40">—</span>
          <input
            type="number"
            value={filters.priceMax}
            onChange={(e) => onChange({ ...filters, priceMax: Number(e.target.value) })}
            className="input w-full text-xs"
            placeholder="Max"
          />
        </div>
      </FilterSection>

      <FilterSection title={t('common.brand')}>
        {brands.map((b) => (
          <Checkbox key={b.slug} label={b.name} checked={filters.brands.includes(b.slug)} onChange={() => toggleArray('brands', b.slug)} />
        ))}
      </FilterSection>

      <FilterSection title={t('common.material')}>
        {materials.map((m) => (
          <Checkbox key={m} label={m} checked={filters.materials.includes(m)} onChange={() => toggleArray('materials', m)} />
        ))}
      </FilterSection>

      <FilterSection title={t('common.size')}>
        {sizes.map((s) => (
          <Checkbox key={s} label={s} checked={filters.sizes.includes(s)} onChange={() => toggleArray('sizes', s)} />
        ))}
      </FilterSection>

      <FilterSection title={t('common.pressureRating')}>
        {pressureRatings.map((p) => (
          <Checkbox key={p} label={p} checked={filters.pressureRatings.includes(p)} onChange={() => toggleArray('pressureRatings', p)} />
        ))}
      </FilterSection>

      <FilterSection title={t('common.finish')}>
        {finishes.map((f) => (
          <Checkbox key={f} label={f} checked={filters.finishes.includes(f)} onChange={() => toggleArray('finishes', f)} />
        ))}
      </FilterSection>

      <FilterSection title={t('common.application')}>
        {applications.map((a) => (
          <Checkbox key={a} label={a} checked={filters.applications.includes(a)} onChange={() => toggleArray('applications', a)} />
        ))}
      </FilterSection>

      <FilterSection title={t('common.type')}>
        {[
          { val: 'residential', label: t('common.residential') },
          { val: 'commercial', label: t('common.commercial') },
        ].map((opt) => (
          <label key={opt.val} className="flex items-center gap-2 text-sm text-charcoal/70 cursor-pointer py-0.5">
            <input
              type="radio"
              name="type"
              checked={filters.type === opt.val}
              onChange={() => onChange({ ...filters, type: filters.type === opt.val ? '' : opt.val })}
              className="h-4 w-4 text-primary focus:ring-primary"
            />
            {opt.label}
          </label>
        ))}
      </FilterSection>

      <FilterSection title={t('common.certification')}>
        {certifications.map((c) => (
          <Checkbox key={c} label={c} checked={filters.certifications.includes(c)} onChange={() => toggleArray('certifications', c)} />
        ))}
      </FilterSection>

      <FilterSection title={t('common.availability')}>
        {[
          { val: 'in-stock', label: t('common.inStock') },
          { val: 'low-stock', label: t('common.lowStock') },
          { val: 'out-of-stock', label: t('common.outOfStock') },
          { val: 'made-to-order', label: t('common.madeToOrder') },
        ].map((opt) => (
          <label key={opt.val} className="flex items-center gap-2 text-sm text-charcoal/70 cursor-pointer py-0.5">
            <input
              type="radio"
              name="availability"
              checked={filters.availability === opt.val}
              onChange={() => onChange({ ...filters, availability: filters.availability === opt.val ? '' : opt.val })}
              className="h-4 w-4 text-primary focus:ring-primary"
            />
            {opt.label}
          </label>
        ))}
      </FilterSection>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="card sticky top-44 max-h-[calc(100vh-12rem)] overflow-y-auto">{content}</div>
      </aside>

      {/* Mobile drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-charcoal/40 backdrop-blur-sm" onClick={onMobileClose} />
          <div className="absolute left-0 top-0 bottom-0 w-80 max-w-[85vw] bg-white overflow-y-auto animate-slide-in-right">
            {content}
          </div>
        </div>
      )}
    </>
  );
}
