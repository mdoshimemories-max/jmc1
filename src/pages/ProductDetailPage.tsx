import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FileText, MessageCircle, ShoppingCart, Heart, GitCompare, Minus, Plus,
  CheckCircle2, AlertCircle, Download, ShieldCheck, Truck, Package, ChevronRight,
} from 'lucide-react';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';
import StarRating from '@/components/StarRating';
import ProductCard from '@/components/ProductCard';
import WaveDivider from '@/components/WaveDivider';
import LoadingSpinner from '@/components/LoadingSpinner';
import DataErrorState from '@/components/DataErrorState';
import { getProductBySlug, getRelatedProducts } from '@/data/products';
import { fetchCategories } from '@/data/catalog';
import { useAsyncData } from '@/lib/useAsyncData';
import { siteConfig, whatsappLink } from '@/config/site';
import { formatPrice, formatPriceWithGst, useQuoteStore, useCartStore, useWishlistStore, useCompareStore } from '@/store';

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug || params.second;
  const { t } = useTranslation();
  const productState = useAsyncData(
    () => (slug ? getProductBySlug(slug) : Promise.resolve(undefined)),
    [slug],
  );
  const product = productState.data ?? null;
  const categoriesState = useAsyncData(() => fetchCategories(), []);
  const categories = categoriesState.data ?? [];
  const relatedState = useAsyncData(
    () => (product ? getRelatedProducts(product) : Promise.resolve([])),
    [product?.slug],
  );
  const related = relatedState.data ?? [];
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState<'description' | 'specs' | 'downloads' | 'reviews'>('description');
  const [quantity, setQuantity] = useState(1);
  const [showError, setShowError] = useState(false);

  useEffect(() => {
    setActiveImage(0);
    setQuantity(product?.moq || 1);
  }, [product?.id]);

  const addItem = useQuoteStore((s) => s.addItem);
  const addToCart = useCartStore((s) => s.addItem);
  const wishlist = useWishlistStore();
  const compare = useCompareStore();

  if (productState.loading) {
    return <LoadingSpinner fullPage label="Loading product…" />;
  }

  if (productState.error) {
    return (
      <div className="container-page py-16">
        <DataErrorState message={productState.error} onRetry={productState.reload} />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="font-heading font-bold text-2xl mb-4">Product not found</h1>
        <Link to="/products" className="btn-primary">{t('common.browseProducts')}</Link>
      </div>
    );
  }

  const cat = categories.find((c) => c.slug === product.categorySlug);
  const inWishlist = wishlist.has(product.id);
  const inCompare = compare.has(product.id);

  const crumbs = [
    { label: t('nav.home'), to: '/' },
    { label: t('nav.products'), to: '/products' },
    { label: t(`categories.${product.categorySlug}`), to: `/products/${product.categorySlug}` },
    { label: product.name },
  ];

  const handleQtyChange = (delta: number) => {
    const newQty = quantity + delta;
    if (newQty < product.moq) {
      setShowError(true);
      return;
    }
    setShowError(false);
    setQuantity(newQty);
  };

  const handleAddToQuote = () => {
    addItem(product, quantity);
  };

  const handleAddToCart = () => {
    if (quantity < product.moq) {
      setShowError(true);
      return;
    }
    addToCart(product, quantity);
  };

  const waMsg = `Hello ${siteConfig.companyName}, I'm interested in ${product.name} (SKU: ${product.sku}). Quantity: ${quantity} ${product.unitOfSale}. ${window.location.origin}/products/${product.slug}`;

  const stockInfo = {
    'in-stock': { icon: CheckCircle2, color: 'text-success', label: t('common.inStock') },
    'low-stock': { icon: AlertCircle, color: 'text-warning', label: t('common.lowStock') },
    'out-of-stock': { icon: AlertCircle, color: 'text-error', label: t('common.outOfStock') },
    'made-to-order': { icon: Package, color: 'text-primary', label: t('common.madeToOrder') },
  }[product.stock];

  return (
    <>
      <SEO title={`${product.name} | JMC`} description={product.description} />
      <div className="container-page pt-4">
        <Breadcrumbs crumbs={crumbs} />
      </div>

      <div className="container-page grid grid-cols-1 lg:grid-cols-2 gap-8 py-6">
        {/* Gallery */}
        <div>
          <div className="card overflow-hidden mb-3">
            <img src={product.gallery[activeImage]} alt={product.name} className="w-full aspect-square object-cover" />
          </div>
          {product.gallery.length > 1 && (
            <div className="flex gap-2">
              {product.gallery.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`rounded-lg overflow-hidden border-2 transition-colors ${i === activeImage ? 'border-primary' : 'border-transparent hover:border-primary/30'}`}
                >
                  <img src={img} alt={`${product.name} view ${i + 1}`} className="h-16 w-16 object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p className="text-sm font-semibold text-primary mb-1">{product.brand}</p>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-charcoal mb-2">{product.name}</h1>
          <div className="flex items-center gap-3 mb-4">
            <StarRating rating={product.rating} count={product.reviewCount} size="md" />
            <span className="text-xs text-charcoal/40">SKU: {product.sku}</span>
          </div>

          <div className="flex items-center gap-2 mb-4">
            <stockInfo.icon className={`h-5 w-5 ${stockInfo.color}`} />
            <span className={`text-sm font-medium ${stockInfo.color}`}>{stockInfo.label}</span>
          </div>

          {/* Price */}
          {siteConfig.showPublicPrices && product.priceVisible ? (
            <div className="bg-surface rounded-lg p-4 mb-4">
              <p className="font-heading font-bold text-3xl text-charcoal">
                {formatPrice(product.price)}
                <span className="text-base font-normal text-charcoal/50"> / {product.unitOfSale}</span>
              </p>
              <p className="text-sm text-charcoal/50 mt-1">{t('common.gstInfo')} · {formatPriceWithGst(product.price)} incl. GST</p>
            </div>
          ) : (
            <div className="bg-primary/10 rounded-lg p-4 mb-4">
              <p className="font-heading font-bold text-lg text-primary">{t('common.requestQuote')}</p>
            </div>
          )}

          {/* Bulk pricing */}
          {product.bulkPricing.length > 0 && (
            <div className="mb-4">
              <p className="text-sm font-semibold text-charcoal mb-2">Bulk Pricing</p>
              <table className="w-full text-sm border border-charcoal/10 rounded-lg overflow-hidden">
                <thead className="bg-surface">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium text-charcoal/60">Quantity</th>
                    <th className="text-left px-3 py-2 font-medium text-charcoal/60">Price per unit</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-charcoal/5">
                    <td className="px-3 py-2">1 – {product.bulkPricing[0].minQty - 1}</td>
                    <td className="px-3 py-2 font-semibold">{formatPrice(product.price)}</td>
                  </tr>
                  {product.bulkPricing.map((tier, i) => (
                    <tr key={i} className="border-t border-charcoal/5">
                      <td className="px-3 py-2">{tier.minQty}+</td>
                      <td className="px-3 py-2 font-semibold text-primary">{formatPrice(tier.pricePerUnit)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Key specs */}
          <div className="grid grid-cols-2 gap-2 text-sm mb-4">
            <div className="flex items-center gap-2 text-charcoal/60"><Package className="h-4 w-4 text-primary" /> {t('common.moq')}: <span className="font-medium text-charcoal">{product.moq} {product.unitOfSale}</span></div>
            <div className="flex items-center gap-2 text-charcoal/60"><ShieldCheck className="h-4 w-4 text-primary" /> {t('common.warranty')}: <span className="font-medium text-charcoal">{product.warranty}</span></div>
            <div className="flex items-center gap-2 text-charcoal/60"><Truck className="h-4 w-4 text-primary" /> {product.unitOfSale}</div>
            {product.pressureRating && <div className="flex items-center gap-2 text-charcoal/60"><CheckCircle2 className="h-4 w-4 text-primary" /> {product.pressureRating}</div>}
          </div>

          {/* Certifications */}
          {product.certification && product.certification.length > 0 && (
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              {product.certification.map((c) => (
                <span key={c} className="badge bg-success/10 text-success"><ShieldCheck className="h-3 w-3" /> {c}</span>
              ))}
            </div>
          )}

          {/* Quantity */}
          <div className="mb-4">
            <label className="label">{t('common.quantity')} ({t('common.moq')}: {product.moq})</label>
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-charcoal/15 rounded-lg overflow-hidden">
                <button onClick={() => handleQtyChange(-1)} className="p-2.5 hover:bg-surface" aria-label="Decrease quantity"><Minus className="h-4 w-4" /></button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => { const v = Number(e.target.value); setQuantity(v); setShowError(v < product.moq); }}
                  className="w-16 text-center border-x border-charcoal/15 py-2.5 text-sm focus:outline-none"
                  min={product.moq}
                />
                <button onClick={() => handleQtyChange(1)} className="p-2.5 hover:bg-surface" aria-label="Increase quantity"><Plus className="h-4 w-4" /></button>
              </div>
              <span className="text-sm text-charcoal/50">{product.unitOfSale}</span>
            </div>
            {showError && <p className="text-xs text-error mt-1">Minimum order quantity is {product.moq} {product.unitOfSale}</p>}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-wrap mb-4">
            <Link to="/quote" onClick={handleAddToQuote} className="btn-primary flex-1 min-w-40">
              <FileText className="h-4 w-4" /> {t('common.requestQuote')}
            </Link>
            {siteConfig.enableCheckout && product.stock !== 'out-of-stock' && (
              <button onClick={handleAddToCart} className="btn-secondary flex-1 min-w-40">
                <ShoppingCart className="h-4 w-4" /> {t('common.addToCart')}
              </button>
            )}
            <a href={whatsappLink(waMsg)} target="_blank" rel="noopener noreferrer" className="btn-whatsapp px-4">
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => wishlist.toggle(product.id)} className={`btn-outline py-2 text-sm ${inWishlist ? 'text-primary border-primary' : ''}`}>
              <Heart className="h-4 w-4" fill={inWishlist ? 'currentColor' : 'none'} /> {t('nav.wishlist')}
            </button>
            <button onClick={() => compare.toggle(product.id)} className={`btn-outline py-2 text-sm ${inCompare ? 'text-primary border-primary' : ''}`}>
              <GitCompare className="h-4 w-4" /> {t('common.compare')}
            </button>
          </div>
        </div>
      </div>

      <WaveDivider className="mt-4" />

      {/* Tabs */}
      <div className="container-page py-8">
        <div className="flex items-center gap-1 border-b border-charcoal/10 mb-6 overflow-x-auto">
          {([
            ['description', t('common.description')],
            ['specs', t('common.specifications')],
            ['downloads', t('common.downloads')],
            ['reviews', t('common.reviews')],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors shrink-0 ${
                activeTab === key ? 'border-primary text-primary' : 'border-transparent text-charcoal/50 hover:text-charcoal'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="max-w-3xl">
          {activeTab === 'description' && (
            <div className="prose prose-sm max-w-none">
              <p className="text-charcoal/70 leading-relaxed">{product.description}</p>
            </div>
          )}
          {activeTab === 'specs' && (
            <table className="w-full text-sm border border-charcoal/10 rounded-lg overflow-hidden">
              <tbody>
                {product.specs.map((spec, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-surface' : ''}>
                    <td className="px-4 py-2.5 font-medium text-charcoal/60 w-1/3">{spec.label}</td>
                    <td className="px-4 py-2.5 text-charcoal">{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {activeTab === 'downloads' && (
            <div className="space-y-2">
              {product.downloads.length === 0 ? (
                <p className="text-sm text-charcoal/40">No downloads available for this product.</p>
              ) : (
                product.downloads.map((dl, i) => (
                  <a key={i} href={dl.url} className="card p-4 flex items-center gap-3 hover:shadow-card-hover transition-shadow">
                    <Download className="h-5 w-5 text-primary" />
                    <span className="text-sm font-medium text-charcoal flex-1">{dl.label}</span>
                    <span className="badge bg-primary/10 text-primary">PDF</span>
                  </a>
                ))
              )}
            </div>
          )}
          {activeTab === 'reviews' && (
            <div className="text-center py-8">
              <StarRating rating={product.rating} size="md" />
              <p className="text-2xl font-heading font-bold text-charcoal mt-2">{product.rating}</p>
              <p className="text-sm text-charcoal/50">{product.reviewCount} reviews</p>
              <p className="text-sm text-charcoal/40 mt-4">Detailed reviews coming soon.</p>
            </div>
          )}
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <div className="container-page py-8">
          <h2 className="section-title mb-6">{t('common.relatedProducts')}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </>
  );
}
