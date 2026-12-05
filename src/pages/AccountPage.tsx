import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  User, ShoppingBag, FileText, Heart, MapPin, Building2, Receipt,
  RefreshCw, LogOut, CheckCircle2, Clock, Package, Lock, Mail, Phone, KeyRound,
  Plus, Trash2, Pencil, AlertCircle, BadgeCheck, XCircle,
} from 'lucide-react';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useAuth } from '@/lib/auth';
import { useWishlistStore, formatPrice } from '@/store';
import { useWishlistSync } from '@/lib/wishlistSync';
import { fetchMyQuotations, type MyQuotationRow } from '@/data/leads';
import {
  fetchAddresses, saveAddress, updateAddress, deleteAddress,
  fetchBusinessProfile, saveBusinessProfile,
  type AddressRow, type AddressInput, type BusinessProfileRow,
} from '@/data/account';

type Tab = 'dashboard' | 'orders' | 'quotations' | 'wishlist' | 'addresses' | 'business' | 'invoices' | 'returns';
type Mode = 'login' | 'register' | 'otp' | 'reset' | 'resetSent';

const verificationLabel: Record<string, { text: string; cls: string }> = {
  not_submitted: { text: 'Not submitted', cls: 'bg-charcoal/10 text-charcoal/60' },
  submitted: { text: 'Submitted', cls: 'bg-primary/10 text-primary' },
  under_review: { text: 'Under review', cls: 'bg-warning/10 text-warning' },
  approved: { text: 'Approved', cls: 'bg-success/10 text-success' },
  rejected: { text: 'Rejected', cls: 'bg-error/10 text-error' },
  info_required: { text: 'Info required', cls: 'bg-warning/10 text-warning' },
};

// ---------- Set new password (after reset email) ----------

function SetNewPassword({ onSubmit }: { onSubmit: (password: string) => Promise<{ error: string | null }> }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await onSubmit(password);
    setBusy(false);
    if (err) setError(err);
    else setDone(true);
  };

  return (
    <>
      <SEO title="Set New Password | JMC" description="Choose a new password for your JMC account." />
      <div className="container-page pt-4 max-w-md">
        <Breadcrumbs crumbs={[{ label: 'Home', to: '/' }, { label: 'Account' }]} />
        <div className="card p-6 mt-4">
          <h1 className="font-heading font-bold text-2xl text-charcoal mb-1 text-center">Set New Password</h1>
          <p className="text-sm text-charcoal/50 text-center mb-6">Choose a new password for your account</p>
          {done ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2 rounded-lg bg-success/10 text-success text-sm p-3">
                <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" /> Password updated. You can now sign in with it.
              </div>
              <Link to="/account" className="btn-primary w-full">Go to Account</Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2 rounded-lg bg-error/10 text-error text-sm p-3">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" /> {error}
                </div>
              )}
              <div>
                <label className="label">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
                  <input required minLength={6} type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input pl-9" placeholder="At least 6 characters" />
                </div>
              </div>
              <button disabled={busy} type="submit" className="btn-primary w-full disabled:opacity-60">{busy ? 'Saving…' : 'Update Password'}</button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}

// ---------- Auth forms ----------

