import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FileText, Heart, GitCompare, ShoppingCart, MessageCircle } from 'lucide-react';
import type { Product } from '@/types';
import { siteConfig, whatsappLink } from '@/config/site';
import { formatPrice } from '@/store';
import { useQuoteStore, useWishlistStore, useCompareStore, useCartStore } from '@/store';
import StarRating from './StarRating';

const stockBadge: Record<string, { label: string; cls: string }> = {
  'in-stock': { label: 'common.inStock', cls: 'bg-success/10 text-success' },
  'low-stock': { label: 'common.lowStock', cls: 'bg-warning/10 text-warning' },
  'out-of-stock': { label: 'common.outOfStock', cls: 'bg-error/10 text-error' },
  'made-to-order': { label: 'common.madeToOrder', cls: 'bg-primary/10 text-primary' },
};

export default function ProductCard({ product }: { product: Product }) {
  const { t } = useTranslation();
  const addItem = useQuoteStore((s) => s.addItem);
  const wishlist = useWishlistStore();
  const compare = useCompareStore();
  const addToCart = useCartStore((s) => s.addItem);

  const badge = stockBadge[product.stock];
  const inWishlist = wishlist.has(product.id);
  const inCompare = compare.has(product.id);

  const handleWhatsapp = (e: React.MouseEvent) => {
    e.preventDefault();
    const msg = `Hello ${siteConfig.companyName}, I'm interested in ${product.name} (SKU: ${product.sku}). ${window.location.origin}/products/${product.slug}`;
    window.open(whatsappLink(msg), '_blank');
  };

  return (
    <div className="card group hover:shadow-card-hover transition-all duration-300 flex flex-col overflow-hidden">
      <div className="relative aspect-square bg-surface overflow-hidden">
        <Link to={`/products/${product.categorySlug}/${product.slug}`}>
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
        <span className={`badge absolute top-2 left-2 ${badge.cls}`}>{t(badge.label)}</span>
        {product.bestSeller && (
          <span className="badge absolute top-2 right-2 bg-charcoal text-white">Best Seller</span>
        )}
        {/* Quick action buttons */}
        <div className="absolute bottom-2 right-2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => wishlist.toggle(product.id)}
            className={`p-2 rounded-full shadow-md transition-colors ${inWishlist ? 'bg-primary text-white' : 'bg-white text-charcoal hover:bg-primary hover:text-white'}`}
            aria-label={t('common.addToWishlist')}
            title={t('common.addToWishlist')}
          >
            <Heart className="h-3.5 w-3.5" fill={inWishlist ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={() => compare.toggle(product.id)}
            className={`p-2 rounded-full shadow-md transition-colors ${inCompare ? 'bg-primary text-white' : 'bg-white text-charcoal hover:bg-primary hover:text-white'}`}
            aria-label={t('common.compare')}
            title={t('common.compare')}
          >
            <GitCompare className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="p-3.5 flex flex-col flex-1">
        <p className="text-xs text-primary font-medium mb-1">{product.brand}</p>
        <Link to={`/products/${product.categorySlug}/${product.slug}`} className="hover:text-primary transition-colors">
          <h3 className="font-heading font-semibold text-sm leading-snug line-clamp-2 mb-1">{product.name}</h3>
        </Link>
        <p className="text-xs text-charcoal/50 mb-2">{product.size} · {product.material}</p>
        <div className="mb-2">
          <StarRating rating={product.rating} count={product.reviewCount} />
        </div>

        <div className="mt-auto">
          {siteConfig.showPublicPrices && product.priceVisible ? (
            <p className="font-heading font-bold text-lg text-charcoal">
              {formatPrice(product.price)}
              <span className="text-xs font-normal text-charcoal/50"> / {product.unitOfSale}</span>
            </p>
          ) : (
            <p className="text-sm font-semibold text-primary">{t('common.requestQuote')}</p>
          )}

          <div className="flex items-center gap-1.5 mt-2.5">
            <button
              onClick={() => addItem(product)}
              className="btn-outline flex-1 py-2 text-xs"
            >
              <FileText className="h-3.5 w-3.5" /> {t('common.addToQuote')}
            </button>
            {siteConfig.enableCheckout && product.stock !== 'out-of-stock' && (
              <button
                onClick={() => addToCart(product)}
                className="btn-primary p-2"
                aria-label={t('common.addToCart')}
              >
                <ShoppingCart className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              onClick={handleWhatsapp}
              className="btn-whatsapp p-2"
              aria-label={t('common.whatsapp')}
            >
              <MessageCircle className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
