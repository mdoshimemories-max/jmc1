import { useEffect, useMemo, useState } from 'react';
import {
  Plus, Pencil, Trash2, Search, Upload, Download, Copy, Star, Eye, EyeOff,
  X, AlertCircle, CheckCircle2, GripVertical, ArrowUp, ArrowDown,
} from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import {
  fetchAdminProducts, fetchProductFull, createProduct, updateProduct,
  setProductStatus, deleteProduct, uploadProductImage, replaceProductImages,
  replaceProductDocuments, replaceProductTiers,
  fetchAdminCategories, fetchAdminBrands, fetchBranchesLite,
  toCsv, downloadCsv, parseCsv,
  type AdminProductRow, type ProductInput,
} from '@/data/admin';

const emptyInput = (): ProductInput => ({
  name: '', sku: '', category_id: '', brand_id: '', subcategory_slug: '',
  description: '', material: '', pressure_rating: '', color: '', finish: '',
  size: '', size_mm: null, unit: 'per piece', pack_size: 1, moq: 1,
  quantity_increment: 1, retail_price: 0, gst_rate: 18, warranty: '',
  application: '', type: 'both', is_featured: false, is_best_seller: false,
  is_new: false, status: 'draft', stock_status: 'in-stock', price_visible: true,
  specs: [], variants: [], video_url: '', seo_title: '', seo_description: '',
});

const CSV_HEADERS = [
  'sku', 'name', 'category_slug', 'brand_name', 'subcategory_slug', 'description',
  'material', 'size', 'unit', 'pack_size', 'moq', 'quantity_increment',
  'retail_price', 'gst_rate', 'stock_status', 'status', 'type', 'price_visible',
];

function productToCsvRow(p: AdminProductRow, catSlug: string, brandName: string): (string | number | boolean)[] {
  return [
    p.sku, p.name, catSlug, brandName, p.subcategory_slug ?? '', p.description ?? '',
    p.material ?? '', p.size ?? '', p.unit ?? '', p.pack_size, p.moq,
    p.quantity_increment, p.retail_price, p.gst_rate, p.stock_status, p.status,
    p.type, p.price_visible,
  ];
}

// ---------- Editor ----------

