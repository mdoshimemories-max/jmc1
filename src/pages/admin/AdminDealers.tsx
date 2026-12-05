import { useEffect, useMemo, useState } from 'react';
import { Check, X, HelpCircle, FileText, Search } from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import { signBoqUrl } from '@/data/adminExtend';
import {
  fetchDealerApplications, reviewDealerApplication, findUserIdByEmail,
  type AdminDealerRow,
} from '@/data/adminExtend';

export default function AdminDealers() {
  const [rows, setRows] = useState<AdminDealerRow[] | null>(null);
  const [search, setSearch] = useState('');
  const [fStatus, setFStatus] = useState('');
  const [reviewing, setReviewing] = useState<AdminDealerRow | null>(null);
  const [notes, setNotes] = useState('');
  const [group, setGroup] = useState('standard');
  const [credit, setCredit] = useState(0);
  const [terms, setTerms] = useState('Net 30');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [docUrl, setDocUrl] = useState<{ name: string; url: string } | null>(null);

  const load = async () => {
    try {
      setRows(await fetchDealerApplications());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load dealer applications.');
      setRows([]);
    }
  };
  useEffect(() => { void load(); }, []);

  const filtered = useMemo(() => (rows ?? []).filter((r) => {
    if (fStatus && r.status !== fStatus) return false;
    if (search && ![r.business_name, r.contact_person, r.reference_no, r.mobile ?? '', r.email ?? ''].some((v) => v.toLowerCase().includes(search.toLowerCase()))) return false;
    return true;
  }), [rows, search, fStatus]);

  const decide = async (status: 'approved' | 'rejected' | 'info_requested') => {
    if (!reviewing) return;
    setBusy(true);
    setError(null);
    let userId: string | null = reviewing.email ? await findUserIdByEmail(reviewing.email) : null;
    if (status === 'approved' && !userId) {
      setBusy(false);
      setError('No signed-in account matches this email yet. Ask the dealer to register first, then approve.');
      return;
    }
    const res = await reviewDealerApplication({ id: reviewing.id, status, notes, userId, customerGroup: group, creditLimit: credit, paymentTerms: terms });
    setBusy(false);
    if (res.error) { setError(res.error); return; }
    setMsg(status === 'approved'
      ? `Approved. ${userId ? 'Customer upgraded to business customer with the credit terms saved.' : ''}`
      : `Application marked "${status.replace('_', ' ')}".`);
    setReviewing(null);
    void load();
  };

  const openDoc = async (path: string, name: string) => {
    const r = await signBoqUrl(path);
    if (r.url) setDocUrl({ name, url: r.url });
    else setError(r.error ?? 'Could not open the document.');
  };

  if (rows === null) return <LoadingSpinner fullPage />;

  const badge = (s: string) =>
    s === 'approved' ? 'bg-success/10 text-success'
    : s === 'rejected' ? 'bg-error/10 text-error'
    : s === 'info_requested' ? 'bg-warning/10 text-warning'
    : 'bg-primary/10 text-primary';

  return (
    <div>
      <h1 className="font-heading font-bold text-2xl text-charcoal mb-4">Dealer Applications</h1>
      {error && <div className="mb-4 rounded-lg bg-error/10 text-error text-sm p-3">{error}</div>}
      {msg && <div className="mb-4 rounded-lg bg-success/10 text-success text-sm p-3">{msg}</div>}
      {docUrl && (
        <div className="mb-4 rounded-lg bg-primary/10 text-primary text-sm p-3 flex items-center gap-3">
          <FileText className="h-4 w-4" /> Ready to open: {docUrl.name}
          <a href={docUrl.url} target="_blank" rel="noreferrer" className="btn-outline text-xs py-1 px-2">Open document</a>
          <button onClick={() => setDocUrl(null)} className="text-xs underline">Dismiss</button>
        </div>
      )}

      <div className="card p-3 mb-4 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
          <input className="input pl-9" placeholder="Search business, person, ref…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input w-auto" value={fStatus} onChange={(e) => setFStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="submitted">submitted</option>
          <option value="under_review">under review</option>
          <option value="approved">approved</option>
          <option value="rejected">rejected</option>
          <option value="info_requested">info requested</option>
        </select>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-charcoal/50 border-b border-charcoal/10">
            <tr>
              <th className="p-3">Ref</th>
              <th className="p-3">Business</th>
              <th className="p-3">Contact</th>
              <th className="p-3">Docs</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Review</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} className="border-b border-charcoal/5 hover:bg-surface/60">
                <td className="p-3 font-medium text-charcoal whitespace-nowrap">{r.reference_no}</td>
                <td className="p-3">{r.business_name}<p className="text-xs text-charcoal/40">{r.business_type ?? ''} · {r.expected_volume ?? ''}</p></td>
                <td className="p-3">{r.contact_person}<p className="text-xs text-charcoal/40">{r.mobile} · {r.email}</p></td>
                <td className="p-3">
                  {(r.document_paths ?? []).length === 0 ? '—' : (
                    <div className="flex flex-col gap-1">
                      {(r.document_paths ?? []).map((p, i) => (
                        <button key={i} onClick={() => void openDoc(p, p.split('/').pop() ?? `doc-${i}`)} className="text-xs text-primary hover:underline flex items-center gap-1">
                          <FileText className="h-3 w-3" /> {p.split('/').pop()}
                        </button>
                      ))}
                    </div>
                  )}
                </td>
                <td className="p-3"><span className={`badge ${badge(r.status)}`}>{r.status.replace('_', ' ')}</span></td>
                <td className="p-3 text-right">
                  <button onClick={() => { setReviewing(r); setNotes(r.notes ?? ''); setCredit(0); setGroup('standard'); setTerms('Net 30'); }} className="btn-outline text-xs py-1 px-2">Review</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="p-6 text-center text-sm text-charcoal/50">No applications match.</p>}
      </div>

      {reviewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div>
              <h2 className="font-heading font-bold text-lg text-charcoal">{reviewing.reference_no} — {reviewing.business_name}</h2>
              <p className="text-xs text-charcoal/50">{reviewing.contact_person} · {reviewing.mobile} · {reviewing.email}</p>
            </div>
            <div className="card p-3 text-sm space-y-1">
              <p><span className="text-charcoal/50">GSTIN:</span> {reviewing.gstin ?? '—'}</p>
              <p><span className="text-charcoal/50">Address:</span> {reviewing.address ?? '—'}</p>
              <p><span className="text-charcoal/50">Business type:</span> {reviewing.business_type ?? '—'}</p>
              <p><span className="text-charcoal/50">Expected volume:</span> {reviewing.expected_volume ?? '—'}</p>
            </div>
            {statusNote(reviewing.status)}
            <div><label className="label">Review notes</label><textarea className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="label">Customer group</label>
                <select className="input" value={group} onChange={(e) => setGroup(e.target.value)}>
                  {['standard', 'silver', 'gold', 'platinum'].map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div><label className="label">Credit limit (₹)</label><input type="number" min={0} className="input" value={credit} onChange={(e) => setCredit(Number(e.target.value))} /></div>
              <div><label className="label">Payment terms</label>
                <select className="input" value={terms} onChange={(e) => setTerms(e.target.value)}>
                  {['Advance', 'Net 15', 'Net 30', 'Net 45', 'Net 60'].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <p className="text-xs text-charcoal/50">Approving upgrades the applicant's account (matched by email) to a business customer with these terms.</p>
            <div className="flex gap-2 justify-end flex-wrap">
              <button onClick={() => setReviewing(null)} className="btn-ghost text-sm">Close</button>
              <button disabled={busy} onClick={() => void decide('info_requested')} className="btn-outline text-sm"><HelpCircle className="h-4 w-4" /> Request info</button>
              <button disabled={busy} onClick={() => void decide('rejected')} className="btn-outline text-sm text-error border-error/30"><X className="h-4 w-4" /> Reject</button>
              <button disabled={busy} onClick={() => void decide('approved')} className="btn-primary text-sm"><Check className="h-4 w-4" /> Approve</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function statusNote(status: string) {
  if (status === 'approved') return <p className="rounded-lg bg-success/10 text-success text-xs p-2">This application is already approved.</p>;
  if (status === 'rejected') return <p className="rounded-lg bg-error/10 text-error text-xs p-2">This application was rejected.</p>;
  if (status === 'info_requested') return <p className="rounded-lg bg-warning/10 text-warning text-xs p-2">Waiting for more info from the dealer.</p>;
  return null;
}
