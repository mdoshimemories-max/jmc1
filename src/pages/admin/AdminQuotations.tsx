import { useEffect, useMemo, useState } from 'react';
import { Printer, FileText, Send, RefreshCw, PackageCheck, Plus, Trash2, Download, X } from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import { fetchAdminProducts, toCsv, downloadCsv, type AdminProductRow } from '@/data/admin';
import {
  fetchAdminQuotations, fetchAdminQuotationDetail, updateQuotation,
  replaceQuotationItems, addQuotationRevision, convertQuotationToOrder, signBoqUrl,
  fetchSiteSettings,
  type AdminQuotationRow, type AdminQuotationItemRow, type AdminRevisionRow, type SiteSettings,
} from '@/data/adminExtend';

const STATUSES = ['submitted', 'under_review', 'quoted', 'revision_requested', 'accepted', 'rejected', 'converted'];

const statusBadge = (s: string) =>
  s === 'accepted' || s === 'converted' ? 'bg-success/10 text-success'
  : s === 'rejected' ? 'bg-error/10 text-error'
  : s === 'quoted' ? 'bg-primary/10 text-primary'
  : 'bg-warning/10 text-warning';

function QuotationPDF({ q, items, settings }: {
  q: AdminQuotationRow;
  items: AdminQuotationItemRow[];
  settings: SiteSettings | null;
}) {
  const subTotal = items.reduce((s, i) => s + i.line_total, 0);
  const discount = Number(q.discount ?? 0);
  const taxable = Math.max(0, subTotal - discount);
  const igst = taxable > 0 && !q.gstin?.startsWith('24');
  const taxRate = items.reduce((s, i) => s + i.gst_rate * i.qty * i.unit_price, 0) / Math.max(subTotal, 1);
  const taxAmount = Math.round(taxable * (taxRate / 100) * 100) / 100;
  const delivery = Number(q.delivery_charge ?? 0);
  const grand = Math.round((taxable + taxAmount + delivery) * 100) / 100;

  return (
    <div id="quotation-print" className="bg-white text-charcoal p-6 text-sm">
      <div className="flex items-start justify-between border-b border-charcoal/20 pb-4 mb-4">
        <div>
          <h2 className="font-heading font-extrabold italic text-2xl">jmc</h2>
          <p className="text-xs text-charcoal/60 whitespace-pre-line">{settings?.address}</p>
          <p className="text-xs text-charcoal/60">{settings?.phone} · {settings?.email}</p>
          <p className="text-xs text-charcoal/60">GSTIN: {settings?.gstin || '___________'}</p>
        </div>
        <div className="text-right">
          <p className="font-heading font-bold text-lg">QUOTATION</p>
          <p className="text-xs text-charcoal/60">{q.reference_no}</p>
          <p className="text-xs text-charcoal/60">{new Date(q.created_at).toLocaleDateString('en-IN')}</p>
          <p className="text-xs text-charcoal/60">Valid until: {q.valid_until ?? '—'}</p>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs font-semibold text-charcoal/50 mb-1">QUOTATION FOR</p>
          <p className="font-medium">{q.customer_name}</p>
          {q.company && <p className="text-xs">{q.company}</p>}
          {q.gstin && <p className="text-xs">GSTIN: {q.gstin}</p>}
          <p className="text-xs">{q.mobile}</p>
          {q.email && <p className="text-xs">{q.email}</p>}
        </div>
        {q.project_name && (
          <div>
            <p className="text-xs font-semibold text-charcoal/50 mb-1">PROJECT</p>
            <p className="text-xs">{q.project_name}</p>
            {q.project_location && <p className="text-xs">{q.project_location}</p>}
          </div>
        )}
      </div>

      <table className="w-full text-xs border-collapse mb-4">
        <thead>
          <tr className="bg-charcoal/5 border-b border-charcoal/20">
            <th className="p-2 text-left">#</th>
            <th className="p-2 text-left">Item</th>
            <th className="p-2 text-right">Qty</th>
            <th className="p-2 text-right">Unit price</th>
            <th className="p-2 text-right">GST %</th>
            <th className="p-2 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((i, idx) => (
            <tr key={idx} className="border-b border-charcoal/10">
              <td className="p-2">{idx + 1}</td>
              <td className="p-2">{i.name_snapshot}<span className="text-charcoal/40"> {i.sku_snapshot}</span></td>
              <td className="p-2 text-right">{i.qty}</td>
              <td className="p-2 text-right">₹{i.unit_price.toLocaleString('en-IN')}</td>
              <td className="p-2 text-right">{i.gst_rate}%</td>
              <td className="p-2 text-right">₹{i.line_total.toLocaleString('en-IN')}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-end">
        <div className="w-64 space-y-1 text-xs">
          <div className="flex justify-between"><span>Subtotal</span><span>₹{subTotal.toLocaleString('en-IN')}</span></div>
          {discount > 0 && <div className="flex justify-between"><span>Discount</span><span>-₹{discount.toLocaleString('en-IN')}</span></div>}
          {igst ? (
            <div className="flex justify-between"><span>IGST ({Math.round(taxRate * 10) / 10}%)</span><span>₹{taxAmount.toLocaleString('en-IN')}</span></div>
          ) : (
            <>
              <div className="flex justify-between"><span>CGST ({Math.round(taxRate * 10) / 20}%)</span><span>₹{(taxAmount / 2).toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between"><span>SGST ({Math.round(taxRate * 10) / 20}%)</span><span>₹{(taxAmount / 2).toLocaleString('en-IN')}</span></div>
            </>
          )}
          {delivery > 0 && <div className="flex justify-between"><span>Delivery</span><span>₹{delivery.toLocaleString('en-IN')}</span></div>}
          <div className="flex justify-between border-t border-charcoal/30 pt-1 font-bold text-sm"><span>Grand total</span><span>₹{grand.toLocaleString('en-IN')}</span></div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-charcoal/20 text-xs text-charcoal/60">
        <p className="font-semibold mb-1">TERMS & CONDITIONS</p>
        <p className="whitespace-pre-line">{q.terms || '—'}</p>
        <p className="mt-4">This is a computer-generated quotation. Thank you for your business.</p>
      </div>
    </div>
  );
}

function QuotationEditor({ quotation, items, products, onClose, onSaved }: {
  quotation: AdminQuotationRow;
  items: AdminQuotationItemRow[];
  products: AdminProductRow[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [draft, setDraft] = useState<AdminQuotationItemRow[]>(items.map((i) => ({ ...i })));
  const [validUntil, setValidUntil] = useState(quotation.valid_until ?? '');
  const [discount, setDiscount] = useState(Number(quotation.discount ?? 0));
  const [delivery, setDelivery] = useState(Number(quotation.delivery_charge ?? 0));
  const [terms, setTerms] = useState(quotation.terms ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subTotal = draft.reduce((s, i) => s + i.line_total, 0);
  const grand = Math.max(0, subTotal - discount) * 1.18 + delivery;

  const addProduct = (p: AdminProductRow) => {
    if (draft.some((d) => d.product_id === p.id)) return;
    setDraft([...draft, {
      product_id: p.id, name_snapshot: p.name, sku_snapshot: p.sku,
      qty: p.moq ?? 1, unit_price: Number(p.retail_price), gst_rate: Number(p.gst_rate),
      line_total: (p.moq ?? 1) * Number(p.retail_price),
    }]);
  };

  const recalc = (row: AdminQuotationItemRow, patch: Partial<AdminQuotationItemRow>): AdminQuotationItemRow => {
    const next = { ...row, ...patch };
    next.line_total = Math.round(next.qty * next.unit_price * 100) / 100;
    return next;
  };

  const save = async (newStatus?: string) => {
    setSaving(true);
    setError(null);
    if (newStatus === 'quoted') {
      const snap = { items: draft, valid_until: validUntil, discount, delivery_charge: delivery, terms, saved_at: new Date().toISOString() };
      const revs = await fetchAdminQuotationDetail(quotation.id).then((d) => d?.revisions.length ?? 0);
      await addQuotationRevision(quotation.id, revs + 1, 'Revision on send', snap);
    }
    const [itemsRes, metaRes] = await Promise.all([
      replaceQuotationItems(quotation.id, draft),
      updateQuotation(quotation.id, {
        valid_until: validUntil || null,
        discount,
        delivery_charge: delivery,
        terms,
        total: Math.round(grand * 100) / 100,
        ...(newStatus ? { status: newStatus } : {}),
      }),
    ]);
    setSaving(false);
    if (itemsRes.error || metaRes.error) { setError(itemsRes.error ?? metaRes.error); return; }
    onSaved();
  };

  const convert = async () => {
    setSaving(true);
    const res = await convertQuotationToOrder(quotation.id);
    setSaving(false);
    if (res.error) { setError(res.error); return; }
    window.alert(`Order ${res.orderNo} created.`);
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
      <div className="bg-white rounded-xl w-full max-w-4xl p-6 my-8">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="font-heading font-bold text-xl text-charcoal">Edit {quotation.reference_no}</h2>
            <p className="text-sm text-charcoal/50">{quotation.customer_name} · {quotation.mobile}</p>
          </div>
          <button onClick={onClose} className="btn-ghost p-2" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>

        {error && <div className="mb-4 rounded-lg bg-error/10 text-error text-sm p-3">{error}</div>}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <div><label className="label">Valid until</label><input type="date" className="input" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} /></div>
          <div><label className="label">Discount (₹)</label><input type="number" min={0} className="input" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} /></div>
          <div><label className="label">Delivery (₹)</label><input type="number" min={0} className="input" value={delivery} onChange={(e) => setDelivery(Number(e.target.value))} /></div>
          <div><label className="label">GST mode</label><input disabled className="input" value={quotation.gstin?.startsWith('24') ? 'IGST (out of state)' : 'CGST + SGST (Gujarat)'} /></div>
        </div>

        <div className="card p-4 mb-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-heading font-semibold text-sm">Items</h3>
            <select className="input w-auto text-xs" defaultValue="" onChange={(e) => { const p = products.find((x) => x.id === e.target.value); if (p) addProduct(p); e.target.value = ''; }}>
              <option value="">+ Add product…</option>
              {products.slice(0, 200).map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
            </select>
          </div>
          <div className="space-y-2">
            {draft.map((row, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <span className="flex-1 min-w-0 truncate">{row.name_snapshot} <span className="text-charcoal/40 text-xs">{row.sku_snapshot}</span></span>
                <input type="number" min={1} className="input w-20" value={row.qty} onChange={(e) => setDraft(draft.map((d, di) => di === i ? recalc(d, { qty: Number(e.target.value) }) : d))} title="Quantity" />
                <input type="number" min={0} className="input w-24" value={row.unit_price} onChange={(e) => setDraft(draft.map((d, di) => di === i ? recalc(d, { unit_price: Number(e.target.value) }) : d))} title="Unit price" />
                <input type="number" min={0} max={28} className="input w-16" value={row.gst_rate} onChange={(e) => setDraft(draft.map((d, di) => di === i ? recalc(d, { gst_rate: Number(e.target.value) }) : d))} title="GST %" />
                <span className="w-24 text-right">₹{row.line_total.toLocaleString('en-IN')}</span>
                <button onClick={() => setDraft(draft.filter((_, di) => di !== i))} className="p-1.5 text-error hover:bg-error/10 rounded-lg" aria-label="Remove item"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
            {draft.length === 0 && <p className="text-xs text-charcoal/40">No items. Add products above.</p>}
          </div>
        </div>

        <div className="mb-4">
          <label className="label">Terms</label>
          <textarea className="input" rows={3} value={terms} onChange={(e) => setTerms(e.target.value)} placeholder="Payment terms, delivery timeline, validity notes…" />
        </div>

        <div className="flex items-center justify-between gap-3 flex-wrap">
          <p className="text-sm font-medium">Grand total: ₹{Math.round(grand).toLocaleString('en-IN')}</p>
          <div className="flex gap-2 flex-wrap">
            <button onClick={onClose} className="btn-ghost text-sm">Cancel</button>
            <button disabled={saving} onClick={() => void save()} className="btn-outline text-sm">Save draft</button>
            <button disabled={saving} onClick={() => void convert()} className="btn-outline text-sm"><PackageCheck className="h-4 w-4" /> Convert to order</button>
            <button disabled={saving} onClick={() => void save('quoted')} className="btn-primary text-sm"><Send className="h-4 w-4" /> Send to customer</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminQuotations() {
  const [rows, setRows] = useState<AdminQuotationRow[] | null>(null);
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [fStatus, setFStatus] = useState('');
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState<{ quotation: AdminQuotationRow; items: AdminQuotationItemRow[]; revisions: AdminRevisionRow[] } | null>(null);
  const [editing, setEditing] = useState<AdminQuotationRow | null>(null);
  const [boqUrl, setBoqUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const [q, p, s] = await Promise.all([fetchAdminQuotations(), fetchAdminProducts(), fetchSiteSettings()]);
      setRows(q);
      setProducts(p);
      setSettings(s);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load quotations.');
      setRows([]);
    }
  };
  useEffect(() => { void load(); }, []);

  const openDetail = async (id: string) => {
    setBoqUrl(null);
    const d = await fetchAdminQuotationDetail(id);
    setDetail(d);
  };

  const filtered = useMemo(() => (rows ?? []).filter((r) => {
    if (fStatus && r.status !== fStatus) return false;
    if (search && ![r.reference_no, r.customer_name, r.mobile ?? '', r.company ?? ''].some((v) => v.toLowerCase().includes(search.toLowerCase()))) return false;
    return true;
  }), [rows, search, fStatus]);

  const setQuotationStatus = async (id: string, status: string) => {
    const res = await updateQuotation(id, { status });
    if (res.error) setError(res.error);
    else void load();
  };

  const downloadItemsCsv = () => {
    if (!detail) return;
    downloadCsv(`${detail.quotation.reference_no}-items.csv`, toCsv(
      ['name', 'sku', 'qty', 'unit_price', 'gst_rate', 'line_total'],
      detail.items.map((i) => [i.name_snapshot, i.sku_snapshot, i.qty, i.unit_price, i.gst_rate, i.line_total]),
    ));
  };

  if (rows === null) return <LoadingSpinner fullPage />;

  if (detail) {
    return (
      <div>
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div>
            <h1 className="font-heading font-bold text-2xl text-charcoal">{detail.quotation.reference_no}</h1>
            <p className="text-sm text-charcoal/50">{detail.quotation.customer_name} · {detail.quotation.mobile} · <span className={`badge ${statusBadge(detail.quotation.status)}`}>{detail.quotation.status.replace('_', ' ')}</span></p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => setEditing(detail.quotation)} className="btn-primary text-sm"><RefreshCw className="h-4 w-4" /> Edit / Revise</button>
            <button onClick={() => window.print()} className="btn-outline text-sm"><Printer className="h-4 w-4" /> Print PDF</button>
            <button onClick={() => downloadItemsCsv()} className="btn-outline text-sm"><Download className="h-4 w-4" /> Items CSV</button>
          </div>
        </div>

        {error && <div className="mb-4 rounded-lg bg-error/10 text-error text-sm p-3">{error}</div>}

        {detail.quotation.boq_file_path ? (
          <div className="card p-4 mb-4 flex items-center gap-3 flex-wrap">
            <FileText className="h-5 w-5 text-primary" />
            <span className="text-sm flex-1">Customer uploaded a BOQ file</span>
            {boqUrl ? (
              <a href={boqUrl} target="_blank" rel="noreferrer" className="btn-outline text-sm">Open BOQ file</a>
            ) : (
              <button onClick={async () => { const r = await signBoqUrl(detail.quotation.boq_file_path!); if (r.error) setError(r.error); else setBoqUrl(r.url ?? null); }} className="btn-outline text-sm">Get download link</button>
            )}
          </div>
        ) : null}

        <div className="card p-4 mb-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div><p className="text-xs text-charcoal/50">Company</p><p>{detail.quotation.company ?? '—'}</p></div>
          <div><p className="text-xs text-charcoal/50">GSTIN</p><p>{detail.quotation.gstin ?? '—'}</p></div>
          <div><p className="text-xs text-charcoal/50">Project</p><p>{detail.quotation.project_name ?? '—'}</p></div>
          <div><p className="text-xs text-charcoal/50">Required date</p><p>{detail.quotation.required_date ?? '—'}</p></div>
          <div><p className="text-xs text-charcoal/50">Valid until</p><p>{detail.quotation.valid_until ?? '—'}</p></div>
          <div><p className="text-xs text-charcoal/50">Discount</p><p>₹{Number(detail.quotation.discount).toLocaleString('en-IN')}</p></div>
          <div><p className="text-xs text-charcoal/50">Delivery</p><p>₹{Number(detail.quotation.delivery_charge).toLocaleString('en-IN')}</p></div>
          <div><p className="text-xs text-charcoal/50">Total</p><p className="font-semibold">₹{Number(detail.quotation.total).toLocaleString('en-IN')}</p></div>
          <div className="col-span-2 sm:col-span-4"><p className="text-xs text-charcoal/50">Customer instructions</p><p>{detail.quotation.instructions ?? '—'}</p></div>
          <div className="col-span-2 sm:col-span-4"><p className="text-xs text-charcoal/50">Terms</p><p className="whitespace-pre-line">{detail.quotation.terms ?? '—'}</p></div>
        </div>

        <div className="card overflow-x-auto mb-4">
          <table className="w-full text-sm">
            <thead className="text-left text-charcoal/50 border-b border-charcoal/10">
              <tr><th className="p-3">Item</th><th className="p-3">Qty</th><th className="p-3">Unit price</th><th className="p-3">GST</th><th className="p-3">Total</th></tr>
            </thead>
            <tbody>
              {detail.items.map((i, idx) => (
                <tr key={idx} className="border-b border-charcoal/5">
                  <td className="p-3">{i.name_snapshot} <span className="text-xs text-charcoal/40">{i.sku_snapshot}</span></td>
                  <td className="p-3">{i.qty}</td>
                  <td className="p-3">₹{Number(i.unit_price).toLocaleString('en-IN')}</td>
                  <td className="p-3">{i.gst_rate}%</td>
                  <td className="p-3">₹{Number(i.line_total).toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card p-4">
          <h2 className="font-heading font-semibold text-sm mb-2">Revision history ({detail.revisions.length})</h2>
          {detail.revisions.length === 0 && <p className="text-xs text-charcoal/40">No revisions yet.</p>}
          <ul className="space-y-2">
            {detail.revisions.map((r) => (
              <li key={r.id} className="text-sm flex items-center gap-3">
                <span className="badge bg-primary/10 text-primary">v{r.version_no}</span>
                <span>{r.note ?? '—'}</span>
                <span className="text-xs text-charcoal/40">{new Date(r.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
              </li>
            ))}
          </ul>
        </div>

        {editing && (
          <QuotationEditor
            quotation={detail.quotation}
            items={detail.items}
            products={products}
            onClose={() => setEditing(null)}
            onSaved={() => { setEditing(null); void load(); void openDetail(detail.quotation.id); }}
          />
        )}

        <div className="hidden print:block fixed inset-0 bg-white overflow-auto">
          <QuotationPDF q={detail.quotation} items={detail.items} settings={settings} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-heading font-bold text-2xl text-charcoal mb-4">Quotations</h1>
      {error && <div className="mb-4 rounded-lg bg-error/10 text-error text-sm p-3">{error}</div>}

      <div className="card p-3 mb-4 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-48">
          <Plus className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
          <input className="input pl-9" placeholder="Search ref, customer, mobile…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input w-auto" value={fStatus} onChange={(e) => setFStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-charcoal/50 border-b border-charcoal/10">
            <tr>
              <th className="p-3">Ref</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Project</th>
              <th className="p-3">Total</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Quick actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} className="border-b border-charcoal/5 hover:bg-surface/60">
                <td className="p-3">
                  <button onClick={() => void openDetail(r.id)} className="font-medium text-primary hover:underline">{r.reference_no}</button>
                  <p className="text-xs text-charcoal/40">{new Date(r.created_at).toLocaleDateString('en-IN')}</p>
                </td>
                <td className="p-3">{r.customer_name}<p className="text-xs text-charcoal/40">{r.mobile}</p></td>
                <td className="p-3 text-charcoal/70 max-w-40 truncate">{r.project_name ?? '—'}</td>
                <td className="p-3">₹{Number(r.total).toLocaleString('en-IN')}</td>
                <td className="p-3"><span className={`badge ${statusBadge(r.status)}`}>{r.status.replace('_', ' ')}</span></td>
                <td className="p-3">
                  <div className="flex justify-end gap-1">
                    {r.status === 'submitted' || r.status === 'under_review' || r.status === 'revision_requested' ? (
                      <button onClick={() => void setQuotationStatus(r.id, 'quoted')} className="btn-outline text-xs py-1 px-2"><Send className="h-3 w-3" /> Send</button>
                    ) : null}
                    <button onClick={() => void openDetail(r.id)} className="btn-ghost text-xs py-1 px-2">Open</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="p-6 text-center text-sm text-charcoal/50">No quotations match.</p>}
      </div>
    </div>
  );
}
