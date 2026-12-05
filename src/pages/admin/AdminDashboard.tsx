import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package, AlertTriangle, XCircle, Inbox, FileText, Store, Activity,
} from 'lucide-react';
import {
  fetchDashboardCounts, fetchRecentActivity,
  type DashboardCounts, type ActivityRow,
} from '@/data/admin';

export default function AdminDashboard() {
  const [counts, setCounts] = useState<DashboardCounts | null>(null);
  const [activity, setActivity] = useState<ActivityRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [c, a] = await Promise.all([fetchDashboardCounts(), fetchRecentActivity()]);
        setCounts(c);
        setActivity(a);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Could not load dashboard data.');
        setCounts({ totalProducts: 0, lowStock: 0, outOfStock: 0, newEnquiries: 0, pendingQuotations: 0, pendingDealers: 0 });
        setActivity([]);
      }
    })();
  }, []);

  const cards: { label: string; value: number; icon: React.ComponentType<{ className?: string }>; to: string; tone: string }[] = [
    { label: 'Total Products', value: counts?.totalProducts ?? 0, icon: Package, to: '/admin/products', tone: 'text-primary bg-primary/10' },
    { label: 'Low Stock', value: counts?.lowStock ?? 0, icon: AlertTriangle, to: '/admin/inventory', tone: 'text-warning bg-warning/10' },
    { label: 'Out of Stock', value: counts?.outOfStock ?? 0, icon: XCircle, to: '/admin/inventory', tone: 'text-error bg-error/10' },
    { label: 'New Enquiries', value: counts?.newEnquiries ?? 0, icon: Inbox, to: '/admin', tone: 'text-primary bg-primary/10' },
    { label: 'Pending Quotations', value: counts?.pendingQuotations ?? 0, icon: FileText, to: '/admin', tone: 'text-primary bg-primary/10' },
    { label: 'Dealer Applications', value: counts?.pendingDealers ?? 0, icon: Store, to: '/admin', tone: 'text-primary bg-primary/10' },
  ];

  return (
    <div>
      <h1 className="font-heading font-bold text-2xl text-charcoal mb-6">Dashboard</h1>

      {error && <div className="mb-4 rounded-lg bg-error/10 text-error text-sm p-3">{error}</div>}

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className="card p-4 hover:shadow-card-hover transition-shadow">
            <div className={`inline-flex items-center justify-center h-10 w-10 rounded-lg mb-3 ${c.tone}`}>
              <c.icon className="h-5 w-5" />
            </div>
            <p className="font-heading font-bold text-2xl text-charcoal">
              {counts === null ? '…' : c.value}
            </p>
            <p className="text-xs text-charcoal/50">{c.label}</p>
          </Link>
        ))}
      </div>

      <div className="card p-5">
        <h2 className="font-heading font-semibold text-charcoal mb-4 flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" /> Recent Activity
        </h2>
        {activity === null ? (
          <p className="text-sm text-charcoal/50">Loading…</p>
        ) : activity.length === 0 ? (
          <p className="text-sm text-charcoal/50">No changes recorded yet. Product, price and stock edits will appear here.</p>
        ) : (
          <ul className="divide-y divide-charcoal/5">
            {activity.map((a) => (
              <li key={a.id} className="py-2.5 flex items-center gap-3 text-sm">
                <span className={`badge ${a.action === 'delete' ? 'bg-error/10 text-error' : a.action === 'insert' ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary'}`}>
                  {a.action}
                </span>
                <span className="font-medium text-charcoal">{a.table_name.replace(/_/g, ' ')}</span>
                <span className="text-charcoal/40 text-xs">
                  {new Date(a.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
