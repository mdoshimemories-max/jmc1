import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Trash2, Minus, Plus, ShoppingCart, ArrowRight, Tag, Bookmark } from 'lucide-react';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';
import EmptyState from '@/components/EmptyState';
import { useCartStore, formatPrice } from '@/store';
import { siteConfig } from '@/config/site';

export default function CartPage() {
  const { t } = useTranslation();
  const { items, removeItem, updateQuantity, saveItem, subtotal } = useCartStore();

  const gst = subtotal() * (siteConfig.gstRate / 100);
  const delivery = subtotal() > 50000 ? 0 : 250;
  const total = subtotal() + gst + delivery;

  if (items.length === 0) {
    return (
      <>
        <SEO title={`${t('checkout.cart')} | JMC`} />
        <div className="container-page pt-4">
          <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('checkout.cart') }]} />
          <EmptyState
            icon={<ShoppingCart className="h-16 w-16" />}
            title={t('checkout.empty')}
            action={<Link to="/products" className="btn-primary">{t('common.browseProducts')}</Link>}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <SEO title={`${t('checkout.cart')} | JMC`} />
      <div className="container-page pt-4">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('checkout.cart') }]} />
        <h1 className="font-heading font-bold text-2xl text-charcoal mb-6">{t('checkout.cart')}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => (
              <div key={item.productId} className="card p-4 flex items-start gap-4">
                <img src={item.image} alt={item.name} className="h-20 w-20 rounded-lg object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item.slug}`} className="font-heading font-semibold text-sm text-charcoal hover:text-primary line-clamp-2">{item.name}</Link>
                  <p className="text-xs text-charcoal/40 mt-0.5">{item.sku} · {item.brand}</p>
                  <p className="font-bold text-charcoal mt-1">{formatPrice(item.price)}<span className="text-xs font-normal text-charcoal/50"> / {item.unitOfSale}</span></p>
                  <div className="flex items-center gap-3 mt-3">
                    <div className="flex items-center border border-charcoal/15 rounded text-sm">
                      <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="p-1.5 hover:bg-surface" aria-label="Decrease"><Minus className="h-3.5 w-3.5" /></button>
                      <span className="px-3 py-1 min-w-10 text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="p-1.5 hover:bg-surface" aria-label="Increase"><Plus className="h-3.5 w-3.5" /></button>
                    </div>
                    <button onClick={() => saveItem(item.productId)} className="text-xs text-charcoal/50 hover:text-primary flex items-center gap-1">
                      <Bookmark className="h-3.5 w-3.5" /> {t('checkout.saveForLater')}
                    </button>
                    <button onClick={() => removeItem(item.productId)} className="text-error hover:bg-error/10 p-1.5 rounded" aria-label="Remove">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="font-heading font-bold text-charcoal shrink-0">{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="card p-5 h-fit sticky top-44">
            <h2 className="font-heading font-semibold text-lg mb-4">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-charcoal/60">{t('checkout.subtotal')}</span>
                <span className="font-medium">{formatPrice(subtotal())}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-charcoal/60">{t('checkout.gst')}</span>
                <span className="font-medium">{formatPrice(gst)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-charcoal/60">{t('checkout.delivery')}</span>
                <span className="font-medium">{delivery === 0 ? 'FREE' : formatPrice(delivery)}</span>
              </div>
              <div className="pt-3 border-t border-charcoal/10 flex items-center justify-between">
                <span className="font-heading font-semibold">{t('checkout.total')}</span>
                <span className="font-heading font-bold text-xl text-primary">{formatPrice(total)}</span>
              </div>
            </div>
            {/* Coupon */}
            <div className="mt-4 pt-4 border-t border-charcoal/10">
              <label className="label">{t('checkout.coupon')}</label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
                  <input className="input pl-9 text-sm" placeholder="Enter code" />
                </div>
                <button className="btn-outline text-sm px-3">{t('checkout.applyCoupon')}</button>
              </div>
            </div>
            <Link to="/checkout" className="btn-primary w-full mt-5">
              {t('checkout.checkout')} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/products" className="btn-ghost w-full mt-2 text-sm">{t('common.continueShopping')}</Link>
          </div>
        </div>
      </div>
    </>
  );
}
