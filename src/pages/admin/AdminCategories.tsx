import { useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, X, ArrowUp, ArrowDown } from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import { fetchAdminCategories, upsertCategory, deleteCategory } from '@/data/admin';

interface CatRow {
  id: string;
  name: string;
  name_guj: string | null;
  slug: string;
  parent_id: string | null;
  description: string | null;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
}

const empty = { name: '', slug: '', parent_id: null as string | null, description: '', image_url: '', display_order: 0, is_active: true };

export default function AdminCategories() {
  const [rows, setRows] = useState<CatRow[] | null>(null);
  const [editing, setEditing] = useState<typeof empty & { id?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try { setRows(await fetchAdminCategories()); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load categories.'); setRows([]); }
  };
  useEffect(() => { void load(); }, []);

  const roots = useMemo(() => (rows ?? []).filter((r) => !r.parent_id).sort((a, b) => a.display_order - b.display_order), [rows]);
  const childrenOf = (id: string) => (rows ?? []).filter((r) => r.parent_id === id).sort((a, b) => a.display_order - b.display_order);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError(null);
    const slug = editing.slug || editing.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const { error: err } = await upsertCategory({ ...editing, slug });
    setBusy(false);
    if (err) { setError(err); return; }
    setEditing(null);
    void load();
  };

  const move = async (row: CatRow, dir: -1 | 1) => {
    await upsertCategory({
      id: row.id,
      name: row.name,
      slug: row.slug,
      parent_id: row.parent_id,
      description: row.description ?? '',
      image_url: row.image_url ?? '',
      display_order: row.display_order + dir,
      is_active: row.is_active,
    });
    void load();
  };

  const remove = async (row: CatRow) => {
    if (!window.confirm(`Delete category "${row.name}"? Subcategories must be removed first.`)) return;
    setError(null);
    const { error: err } = await deleteCategory(row.id);
    if (err) setError(err);
    void load();
  };

  if (rows === null) return <LoadingSpinner fullPage />;

  const renderItem = (r: CatRow, depth: number) => (
    <div key={r.id}>
      <div className={`flex items-center gap-3 py-2.5 px-3 rounded-lg ${depth > 0 ? 'ml-8 bg-surface/60' : 'bg-surface'}`}>
        {r.image_url && <img src={r.image_url} alt="" className="h-8 w-8 rounded object-cover" />}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-charcoal">{r.name} <span className="text-xs text-charcoal/40">/{r.slug}</span></p>
          {r.description && <p className="text-xs text-charcoal/40 truncate">{r.description}</p>}
        </div>
        <span className={`badge ${r.is_active ? 'bg-success/10 text-success' : 'bg-charcoal/10 text-charcoal/50'}`}>{r.is_active ? 'active' : 'hidden'}</span>
        <div className="flex items-center gap-1">
          <button onClick={() => void move(r, -1)} className="p-1.5 text-charcoal/40 hover:text-primary rounded-lg" aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
          <button onClick={() => void move(r, 1)} className="p-1.5 text-charcoal/40 hover:text-primary rounded-lg" aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
          <button onClick={() => setEditing({ id: r.id, name: r.name, slug: r.slug, parent_id: r.parent_id, description: r.description ?? '', image_url: r.image_url ?? '', display_order: r.display_order, is_active: r.is_active })} className="p-1.5 text-charcoal/50 hover:text-primary rounded-lg" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
        </div>
      </div>
      {childrenOf(r.id).map((c) => renderItem(c, depth + 1))}
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="font-heading font-bold text-2xl text-charcoal">Categories</h1>
        <button onClick={() => setEditing({ ...empty })} className="btn-primary text-sm"><Plus className="h-4 w-4" /> Add Category</button>
      </div>

      {error && <div className="mb-4 rounded-lg bg-error/10 text-error text-sm p-3">{error}</div>}

      {editing && (
        <form onSubmit={(e) => void submit(e)} className="card p-5 mb-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-semibold">{editing.id ? 'Edit category' : 'New category'}</h2>
            <button type="button" onClick={() => setEditing(null)} className="btn-ghost p-2" aria-label="Close"><X className="h-4 w-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="label">Name *</label><input required className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
            <div><label className="label">Slug (auto if blank)</label><input className="input" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} placeholder="cpvc-pipes" /></div>
            <div>
              <label className="label">Parent</label>
              <select className="input" value={editing.parent_id ?? ''} onChange={(e) => setEditing({ ...editing, parent_id: e.target.value || null })}>
                <option value="">None (top level)</option>
                {roots.filter((r) => r.id !== editing.id).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div><label className="label">Display Order</label><input type="number" className="input" value={editing.display_order} onChange={(e) => setEditing({ ...editing, display_order: Number(e.target.value) })} /></div>
            <div><label className="label">Image URL</label><input className="input" value={editing.image_url} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} /></div>
            <label className="flex items-center gap-2 text-sm self-end pb-2"><input type="checkbox" checked={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} /> Visible on the site</label>
            <div className="sm:col-span-2"><label className="label">Description</label><textarea className="input" rows={2} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></div>
          </div>
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setEditing(null)} className="btn-ghost text-sm">Cancel</button>
            <button type="submit" disabled={busy} className="btn-primary text-sm disabled:opacity-60">{busy ? 'Saving…' : 'Save'}</button>
          </div>
        </form>
      )}

      <div className="card p-3 space-y-1">
        {roots.length === 0 && <p className="text-sm text-charcoal/50 p-3">No categories yet.</p>}
        {roots.map((r) => renderItem(r, 0))}
      </div>
    </div>
  );
}
