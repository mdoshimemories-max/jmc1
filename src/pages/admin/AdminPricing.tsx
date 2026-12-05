import { useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, X, Search } from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import { fetchAdminProducts } from '@/data/admin';
import {
  fetchPriceLists, upsertPriceList, deletePriceList, fetchPriceListItems,
  upsertPriceListItem, deletePriceListItem,
  type PriceListRow, type PriceListItemRow,
} from '@/data/adminExtend';
import type { AdminProductRow } from '@/data/admin';

export default function AdminPricing() {
  const [lists, setLists] = useState<PriceListRow[] | null>(null);
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [openList, setOpenList] = useState<PriceListRow | null>(null);
  const [items, setItems] = useState<PriceListItemRow[]>([]);
  const [editing, setEditing] = useState<{ id?: string; name: string; description: string; is_active: boolean } | null>(null);
  const [pSearch, setPSearch] = useState('');
  const [newItem, setNewItem] = useState<{ product: AdminProductRow | null; price: number; minQty: number }>({ product: null, price: 0, minQty: 1 });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const [l, p] = await Promise.all([fetchPriceLists(), fetchAdminProducts()]);
      setLists(l);
      setProducts(p);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load price lists.');
      setLists([]);
    }
  };
  useEffect(() => { void load(); }, []);

  const openItems = async (l: PriceListRow) => {
    setOpenList(l);
    setItems(await fetchPriceListItems(l.id));
  };

  const productMatches = useMemo(() => {
    if (!pSearch) return [];
    const q = pSearch.toLowerCase();
    return products.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)).slice(0, 6);
  }, [pSearch, products]);

  const saveList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    const res = await upsertPriceList(editing);
    setBusy(false);
    if (res.error) { setError(res.error); return; }
    setEditing(null);
    void load();
  };

  if (lists === null) return <LoadingSpinner fullPage />;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="font-heading font-bold text-2xl text-charcoal">Customer Pricing</h1>
        <button onClick={() => setEditing({ name: '', description: '', is_active: true })} className="btn-primary text-sm"><Plus className="h-4 w-4" /> New price list</button>
      </div>
      {error && <div className="mb-4 rounded-lg bg-error/10 text-error text-sm p-3">{error}</div>}

      {editing && (
        <form onSubmit={(e) => void saveList(e)} className="card p-5 mb-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-semibold">{editing.id ? 'Edit price list' : 'New price list'}</h2>
            <button type="button" onClick={() => setEditing(null)} className="btn-ghost p-2" aria-label="Close"><X className="h-4 w-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div><label className="label">Name *</label><input required className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="e.g. Gold dealer pricing" /></div>
            <div className="sm:col-span-2"><label className="label">Description</label><input className="input" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></div>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} /> Active</label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="btn-ghost text-sm">Cancel</button>
            <button type="submit" disabled={busy} className="btn-primary text-sm">{busy ? 'Saving…' : 'Save'}</button>
          </div>
        </form>
      )}

      <div className="card overflow-x-auto mb-6">
        <table className="w-full text-sm">
          <thead className="text-left text-charcoal/50 border-b border-charcoal/10">
            <tr>
              <th className="p-3">List</th>
              <th className="p-3">Items</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {lists.map((l) => (
              <tr key={l.id} className="border-b border-charcoal/5 hover:bg-surface/60">
                <td className="p-3">
                  <button onClick={() => void openItems(l)} className="font-medium text-primary hover:underline">{l.name}</button>
                  <p className="text-xs text-charcoal/40">{l.description}</p>
                </td>
                <td className="p-3">{l.item_count}</td>
                <td className="p-3"><span className={`badge ${l.is_active ? 'bg-success/10 text-success' : 'bg-charcoal/10 text-charcoal/50'}`}>{l.is_active ? 'active' : 'inactive'}</span></td>
                <td className="p-3">
                  <div className="flex justify-end gap-1">
                    <button onClick={() => setEditing({ id: l.id, name: l.name, description: l.description, is_active: l.is_active })} className="p-1.5 text-charcoal/50 hover:text-primary rounded-lg" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => { if (window.confirm(`Delete price list "${l.name}" and all its prices?`)) void deletePriceList(l.id).then(load); }} className="p-1.5 text-error hover:bg-error/10 rounded-lg" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {lists.length === 0 && <p className="p-6 text-center text-sm text-charcoal/50">No price lists yet. Create one, then assign it to a business customer on the Customers screen.</p>}
      </div>

      {openList && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-heading font-semibold">Prices in "{openList.name}"</h2>
            <button onClick={() => setOpenList(null)} className="btn-ghost p-2" aria-label="Close"><X className="h-4 w-4" /></button>
          </div>

          <div className="flex gap-2 items-end mb-4 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <label className="label">Find product</label>
              <Search className="absolute left-3 top-9 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
              <input className="input pl-9" placeholder="Search name or SKU…" value={pSearch} onChange={(e) => setPSearch(e.target.value)} />
              {productMatches.length > 0 && (
                <div className="absolute z-10 mt-1 w-full bg-white border border-charcoal/10 rounded-lg shadow-lg overflow-hidden">
                  {productMatches.map((p) => (
                    <button key={p.id} onClick={() => { setNewItem({ product: p, price: Number(p.retail_price), minQty: 1 }); setPSearch(p.name); }} className="block w-full text-left px-3 py-2 text-sm hover:bg-surface">
                      {p.name} <span className="text-xs text-charcoal/40">{p.sku} · ₹{Number(p.retail_price).toLocaleString('en-IN')}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div><label className="label">Special price (₹)</label><input type="number" min={0} className="input w-32" value={newItem.price} onChange={(e) => setNewItem({ ...newItem, price: Number(e.target.value) })} /></div>
            <div><label className="label">Min qty</label><input type="number" min={1} className="input w-24" value={newItem.minQty} onChange={(e) => setNewItem({ ...newItem, minQty: Number(e.target.value) })} /></div>
            <button
              className="btn-primary text-sm"
              disabled={!newItem.product}
              onClick={async () => {
                if (!newItem.product || !openList) return;
                const res = await upsertPriceListItem(openList.id, { product_id: newItem.product.id, unit_price: newItem.price, min_qty: newItem.minQty });
                if (res.error) setError(res.error);
                else { setNewItem({ product: null, price: 0, minQty: 1 }); setPSearch(''); void openItems(openList); void load(); }
              }}
            ><Plus className="h-4 w-4" /> Add</button>
          </div>

          <table className="w-full text-sm">
            <thead className="text-left text-charcoal/50 border-b border-charcoal/10">
              <tr><th className="p-3">Product</th><th className="p-3">Min qty</th><th className="p-3">Special price</th><th className="p-3 text-right">Remove</th></tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id ?? it.product_id} className="border-b border-charcoal/5">
                  <td className="p-3">{it.product_name} <span className="text-xs text-charcoal/40">{it.product_sku}</span></td>
                  <td className="p-3">
                    <input type="number" min={1} className="input w-20 py-1" value={it.min_qty}
                      onChange={(e) => setItems(items.map((x) => x.id === it.id ? { ...x, min_qty: Number(e.target.value) } : x))}
                      onBlur={() => { if (openList && it.id !== undefined) void upsertPriceListItem(openList.id, { product_id: it.product_id, unit_price: it.unit_price, min_qty: it.min_qty }); }}
                    />
                  </td>
                  <td className="p-3">
                    <input type="number" min={0} className="input w-28 py-1" value={it.unit_price}
                      onChange={(e) => setItems(items.map((x) => x.id === it.id ? { ...x, unit_price: Number(e.target.value) } : x))}
                      onBlur={() => { if (openList && it.id !== undefined) void upsertPriceListItem(openList.id, { product_id: it.product_id, unit_price: it.unit_price, min_qty: it.min_qty }); }}
                    />
                  </td>
                  <td className="p-3 text-right">
                    <button onClick={() => { if (it.id) void deletePriceListItem(it.id).then(() => { if (openList) void openItems(openList); }); }} className="p-1.5 text-error hover:bg-error/10 rounded-lg" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && <p className="p-4 text-center text-sm text-charcoal/50">No special prices in this list yet.</p>}
        </div>
      )}
    </div>
  );
}
