import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Trash2, Minus, Plus, FileText, ArrowRight } from 'lucide-react';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';
import QuoteForm from '@/components/QuoteForm';
import EmptyState from '@/components/EmptyState';
import { useQuoteStore } from '@/store';

export default function QuotePage() {
  const { t } = useTranslation();
  const { items, removeItem, updateQuantity } = useQuoteStore();

  return (
    <>
      <SEO title={`${t('quote.title')} | JMC`} description="Submit your requirements for a quote." />
      <div className="container-page pt-4">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('quote.title') }]} />
        <div className="text-center mb-8">
          <h1 className="font-heading font-bold text-3xl text-charcoal mb-2">{t('quote.title')}</h1>
          <p className="text-charcoal/60">{t('quote.subtitle')}</p>
        </div>
      </div>

      <div className="container-page pb-12">
        {items.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Quote basket items */}
            <div className="lg:col-span-1">
              <div className="card p-5 sticky top-44">
                <h2 className="font-heading font-semibold text-lg text-charcoal mb-4 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" /> {t('quote.quoteBasket')}
                </h2>
                <div className="space-y-3">
                  {items.map((item) => (
                    <div key={item.productId} className="flex items-start gap-3 pb-3 border-b border-charcoal/5 last:border-0">
                      <img src={item.image} alt={item.name} className="h-12 w-12 rounded object-cover shrink-0" />
                      <div className="flex-1 min-w-0">
                        <Link to={`/products/${item.slug}`} className="text-sm font-medium text-charcoal hover:text-primary line-clamp-2">{item.name}</Link>
                        <p className="text-xs text-charcoal/40">{item.brand} · {item.size}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <div className="flex items-center border border-charcoal/15 rounded text-xs">
                            <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="p-1 hover:bg-surface" aria-label="Decrease"><Minus className="h-3 w-3" /></button>
                            <span className="px-2 py-1 min-w-8 text-center">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="p-1 hover:bg-surface" aria-label="Increase"><Plus className="h-3 w-3" /></button>
                          </div>
                          <button onClick={() => removeItem(item.productId)} className="text-error hover:bg-error/10 p-1.5 rounded" aria-label={t('common.remove')}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <Link to="/products" className="btn-outline w-full mt-4 text-sm">
                  {t('common.browseProducts')} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Quote form */}
            <div className="lg:col-span-2">
              <QuoteForm />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-3">
              <div className="card p-6 mb-6">
                <EmptyState
                  title={t('quote.empty')}
                  action={<Link to="/products" className="btn-primary"><FileText className="h-4 w-4" /> {t('common.browseProducts')}</Link>}
                />
              </div>
              <QuoteForm />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
