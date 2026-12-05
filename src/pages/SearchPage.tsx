import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search as SearchIcon } from 'lucide-react';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';
import ProductCard from '@/components/ProductCard';
import EmptyState from '@/components/EmptyState';
import LoadingSpinner from '@/components/LoadingSpinner';
import DataErrorState from '@/components/DataErrorState';
import { searchProducts } from '@/data/products';
import { useAsyncData } from '@/lib/useAsyncData';

export default function SearchPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const resultsState = useAsyncData(() => searchProducts(query), [query]);
  const results = resultsState.data ?? [];

  return (
    <>
      <SEO title={`${t('common.search')}: ${query} | JMC`} description={`Search results for ${query}`} />
      <div className="container-page pt-4">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('common.search') }]} />
        <h1 className="font-heading font-bold text-2xl text-charcoal mb-2">
          {t('common.search')}: "{query}"
        </h1>
        <p className="text-sm text-charcoal/60 mb-6">{results.length} {t('common.results')}</p>

        {resultsState.loading ? (
          <LoadingSpinner label="Searching…" />
        ) : resultsState.error ? (
          <DataErrorState message={resultsState.error} onRetry={resultsState.reload} />
        ) : results.length === 0 ? (
          <EmptyState
            icon={<SearchIcon className="h-16 w-16" />}
            title={t('common.noResults')}
            description={`No products matched "${query}". Try a different keyword, brand, or SKU.`}
            action={<Link to="/products" className="btn-primary">{t('common.browseProducts')}</Link>}
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {results.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </>
  );
}
