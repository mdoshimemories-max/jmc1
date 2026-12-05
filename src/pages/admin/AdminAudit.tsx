import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { fetchRecentActivity } from '@/data/admin';
import LoadingSpinner from '@/components/LoadingSpinner';

interface AuditRow {
  id: string;
  action: string;
  table_name: string;
  record_id: string | null;
  before_data: Record<string, unknown> | null;
  after_data: Record<string, unknown> | null;
  created_at: string;
  user_id: string | null;
}

const PAGE_SIZE = 25;

export default function AdminAudit() {
  const [rows, setRows] = useState<AuditRow[] | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        // Load a larger window for the viewer (up to 500 recent entries).
        setRows(await fetchRecentActivity(500) as AuditRow[]);
      } catch {
        setRows([]);
      }
    })();
  }, []);

  const filtered = useMemo(() => (rows ?? []).filter((r) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return [r.action, r.table_name, r.record_id ?? ''].some((v) => v.toLowerCase().includes(q));
  }), [rows, search]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  if (rows === null) return <LoadingSpinner fullPage />;

  const prettyTable = (t: string) => t.replace(/_/g, ' ').replace('price tiers', 'price tiers');

  const diffCell = (row: AuditRow, key: 'before_data' | 'after_data') => {
    const data = row[key];
    if (!data || Object.keys(data).length === 0) return <span className="text-charcoal/40 text-xs">—</span>;
    const other = key === 'before_data' ? row.after_data : row.before_data;
    const entries = Object.entries(data as Record<string, unknown>).filter(([k, v]) => {
      const ov = (other as Record<string, unknown> | null)?.[k];
      return JSON.stringify(v) !== JSON.stringify(ov);
    }).slice(0, 12);
    if (entries.length === 0) return <span className="text-charcoal/40 text-xs">no field changes</span>;
    return (
      <ul className="space-y-0.5 text-xs">
        {entries.map(([k, v]) => (
          <li key={k}><span className="font-medium text-charcoal/70">{k.replace(/_/g, ' ')}:</span> <span className="text-charcoal/50">{JSON.stringify(v)}</span></li>
        ))}
      </ul>
    );
  };

  return (
    <div>
      <h1 className="font-heading font-bold text-2xl text-charcoal mb-4">Audit Log</h1>

      <div className="card p-3 mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
          <input className="input pl-9" placeholder="Search by action, table, or record id…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-charcoal/50 border-b border-charcoal/10">
            <tr>
              <th className="p-3">When</th>
              <th className="p-3">Action</th>
              <th className="p-3">Table</th>
              <th className="p-3">Record</th>
              <th className="p-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <>
                <tr key={r.id} className="border-b border-charcoal/5 hover:bg-surface/60">
                  <td className="p-3 text-charcoal/60 whitespace-nowrap">{new Date(r.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                  <td className="p-3">
                    <span className={`badge ${r.action === 'delete' ? 'bg-error/10 text-error' : r.action === 'insert' ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary'}`}>
                      {r.action}
                    </span>
                  </td>
                  <td className="p-3 text-charcoal/70">{prettyTable(r.table_name)}</td>
                  <td className="p-3 font-mono text-xs text-charcoal/40">{r.record_id?.slice(0, 8) ?? '—'}</td>
                  <td className="p-3 text-right">
                    <button onClick={() => setExpanded(expanded === r.id ? null : r.id)} className="text-xs text-primary hover:underline">
                      {expanded === r.id ? 'Hide' : 'View'}
                    </button>
                  </td>
                </tr>
                {expanded === r.id && (
                  <tr key={`${r.id}-detail`} className="border-b border-charcoal/5 bg-surface/60">
                    <td colSpan={5} className="p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-semibold text-charcoal/60 mb-1">Before</p>
                          <div className="rounded-lg bg-white border border-charcoal/10 p-3">{diffCell(r, 'before_data')}</div>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-charcoal/60 mb-1">After</p>
                          <div className="rounded-lg bg-white border border-charcoal/10 p-3">{diffCell(r, 'after_data')}</div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="p-6 text-center text-sm text-charcoal/50">No audit entries yet — product, price and stock changes are logged automatically.</p>}
      </div>

      {pageCount > 1 && (
        <div className="flex items-center justify-center gap-3 mt-4 text-sm">
          <button disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="btn-outline text-xs disabled:opacity-40">Previous</button>
          <span className="text-charcoal/50">Page {page + 1} of {pageCount}</span>
          <button disabled={page >= pageCount - 1} onClick={() => setPage((p) => p + 1)} className="btn-outline text-xs disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}