function AuthForms() {
  const { t } = useTranslation();
  const { signIn, signUp, resetPassword } = useAuth();
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    if (mode === 'login') {
      const { error: err } = await signIn(email, password);
      if (err) setError(err);
    } else if (mode === 'register') {
      const { error: err } = await signUp(email, password, fullName, mobile);
      if (err) setError(err);
      else setNotice('Account created. You are now signed in.');
    } else if (mode === 'reset') {
      const { error: err } = await resetPassword(email);
      if (err) setError(err);
      else setMode('resetSent');
    }
    setBusy(false);
  };

  return (
    <>
      <SEO title={`${t('nav.account')} | JMC`} description="Login or register to your JMC account." />
      <div className="container-page pt-4 max-w-md">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('nav.account') }]} />
        <div className="card p-6 mt-4">
          <h1 className="font-heading font-bold text-2xl text-charcoal mb-1 text-center">
            {mode === 'register' ? t('account.createAccount') : mode === 'reset' || mode === 'resetSent' ? 'Reset Password' : t('account.welcome')}
          </h1>
          <p className="text-sm text-charcoal/50 text-center mb-6">
            {mode === 'register'
              ? 'Create an account to track quotes and orders'
              : mode === 'reset'
                ? 'Enter your email and we will send a reset link'
                : mode === 'resetSent'
                  ? 'Check your inbox for the reset link'
                  : 'Sign in to your account'}
          </p>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-lg bg-error/10 text-error text-sm p-3">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" /> {error}
            </div>
          )}
          {notice && (
            <div className="mb-4 flex items-start gap-2 rounded-lg bg-success/10 text-success text-sm p-3">
              <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" /> {notice}
            </div>
          )}

          {mode === 'otp' ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2 rounded-lg bg-warning/10 text-warning text-sm p-3">
                <Clock className="h-4 w-4 mt-0.5 shrink-0" />
                Mobile OTP sign-in is coming soon. For now, please sign in with your email and password.
              </div>
              <button onClick={() => setMode('login')} className="btn-primary w-full">{t('account.login')}</button>
            </div>
          ) : mode === 'resetSent' ? (
            <div className="space-y-4">
              <p className="text-sm text-charcoal/60 text-center">
                If an account exists for <span className="font-medium">{email}</span>, a password reset link is on its way.
              </p>
              <button onClick={() => setMode('login')} className="btn-primary w-full">Back to login</button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="label">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
                      <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="input pl-9" placeholder="Your full name" />
                    </div>
                  </div>
                  <div>
                    <label className="label">Mobile</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
                      <input value={mobile} onChange={(e) => setMobile(e.target.value)} className="input pl-9" placeholder="+91 98765 43210" />
                    </div>
                  </div>
                </>
              )}
              <div>
                <label className="label">{t('account.emailOrMobile')}</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input pl-9" placeholder="you@example.com" />
                </div>
              </div>
              {mode !== 'reset' && (
                <div>
                  <label className="label">{t('account.password')}</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
                    <input required minLength={6} type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input pl-9" placeholder="Password" />
                  </div>
                </div>
              )}
              <button disabled={busy} type="submit" className="btn-primary w-full disabled:opacity-60">
                {busy ? 'Please wait…' : mode === 'register' ? t('account.register') : mode === 'reset' ? 'Send Reset Link' : t('account.login')}
              </button>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-px bg-charcoal/10" />
                <span className="text-xs text-charcoal/40">or</span>
                <div className="flex-1 h-px bg-charcoal/10" />
              </div>
              <button type="button" onClick={() => setMode('otp')} className="btn-outline w-full">
                <Phone className="h-4 w-4" /> {t('account.sendOtp')}
              </button>
              <div className="flex items-center justify-between text-sm">
                <button type="button" onClick={() => { setMode(mode === 'register' ? 'login' : 'register'); setError(null); }} className="text-primary hover:text-primary-dark">
                  {mode === 'register' ? t('account.login') : t('account.register')}
                </button>
                <button type="button" onClick={() => { setMode('reset'); setError(null); }} className="text-charcoal/50 hover:text-primary">{t('account.forgotPassword')}</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}

// ---------- Addresses tab ----------

const emptyAddress: AddressInput = {
  label: 'Home', address_line1: '', address_line2: '', landmark: '', city: '', state: '', pincode: '', is_default: false,
};

