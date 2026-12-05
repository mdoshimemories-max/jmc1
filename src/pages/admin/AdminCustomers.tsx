import { useEffect, useMemo, useState } from 'react';
import { Search, Ban, CheckCircle2, X } from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import {
  fetchCustomers, updateCustomer, upsertCustomerBusiness,
  fetchCustomerQuotations, fetchCustomerOrders, assignPriceList, fetchPriceLists,
  type AdminCustomerRow,
} from '@/data/adminExtend';

export default function AdminCustomers() {
  const [rows, setRows] = useState<AdminCustomerRow[] | null>(null);
  const [lists, setLists] = useState<{ id: string; name: string }[]>([]);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<AdminCustomerRow | null>(null);
  const [history, setHistory] = useState<{ quotations: { reference_no: string; status: string; total: number; created_at: string }[]; orders: { order_no: string; status: string; total: number; created_at: string }[] }>({ quotations: [], orders: [] });
  const [group, setGroup] = useState('standard');
  const [credit, setCredit] = useState(0);
  const [terms, setTerms] = useState('');
  const [listId, setListId] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const [c, l] = await Promise.all([fetchCustomers(), fetchPriceLists()]);
      setRows(c);
      setLists(l);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load customers.');
      setRows([]);
    }
  };
  useEffect(() => { void load(); }, []);

  const filtered = useMemo(() => (rows ?? []).filter((r) =>
    !search || [r.full_name ?? '', r.email, r.mobile ?? '', r.company_name ?? '']
      .some((v) => v.toLowerCase().includes(search.toLowerCase()))
  ), [rows, search]);

  const openCustomer = async (c: AdminCustomerRow) => {
    setOpen(c);
    setGroup(c.customer_group ?? 'standard');
    setCredit(c.credit_limit ?? 0);
    setTerms(c.payment_terms ?? '');
    setListId(c.price_list_id ?? '');
    const [q, o] = await Promise.all([fetchCustomerQuotations(c.id), fetchCustomerOrders(c.id)]);
    setHistory({ quotations: q, orders: o });
  };

  const toggleBlock = async (c: AdminCustomerRow) => {
    const res = await updateCustomer(c.id, { is_blocked: !c.is_blocked });
    if (res.error) setError(res.error);
    else void load();
  };

  if (rows === null) return <LoadingSpinner fullPage />;
  const active = open ? (rows.find((r) => r.id === open.id) ?? open) : null;

  return (
    <div>
      <h1 className="font-heading font-bold text-2xl text-charcoal mb-4">Customers</h1>
      {error && <div className="mb-4 rounded-lg bg-error/10 text-error text-sm p-3">{error}</div>}

      <div className="card p-3 mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
          <input className="input pl-9" placeholder="Search name, email, mobile, company…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-charcoal/50 border-b border-charcoal/10">
            <tr>
              <th className="p-3">Customer</th>
              <th className="p-3">Company</th>
              <th className="p-3">Role</th>
              <th className="p-3">Group</th>
              <th className="p-3">Joined</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="border-b border-charcoal/5 hover:bg-surface/60">
                <td className="p-3">
                  <button onClick={() => void openCustomer(c)} className="font-medium text-primary hover:underline">{c.full_name ?? '—'}</button>
                  <p className="text-xs text-charcoal/40">{c.email}{c.mobile ? ` · ${c.mobile}` : ''}</p>
                </td>
                <td className="p-3 text-charcoal/70">{c.company_name ?? '—'}</td>
                <td className="p-3"><span className="badge bg-charcoal/10 text-charcoal/60">{c.role.replace('_', ' ')}</span></td>
                <td className="p-3 text-charcoal/60">{c.customer_group ?? '—'}</td>
                <td className="p-3 text-charcoal/60">{new Date(c.created_at).toLocaleDateString('en-IN')}</td>
                <td className="p-3">
                  <div className="flex justify-end">
                    <button onClick={() => void toggleBlock(c)} className={`btn-outline text-xs py-1 px-2 ${c.is_blocked ? 'text-success' : 'text-error'}`}>
                      {c.is_blocked ? <><CheckCircle2 className="h-3 w-3" /> Unblock</> : <><Ban className="h-3 w-3" /> Block</>}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="p-6 text-center text-sm text-charcoal/50">No customers found.</p>}
      </div>

      {active && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(null)} />
          <div className="relative bg-white w-full max-w-xl h-full overflow-y-auto p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-heading font-bold text-lg text-charcoal">{active.full_name ?? active.email}</h2>
                <p className="text-xs text-charcoal/40">{active.email} · joined {new Date(active.created_at).toLocaleDateString('en-IN')}</p>
              </div>
              <button onClick={() => setOpen(null)} className="btn-ghost p-2" aria-label="Close"><X className="h-5 w-5" /></button>
            </div>

            <div className="card p-4 grid grid-cols-2 gap-3 text-sm">
              <div><label className="label">Customer group</label>
                <select className="input" value={group} onChange={(e) => setGroup(e.target.value)}>
                  {['standard', 'silver', 'gold', 'platinum'].map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div><label className="label">Credit limit (₹)</label><input type="number" min={0} className="input" value={credit} onChange={(e) => setCredit(Number(e.target.value))} /></div>
              <div><label className="label">Payment terms</label>
                <select className="input" value={terms} onChange={(e) => setTerms(e.target.value)}>
                  <option value="">—</option>
                  {['Advance', 'Net 15', 'Net 30', 'Net 45', 'Net 60'].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div><label className="label">Price list</label>
                <select className="input" value={listId} onChange={(e) => setListId(e.target.value)}>
                  <option value="">None (public prices)</option>
                  {lists.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </div>
              <div className="col-span-2 flex gap-2">
                <button
                  className="btn-primary text-sm"
                  onClick={async () => {
                    const [a, b] = await Promise.all([
                      upsertCustomerBusiness(active.id, { customer_group: group, credit_limit: credit, payment_terms: terms }),
                      assignPriceList(active.id, listId || null),
                    ]);
                    if (a.error || b.error) setError(a.error ?? b.error);
                    else { setOpen(null); void load(); }
                  }}
                >Save profile</button>
                <button onClick={() => void toggleBlock(active).then(() => setOpen(null))} className={`btn-outline text-sm ${active.is_blocked ? 'text-success' : 'text-error'}`}>
                  {active.is_blocked ? 'Unblock customer' : 'Block customer'}
                </button>
              </div>
            </div>

            <div>
              <h3 className="font-heading font-semibold text-sm mb-2">Quotation history ({history.quotations.length})</h3>
              <div className="card divide-y divide-charcoal/5 mb-4">
                {history.quotations.length === 0 && <p className="p-3 text-xs text-charcoal/40">No quotations.</p>}
                {history.quotations.map((q) => (
                  <div key={q.reference_no} className="flex items-center justify-between p-3 text-sm">
                    <span className="font-medium">{q.reference_no}</span>
                    <span className="text-charcoal/50">{new Date(q.created_at).toLocaleDateString('en-IN')}</span>
                    <span className="badge bg-charcoal/10 text-charcoal/60">{q.status}</span>
                    <span>₹{Number(q.total).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              <h3 className="font-heading font-semibold text-sm mb-2">Order history ({history.orders.length})</h3>
              <div className="card divide-y divide-charcoal/5">
                {history.orders.length === 0 && <p className="p-3 text-xs text-charcoal/40">No orders yet.</p>}
                {history.orders.map((o) => (
                  <div key={o.order_no} className="flex items-center justify-between p-3 text-sm">
                    <span className="font-medium">{o.order_no}</span>
                    <span className="text-charcoal/50">{new Date(o.created_at).toLocaleDateString('en-IN')}</span>
                    <span className="badge bg-success/10 text-success">{o.status}</span>
                    <span>₹{Number(o.total).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
