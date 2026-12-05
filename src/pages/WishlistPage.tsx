import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Heart, Trash2, FileText } from 'lucide-react';
import { useEffect, useState } from 'react';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';
import EmptyState from '@/components/EmptyState';
import LoadingSpinner from '@/components/LoadingSpinner';
import type { Product } from '@/types';
import { getProductsByIds } from '@/data/products';
import { useWishlistStore, useQuoteStore } from '@/store';

export default function WishlistPage() {
  const { t } = useTranslation();
  const wishlist = useWishlistStore();
  const addItem = useQuoteStore((s) => s.addItem);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getProductsByIds(wishlist.items).then((rows) => {
      if (!cancelled) {
        setWishlistProducts(rows);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [wishlist.items]);

  return (
    <>
      <SEO title={`${t('nav.wishlist')} | JMC`} description="Your saved products." />
      <div className="container-page pt-4">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('nav.wishlist') }]} />
        <h1 className="font-heading font-bold text-3xl text-charcoal mb-8 flex items-center gap-3">
          <Heart className="h-8 w-8 text-primary" /> {t('nav.wishlist')}
          {wishlistProducts.length > 0 && <span className="text-lg text-charcoal/40 font-normal">({wishlistProducts.length})</span>}
        </h1>

        {loading ? (
          <LoadingSpinner label="Loading wishlist…" />
        ) : wishlistProducts.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-16 w-16" />}
            title={t('common.emptyWishlist')}
            description="Save products you're interested in to find them quickly later."
            action={<Link to="/products" className="btn-primary">{t('common.browseProducts')}</Link>}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {wishlistProducts.map((p) => (
              <div key={p.id} className="card p-4 flex gap-4 hover:shadow-card-hover transition-shadow">
                <Link to={`/products/${p.categorySlug}/${p.slug}`} className="shrink-0">
                  <img src={p.image} alt={p.name} className="h-24 w-24 rounded-lg object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-primary font-medium">{p.brand}</p>
                  <Link to={`/products/${p.categorySlug}/${p.slug}`} className="font-heading font-semibold text-sm text-charcoal hover:text-primary line-clamp-2">{p.name}</Link>
                  <p className="text-xs text-charcoal/50 mt-1">{p.size} · {p.material}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <button onClick={() => addItem(p)} className="btn-outline py-1.5 px-3 text-xs">
                      <FileText className="h-3.5 w-3.5" /> {t('common.addToQuote')}
                    </button>
                    <button onClick={() => wishlist.remove(p.id)} className="p-1.5 text-error hover:bg-error/10 rounded-lg" aria-label={t('common.removeFromWishlist')}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
