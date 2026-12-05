import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Upload } from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import { fetchAdminBrands, upsertBrand, uploadProductImage } from '@/data/admin';

interface BrandRow {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  description: string | null;
  is_active: boolean;
}

const empty = { name: '', slug: '', logo_url: '', description: '', is_active: true };

export default function AdminBrands() {
  const [rows, setRows] = useState<BrandRow[] | null>(null);
  const [editing, setEditing] = useState<typeof empty & { id?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try { setRows(await fetchAdminBrands()); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load brands.'); setRows([]); }
  };
  useEffect(() => { void load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError(null);
    const slug = editing.slug || editing.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const { error: err } = await upsertBrand({ ...editing, slug });
    setBusy(false);
    if (err) { setError(err); return; }
    setEditing(null);
    void load();
  };

  const handleLogo = async (file: File | undefined | null) => {
    if (!file || !editing) return;
    setBusy(true);
    const up = await uploadProductImage(file, 'brands');
    setBusy(false);
    if (up.error || !up.url) { setError(up.error ?? 'Logo upload failed.'); return; }
    setEditing({ ...editing, logo_url: up.url });
  };

  const toggleActive = async (row: BrandRow) => {
    const { error: err } = await upsertBrand({ name: row.name, slug: row.slug, logo_url: row.logo_url ?? '', description: row.description ?? '', is_active: !row.is_active });
    if (err) setError(err);
    void load();
  };

  const remove = async (row: BrandRow) => {
    if (!window.confirm(`Delete brand "${row.name}"? Products using it will keep their other details.`)) return;
    setError('Deleting brands is disabled to protect product records. Set the brand to hidden instead.');
  };

  if (rows === null) return <LoadingSpinner fullPage />;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="font-heading font-bold text-2xl text-charcoal">Brands</h1>
        <button onClick={() => setEditing({ ...empty })} className="btn-primary text-sm"><Plus className="h-4 w-4" /> Add Brand</button>
      </div>

      {error && <div className="mb-4 rounded-lg bg-error/10 text-error text-sm p-3">{error}</div>}

      {editing && (
        <form onSubmit={(e) => void submit(e)} className="card p-5 mb-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-semibold">{editing.id ? 'Edit brand' : 'New brand'}</h2>
            <button type="button" onClick={() => setEditing(null)} className="btn-ghost p-2" aria-label="Close"><X className="h-4 w-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="label">Name *</label><input required className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
            <div><label className="label">Slug (auto if blank)</label><input className="input" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label">Description</label><textarea className="input" rows={2} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></div>
            <div className="sm:col-span-2">
              <label className="label">Logo</label>
              <div className="flex items-center gap-3">
                {editing.logo_url && <img src={editing.logo_url} alt="" className="h-12 w-12 rounded border border-charcoal/10 object-contain bg-white" />}
                <label className="btn-outline text-sm cursor-pointer inline-flex items-center gap-2">
                  <Upload className="h-4 w-4" /> Upload logo
                  <input type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={(e) => { void handleLogo(e.target.files?.[0]); e.target.value = ''; }} />
                </label>
                {editing.logo_url && (
                  <button type="button" onClick={() => setEditing({ ...editing, logo_url: '' })} className="p-1.5 text-error hover:bg-error/10 rounded-lg" aria-label="Remove logo"><Trash2 className="h-4 w-4" /></button>
                )}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} /> Enabled (visible on the site)</label>
          </div>
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setEditing(null)} className="btn-ghost text-sm">Cancel</button>
            <button type="submit" disabled={busy} className="btn-primary text-sm disabled:opacity-60">{busy ? 'Saving…' : 'Save'}</button>
          </div>
        </form>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-charcoal/50 border-b border-charcoal/10">
            <tr>
              <th className="p-3">Brand</th>
              <th className="p-3">Slug</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.id} className="border-b border-charcoal/5 hover:bg-surface/60">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    {b.logo_url ? (
                      <img src={b.logo_url} alt="" className="h-9 w-9 rounded object-contain bg-white border border-charcoal/10" />
                    ) : (
                      <div className="h-9 w-9 rounded bg-charcoal/5 flex items-center justify-center text-xs font-bold text-charcoal/40">{b.name.slice(0, 2).toUpperCase()}</div>
                    )}
                    <div>
                      <p className="font-medium text-charcoal">{b.name}</p>
                      {b.description && <p className="text-xs text-charcoal/40 truncate max-w-xs">{b.description}</p>}
                    </div>
                  </div>
                </td>
                <td className="p-3 text-charcoal/60">/{b.slug}</td>
                <td className="p-3">
                  <button onClick={() => void toggleActive(b)} className={`badge ${b.is_active ? 'bg-success/10 text-success' : 'bg-charcoal/10 text-charcoal/50'}`}>
                    {b.is_active ? 'enabled' : 'disabled'}
                  </button>
                </td>
                <td className="p-3">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => setEditing({ id: b.id, name: b.name, slug: b.slug, logo_url: b.logo_url ?? '', description: b.description ?? '', is_active: b.is_active })} className="p-1.5 text-charcoal/50 hover:text-primary rounded-lg" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => void remove(b)} className="p-1.5 text-error hover:bg-error/10 rounded-lg" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-6 text-center text-sm text-charcoal/50">No brands yet.</p>}
      </div>
    </div>
  );
}
