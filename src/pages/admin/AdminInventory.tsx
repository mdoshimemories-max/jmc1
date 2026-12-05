import { useEffect, useMemo, useState } from 'react';
import { Upload, Download, History, Search } from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import {
  fetchInventory, adjustStock, fetchStockMovements, fetchAdminProducts,
  fetchBranchesLite, toCsv, downloadCsv, parseCsv,
  type InventoryRow, type MovementRow, type BranchLite,
} from '@/data/admin';

type Filter = 'all' | 'low' | 'out';

export default function AdminInventory() {
  const [rows, setRows] = useState<InventoryRow[] | null>(null);
  const [products, setProducts] = useState<{ id: string; name: string; sku: string }[]>([]);
  const [branches, setBranches] = useState<BranchLite[]>([]);
  const [movements, setMovements] = useState<MovementRow[]>([]);
  const [showMovements, setShowMovements] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // adjust form state
  const [aProduct, setAProduct] = useState('');
  const [aBranch, setABranch] = useState('');
  const [aQty, setAQty] = useState(0);
  const [aReason, setAReason] = useState('');
  const [aMin, setAMin] = useState<number | ''>('');

  const load = async () => {
    try {
      const [inv, prods, br, mv] = await Promise.all([
        fetchInventory(), fetchAdminProducts(), fetchBranchesLite(), fetchStockMovements(),
      ]);
      setRows(inv);
      setProducts(prods.map((p) => ({ id: p.id, name: p.name, sku: p.sku })));
      setBranches(br);
      setMovements(mv);
      if (!aBranch && br.length) setABranch(br[0].id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load inventory.');
      setRows([]);
    }
  };
  useEffect(() => { void load(); }, []);

  const branchName = (id: string) => branches.find((b) => b.id === id)?.name ?? '—';

  const filtered = useMemo(() => (rows ?? []).filter((r) => {
    if (search && ![r.product_name ?? '', r.product_sku ?? ''].some((v) => v.toLowerCase().includes(search.toLowerCase()))) return false;
    if (filter === 'low' && !(r.available > 0 && r.available <= r.min_stock_level)) return false;
    if (filter === 'out' && r.available !== 0) return false;
    return true;
  }), [rows, search, filter]);

  const submitAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMsg(null);
    if (!aProduct || !aBranch) { setError('Choose a product and a branch.'); return; }
    if (aQty === 0) { setError('Quantity change cannot be zero.'); return; }
    if (!aReason.trim()) { setError('A reason is required for every stock change.'); return; }
    setBusy(true);
    const res = await adjustStock({
      product_id: aProduct,
      branch_id: aBranch,
      delta: aQty,
      reason: aReason.trim(),
      min_stock_level: aMin === '' ? undefined : Number(aMin),
    });
    setBusy(false);
    if (res.error) { setError(res.error); return; }
    setMsg('Stock updated and logged.');
    setAQty(0);
    setAReason('');
    setAMin('');
    void load();
  };

  const exportCsv = () => {
    if (!rows) return;
    const csv = toCsv(
      ['product_sku', 'product_name', 'branch', 'available', 'reserved', 'damaged', 'min_stock_level'],
      rows.map((r) => [r.product_sku ?? '', r.product_name ?? '', branchName(r.branch_id), r.available, r.reserved, r.damaged, r.min_stock_level]),
    );
    downloadCsv('jmc-stock.csv', csv);
  };

  const importCsv = async (file: File) => {
    setMsg(null);
    setError(null);
    const text = await file.text();
    const parsed = parseCsv(text);
    if (parsed.length < 2) { setMsg('File has no data rows.'); return; }
    const header = parsed[0].map((h) => h.trim().toLowerCase());
    const idx = (n: string) => header.indexOf(n);
    const errors: string[] = [];
    let applied = 0;

    for (let r = 1; r < parsed.length; r++) {
      const cells = parsed[r];
      const rowNo = r + 1;
      const sku = (cells[idx('product_sku')] ?? '').trim();
      const city = (cells[idx('branch')] ?? '').trim();
      const change = Number(cells[idx('change')] ?? 0);
      const reason = (cells[idx('reason')] ?? '').trim();
      const prod = products.find((p) => p.sku.toLowerCase() === sku.toLowerCase());
      const branch = branches.find((b) => b.city.toLowerCase() === city.toLowerCase() || b.name.toLowerCase() === city.toLowerCase());
      if (!prod) { errors.push(`Row ${rowNo}: unknown product_sku "${sku}".`); continue; }
      if (!branch) { errors.push(`Row ${rowNo}: unknown branch "${city}".`); continue; }
      if (!Number.isFinite(change) || change === 0) { errors.push(`Row ${rowNo}: change must be a non-zero number.`); continue; }
      if (!reason) { errors.push(`Row ${rowNo}: reason is required.`); continue; }
      const res = await adjustStock({ product_id: prod.id, branch_id: branch.id, delta: change, reason });
      if (res.error) errors.push(`Row ${rowNo}: ${res.error}`);
      else applied++;
    }
    setMsg(`Stock import finished. ${applied} row(s) applied${errors.length ? `, ${errors.length} skipped` : ''}.`);
    if (errors.length) setError(errors.slice(0, 8).join(' '));
    void load();
  };

  if (rows === null) return <LoadingSpinner fullPage />;

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <h1 className="font-heading font-bold text-2xl text-charcoal">Inventory</h1>
        <div className="flex items-center gap-2">
          <label className="btn-outline text-sm cursor-pointer inline-flex items-center gap-2">
            <Upload className="h-4 w-4" /> Import CSV
            <input type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void importCsv(f); e.target.value = ''; }} />
          </label>
          <button onClick={exportCsv} className="btn-outline text-sm"><Download className="h-4 w-4" /> Export</button>
          <button onClick={() => setShowMovements((s) => !s)} className="btn-outline text-sm"><History className="h-4 w-4" /> {showMovements ? 'Hide' : 'Movement history'}</button>
        </div>
      </div>

      {error && <div className="mb-4 rounded-lg bg-error/10 text-error text-sm p-3">{error}</div>}
      {msg && <div className="mb-4 rounded-lg bg-success/10 text-success text-sm p-3">{msg}</div>}

      {/* Adjust stock */}
      <form onSubmit={(e) => void submitAdjust(e)} className="card p-5 mb-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
        <div className="sm:col-span-2">
          <label className="label">Product *</label>
          <select required className="input" value={aProduct} onChange={(e) => setAProduct(e.target.value)}>
            <option value="">Select product…</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
          </select>
        </div>
        <div>
          <label className="label">Branch *</label>
          <select required className="input" value={aBranch} onChange={(e) => setABranch(e.target.value)}>
            {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Change (+/-) *</label>
          <input required type="number" className="input" value={aQty} onChange={(e) => setAQty(Number(e.target.value))} placeholder="e.g. 25 or -4" />
        </div>
        <div>
          <label className="label">Min stock level</label>
          <input type="number" min={0} className="input" value={aMin} onChange={(e) => setAMin(e.target.value === '' ? '' : Number(e.target.value))} placeholder="Optional" />
        </div>
        <div className="sm:col-span-4">
          <label className="label">Reason *</label>
          <input required className="input" value={aReason} onChange={(e) => setAReason(e.target.value)} placeholder="e.g. GRN #1234, damaged in transit, stock count" />
        </div>
        <button type="submit" disabled={busy} className="btn-primary text-sm disabled:opacity-60">{busy ? 'Saving…' : 'Apply'}</button>
      </form>

      {/* Filters */}
      <div className="card p-3 mb-4 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
          <input className="input pl-9" placeholder="Search product or SKU…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {(['all', 'low', 'out'] as Filter[]).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`text-sm px-3 py-2 rounded-lg transition-colors ${filter === f ? 'bg-primary text-white' : 'bg-surface text-charcoal/60 hover:bg-charcoal/10'}`}>
            {f === 'all' ? 'All' : f === 'low' ? 'Low stock' : 'Out of stock'}
          </button>
        ))}
      </div>

      {/* Stock table */}
      <div className="card overflow-x-auto mb-4">
        <table className="w-full text-sm">
          <thead className="text-left text-charcoal/50 border-b border-charcoal/10">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">Branch</th>
              <th className="p-3">Available</th>
              <th className="p-3">Reserved</th>
              <th className="p-3">Damaged</th>
              <th className="p-3">Min level</th>
              <th className="p-3">State</th>
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, 80).map((r) => {
              const state = r.available === 0 ? 'out' : r.available <= r.min_stock_level ? 'low' : 'ok';
              return (
                <tr key={r.id} className="border-b border-charcoal/5 hover:bg-surface/60">
                  <td className="p-3">
                    <p className="font-medium text-charcoal">{r.product_name}</p>
                    <p className="text-xs text-charcoal/40">{r.product_sku}</p>
                  </td>
                  <td className="p-3 text-charcoal/70">{branchName(r.branch_id)}</td>
                  <td className="p-3 font-medium">{r.available}</td>
                  <td className="p-3 text-charcoal/60">{r.reserved}</td>
                  <td className="p-3 text-charcoal/60">{r.damaged}</td>
                  <td className="p-3 text-charcoal/60">{r.min_stock_level}</td>
                  <td className="p-3">
                    <span className={`badge ${state === 'ok' ? 'bg-success/10 text-success' : state === 'low' ? 'bg-warning/10 text-warning' : 'bg-error/10 text-error'}`}>
                      {state === 'ok' ? 'healthy' : state === 'low' ? 'low' : 'out'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length > 80 && <p className="p-3 text-xs text-charcoal/40">Showing first 80 of {filtered.length}.</p>}
        {filtered.length === 0 && <p className="p-6 text-center text-sm text-charcoal/50">No inventory rows match.</p>}
      </div>

      {/* Movements */}
      {showMovements && (
        <div className="card overflow-x-auto">
          <h2 className="font-heading font-semibold p-3 pb-0">Recent stock movements</h2>
          <table className="w-full text-sm mt-2">
            <thead className="text-left text-charcoal/50 border-b border-charcoal/10">
              <tr>
                <th className="p-3">When</th>
                <th className="p-3">Product</th>
                <th className="p-3">Branch</th>
                <th className="p-3">Change</th>
                <th className="p-3">Reason</th>
              </tr>
            </thead>
            <tbody>
              {movements.map((m) => (
                <tr key={m.id} className="border-b border-charcoal/5">
                  <td className="p-3 text-charcoal/60 whitespace-nowrap">{new Date(m.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                  <td className="p-3">{products.find((p) => p.id === m.product_id)?.name ?? '—'}</td>
                  <td className="p-3">{branchName(m.branch_id)}</td>
                  <td className={`p-3 font-medium ${m.change >= 0 ? 'text-success' : 'text-error'}`}>{m.change >= 0 ? `+${m.change}` : m.change}</td>
                  <td className="p-3 text-charcoal/60">{m.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {movements.length === 0 && <p className="p-6 text-center text-sm text-charcoal/50">No stock movements recorded yet.</p>}
        </div>
      )}
    </div>
  );
}
