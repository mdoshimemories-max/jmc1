import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, FileText, Filter } from 'lucide-react';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';
import LoadingSpinner from '@/components/LoadingSpinner';
import DataErrorState from '@/components/DataErrorState';
import { fetchResourceDocs } from '@/data/content';
import { useAsyncData } from '@/lib/useAsyncData';

const typeLabels: Record<string, string> = {
  catalogue: 'Catalogue',
  'installation-guide': 'Installation Guide',
  'technical-spec': 'Technical Spec',
  'price-list': 'Price List',
};

export default function ResourcesPage() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState('all');
  const docsState = useAsyncData(() => fetchResourceDocs(), []);
  const resourceDocs = docsState.data ?? [];
  const categories = ['all', ...Array.from(new Set(resourceDocs.map((d) => d.category)))];
  const filtered = filter === 'all' ? resourceDocs : resourceDocs.filter((d) => d.category === filter);

  return (
    <>
      <SEO title={`${t('nav.resources')} | JMC`} description="Download catalogues, installation guides and technical specs." />
      <div className="container-page pt-4">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('nav.resources') }]} />
        <h1 className="font-heading font-bold text-3xl text-charcoal mb-2">{t('nav.resources')}</h1>
        <p className="text-charcoal/60 mb-6">Download catalogues, installation guides, technical specifications and price lists.</p>

        {docsState.loading ? (
          <LoadingSpinner label="Loading resources…" />
        ) : docsState.error ? (
          <DataErrorState message={docsState.error} onRetry={docsState.reload} />
        ) : (
        <>
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          <Filter className="h-4 w-4 text-charcoal/40" />
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === c ? 'bg-primary text-white' : 'bg-white border border-charcoal/15 text-charcoal hover:border-primary'}`}
            >
              {c === 'all' ? 'All' : c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((doc) => (
            <a key={doc.id} href={doc.url} className="card p-5 flex items-start gap-4 hover:shadow-card-hover transition-shadow group">
              <div className="h-12 w-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <FileText className="h-6 w-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-heading font-semibold text-sm text-charcoal group-hover:text-primary transition-colors mb-1">{doc.title}</h3>
                <p className="text-xs text-charcoal/50">{typeLabels[doc.type]} · {doc.category}</p>
                <p className="text-xs text-charcoal/40 mt-1">{doc.format} · {doc.size}</p>
              </div>
              <Download className="h-5 w-5 text-charcoal/30 group-hover:text-primary transition-colors shrink-0" />
            </a>
          ))}
        </div>
        </>
        )}
      </div>
    </>
  );
}