function ProductEditor({ productId, onClose, onSaved }: {
  productId: string | 'new';
  onClose: () => void;
  onSaved: () => void;
}) {
  const [input, setInput] = useState<ProductInput>(emptyInput);
  const [images, setImages] = useState<{ url: string; alt_text: string; sort_order: number }[]>([]);
  const [docs, setDocs] = useState<{ type: 'datasheet' | 'installation' | 'catalogue'; title: string; file_url: string }[]>([]);
  const [tiers, setTiers] = useState<{ min_qty: number; price: number }[]>([]);
  const [cats, setCats] = useState<{ id: string; name: string; slug: string; parent_id: string | null }[]>([]);
  const [brands, setBrands] = useState<{ id: string; name: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(productId === 'new' ? null : productId);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    (async () => {
      const [c, b] = await Promise.all([fetchAdminCategories(), fetchAdminBrands()]);
      setCats(c);
      setBrands(b);
      if (productId !== 'new') {
        const full = await fetchProductFull(productId);
        if (full) {
          const p = full.product;
          setInput({
            name: p.name, sku: p.sku, category_id: p.category_id ?? '', brand_id: p.brand_id ?? '',
            subcategory_slug: p.subcategory_slug ?? '', description: p.description ?? '',
            material: p.material ?? '', pressure_rating: p.pressure_rating ?? '',
            color: p.color ?? '', finish: p.finish ?? '', size: p.size ?? '',
            size_mm: p.size_mm, unit: p.unit ?? '', pack_size: p.pack_size, moq: p.moq,
            quantity_increment: p.quantity_increment, retail_price: Number(p.retail_price),
            gst_rate: Number(p.gst_rate), warranty: p.warranty ?? '', application: p.application ?? '',
            type: p.type, is_featured: p.is_featured, is_best_seller: p.is_best_seller,
            is_new: p.is_new, status: p.status, stock_status: p.stock_status,
            price_visible: p.price_visible, specs: p.specs ?? [], variants: p.variants ?? [],
            video_url: p.video_url ?? '', seo_title: p.seo_title ?? '', seo_description: p.seo_description ?? '',
          });
          setImages(full.images.map((i) => ({ url: i.url, alt_text: i.alt_text ?? '', sort_order: i.sort_order })));
          setDocs(full.documents.map((d) => ({ type: d.type as 'datasheet' | 'installation' | 'catalogue', title: d.title, file_url: d.file_url })));
          setTiers(full.tiers.map((t) => ({ min_qty: t.min_qty, price: Number(t.price) })));
          setSavedId(p.id);
        }
      }
    })();
  }, [productId]);

  const set = <K extends keyof ProductInput>(key: K, value: ProductInput[K]) =>
    setInput((f) => ({ ...f, [key]: value }));

  const handleImageUpload = async (files: FileList | null) => {
    if (!files?.length || !savedId) return;
    setUploading(true);
    const next = [...images];
    for (const f of Array.from(files)) {
      const up = await uploadProductImage(f, savedId);
      if (up.url) next.push({ url: up.url, alt_text: input.name, sort_order: next.length });
      else setError(up.error ?? 'Image upload failed.');
    }
    setImages(next);
    setUploading(false);
  };

  const moveImage = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= images.length) return;
    const next = [...images];
    [next[i], next[j]] = [next[j], next[i]];
    setImages(next.map((img, idx) => ({ ...img, sort_order: idx })));
  };

  const handleDocUpload = async (files: FileList | null, type: 'datasheet' | 'installation' | 'catalogue') => {
    if (!files?.length || !savedId) return;
    setUploading(true);
    const next = [...docs];
    for (const f of Array.from(files)) {
      const up = await uploadProductImage(f, savedId);
      if (up.url) next.push({ type, title: f.name.replace(/\.[^.]+$/, ''), file_url: up.url });
      else setError(up.error ?? 'Document upload failed.');
    }
    setDocs(next);
    setUploading(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!input.category_id) { setError('Select a category.'); return; }
    setSaving(true);
    const result = savedId
      ? await updateProduct(savedId, input)
      : await createProduct(input);
    if (result.error) {
      setError(result.error);
      setSaving(false);
      return;
    }
    const id = savedId ?? (result as { id?: string }).id;
    if (id) {
      await Promise.all([
        replaceProductImages(id, images.map((img, i) => ({ ...img, sort_order: i }))),
        replaceProductDocuments(id, docs),
        replaceProductTiers(id, tiers.filter((t) => t.min_qty > 0 && t.price > 0)),
      ]);
    }
    setSaving(false);
    onSaved();
  };

  if (!savedId && productId !== 'new') return <LoadingSpinner fullPage />;

  return (
    <form onSubmit={(e) => void submit(e)} className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-heading font-bold text-xl text-charcoal">
          {productId === 'new' ? 'Add Product' : `Edit: ${input.name || input.sku}`}
        </h2>
        <button type="button" onClick={onClose} className="btn-ghost p-2" aria-label="Close"><X className="h-5 w-5" /></button>
      </div>

      {error && <div className="flex items-start gap-2 rounded-lg bg-error/10 text-error text-sm p-3"><AlertCircle className="h-4 w-4 mt-0.5 shrink-0" /> {error}</div>}
      {!savedId && (
        <div className="rounded-lg bg-warning/10 text-warning text-sm p-3">
          Save the product first to enable image and document uploads.
        </div>
      )}

      {/* Basics */}
      <div className="card p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className="label">Name *</label><input required className="input" value={input.name} onChange={(e) => set('name', e.target.value)} /></div>
        <div><label className="label">SKU *</label><input required className="input uppercase" maxLength={40} value={input.sku} onChange={(e) => set('sku', e.target.value.toUpperCase())} /></div>
        <div>
          <label className="label">Category *</label>
          <select required className="input" value={input.category_id} onChange={(e) => set('category_id', e.target.value)}>
            <option value="">Select…</option>
            {cats.filter((c) => !c.parent_id).map((c) => (
              <optgroup key={c.id} label={c.name}>
                <option value={c.id}>{c.name} (parent)</option>
                {cats.filter((s) => s.parent_id === c.id).map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Brand</label>
          <select className="input" value={input.brand_id} onChange={(e) => set('brand_id', e.target.value)}>
            <option value="">Select…</option>
            {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
        <div><label className="label">Subcategory slug</label><input className="input" value={input.subcategory_slug} onChange={(e) => set('subcategory_slug', e.target.value)} placeholder="e.g. cpvc-pipes" /></div>
        <div><label className="label">Material</label><input className="input" value={input.material} onChange={(e) => set('material', e.target.value)} /></div>
        <div className="sm:col-span-2"><label className="label">Description</label><textarea className="input min-h-20" rows={3} value={input.description} onChange={(e) => set('description', e.target.value)} /></div>
      </div>

      {/* Pricing & units */}
      <div className="card p-5 grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div><label className="label">Retail Price (₹) *</label><input required type="number" min={0} className="input" value={input.retail_price} onChange={(e) => set('retail_price', Number(e.target.value))} /></div>
        <div><label className="label">GST Rate (%)</label><input type="number" min={0} max={28} step={0.01} className="input" value={input.gst_rate} onChange={(e) => set('gst_rate', Number(e.target.value))} /></div>
        <div><label className="label">Unit of Sale</label><input className="input" value={input.unit} onChange={(e) => set('unit', e.target.value)} /></div>
        <div><label className="label">MOQ</label><input type="number" min={1} className="input" value={input.moq} onChange={(e) => set('moq', Number(e.target.value))} /></div>
        <div><label className="label">Pack Size</label><input type="number" min={1} className="input" value={input.pack_size} onChange={(e) => set('pack_size', Number(e.target.value))} /></div>
        <div><label className="label">Qty Increment</label><input type="number" min={1} className="input" value={input.quantity_increment} onChange={(e) => set('quantity_increment', Number(e.target.value))} /></div>
        <div><label className="label">Size</label><input className="input" value={input.size} onChange={(e) => set('size', e.target.value)} placeholder="25 mm" /></div>
        <div><label className="label">Size (mm)</label><input type="number" min={0} className="input" value={input.size_mm ?? ''} onChange={(e) => set('size_mm', e.target.value === '' ? null : Number(e.target.value))} /></div>
        <div>
          <label className="label">Stock Status</label>
          <select className="input" value={input.stock_status} onChange={(e) => set('stock_status', e.target.value)}>
            {['in-stock', 'low-stock', 'out-of-stock', 'made-to-order'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div><label className="label">Pressure Rating</label><input className="input" value={input.pressure_rating} onChange={(e) => set('pressure_rating', e.target.value)} /></div>
        <div><label className="label">Color</label><input className="input" value={input.color} onChange={(e) => set('color', e.target.value)} /></div>
        <div><label className="label">Finish</label><input className="input" value={input.finish} onChange={(e) => set('finish', e.target.value)} /></div>
        <div><label className="label">Warranty</label><input className="input" value={input.warranty} onChange={(e) => set('warranty', e.target.value)} /></div>
        <div><label className="label">Application</label><input className="input" value={input.application} onChange={(e) => set('application', e.target.value)} /></div>
        <div>
          <label className="label">Suitable For</label>
          <select className="input" value={input.type} onChange={(e) => set('type', e.target.value)}>
            <option value="both">Both</option><option value="residential">Residential</option><option value="commercial">Commercial</option>
          </select>
        </div>
        <div className="sm:col-span-3 flex flex-wrap gap-5 pt-1">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={input.is_featured} onChange={(e) => set('is_featured', e.target.checked)} /> Featured <Star className="h-3.5 w-3.5 text-warning" /></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={input.is_best_seller} onChange={(e) => set('is_best_seller', e.target.checked)} /> Best Seller</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={input.is_new} onChange={(e) => set('is_new', e.target.checked)} /> New Arrival</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={input.price_visible} onChange={(e) => set('price_visible', e.target.checked)} /> Show public price</label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={input.status === 'published'} onChange={(e) => set('status', e.target.checked ? 'published' : 'draft')} /> Published
          </label>
        </div>
      </div>

      {/* Bulk tiers */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-heading font-semibold text-sm">Bulk Price Tiers</h3>
          <button type="button" onClick={() => setTiers([...tiers, { min_qty: 0, price: 0 }])} className="btn-outline py-1 px-2 text-xs"><Plus className="h-3 w-3" /> Add tier</button>
        </div>
        {tiers.length === 0 && <p className="text-xs text-charcoal/40">No bulk tiers.</p>}
        <div className="space-y-2">
          {tiers.map((t, i) => (
            <div key={i} className="flex items-center gap-2 text-sm">
              <span className="text-charcoal/50 w-40">Buy ≥</span>
              <input type="number" min={1} className="input w-24" value={t.min_qty} onChange={(e) => setTiers(tiers.map((x, xi) => xi === i ? { ...x, min_qty: Number(e.target.value) } : x))} />
              <span className="text-charcoal/50">at ₹</span>
              <input type="number" min={0} className="input w-28" value={t.price} onChange={(e) => setTiers(tiers.map((x, xi) => xi === i ? { ...x, price: Number(e.target.value) } : x))} />
              <button type="button" onClick={() => setTiers(tiers.filter((_, xi) => xi !== i))} className="p-1.5 text-error hover:bg-error/10 rounded-lg" aria-label="Remove tier"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      </div>

      {/* Specs */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-heading font-semibold text-sm">Specifications</h3>
          <button type="button" onClick={() => setInput((f) => ({ ...f, specs: [...f.specs, { label: '', value: '' }] }))} className="btn-outline py-1 px-2 text-xs"><Plus className="h-3 w-3" /> Add spec</button>
        </div>
        {input.specs.length === 0 && <p className="text-xs text-charcoal/40">No specifications.</p>}
        <div className="space-y-2">
          {input.specs.map((s, i) => (
            <div key={i} className="flex items-center gap-2">
              <input className="input flex-1" placeholder="Label" value={s.label} onChange={(e) => setInput((f) => ({ ...f, specs: f.specs.map((x, xi) => xi === i ? { ...x, label: e.target.value } : x) }))} />
              <input className="input flex-1" placeholder="Value" value={s.value} onChange={(e) => setInput((f) => ({ ...f, specs: f.specs.map((x, xi) => xi === i ? { ...x, value: e.target.value } : x) }))} />
              <button type="button" onClick={() => setInput((f) => ({ ...f, specs: f.specs.filter((_, xi) => xi !== i) }))} className="p-1.5 text-error hover:bg-error/10 rounded-lg" aria-label="Remove spec"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      </div>

      {/* Variants */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-heading font-semibold text-sm">Variants</h3>
          <button type="button" onClick={() => setInput((f) => ({ ...f, variants: [...f.variants, { label: '', value: '' }] }))} className="btn-outline py-1 px-2 text-xs"><Plus className="h-3 w-3" /> Add variant</button>
        </div>
        {input.variants.length === 0 && <p className="text-xs text-charcoal/40">No variants.</p>}
        <div className="space-y-2">
          {input.variants.map((v, i) => (
            <div key={i} className="flex items-center gap-2">
              <input className="input flex-1" placeholder="Label (e.g. Size)" value={v.label} onChange={(e) => setInput((f) => ({ ...f, variants: f.variants.map((x, xi) => xi === i ? { ...x, label: e.target.value } : x) }))} />
              <input className="input flex-1" placeholder="Value (e.g. 25 mm)" value={v.value} onChange={(e) => setInput((f) => ({ ...f, variants: f.variants.map((x, xi) => xi === i ? { ...x, value: e.target.value } : x) }))} />
              <button type="button" onClick={() => setInput((f) => ({ ...f, variants: f.variants.filter((_, xi) => xi !== i) }))} className="p-1.5 text-error hover:bg-error/10 rounded-lg" aria-label="Remove variant"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      </div>

      {/* Images */}
      <div className="card p-5">
        <h3 className="font-heading font-semibold text-sm mb-3">Images</h3>
        {savedId ? (
          <>
            <label className="btn-outline text-sm cursor-pointer inline-flex items-center gap-2">
              <Upload className="h-4 w-4" /> {uploading ? 'Uploading…' : 'Upload images (JPG/PNG/WebP)'}
              <input type="file" multiple accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={(e) => void handleImageUpload(e.target.files)} />
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mt-4">
              {images.map((img, i) => (
                <div key={`${img.url}-${i}`} className="relative group">
                  <img src={img.url} alt="" className="h-20 w-full object-cover rounded-lg border border-charcoal/10" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-1">
                    <button type="button" onClick={() => moveImage(i, -1)} className="p-1 text-white" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                    <button type="button" onClick={() => setImages(images.filter((_, xi) => xi !== i).map((x, xi) => ({ ...x, sort_order: xi })))} className="p-1 text-white" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
                    <button type="button" onClick={() => moveImage(i, 1)} className="p-1 text-white" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                  </div>
                  {i === 0 && <span className="absolute top-1 left-1 badge bg-primary text-white text-[10px]">Main</span>}
                </div>
              ))}
            </div>
            <p className="text-xs text-charcoal/40 mt-2">First image is the main product photo. Reorder with the arrows, then Save.</p>
          </>
        ) : (
          <p className="text-xs text-charcoal/40">Save the product to upload images.</p>
        )}
      </div>

      {/* Documents */}
      <div className="card p-5">
        <h3 className="font-heading font-semibold text-sm mb-3">Documents</h3>
        {savedId ? (
          <>
            <div className="flex flex-wrap gap-2">
              {(['datasheet', 'installation', 'catalogue'] as const).map((t) => (
                <label key={t} className="btn-outline text-xs cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="h-3.5 w-3.5" /> Upload {t}
                  <input type="file" accept=".pdf,.jpg,.png" className="hidden" onChange={(e) => void handleDocUpload(e.target.files, t)} />
                </label>
              ))}
            </div>
            {docs.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {docs.map((d, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <span className="badge bg-primary/10 text-primary">{d.type}</span>
                    <span className="flex-1 truncate">{d.title}</span>
                    <button type="button" onClick={() => setDocs(docs.filter((_, xi) => xi !== i))} className="p-1.5 text-error hover:bg-error/10 rounded-lg" aria-label="Remove document"><Trash2 className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-xs text-charcoal/40 mt-2">New uploads are attached when you Save.</p>
          </>
        ) : (
          <p className="text-xs text-charcoal/40">Save the product to upload documents.</p>
        )}
      </div>

      {/* SEO + video */}
      <div className="card p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className="label">Video URL</label><input className="input" value={input.video_url} onChange={(e) => set('video_url', e.target.value)} /></div>
        <div><label className="label">SEO Title</label><input className="input" value={input.seo_title} onChange={(e) => set('seo_title', e.target.value)} /></div>
        <div className="sm:col-span-2"><label className="label">SEO Description</label><textarea className="input" rows={2} value={input.seo_description} onChange={(e) => set('seo_description', e.target.value)} /></div>
      </div>

      <div className="flex gap-3 justify-end">
        <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
        <button type="submit" disabled={saving || uploading} className="btn-primary disabled:opacity-60">{saving ? 'Saving…' : 'Save Product'}</button>
      </div>
    </form>
  );
}

// ---------- Screen ----------

export default function AdminProducts() {
  const [rows, setRows] = useState<AdminProductRow[] | null>(null);
  const [cats, setCats] = useState<{ id: string; slug: string; name: string }[]>([]);
  const [brands, setBrands] = useState<{ id: string; name: string }[]>([]);
  const [search, setSearch] = useState('');
  const [fCat, setFCat] = useState('');
  const [fBrand, setFBrand] = useState('');
  const [fStatus, setFStatus] = useState('');
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);
  const [importMsg, setImportMsg] = useState<string | null>(null);

  const load = async () => {
    try {
      const [p, c, b] = await Promise.all([fetchAdminProducts(), fetchAdminCategories(), fetchAdminBrands()]);
      setRows(p);
      setCats(c);
      setBrands(b);
    } catch (e) {
      setRowError(e instanceof Error ? e.message : 'Could not load products.');
      setRows([]);
    }
  };
  useEffect(() => { void load(); }, []);

  const catSlugById = useMemo(() => Object.fromEntries(cats.map((c) => [c.id, c.slug])), [cats]);
  const catSlugByName = useMemo(() => Object.fromEntries(cats.map((c) => [c.slug, c.id])), [cats]);
  const brandIdByName = useMemo(() => Object.fromEntries(brands.map((b) => [b.name.toLowerCase(), b.id])), [brands]);

  const filtered = (rows ?? []).filter((r) => {
    if (search && ![r.name, r.sku].some((v) => v.toLowerCase().includes(search.toLowerCase()))) return false;
    if (fCat && r.category_id !== fCat) return false;
    if (fBrand && r.brand_id !== fBrand) return false;
    if (fStatus && r.status !== fStatus) return false;
    return true;
  });

  const exportCsv = () => {
    if (!rows) return;
    const csv = toCsv(
      CSV_HEADERS,
      rows.map((p) => productToCsvRow(p, catSlugById[p.category_id ?? ''] ?? '', brands.find((b) => b.id === p.brand_id)?.name ?? '')),
    );
    downloadCsv('jmc-catalogue.csv', csv);
  };

  const downloadTemplate = () => downloadCsv('jmc-product-template.csv', toCsv(CSV_HEADERS, []));

  const importCsv = async (file: File) => {
    setImportMsg(null);
    setRowError(null);
    const text = await file.text();
    const parsed = parseCsv(text);
    if (parsed.length < 2) { setImportMsg('File has no data rows.'); return; }
    const header = parsed[0].map((h) => h.trim().toLowerCase());
    const idx = (name: string) => header.indexOf(name);
    const errors: string[] = [];
    let inserted = 0;

    for (let r = 1; r < parsed.length; r++) {
      const cells = parsed[r];
      const rowNo = r + 1;
      const sku = (cells[idx('sku')] ?? '').trim();
      const name = (cells[idx('name')] ?? '').trim();
      const catSlug = (cells[idx('category_slug')] ?? '').trim();
      const brandName = (cells[idx('brand_name')] ?? '').trim().toLowerCase();
      if (!sku || !name) { errors.push(`Row ${rowNo}: sku and name are required.`); continue; }
      if (!catSlugById[catSlugByName[catSlug] ?? '']) { errors.push(`Row ${rowNo}: unknown category_slug "${catSlug}".`); continue; }
      if (!brandIdByName[brandName]) { errors.push(`Row ${rowNo}: unknown brand_name "${brandName}".`); continue; }

      const price = Number(cells[idx('retail_price')] ?? 0);
      if (!Number.isFinite(price) || price < 0) { errors.push(`Row ${rowNo}: retail_price is not a valid number.`); continue; }

      const existing = (rows ?? []).find((p) => p.sku === sku);
      const input: ProductInput = {
        name, sku,
        category_id: catSlugByName[catSlug],
        brand_id: brandIdByName[brandName],
        subcategory_slug: (cells[idx('subcategory_slug')] ?? '').trim(),
        description: (cells[idx('description')] ?? '').trim(),
        material: (cells[idx('material')] ?? '').trim(),
        pressure_rating: '', color: '', finish: '',
        size: (cells[idx('size')] ?? '').trim(),
        size_mm: null,
        unit: (cells[idx('unit')] ?? 'per piece').trim(),
        pack_size: Math.max(1, Number(cells[idx('pack_size')] ?? 1) || 1),
        moq: Math.max(1, Number(cells[idx('moq')] ?? 1) || 1),
        quantity_increment: Math.max(1, Number(cells[idx('quantity_increment')] ?? 1) || 1),
        retail_price: price,
        gst_rate: Number(cells[idx('gst_rate')] ?? 18) || 0,
        warranty: '', application: '',
        type: (cells[idx('type')] ?? 'both') as ProductInput['type'],
        is_featured: false, is_best_seller: false, is_new: false,
        status: (cells[idx('status')] ?? 'draft').trim() === 'published' ? 'published' : 'draft',
        stock_status: (cells[idx('stock_status')] ?? 'in-stock').trim(),
        price_visible: (cells[idx('price_visible')] ?? 'true').trim().toLowerCase() !== 'false',
        specs: [], variants: [], video_url: '', seo_title: '', seo_description: '',
      };

      const res = existing
        ? await updateProduct(existing.id, input)
        : await createProduct(input);
      if (res.error) errors.push(`Row ${rowNo}: ${res.error}`);
      else if (!existing) inserted++;
    }

    setImportMsg(`Import finished. ${inserted} new product(s) added${errors.length ? `, ${errors.length} row(s) skipped` : ''}.`);
    if (errors.length) setRowError(errors.slice(0, 8).join(' '));
    await load();
  };

  if (rows === null) return <LoadingSpinner fullPage />;

  if (editing) {
    return (
      <div>
        <ProductEditor productId={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); void load(); }} />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <h1 className="font-heading font-bold text-2xl text-charcoal">Products <span className="text-sm text-charcoal/40 font-normal">({filtered.length})</span></h1>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={downloadTemplate} className="btn-outline text-sm"><Download className="h-4 w-4" /> Template</button>
          <label className="btn-outline text-sm cursor-pointer inline-flex items-center gap-2">
            <Upload className="h-4 w-4" /> Import CSV
            <input type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void importCsv(f); e.target.value = ''; }} />
          </label>
          <button onClick={exportCsv} className="btn-outline text-sm"><Download className="h-4 w-4" /> Export</button>
          <button onClick={() => setEditing('new')} className="btn-primary text-sm"><Plus className="h-4 w-4" /> Add Product</button>
        </div>
      </div>

      {rowError && <div className="mb-4 flex items-start gap-2 rounded-lg bg-error/10 text-error text-sm p-3"><AlertCircle className="h-4 w-4 mt-0.5 shrink-0" /> {rowError}</div>}
      {importMsg && <div className="mb-4 flex items-start gap-2 rounded-lg bg-success/10 text-success text-sm p-3"><CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" /> {importMsg}</div>}

      {/* Filters */}
      <div className="card p-3 mb-4 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
          <input className="input pl-9" placeholder="Search name or SKU…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input w-auto" value={fCat} onChange={(e) => setFCat(e.target.value)}>
          <option value="">All categories</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="input w-auto" value={fBrand} onChange={(e) => setFBrand(e.target.value)}>
          <option value="">All brands</option>
          {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <select className="input w-auto" value={fStatus} onChange={(e) => setFStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-charcoal/50 border-b border-charcoal/10">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">Category</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, 60).map((p) => (
              <tr key={p.id} className="border-b border-charcoal/5 hover:bg-surface/60">
                <td className="p-3">
                  <p className="font-medium text-charcoal">{p.name}</p>
                  <p className="text-xs text-charcoal/40">{p.sku}</p>
                </td>
                <td className="p-3 text-charcoal/70">{cats.find((c) => c.id === p.category_id)?.name ?? '—'}</td>
                <td className="p-3">₹{Number(p.retail_price).toLocaleString('en-IN')}</td>
                <td className="p-3">
                  <span className={`badge ${p.stock_status === 'in-stock' ? 'bg-success/10 text-success' : p.stock_status === 'low-stock' ? 'bg-warning/10 text-warning' : 'bg-error/10 text-error'}`}>
                    {p.stock_status}
                  </span>
                </td>
                <td className="p-3">
                  <span className={`badge ${p.status === 'published' ? 'bg-success/10 text-success' : p.status === 'draft' ? 'bg-charcoal/10 text-charcoal/60' : 'bg-warning/10 text-warning'}`}>
                    {p.status}
                  </span>
                </td>
                <td className="p-3">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => void setProductStatus(p.id, p.status === 'published' ? 'draft' : 'published').then(() => load())}
                      className="p-1.5 text-charcoal/50 hover:text-primary rounded-lg" title={p.status === 'published' ? 'Unpublish' : 'Publish'}>
                      {p.status === 'published' ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                    <button onClick={() => void setProductStatus(p.id, 'archived').then(() => load())}
                      className="p-1.5 text-charcoal/50 hover:text-warning rounded-lg" title="Archive"><Copy className="h-4 w-4" /></button>
                    <button onClick={() => setEditing(p.id)} className="p-1.5 text-charcoal/50 hover:text-primary rounded-lg" title="Edit"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => { if (window.confirm(`Delete "${p.name}"? This cannot be undone.`)) void deleteProduct(p.id).then(() => load()); }}
                      className="p-1.5 text-error hover:bg-error/10 rounded-lg" title="Delete"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length > 60 && <p className="p-3 text-xs text-charcoal/40">Showing first 60 of {filtered.length}. Refine filters to see more.</p>}
        {filtered.length === 0 && <p className="p-6 text-center text-sm text-charcoal/50">No products match these filters.</p>}
      </div>
    </div>
  );
}
