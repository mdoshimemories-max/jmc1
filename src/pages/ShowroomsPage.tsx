import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, MapPin, CheckCircle2, XCircle, Truck, Clock, Store } from 'lucide-react';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';
import BranchCard from '@/components/BranchCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import DataErrorState from '@/components/DataErrorState';
import { fetchBranches } from '@/data/content';
import { useAsyncData } from '@/lib/useAsyncData';

export default function ShowroomsPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [pincode, setPincode] = useState('');
  const [pincodeResult, setPincodeResult] = useState<null | { serviceable: boolean; charge?: string; eta?: string; branch?: string }>(null);
  const branchesState = useAsyncData(() => fetchBranches(), []);
  const branches = branchesState.data ?? [];
  const { loading, error, reload } = branchesState;

  const filtered = branches.filter((b) => {
    const q = search.toLowerCase();
    return !q || b.city.toLowerCase().includes(q) || b.district.toLowerCase().includes(q) || b.pincode.includes(q);
  });

  const checkPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (pincode.length !== 6) return;
    const branch = branches[Math.floor(Math.random() * branches.length)];
    const isServiceable = Math.random() > 0.2;
    setPincodeResult({
      serviceable: isServiceable,
      charge: isServiceable ? `₹${Math.floor(Math.random() * 200) + 50}` : undefined,
      eta: isServiceable ? `${Math.floor(Math.random() * 3) + 1}–${Math.floor(Math.random() * 3) + 3} days` : undefined,
      branch: isServiceable ? branch.city : undefined,
    });
  };

  return (
    <>
      <SEO title={`${t('nav.showrooms')} | JMC`} description="Find JMC showrooms and branches across Gujarat." />
      <div className="container-page pt-4">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('nav.showrooms') }]} />
        <div className="text-center mb-8">
          <h1 className="font-heading font-bold text-3xl text-charcoal mb-2">{t('showroom.title')}</h1>
          <p className="text-charcoal/60">{t('showroom.subtitle')}</p>
        </div>
      </div>

      <div className="container-page pb-12">
        {/* Pincode checker */}
        <div className="card p-6 mb-8">
          <h2 className="font-heading font-semibold text-lg mb-4 flex items-center gap-2">
            <Truck className="h-5 w-5 text-primary" /> {t('showroom.pincodeCheck')}
          </h2>
          <form onSubmit={checkPincode} className="flex items-center gap-2 max-w-md">
            <input
              type="text"
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder={t('showroom.enterPincode')}
              className="input"
              aria-label={t('showroom.enterPincode')}
            />
            <button type="submit" className="btn-primary">{t('showroom.check')}</button>
          </form>
          {pincodeResult && (
            <div className="mt-4 animate-slide-up">
              {pincodeResult.serviceable ? (
                <div className="bg-success/5 border border-success/20 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-success font-semibold mb-2">
                    <CheckCircle2 className="h-5 w-5" /> {t('showroom.serviceable')}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                    <div><span className="text-charcoal/50">{t('showroom.deliveryCharge')}:</span> <span className="font-semibold">{pincodeResult.charge}</span></div>
                    <div><span className="text-charcoal/50">{t('showroom.estimatedDelivery')}:</span> <span className="font-semibold">{pincodeResult.eta}</span></div>
                    <div><span className="text-charcoal/50">{t('showroom.servingBranch')}:</span> <span className="font-semibold">{pincodeResult.branch}</span></div>
                  </div>
                </div>
              ) : (
                <div className="bg-error/5 border border-error/20 rounded-lg p-4 flex items-center gap-2 text-error">
                  <XCircle className="h-5 w-5" /> {t('showroom.notServiceable')}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Search + branch list */}
        <div className="flex items-center gap-2 mb-6 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('showroom.searchByCity')}
              className="input pl-9"
            />
          </div>
        </div>

        {/* Map placeholder */}
        <div className="card h-56 mb-6 flex items-center justify-center bg-surface">
          <div className="text-center text-charcoal/30">
            <MapPin className="h-12 w-12 mx-auto mb-2" />
            <p className="text-sm">Map view — {filtered.length} branches</p>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading showrooms…" />
        ) : error ? (
          <DataErrorState message={error} onRetry={reload} />
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((b) => <BranchCard key={b.id} branch={b} />)}
        </div>
        )}
      </div>
    </>
  );
}