function AddressesTab() {
  const { t } = useTranslation();
  const [rows, setRows] = useState<AddressRow[] | null>(null);
  const [editing, setEditing] = useState<AddressInput | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      setRows(await fetchAddresses());
    } catch {
      setError('Could not load addresses.');
    }
  };
  useEffect(() => { void load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError(null);
    const { error: err } = editId
      ? await updateAddress(editId, editing)
      : await saveAddress(editing);
    setBusy(false);
    if (err) { setError(err); return; }
    setEditing(null);
    setEditId(null);
    void load();
  };

  const remove = async (id: string) => {
    const { error: err } = await deleteAddress(id);
    if (err) setError(err);
    void load();
  };

  if (rows === null) return <LoadingSpinner label="Loading addresses…" />;

  return (
    <div>
      <h2 className="font-heading font-semibold text-lg mb-4">{t('account.addresses')}</h2>
      {error && <div className="mb-4 rounded-lg bg-error/10 text-error text-sm p-3">{error}</div>}
      <div className="space-y-3 mb-4">
        {rows.length === 0 && <p className="text-sm text-charcoal/50">No saved addresses yet.</p>}
        {rows.map((a) => (
          <div key={a.id} className="p-4 border border-charcoal/10 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <p className="font-semibold text-sm">{a.label}</p>
              {a.is_default && <span className="badge bg-primary/10 text-primary">Default</span>}
              <span className="ml-auto flex items-center gap-1">
                <button onClick={() => {
                  setEditing({
                    label: a.label, address_line1: a.address_line1, address_line2: a.address_line2 ?? '',
                    landmark: a.landmark ?? '', city: a.city, state: a.state, pincode: a.pincode, is_default: a.is_default,
                  });
                  setEditId(a.id);
                }} className="p-1.5 text-charcoal/50 hover:text-primary rounded-lg" aria-label="Edit address"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => void remove(a.id)} className="p-1.5 text-error hover:bg-error/10 rounded-lg" aria-label="Delete address"><Trash2 className="h-4 w-4" /></button>
              </span>
            </div>
            <p className="text-sm text-charcoal/60">
              {[a.address_line1, a.address_line2, a.landmark, `${a.city}, ${a.state} - ${a.pincode}`].filter(Boolean).join(', ')}
            </p>
          </div>
        ))}
      </div>

      {editing ? (
        <form onSubmit={submit} className="space-y-3 border-t border-charcoal/10 pt-4">
          <p className="text-sm font-semibold">{editId ? 'Edit address' : 'Add new address'}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label">Label</label>
              <input required value={editing.label} onChange={(e) => setEditing({ ...editing, label: e.target.value })} className="input" placeholder="Home / Office / Site" />
            </div>
            <div>
              <label className="label">Pincode</label>
              <input required pattern="\d{6}" title="6-digit pincode" value={editing.pincode} onChange={(e) => setEditing({ ...editing, pincode: e.target.value })} className="input" placeholder="380015" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Address Line 1</label>
              <input required value={editing.address_line1} onChange={(e) => setEditing({ ...editing, address_line1: e.target.value })} className="input" placeholder="Flat / House no, Street" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Address Line 2</label>
              <input value={editing.address_line2} onChange={(e) => setEditing({ ...editing, address_line2: e.target.value })} className="input" placeholder="Area / Locality (optional)" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Landmark</label>
              <input value={editing.landmark} onChange={(e) => setEditing({ ...editing, landmark: e.target.value })} className="input" placeholder="Near … (optional)" />
            </div>
            <div>
              <label className="label">City</label>
              <input required value={editing.city} onChange={(e) => setEditing({ ...editing, city: e.target.value })} className="input" />
            </div>
            <div>
              <label className="label">State</label>
              <input required value={editing.state} onChange={(e) => setEditing({ ...editing, state: e.target.value })} className="input" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={editing.is_default} onChange={(e) => setEditing({ ...editing, is_default: e.target.checked })} />
            Set as default address
          </label>
          <div className="flex gap-2">
            <button disabled={busy} type="submit" className="btn-primary text-sm disabled:opacity-60">{busy ? 'Saving…' : 'Save Address'}</button>
            <button type="button" onClick={() => { setEditing(null); setEditId(null); }} className="btn-ghost text-sm">Cancel</button>
          </div>
        </form>
      ) : (
        <button onClick={() => setEditing({ ...emptyAddress })} className="btn-outline w-full text-sm">
          <Plus className="h-4 w-4" /> Add New Address
        </button>
      )}
    </div>
  );
}

