import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, Store, Truck, CreditCard, Wallet, Banknote, Building2, Smartphone } from 'lucide-react';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';
import { useCartStore, formatPrice } from '@/store';
import { siteConfig } from '@/config/site';

export default function CheckoutPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { items, subtotal } = useCartStore();
  const [fulfilment, setFulfilment] = useState<'delivery' | 'pickup'>('delivery');
  const [payment, setPayment] = useState('upi');

  const gst = subtotal() * (siteConfig.gstRate / 100);
  const delivery = subtotal() > 50000 ? 0 : 250;
  const total = subtotal() + gst + delivery;

  const placeOrder = () => {
    const orderNo = `JMC-O${Date.now().toString().slice(-6)}`;
    navigate(`/order-confirmation?order=${orderNo}`);
  };

  if (items.length === 0) {
    return (
      <div className="container-page pt-4">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('checkout.checkout') }]} />
        <div className="card p-8 text-center">
          <p className="text-charcoal/60 mb-4">{t('checkout.empty')}</p>
          <Link to="/products" className="btn-primary">{t('common.browseProducts')}</Link>
        </div>
      </div>
    );
  }

  const paymentMethods = [
    { id: 'upi', label: t('checkout.upi'), icon: Smartphone },
    { id: 'card', label: t('checkout.card'), icon: CreditCard },
    { id: 'netbanking', label: t('checkout.netbanking'), icon: Building2 },
    { id: 'wallet', label: t('checkout.wallet'), icon: Wallet },
    { id: 'cod', label: t('checkout.cod'), icon: Banknote },
    { id: 'credit', label: t('checkout.creditTerms'), icon: Building2 },
  ];

  return (
    <>
      <SEO title={`${t('checkout.checkout')} | JMC`} />
      <div className="container-page pt-4">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('checkout.cart'), to: '/cart' }, { label: t('checkout.checkout') }]} />
        <h1 className="font-heading font-bold text-2xl text-charcoal mb-6">{t('checkout.checkout')}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Fulfilment */}
            <div className="card p-5">
              <h2 className="font-heading font-semibold text-lg mb-4">Delivery Method</h2>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setFulfilment('delivery')}
                  className={`p-4 border-2 rounded-lg text-left transition-colors ${fulfilment === 'delivery' ? 'border-primary bg-primary/5' : 'border-charcoal/15'}`}
                >
                  <Truck className="h-5 w-5 text-primary mb-2" />
                  <p className="font-semibold text-sm">{t('checkout.deliveryAddress')}</p>
                </button>
                <button
                  onClick={() => setFulfilment('pickup')}
                  className={`p-4 border-2 rounded-lg text-left transition-colors ${fulfilment === 'pickup' ? 'border-primary bg-primary/5' : 'border-charcoal/15'}`}
                >
                  <Store className="h-5 w-5 text-primary mb-2" />
                  <p className="font-semibold text-sm">{t('checkout.storePickup')}</p>
                </button>
              </div>
            </div>

            {/* Address / Pickup */}
            <div className="card p-5">
              <h2 className="font-heading font-semibold text-lg mb-4">
                {fulfilment === 'delivery' ? t('checkout.deliveryAddress') : t('checkout.storePickup')}
              </h2>
              {fulfilment === 'delivery' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="label">Name</label><input className="input" /></div>
                  <div><label className="label">Phone</label><input className="input" maxLength={10} /></div>
                  <div className="sm:col-span-2"><label className="label">Address</label><textarea className="input" rows={2} /></div>
                  <div><label className="label">City</label><input className="input" /></div>
                  <div><label className="label">Pincode</label><input className="input" maxLength={6} /></div>
                  <div className="sm:col-span-2"><label className="label">GSTIN (optional)</label><input className="input uppercase" maxLength={15} /></div>
                </div>
              ) : (
                <select className="input">
                  <option>Ahmedabad — Head Office</option>
                  <option>Surat Branch</option>
                  <option>Vadodara Branch</option>
                  <option>Rajkot Branch</option>
                </select>
              )}
            </div>

            {/* Order notes */}
            <div className="card p-5">
              <label className="label">{t('checkout.orderNotes')}</label>
              <textarea className="input" rows={2} placeholder="Any special instructions..." />
            </div>

            {/* Payment */}
            <div className="card p-5">
              <h2 className="font-heading font-semibold text-lg mb-4">{t('checkout.paymentMethod')}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {paymentMethods.map((pm) => (
                  <button
                    key={pm.id}
                    onClick={() => setPayment(pm.id)}
                    className={`p-3 border-2 rounded-lg text-center transition-colors ${payment === pm.id ? 'border-primary bg-primary/5' : 'border-charcoal/15'}`}
                  >
                    <pm.icon className="h-5 w-5 text-primary mx-auto mb-1" />
                    <p className="text-xs font-medium">{pm.label}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="card p-5 h-fit sticky top-44">
            <h2 className="font-heading font-semibold text-lg mb-4">Order Summary</h2>
            <div className="space-y-2 max-h-48 overflow-y-auto mb-4">
              {items.map((item) => (
                <div key={item.productId} className="flex items-center gap-2 text-sm">
                  <img src={item.image} alt={item.name} className="h-10 w-10 rounded object-cover" />
                  <span className="flex-1 truncate text-charcoal/70 text-xs">{item.name}</span>
                  <span className="text-charcoal/50 text-xs">x{item.quantity}</span>
                  <span className="font-medium text-xs">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-2 text-sm border-t border-charcoal/10 pt-3">
              <div className="flex justify-between"><span className="text-charcoal/60">{t('checkout.subtotal')}</span><span>{formatPrice(subtotal())}</span></div>
              <div className="flex justify-between"><span className="text-charcoal/60">{t('checkout.gst')}</span><span>{formatPrice(gst)}</span></div>
              <div className="flex justify-between"><span className="text-charcoal/60">{t('checkout.delivery')}</span><span>{delivery === 0 ? 'FREE' : formatPrice(delivery)}</span></div>
              <div className="flex justify-between pt-2 border-t border-charcoal/10">
                <span className="font-heading font-semibold">{t('checkout.total')}</span>
                <span className="font-heading font-bold text-xl text-primary">{formatPrice(total)}</span>
              </div>
            </div>
            <button onClick={placeOrder} className="btn-primary w-full mt-5">
              <Check className="h-4 w-4" /> {t('checkout.placeOrder')}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
