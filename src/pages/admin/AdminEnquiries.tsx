import { useEffect, useMemo, useState } from 'react';
import { Search, StickyNote, X } from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import {
  fetchAdminEnquiries, updateEnquiry, fetchEnquiryNotes, addEnquiryNote, fetchStaff,
  type AdminEnquiryRow, type StaffRow,
} from '@/data/adminExtend';

const STATUSES = ['new', 'contacted', 'in_progress', 'won', 'lost'] as const;

const statusBadge = (s: string) =>
  s === 'won' ? 'bg-success/10 text-success'
  : s === 'lost' ? 'bg-error/10 text-error'
  : s === 'new' ? 'bg-primary/10 text-primary'
  : 'bg-warning/10 text-warning';

export default function AdminEnquiries() {
  const [rows, setRows] = useState<AdminEnquiryRow[] | null>(null);
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [search, setSearch] = useState('');
  const [fStatus, setFStatus] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [notes, setNotes] = useState<{ id: string; body: string; created_at: string }[]>([]);
  const [noteDraft, setNoteDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const [e, s] = await Promise.all([fetchAdminEnquiries(), fetchStaff()]);
      setRows(e);
      setStaff(s);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load enquiries.');
      setRows([]);
    }
  };
  useEffect(() => { void load(); }, []);

  const loadNotes = async (id: string) => setNotes(await fetchEnquiryNotes(id));

  const filtered = useMemo(() => (rows ?? []).filter((r) => {
    if (fStatus && r.status !== fStatus) return false;
    if (search && ![r.name, r.reference_no, r.mobile ?? '', r.subject ?? ''].some((v) => v.toLowerCase().includes(search.toLowerCase()))) return false;
    return true;
  }), [rows, search, fStatus]);

  const patch = async (id: string, p: Parameters<typeof updateEnquiry>[1]) => {
    const res = await updateEnquiry(id, p);
    if (res.error) setError(res.error);
    else void load();
  };

  if (rows === null) return <LoadingSpinner fullPage />;
  const open = filtered.find((r) => r.id === openId) ?? (rows ?? []).find((r) => r.id === openId);

  return (
    <div>
      <h1 className="font-heading font-bold text-2xl text-charcoal mb-4">Enquiries</h1>

      {error && <div className="mb-4 rounded-lg bg-error/10 text-error text-sm p-3">{error}</div>}

      <div className="card p-3 mb-4 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
          <input className="input pl-9" placeholder="Search name, ref, mobile…" value={search} onChange={(e) => setSearch(e.target.value)} />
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
              <th className="p-3">Subject</th>
              <th className="p-3">Source</th>
              <th className="p-3">Assigned</th>
              <th className="p-3">Follow-up</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} onClick={() => { setOpenId(r.id); void loadNotes(r.id); }} className="border-b border-charcoal/5 hover:bg-surface/60 cursor-pointer">
                <td className="p-3 font-medium text-charcoal whitespace-nowrap">{r.reference_no}</td>
                <td className="p-3">{r.name}<p className="text-xs text-charcoal/40">{r.mobile}</p></td>
                <td className="p-3 text-charcoal/70 max-w-48 truncate">{r.subject ?? '—'}</td>
                <td className="p-3 text-charcoal/60">{r.source ?? '—'}</td>
                <td className="p-3 text-charcoal/60">{staff.find((s) => s.id === r.assigned_to)?.full_name ?? '—'}</td>
                <td className="p-3 text-charcoal/60">{r.follow_up_date ?? '—'}</td>
                <td className="p-3"><span className={`badge ${statusBadge(r.status)}`}>{r.status.replace('_', ' ')}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="p-6 text-center text-sm text-charcoal/50">No enquiries match.</p>}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpenId(null)} />
          <div className="relative bg-white w-full max-w-lg h-full overflow-y-auto p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-heading font-bold text-lg text-charcoal">{open.reference_no}</h2>
                <p className="text-xs text-charcoal/40">{new Date(open.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>
              </div>
              <button onClick={() => setOpenId(null)} className="btn-ghost p-2" aria-label="Close"><X className="h-5 w-5" /></button>
            </div>

            <div className="card p-4 space-y-1 text-sm">
              <p><span className="text-charcoal/50">Name:</span> {open.name}</p>
              <p><span className="text-charcoal/50">Mobile:</span> {open.mobile ?? '—'}</p>
              <p><span className="text-charcoal/50">Email:</span> {open.email ?? '—'}</p>
              <p><span className="text-charcoal/50">Preferred contact:</span> {open.preferred_contact ?? '—'}</p>
              <p><span className="text-charcoal/50">Message:</span> {open.message ?? '—'}</p>
              {open.lost_reason && <p><span className="text-charcoal/50">Lost reason:</span> {open.lost_reason}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Status</label>
                <select className="input" value={open.status} onChange={(e) => void patch(open.id, { status: e.target.value })}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Assigned to</label>
                <select className="input" value={open.assigned_to ?? ''} onChange={(e) => void patch(open.id, { assigned_to: e.target.value || null })}>
                  <option value="">Unassigned</option>
                  {staff.map((s) => <option key={s.id} value={s.id}>{s.full_name ?? s.role}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Follow-up date</label>
                <input type="date" className="input" value={open.follow_up_date ?? ''} onChange={(e) => void patch(open.id, { follow_up_date: e.target.value || null })} />
              </div>
              <div>
                <label className="label">Lost reason (when lost)</label>
                <input className="input" value={open.lost_reason ?? ''} onChange={(e) => setRows((rs) => rs ? rs.map((r) => r.id === open.id ? { ...r, lost_reason: e.target.value } : r) : rs)} placeholder="e.g. price, competitor" />
                <button onClick={() => void patch(open.id, { lost_reason: open.lost_reason ?? '' })} className="btn-outline text-xs mt-1 py-1 px-2">Save reason</button>
              </div>
            </div>

            <div>
              <h3 className="font-heading font-semibold text-sm flex items-center gap-2 mb-2"><StickyNote className="h-4 w-4" /> Notes timeline</h3>
              <div className="space-y-2 mb-3">
                {notes.length === 0 && <p className="text-xs text-charcoal/40">No notes yet.</p>}
                {notes.map((n) => (
                  <div key={n.id} className="rounded-lg bg-surface p-3 text-sm">
                    <p>{n.body}</p>
                    <p className="text-xs text-charcoal/40 mt-1">{new Date(n.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input className="input flex-1" placeholder="Add a note…" value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} />
                <button
                  className="btn-primary text-sm"
                  onClick={async () => {
                    if (!noteDraft.trim() || !openId) return;
                    const res = await addEnquiryNote(openId, noteDraft.trim());
                    if (res.error) setError(res.error);
                    else { setNoteDraft(''); void loadNotes(openId); }
                  }}
                >Add</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