// ---------- Business / GST tab ----------

function BusinessTab() {
  const { t } = useTranslation();
  const [row, setRow] = useState<BusinessProfileRow | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState({ company_name: '', gstin: '', business_address: '', business_type: 'Contractor' });
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const existing = await fetchBusinessProfile();
        setRow(existing);
        if (existing) {
          setForm({
            company_name: existing.company_name,
            gstin: existing.gstin ?? '',
            business_address: existing.business_address ?? '',
            business_type: existing.business_type ?? 'Contractor',
          });
        }
      } catch {
        setError('Could not load business details.');
      }
      setLoaded(true);
    })();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSaved(false);
    const { error: err } = await saveBusinessProfile(form);
    setBusy(false);
    if (err) { setError(err); return; }
    setSaved(true);
    setRow(await fetchBusinessProfile());
  };

  if (!loaded) return <LoadingSpinner label="Loading business details…" />;

  const status = verificationLabel[row?.verification_status ?? 'not_submitted'];

  return (
    <div>
      <h2 className="font-heading font-semibold text-lg mb-4">{t('account.businessDetails')}</h2>

      <div className="card p-4 mb-4 flex items-center gap-3 flex-wrap">
        {row?.verification_status === 'approved' ? (
          <BadgeCheck className="h-5 w-5 text-success" />
        ) : row?.verification_status === 'rejected' ? (
          <XCircle className="h-5 w-5 text-error" />
        ) : (
          <Clock className="h-5 w-5 text-warning" />
        )}
        <span className={`badge ${status.cls}`}>{status.text}</span>
        {row && row.credit_limit > 0 && (
          <span className="text-xs text-charcoal/50">Credit limit: ₹{row.credit_limit.toLocaleString('en-IN')}</span>
        )}
        {row?.customer_group && <span className="text-xs text-charcoal/50">Group: {row.customer_group}</span>}
      </div>

      {error && <div className="mb-4 rounded-lg bg-error/10 text-error text-sm p-3">{error}</div>}
      {saved && <div className="mb-4 rounded-lg bg-success/10 text-success text-sm p-3">Business details saved.</div>}

      {row?.verification_status === 'info_required' && (
        <div className="mb-4 rounded-lg bg-warning/10 text-warning text-sm p-3">
          Our team needs more information to verify your business. Please review the details and resubmit.
        </div>
      )}

      <form onSubmit={submit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="label">Business Name</label>
            <input required value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} className="input" placeholder="Your company name" />
          </div>
          <div>
            <label className="label">GSTIN</label>
            <input value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })} className="input" placeholder="24ABCPP1234F1Z5" maxLength={15} />
          </div>
          <div>
            <label className="label">Business Type</label>
            <select value={form.business_type} onChange={(e) => setForm({ ...form, business_type: e.target.value })} className="input">
              {['Contractor', 'Retailer', 'Distributor', 'Builder / Developer', 'Consultant', 'Other'].map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Business Address</label>
            <input value={form.business_address} onChange={(e) => setForm({ ...form, business_address: e.target.value })} className="input" placeholder="Registered business address" />
          </div>
        </div>
        <button disabled={busy} type="submit" className="btn-primary text-sm disabled:opacity-60">
          {busy ? 'Saving…' : row ? 'Update Details' : 'Submit for Verification'}
        </button>
        <p className="text-xs text-charcoal/50">
          Submitting your GST details lets us unlock business pricing and credit terms after verification.
        </p>
      </form>
    </div>
  );
}

// ---------- Dashboard tab ----------

