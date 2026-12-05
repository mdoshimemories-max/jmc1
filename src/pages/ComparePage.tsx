import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GitCompare, X, Heart } from 'lucide-react';
import { useEffect, useState } from 'react';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';
import EmptyState from '@/components/EmptyState';
import LoadingSpinner from '@/components/LoadingSpinner';
import type { Product } from '@/types';
import { getProductsByIds } from '@/data/products';
import { useCompareStore, useWishlistStore, formatPrice } from '@/store';
import { siteConfig } from '@/config/site';

export default function ComparePage() {
  const { t } = useTranslation();
  const compare = useCompareStore();
  const wishlist = useWishlistStore();
  const [compareProducts, setCompareProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getProductsByIds(compare.items).then((rows) => {
      if (!cancelled) {
        setCompareProducts(rows);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [compare.items]);

  const specRows: { label: string; get: (p: Product) => string }[] = [
    { label: t('common.brand'), get: (p) => p.brand },
    { label: t('common.material'), get: (p) => p.material },
    { label: t('common.size'), get: (p) => p.size },
    { label: t('common.pressureRating'), get: (p) => p.pressureRating || '—' },
    { label: t('common.finish'), get: (p) => p.finish || '—' },
    { label: t('common.application'), get: (p) => p.application },
    { label: t('common.moq'), get: (p) => `${p.moq} ${p.unitOfSale}` },
    { label: t('common.warranty'), get: (p) => p.warranty },
    { label: t('common.certification'), get: (p) => p.certification?.join(', ') || '—' },
    { label: t('common.availability'), get: (p) => p.stock },
  ];

  return (
    <>
      <SEO title={`${t('nav.compare')} | JMC`} description="Compare products side by side." />
      <div className="container-page pt-4">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('nav.compare') }]} />
        <h1 className="font-heading font-bold text-3xl text-charcoal mb-8 flex items-center gap-3">
          <GitCompare className="h-8 w-8 text-primary" /> {t('nav.compare')}
        </h1>

        {loading ? (
          <LoadingSpinner label="Loading comparison…" />
        ) : compareProducts.length === 0 ? (
          <EmptyState
            icon={<GitCompare className="h-16 w-16" />}
            title={t('common.emptyCompare')}
            description="Add products to compare their specifications side by side."
            action={<Link to="/products" className="btn-primary">{t('common.browseProducts')}</Link>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="sticky left-0 bg-surface p-3 text-left text-sm font-medium text-charcoal/50 w-32 z-10">Product</th>
                  {compareProducts.map((p) => (
                    <th key={p.id} className="p-3 align-top min-w-48">
                      <div className="relative">
                        <button onClick={() => compare.remove(p.id)} className="absolute -top-1 -right-1 p-1 bg-error/10 text-error rounded-full hover:bg-error/20" aria-label="Remove from compare">
                          <X className="h-3.5 w-3.5" />
                        </button>
                        <Link to={`/products/${p.categorySlug}/${p.slug}`}>
                          <img src={p.image} alt={p.name} className="w-full aspect-square object-cover rounded-lg mb-2" />
                        </Link>
                        <Link to={`/products/${p.categorySlug}/${p.slug}`} className="text-sm font-heading font-semibold text-charcoal hover:text-primary line-clamp-2">{p.name}</Link>
                        <p className="text-xs text-charcoal/40 mt-1">{p.sku}</p>
                        {siteConfig.showPublicPrices && p.priceVisible && (
                          <p className="font-bold text-primary mt-2">{formatPrice(p.price)}</p>
                        )}
                        <div className="flex items-center gap-1.5 mt-2">
                          <button onClick={() => wishlist.toggle(p.id)} className="btn-outline p-2 text-xs" aria-label="Add to wishlist">
                            <Heart className="h-3.5 w-3.5" fill={wishlist.has(p.id) ? 'currentColor' : 'none'} />
                          </button>
                          <Link to="/quote" className="btn-primary flex-1 text-xs py-2">{t('common.requestQuote')}</Link>
                        </div>
                      </div>
                    </th>
                  ))}
                  {compareProducts.length < 4 && (
                    <th className="p-3 min-w-48">
                      <Link to="/products" className="card p-8 flex flex-col items-center justify-center h-full text-charcoal/40 hover:text-primary transition-colors">
                        <span className="text-4xl mb-2">+</span>
                        <span className="text-sm">Add product</span>
                      </Link>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {specRows.map((row, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-surface/50' : ''}>
                    <td className="sticky left-0 bg-inherit p-3 text-sm font-medium text-charcoal/60 z-10">{row.label}</td>
                    {compareProducts.map((p) => (
                      <td key={p.id} className="p-3 text-sm text-charcoal">{row.get(p)}</td>
                    ))}
                    {compareProducts.length < 4 && <td />}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
