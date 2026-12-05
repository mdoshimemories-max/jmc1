import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Package, ArrowRight, Truck } from 'lucide-react';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';

export default function OrderConfirmationPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const orderNo = searchParams.get('order') || 'JMC-O000000';

  return (
    <>
      <SEO title={`${t('checkout.orderConfirmed')} | JMC`} />
      <div className="container-page pt-4 max-w-lg">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('checkout.orderConfirmed') }]} />
        <div className="card p-8 text-center animate-slide-up">
          <CheckCircle2 className="h-20 w-20 text-success mx-auto mb-4" />
          <h1 className="font-heading font-bold text-2xl text-charcoal mb-2">{t('checkout.orderConfirmed')}</h1>
          <p className="text-sm text-charcoal/60 mb-4">Thank you for your order! We've sent a confirmation to your email.</p>
          <div className="bg-surface rounded-lg p-4 mb-6">
            <p className="text-sm text-charcoal/50">{t('checkout.orderNo')}</p>
            <p className="font-heading font-bold text-2xl text-primary">{orderNo}</p>
          </div>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Link to={`/order-tracking?order=${orderNo}`} className="btn-primary">
              <Truck className="h-4 w-4" /> {t('checkout.orderTracking')}
            </Link>
            <Link to="/products" className="btn-outline">{t('checkout.continueShopping')}</Link>
          </div>
        </div>
      </div>
    </>
  );
}

export function OrderTrackingPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const orderNo = searchParams.get('order') || 'JMC-O1023';

  const steps = [
    { label: 'Order Placed', icon: CheckCircle2, done: true },
    { label: 'Confirmed', icon: CheckCircle2, done: true },
    { label: 'Packed', icon: Package, done: true },
    { label: 'Shipped', icon: Truck, done: true },
    { label: 'Delivered', icon: CheckCircle2, done: false },
  ];

  return (
    <>
      <SEO title={`${t('checkout.orderTracking')} | JMC`} />
      <div className="container-page pt-4 max-w-2xl">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('checkout.orderTracking') }]} />
        <h1 className="font-heading font-bold text-2xl text-charcoal mb-2">{t('checkout.orderTracking')}</h1>
        <p className="text-sm text-charcoal/50 mb-8">Order: <span className="font-semibold text-charcoal">{orderNo}</span></p>

        <div className="card p-6">
          <div className="relative">
            <div className="absolute top-6 left-6 right-6 h-0.5 bg-charcoal/10" />
            <div className="absolute top-6 left-6 h-0.5 bg-primary" style={{ width: '60%' }} />
            <div className="flex items-start justify-between relative">
              {steps.map((step, i) => (
                <div key={i} className="flex flex-col items-center gap-2 flex-1">
                  <div className={`h-12 w-12 rounded-full flex items-center justify-center ${step.done ? 'bg-primary text-white' : 'bg-surface text-charcoal/30'}`}>
                    <step.icon className="h-6 w-6" />
                  </div>
                  <span className={`text-xs font-medium text-center ${step.done ? 'text-charcoal' : 'text-charcoal/40'}`}>{step.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-charcoal/10 text-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-charcoal/60">Estimated Delivery</span>
              <span className="font-semibold">28 Nov 2024</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-charcoal/60">Courier</span>
              <span className="font-semibold">JMC In-house Delivery</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