function DashboardTab({ wishCount }: { wishCount: number }) {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const stats = [
    { label: t('account.orders'), value: '—', icon: ShoppingBag },
    { label: t('account.quotations'), value: '—', icon: FileText },
    { label: t('nav.wishlist'), value: String(wishCount), icon: Heart },
    { label: 'Pending Returns', value: '0', icon: RefreshCw },
  ];
  return (
    <div>
      <h2 className="font-heading font-semibold text-lg mb-1">
        {t('account.welcome')}{profile?.full_name ? `, ${profile.full_name}` : ''}
      </h2>
      <p className="text-sm text-charcoal/50 mb-4">{profile?.email}</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {stats.map((s, i) => (
          <div key={i} className="bg-surface rounded-lg p-4 text-center">
            <s.icon className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="font-heading font-bold text-xl text-charcoal">{s.value}</p>
            <p className="text-xs text-charcoal/50">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <div className="bg-surface rounded-lg p-4">
          <p className="text-charcoal/50 text-xs mb-1">Mobile</p>
          <p className="font-medium">{profile?.mobile || 'Not added yet'}</p>
        </div>
        <div className="bg-surface rounded-lg p-4">
          <p className="text-charcoal/50 text-xs mb-1">Member since</p>
          <p className="font-medium">
            {profile?.created_at ? new Date(profile.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
          </p>
        </div>
      </div>
    </div>
  );
}

function MyQuotationsTab({ onCount }: { onCount?: (n: number) => void }) {
  const { t } = useTranslation();
  const [rows, setRows] = useState<MyQuotationRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchMyQuotations();
        setRows(data);
        onCount?.(data.length);
      } catch {
        setError('Could not load your quotations.');
        setRows([]);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (rows === null) return <LoadingSpinner label="Loading quotations…" />;
  if (error) return <div className="rounded-lg bg-error/10 text-error text-sm p-3">{error}</div>;

  if (rows.length === 0) {
    return (
      <div>
        <h2 className="font-heading font-semibold text-lg mb-4">{t('account.quotations')}</h2>
        <div className="text-center py-6">
          <FileText className="h-12 w-12 text-charcoal/20 mx-auto mb-3" />
          <p className="text-sm text-charcoal/50 mb-4">No quotations yet.</p>
          <Link to="/quote" className="btn-primary text-sm">Request a Quote</Link>
        </div>
      </div>
    );
  }

  const statusBadge: Record<string, string> = {
    submitted: 'bg-charcoal/10 text-charcoal/60',
    under_review: 'bg-warning/10 text-warning',
    quoted: 'bg-primary/10 text-primary',
    accepted: 'bg-success/10 text-success',
    rejected: 'bg-error/10 text-error',
    revision_requested: 'bg-warning/10 text-warning',
    converted: 'bg-success/10 text-success',
  };

  return (
    <div>
      <h2 className="font-heading font-semibold text-lg mb-4">{t('account.quotations')}</h2>
      <div className="space-y-3">
        {rows.map((q) => (
          <Link
            key={q.id}
            to={`/quotation-status?ref=${encodeURIComponent(q.reference_no)}`}
            className="flex items-center justify-between gap-3 p-3 bg-surface rounded-lg text-sm hover:bg-primary/5 transition-colors"
          >
            <div>
              <p className="font-semibold text-charcoal">{q.reference_no}</p>
              <p className="text-xs text-charcoal/50">
                {new Date(q.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                {q.project_name ? ` · ${q.project_name}` : ''}
              </p>
            </div>
            <span className={`badge ${statusBadge[q.status] ?? 'bg-charcoal/10 text-charcoal/60'}`}>{q.status.replace(/_/g, ' ')}</span>
            <p className="font-semibold text-charcoal">{formatPrice(q.total)}</p>
          </Link>
        ))}
      </div>
      <p className="text-xs text-charcoal/40 mt-3">Open a quotation to accept, reject, or request a revision.</p>
    </div>
  );
}

// ---------- Page ----------

export default function AccountPage() {
  const { t } = useTranslation();
  const { user, profile, loading, signOut, updatePassword } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const location = useLocation();
  const wishCount = useWishlistStore((s) => s.items.length);
  useWishlistSync(user?.id);

  // Arriving from a password-reset email link: show the set-new-password form.
  const fromReset = new URLSearchParams(location.search).get('reset') === 'true';

  if (loading) return <LoadingSpinner fullPage />;
  if (!user && fromReset) return <SetNewPassword onSubmit={updatePassword} />;
  if (!user) return <AuthForms />;

  const tabs: { key: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'dashboard', label: t('account.dashboard'), icon: User },
    { key: 'orders', label: t('account.orders'), icon: ShoppingBag },
    { key: 'quotations', label: t('account.quotations'), icon: FileText },
    { key: 'wishlist', label: t('nav.wishlist'), icon: Heart },
    { key: 'addresses', label: t('account.addresses'), icon: MapPin },
    { key: 'business', label: t('account.businessDetails'), icon: Building2 },
    { key: 'invoices', label: t('account.invoices'), icon: Receipt },
    { key: 'returns', label: t('account.returns'), icon: RefreshCw },
  ];

  return (
    <>
      <SEO title={`${t('nav.account')} | JMC`} description="Your JMC account dashboard." />
      <div className="container-page pt-4">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('nav.account') }]} />
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-heading font-bold text-2xl text-charcoal">{t('nav.account')}</h1>
          <button onClick={() => void signOut()} className="btn-ghost text-sm"><LogOut className="h-4 w-4" /> {t('account.logout')}</button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <nav className="card p-2 space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab.key ? 'bg-primary text-white' : 'text-charcoal/70 hover:bg-surface'
                  }`}
                >
                  <tab.icon className="h-4 w-4" /> {tab.label}
                </button>
              ))}
            </nav>
          </aside>

          {/* Content */}
          <div className="lg:col-span-3">
            <div className="card p-6">
              {activeTab === 'dashboard' && <DashboardTab wishCount={wishCount} />}
              {activeTab === 'orders' && (
                <div>
                  <h2 className="font-heading font-semibold text-lg mb-4">{t('account.orders')}</h2>
                  <div className="text-center py-6">
                    <Package className="h-12 w-12 text-charcoal/20 mx-auto mb-3" />
                    <p className="text-sm text-charcoal/50">No orders yet. Orders placed at checkout will appear here.</p>
                  </div>
                </div>
              )}
              {activeTab === 'quotations' && <MyQuotationsTab />}
              {activeTab === 'wishlist' && (
                <div className="text-center py-8">
                  <Heart className="h-12 w-12 text-charcoal/20 mx-auto mb-3" />
                  <p className="text-charcoal/50 mb-4">
                    {wishCount > 0 ? `${wishCount} saved product${wishCount === 1 ? '' : 's'}` : t('common.emptyWishlist')}
                  </p>
                  <Link to="/wishlist" className="btn-primary">View Wishlist</Link>
                </div>
              )}
              {activeTab === 'addresses' && <AddressesTab />}
              {activeTab === 'business' && <BusinessTab />}
              {activeTab === 'invoices' && (
                <div>
                  <h2 className="font-heading font-semibold text-lg mb-4">{t('account.invoices')}</h2>
                  <div className="text-center py-6">
                    <Receipt className="h-12 w-12 text-charcoal/20 mx-auto mb-3" />
                    <p className="text-sm text-charcoal/50">No invoices yet. Invoices appear after your first order.</p>
                  </div>
                </div>
              )}
              {activeTab === 'returns' && (
                <div>
                  <h2 className="font-heading font-semibold text-lg mb-4">{t('account.returns')}</h2>
                  <div className="text-center py-6">
                    <Package className="h-12 w-12 text-charcoal/20 mx-auto mb-3" />
                    <p className="text-sm text-charcoal/50">No active return requests.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
