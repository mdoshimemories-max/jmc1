import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, FileText, Download, Check, X, Edit3, Clock, Package, AlertCircle, Phone } from 'lucide-react';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';
import LoadingSpinner from '@/components/LoadingSpinner';
import { formatPrice } from '@/store';
import { siteConfig, whatsappLink } from '@/config/site';
import { lookupQuotation, quotationAction, type QuotationDetail } from '@/data/leads';

const statusSteps = [
  { key: 'submitted', label: 'Submitted', icon: FileText },
  { key: 'under_review', label: 'Under Review', icon: Clock },
  { key: 'quoted', label: 'Quoted', icon: Package },
  { key: 'accepted', label: 'Accepted', icon: Check },
];

const statusBadge: Record<string, string> = {
  submitted: 'bg-charcoal/10 text-charcoal/60',
  under_review: 'bg-warning/10 text-warning',
  quoted: 'bg-primary/10 text-primary',
  accepted: 'bg-success/10 text-success',
  rejected: 'bg-error/10 text-error',
  revision_requested: 'bg-warning/10 text-warning',
  converted: 'bg-success/10 text-success',
};

export default function QuotationStatusPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const initialRef = searchParams.get('ref') || '';
  const [refInput, setRefInput] = useState(initialRef);
  const [mobileInput, setMobileInput] = useState('');
  const [quotation, setQuotation] = useState<QuotationDetail | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refInput.trim() || !mobileInput.trim()) return;
    setLoading(true);
    setError(null);
    setActionError(null);
    const { data, error: err } = await lookupQuotation(refInput, mobileInput);
    setLoading(false);
    if (err) {
      setError(err);
      setQuotation(null);
      setSearched(true);
      return;
    }
    setQuotation(data);
    setSearched(true);
  };

  const doAction = async (action: 'accepted' | 'rejected' | 'revision_requested') => {
    if (!quotation) return;
    setActionError(null);
    const { error: err } = await quotationAction(quotation.reference_no, mobileInput, action);
    if (err) {
      setActionError(err);
      return;
    }
    // Refresh the quotation after the status change.
    const { data } = await lookupQuotation(quotation.reference_no, mobileInput);
    setQuotation(data);
  };

  const currentStepIndex = quotation ? statusSteps.findIndex((s) => s.key === quotation.status) : -1;
  const terminal = quotation && !statusSteps.some((s) => s.key === quotation.status);

  return (
    <>
      <SEO title={`${t('nav.quotationStatus')} | JMC`} description="Check your quotation status." />
      <div className="container-page pt-4">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('nav.quotationStatus') }]} />
        <h1 className="font-heading font-bold text-3xl text-charcoal mb-2 text-center">{t('nav.quotationStatus')}</h1>
        <p className="text-charcoal/60 text-center mb-8">
          Enter your reference number and the mobile number used on the request
        </p>

        <form onSubmit={(e) => void handleSearch(e)} className="max-w-md mx-auto mb-8 space-y-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
              <input
                type="text"
                value={refInput}
                onChange={(e) => setRefInput(e.target.value)}
                placeholder="JMC-Q-2026-0001"
                className="input pl-9"
                aria-label="Reference number"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary disabled:opacity-60">{loading ? '…' : t('common.search')}</button>
          </div>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
            <input
              type="tel"
              value={mobileInput}
              onChange={(e) => setMobileInput(e.target.value)}
              placeholder="Mobile number used on the request"
              className="input pl-9"
              maxLength={10}
              aria-label="Mobile number"
            />
          </div>
        </form>

        {loading && <LoadingSpinner label="Looking up quotation…" />}

        {quotation && !loading && (
          <div className="max-w-3xl mx-auto space-y-6 animate-slide-up">
            {/* Status timeline */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-heading font-semibold text-lg">Ref: {quotation.reference_no}</h2>
                <span className="text-sm text-charcoal/50">
                  {new Date(quotation.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
              {terminal ? (
                <div className="mt-4 flex items-center gap-2">
                  <span className={`badge ${statusBadge[quotation.status] ?? 'bg-charcoal/10 text-charcoal/60'}`}>
                    {quotation.status.replace(/_/g, ' ')}
                  </span>
                  {quotation.status === 'revision_requested' && (
                    <span className="text-xs text-charcoal/50">Our team is preparing a revised quotation.</span>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-between mt-6 relative">
                  <div className="absolute top-5 left-5 right-5 h-0.5 bg-charcoal/10" />
                  <div className="absolute top-5 left-5 h-0.5 bg-primary transition-all" style={{ width: `${(Math.max(currentStepIndex, 0) / (statusSteps.length - 1)) * 100}%` }} />
                  {statusSteps.map((step, i) => {
                    const Icon = step.icon;
                    const done = i <= currentStepIndex;
                    return (
                      <div key={step.key} className="flex flex-col items-center gap-2 relative z-10">
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center transition-colors ${done ? 'bg-primary text-white' : 'bg-surface text-charcoal/30'}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className={`text-xs font-medium ${done ? 'text-charcoal' : 'text-charcoal/40'}`}>{step.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Line items */}
            <div className="card p-6">
              <h2 className="font-heading font-semibold text-lg mb-4">Line Items</h2>
              <table className="w-full text-sm">
                <thead className="text-left text-charcoal/50 border-b border-charcoal/10">
                  <tr>
                    <th className="pb-2">Product</th>
                    <th className="pb-2 text-center">Qty</th>
                    <th className="pb-2 text-right">Unit Price</th>
                    <th className="pb-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {quotation.items.map((item, i) => (
                    <tr key={i} className="border-b border-charcoal/5">
                      <td className="py-3">
                        <p className="font-medium text-charcoal">{item.name_snapshot}</p>
                        <p className="text-xs text-charcoal/40">{item.sku_snapshot}</p>
                      </td>
                      <td className="py-3 text-center">{item.qty}</td>
                      <td className="py-3 text-right">{formatPrice(item.unit_price)}</td>
                      <td className="py-3 text-right font-semibold">{formatPrice(item.line_total)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={3} className="pt-3 text-right font-semibold">Total (excl. GST):</td>
                    <td className="pt-3 text-right font-heading font-bold text-lg text-primary">{formatPrice(quotation.total)}</td>
                  </tr>
                </tfoot>
              </table>
              {quotation.valid_until && (
                <p className="text-xs text-charcoal/50 mt-3">
                  Valid until {new Date(quotation.valid_until).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="card p-6 space-y-3">
              {actionError && (
                <div className="flex items-start gap-2 rounded-lg bg-error/10 text-error text-sm p-3">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" /> {actionError}
                </div>
              )}
              <div className="flex items-center justify-center gap-3 flex-wrap">
                {quotation.status === 'quoted' ? (
                  <>
                    <button onClick={() => void doAction('accepted')} className="btn-primary"><Check className="h-4 w-4" /> Accept</button>
                    <button onClick={() => void doAction('rejected')} className="btn-secondary"><X className="h-4 w-4" /> Reject</button>
                    <button onClick={() => void doAction('revision_requested')} className="btn-ghost"><Edit3 className="h-4 w-4" /> Request Revision</button>
                  </>
                ) : (
                  <a
                    href={whatsappLink(`Hello ${siteConfig.companyName}, I have a question about quotation ${quotation.reference_no}.`)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-whatsapp text-sm"
                  >
                    Contact us about this quote
                  </a>
                )}
                <Link to="/quote" className="btn-ghost">{t('quote.title')}</Link>
              </div>
              <p className="text-xs text-charcoal/40 text-center flex items-center justify-center gap-1">
                <Download className="h-3 w-3" /> PDF download will be available once quoting is fully live.
              </p>
            </div>
          </div>
        )}

        {searched && !quotation && !loading && !error && (
          <div className="max-w-md mx-auto text-center py-12">
            <p className="text-charcoal/50">No quotation found with that reference and mobile number combination.</p>
          </div>
        )}

        {error && (
          <div className="max-w-md mx-auto text-center py-12">
            <p className="text-error text-sm">{error}</p>
          </div>
        )}
      </div>
    </>
  );
}
