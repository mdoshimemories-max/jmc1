import { useMemo, useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';
import ProductCard from '@/components/ProductCard';
import FilterSidebar, { defaultFilters, type FilterState } from '@/components/FilterSidebar';
import Pagination from '@/components/Pagination';
import EmptyState from '@/components/EmptyState';
import LoadingSpinner from '@/components/LoadingSpinner';
import DataErrorState from '@/components/DataErrorState';
import { fetchProductsPage } from '@/data/products';
import { fetchCategories } from '@/data/catalog';
import { useAsyncData } from '@/lib/useAsyncData';
import { siteConfig } from '@/config/site';

const PER_PAGE = 12;

type SortKey = 'relevance' | 'price-asc' | 'price-desc' | 'popularity' | 'newest';

export default function ProductsPage() {
  const params = useParams();
  const category = params.category || '';
  const subcategory = params.subcategory || params.second || '';
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const { t } = useTranslation();
  const [filters, setFilters] = useState<FilterState>({ ...defaultFilters, category: category || '' });
  const [sort, setSort] = useState<SortKey>('relevance');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setFilters({ ...defaultFilters, category: category || '' });
    setPage(1);
  }, [category, subcategory]);

  const categoriesState = useAsyncData(() => fetchCategories(), []);
  const categories = categoriesState.data ?? [];
  const cat = categories.find((c) => c.slug === category);

  const productsState = useAsyncData(
    () => fetchProductsPage({ category, subcategory, query }),
    [category, subcategory, query],
  );
  const products = productsState.data ?? [];

  const filtered = useMemo(() => {
    let result = [...products];
    if (filters.brands.length) result = result.filter((p) => filters.brands.includes(p.brandSlug));
    if (filters.materials.length) result = result.filter((p) => filters.materials.includes(p.material));
    if (filters.sizes.length) result = result.filter((p) => filters.sizes.some((s) => p.size.includes(s)));
    if (filters.pressureRatings.length) result = result.filter((p) => filters.pressureRatings.includes(p.pressureRating || ''));
    if (filters.finishes.length) result = result.filter((p) => filters.finishes.includes(p.finish || ''));
    if (filters.applications.length) result = result.filter((p) => filters.applications.some((a) => p.application.includes(a)));
    if (filters.type) result = result.filter((p) => p.type === filters.type || p.type === 'both');
    if (filters.certifications.length) result = result.filter((p) => filters.certifications.some((c) => p.certification?.includes(c)));
    if (filters.availability) result = result.filter((p) => p.stock === filters.availability);
    result = result.filter((p) => p.price >= filters.priceMin && p.price <= filters.priceMax);

    switch (sort) {
      case 'price-asc': result.sort((a, b) => a.price - b.price); break;
      case 'price-desc': result.sort((a, b) => b.price - a.price); break;
      case 'popularity': result.sort((a, b) => b.reviewCount - a.reviewCount); break;
      case 'newest': result.sort((a, b) => (b.newArrival ? 1 : 0) - (a.newArrival ? 1 : 0)); break;
    }
    return result;
  }, [products, filters, sort]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const activeFilterCount = [
    ...filters.brands, ...filters.materials, ...filters.sizes,
    ...filters.pressureRatings, ...filters.finishes, ...filters.applications,
    ...filters.certifications,
  ].length + (filters.type ? 1 : 0) + (filters.availability ? 1 : 0);

  const crumbs = [{ label: t('nav.home'), to: '/' }, { label: t('nav.products'), to: '/products' }];
  if (cat) crumbs.push({ label: t(`categories.${cat.slug}`), to: `/products/${cat.slug}` });
  if (subcategory && cat) {
    const sub = cat.subcategories.find((s) => s.slug === subcategory);
    if (sub) crumbs.push({ label: sub.name, to: `/products/${cat.slug}/${sub.slug}` });
  }

  const pageTitle = cat ? `${t(`categories.${cat.slug}`)} | JMC` : `${t('nav.products')} | JMC`;

  return (
    <>
      <SEO title={pageTitle} description={`Browse ${cat ? t(`categories.${cat.slug}`) : 'pipes, fittings, valves and sanitary ware'} at JMC.`} />
      <div className="container-page pt-4">
        <Breadcrumbs crumbs={crumbs} />
        <div className="flex items-center justify-between flex-wrap gap-2 mb-6">
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-charcoal">
            {subcategory && cat ? (cat.subcategories.find((s) => s.slug === subcategory)?.name) : cat ? t(`categories.${cat.slug}`) : t('nav.products')}
          </h1>
          {cat && <p className="text-sm text-charcoal/50">{cat.description}</p>}
        </div>
      </div>

      <div className="container-page flex gap-6">
        <FilterSidebar
          filters={filters}
          onChange={(f) => { setFilters(f); setPage(1); }}
          isMobileOpen={mobileFiltersOpen}
          onMobileClose={() => setMobileFiltersOpen(false)}
        />

        <div className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="btn-outline lg:hidden py-2 text-sm"
            >
              <SlidersHorizontal className="h-4 w-4" /> {t('common.filters')} {activeFilterCount > 0 && `(${activeFilterCount})`}
            </button>
            <p className="text-sm text-charcoal/60">
              {t('common.showing')} <span className="font-semibold text-charcoal">{paginated.length}</span> {t('common.of')} <span className="font-semibold text-charcoal">{filtered.length}</span> {t('common.results')}
            </p>
            <div className="flex items-center gap-2">
              <label className="text-sm text-charcoal/60">{t('common.sortBy')}:</label>
              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="input pr-8 py-2 text-sm appearance-none cursor-pointer"
                >
                  <option value="relevance">{t('common.relevance')}</option>
                  <option value="price-asc">{t('common.priceLowHigh')}</option>
                  <option value="price-desc">{t('common.priceHighLow')}</option>
                  <option value="popularity">{t('common.popularity')}</option>
                  <option value="newest">{t('common.newest')}</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Active filter chips */}
          {activeFilterCount > 0 && (
            <div className="flex items-center gap-2 flex-wrap mb-4">
              {filters.brands.map((b) => (
                <span key={b} className="badge bg-primary/10 text-primary gap-1">
                  {b} <button onClick={() => setFilters({ ...filters, brands: filters.brands.filter((x) => x !== b) })}><X className="h-3 w-3" /></button>
                </span>
              ))}
              {filters.materials.map((m) => (
                <span key={m} className="badge bg-primary/10 text-primary gap-1">
                  {m} <button onClick={() => setFilters({ ...filters, materials: filters.materials.filter((x) => x !== m) })}><X className="h-3 w-3" /></button>
                </span>
              ))}
              {filters.sizes.map((s) => (
                <span key={s} className="badge bg-primary/10 text-primary gap-1">
                  {s} <button onClick={() => setFilters({ ...filters, sizes: filters.sizes.filter((x) => x !== s) })}><X className="h-3 w-3" /></button>
                </span>
              ))}
              <button onClick={() => setFilters({ ...defaultFilters, category: category || '' })} className="text-xs text-error hover:underline font-medium">
                {t('common.clearAll')}
              </button>
            </div>
          )}

          {/* Products grid */}
          {productsState.loading ? (
            <LoadingSpinner label="Loading products…" />
          ) : productsState.error ? (
            <DataErrorState message={productsState.error} onRetry={productsState.reload} />
          ) : paginated.length === 0 ? (
            <EmptyState
              title={t('common.noResults')}
              description={t('common.tryResetting')}
              action={<button onClick={() => setFilters({ ...defaultFilters, category: category || '' })} className="btn-primary">{t('common.reset')}</button>}
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {paginated.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}

          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </div>
    </>
  );
}
