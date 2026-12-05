import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Upload } from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import { fetchAdminBranches, upsertBranch, fetchPincodes, upsertPincode, deletePincode, uploadProductImage, fetchSiteSettings, updateSiteSettings, type AdminBranchRow, type PincodeRow, type SiteSettings } from '@/data/adminExtend';

const emptyBranch: AdminBranchRow = {
  id: '', name: '', city: '', district: '', pincode: '', address: '', phone: '', whatsapp: '', hours: '', is_head_office: false, is_active: true,
};

export default function AdminBranches() {
  const [rows, setRows] = useState<AdminBranchRow[] | null>(null);
  const [pincodes, setPincodes] = useState<PincodeRow[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [editing, setEditing] = useState<(typeof emptyBranch & { id?: string }) | null>(null);
  const [newPin, setNewPin] = useState<PincodeRow>({ pincode: '', branch_id: null, is_serviceable: true, delivery_charge: 0, eta_days: 3 });
  const [threshold, setThreshold] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const [b, p, s] = await Promise.all([fetchAdminBranches(), fetchPincodes(), fetchSiteSettings()]);
      setRows(b);
      setPincodes(p);
      setSettings(s);
      setThreshold(Number(s?.free_delivery_threshold ?? 0));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load branches.');
      setRows([]);
    }
  };
  useEffect(() => { void load(); }, []);

  const saveBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    const { id, ...rest } = editing;
    const payload = id ? editing : { ...rest };
    const res = await upsertBranch(payload as AdminBranchRow);
    setBusy(false);
    if (res.error) { setError(res.error); return; }
    setEditing(null);
    void load();
  };

  if (rows === null) return <LoadingSpinner fullPage />;

  const savePincode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(newPin.pincode)) { setError('Pincode must be exactly 6 digits.'); return; }
    const res = await upsertPincode(newPin);
    if (res.error) { setError(res.error); return; }
    setMsg(`Pincode ${newPin.pincode} saved.`);
    setNewPin({ pincode: '', branch_id: null, is_serviceable: true, delivery_charge: 0, eta_days: 3 });
    void load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="font-heading font-bold text-2xl text-charcoal">Branches & Delivery</h1>
        <button onClick={() => setEditing({ ...emptyBranch })} className="btn-primary text-sm"><Plus className="h-4 w-4" /> Add Branch</button>
      </div>
      {error && <div className="mb-4 rounded-lg bg-error/10 text-error text-sm p-3">{error}</div>}
      {msg && <div className="mb-4 rounded-lg bg-success/10 text-success text-sm p-3">{msg}</div>}

      {editing && (
        <form onSubmit={(e) => void saveBranch(e)} className="card p-5 mb-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-semibold">{editing.id ? 'Edit branch' : 'New branch'}</h2>
            <button type="button" onClick={() => setEditing(null)} className="btn-ghost p-2" aria-label="Close"><X className="h-4 w-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div><label className="label">Name *</label><input required className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
            <div><label className="label">City *</label><input required className="input" value={editing.city} onChange={(e) => setEditing({ ...editing, city: e.target.value })} /></div>
            <div><label className="label">District</label><input className="input" value={editing.district ?? ''} onChange={(e) => setEditing({ ...editing, district: e.target.value })} /></div>
            <div><label className="label">Pincode</label><input className="input" value={editing.pincode ?? ''} onChange={(e) => setEditing({ ...editing, pincode: e.target.value })} /></div>
            <div><label className="label">Phone</label><input className="input" value={editing.phone ?? ''} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></div>
            <div><label className="label">WhatsApp</label><input className="input" value={editing.whatsapp ?? ''} onChange={(e) => setEditing({ ...editing, whatsapp: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label">Address</label><input className="input" value={editing.address ?? ''} onChange={(e) => setEditing({ ...editing, address: e.target.value })} /></div>
            <div><label className="label">Hours</label><input className="input" value={editing.hours ?? ''} onChange={(e) => setEditing({ ...editing, hours: e.target.value })} placeholder="Mon–Sat 9am–8pm" /></div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editing.is_head_office} onChange={(e) => setEditing({ ...editing, is_head_office: e.target.checked })} /> Head office</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} /> Active (visible)</label>
          </div>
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
              <th className="p-3">Branch</th>
              <th className="p-3">City</th>
              <th className="p-3">Pincode</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Edit</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.id} className="border-b border-charcoal/5 hover:bg-surface/60">
                <td className="p-3 font-medium text-charcoal">{b.name}{b.is_head_office && <span className="badge bg-primary/10 text-primary ml-2">HO</span>}</td>
                <td className="p-3">{b.city}</td>
                <td className="p-3">{b.pincode ?? '—'}</td>
                <td className="p-3 text-charcoal/60">{b.phone ?? '—'}</td>
                <td className="p-3"><span className={`badge ${b.is_active ? 'bg-success/10 text-success' : 'bg-charcoal/10 text-charcoal/50'}`}>{b.is_active ? 'active' : 'hidden'}</span></td>
                <td className="p-3 text-right">
                  <button onClick={() => setEditing({ ...b })} className="p-1.5 text-charcoal/50 hover:text-primary rounded-lg" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pincode serviceability */}
        <div className="card p-5">
          <h2 className="font-heading font-semibold mb-3">Pincode serviceability</h2>
          <form onSubmit={(e) => void savePincode(e)} className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-end mb-4">
            <div><label className="label">Pincode *</label><input required className="input" maxLength={6} value={newPin.pincode} onChange={(e) => setNewPin({ ...newPin, pincode: e.target.value.replace(/\D/g, '') })} /></div>
            <div><label className="label">Serving branch</label>
              <select className="input" value={newPin.branch_id ?? ''} onChange={(e) => setNewPin({ ...newPin, branch_id: e.target.value || null })}>
                <option value="">—</option>
                {rows.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div><label className="label">Delivery charge (₹)</label><input type="number" min={0} className="input" value={newPin.delivery_charge} onChange={(e) => setNewPin({ ...newPin, delivery_charge: Number(e.target.value) })} /></div>
            <div><label className="label">ETA (days)</label><input type="number" min={0} className="input" value={newPin.eta_days} onChange={(e) => setNewPin({ ...newPin, eta_days: Number(e.target.value) })} /></div>
            <label className="flex items-center gap-2 text-sm pb-2"><input type="checkbox" checked={newPin.is_serviceable} onChange={(e) => setNewPin({ ...newPin, is_serviceable: e.target.checked })} /> Serviceable</label>
            <button type="submit" className="btn-primary text-sm">Add / Update</button>
          </form>

          <div className="max-h-72 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-charcoal/50 border-b border-charcoal/10">
                <tr><th className="p-2">Pincode</th><th className="p-2">Branch</th><th className="p-2">Charge</th><th className="p-2">ETA</th><th className="p-2"></th></tr>
              </thead>
              <tbody>
                {pincodes.map((p) => (
                  <tr key={p.pincode} className="border-b border-charcoal/5">
                    <td className="p-2 font-medium">{p.pincode}</td>
                    <td className="p-2">{rows.find((b) => b.id === p.branch_id)?.name ?? '—'}</td>
                    <td className="p-2">₹{Number(p.delivery_charge)}</td>
                    <td className="p-2">{p.eta_days}d</td>
                    <td className="p-2 text-right">
                      <button onClick={() => void deletePincode(p.pincode).then(load)} className="p-1 text-error hover:bg-error/10 rounded-lg" aria-label="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {pincodes.length === 0 && <p className="p-4 text-center text-sm text-charcoal/50">No pincodes configured yet.</p>}
          </div>
        </div>

        {/* Delivery defaults */}
        <div className="card p-5 self-start">
          <h2 className="font-heading font-semibold mb-3">Delivery defaults</h2>
          {settings ? (
            <div className="space-y-4">
              <div><label className="label">Free delivery above (₹) — 0 disables</label><input type="number" min={0} className="input" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} /></div>
              <div><label className="label">Default delivery charge (₹)</label><input type="number" min={0} className="input" value={Number(settings.default_delivery_charge)} onChange={(e) => setSettings({ ...settings, default_delivery_charge: Number(e.target.value) })} /></div>
              <div><label className="label">Default ETA (days)</label><input type="number" min={0} className="input" value={settings.default_eta_days} onChange={(e) => setSettings({ ...settings, default_eta_days: Number(e.target.value) })} /></div>
              <button
                className="btn-primary text-sm"
                onClick={async () => {
                  const res = await updateSiteSettings({ free_delivery_threshold: threshold, default_delivery_charge: Number(settings.default_delivery_charge), default_eta_days: settings.default_eta_days });
                  if (res.error) setError(res.error);
                  else setMsg('Delivery settings saved.');
                }}
              >Save delivery settings</button>
            </div>
          ) : (
            <p className="text-sm text-charcoal/50">Settings not available.</p>
          )}
        </div>
      </div>
    </div>
  );
}
