import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, Phone, MapPin, Send, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';
import { siteConfig, whatsappLink } from '@/config/site';
import { fetchBranches } from '@/data/content';
import { useFormGuard, submitEnquiry } from '@/data/leads';
import { useAsyncData } from '@/lib/useAsyncData';

export default function ContactPage() {
  const { t } = useTranslation();
  const branchesState = useAsyncData(() => fetchBranches(), []);
  const branches = branchesState.data ?? [];
  const [submitted, setSubmitted] = useState(false);
  const [refNo, setRefNo] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [honey, setHoney] = useState('');
  const formGuard = useFormGuard('contact');
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '', contactMethod: 'email' });

  const errors: Record<string, string> = {};
  if (!form.name) errors.name = 'Required';
  if (!form.subject) errors.subject = 'Required';
  if (!form.message) errors.message = 'Required';
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Invalid email';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.keys(errors).length) return;
    const blocked = formGuard.check(honey);
    if (blocked) {
      setSubmitError(blocked);
      return;
    }
    setBusy(true);
    setSubmitError(null);
    const { ref, error } = await submitEnquiry({
      source: 'contact',
      name: form.name,
      mobile: form.phone || undefined,
      email: form.email || undefined,
      subject: form.subject,
      message: form.message,
      preferred_contact: form.contactMethod,
    });
    setBusy(false);
    if (error || !ref) {
      setSubmitError(error ?? 'Could not send your message. Please try again or call us.');
      return;
    }
    formGuard.stamp();
    setRefNo(ref);
    setSubmitted(true);
    window.open(
      whatsappLink(`Hello ${siteConfig.companyName}, I sent an enquiry on your website. Reference number: ${ref}.`),
      '_blank',
    );
  };

  return (
    <>
      <SEO title={`${t('nav.contact')} | JMC`} description="Contact JMC for enquiries, quotes and support." />
      <div className="container-page pt-4">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('nav.contact') }]} />
        <h1 className="font-heading font-bold text-3xl text-charcoal mb-2 text-center">{t('footer.contactUs')}</h1>
        <p className="text-charcoal/60 text-center mb-8">We're here to help. Reach out any way you like.</p>
      </div>

      <div className="container-page pb-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contact info */}
        <div className="space-y-4">
          <div className="card p-5">
            <Phone className="h-6 w-6 text-primary mb-2" />
            <h3 className="font-heading font-semibold text-sm mb-1">Call Us</h3>
            <a href={`tel:${siteConfig.phone}`} className="text-sm text-charcoal/70 hover:text-primary">{siteConfig.phone}</a>
          </div>
          <div className="card p-5">
            <Mail className="h-6 w-6 text-primary mb-2" />
            <h3 className="font-heading font-semibold text-sm mb-1">Email</h3>
            <a href={`mailto:${siteConfig.email}`} className="text-sm text-charcoal/70 hover:text-primary">{siteConfig.email}</a>
          </div>
          <div className="card p-5">
            <MapPin className="h-6 w-6 text-primary mb-2" />
            <h3 className="font-heading font-semibold text-sm mb-1">Head Office</h3>
            <p className="text-sm text-charcoal/70">{siteConfig.address}</p>
          </div>
          <div className="card p-5">
            <Clock className="h-6 w-6 text-primary mb-2" />
            <h3 className="font-heading font-semibold text-sm mb-1">Hours</h3>
            <p className="text-sm text-charcoal/70">Mon–Sat: 9:00 AM – 7:00 PM</p>
          </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-2">
          {submitted ? (
            <div className="card p-8 text-center">
              <CheckCircle2 className="h-16 w-16 text-success mx-auto mb-4" />
              <h2 className="font-heading font-bold text-xl mb-2">Message Sent!</h2>
              <p className="text-sm text-charcoal/60">Thank you for reaching out. We'll respond within 24 hours.</p>
              <p className="text-sm text-charcoal/60 mt-3">Reference number: <span className="font-heading font-bold text-primary">{refNo}</span></p>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="card p-6 space-y-4">
              {submitError && (
                <div className="flex items-start gap-2 rounded-lg bg-error/10 text-error text-sm p-3">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" /> {submitError}
                </div>
              )}
              <input type="text" name="website_url" value={honey} onChange={(e) => setHoney(e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Name *</label>
                  <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  {errors.name && <p className="text-xs text-error mt-1">{errors.name}</p>}
                </div>
                <div>
                  <label className="label">Email</label>
                  <input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  {errors.email && <p className="text-xs text-error mt-1">{errors.email}</p>}
                </div>
                <div>
                  <label className="label">Phone</label>
                  <input className="input" maxLength={10} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div>
                  <label className="label">Subject *</label>
                  <input className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
                  {errors.subject && <p className="text-xs text-error mt-1">{errors.subject}</p>}
                </div>
              </div>
              <div>
                <label className="label">Preferred Contact Method</label>
                <select className="input" value={form.contactMethod} onChange={(e) => setForm({ ...form, contactMethod: e.target.value })}>
                  <option value="email">Email</option>
                  <option value="phone">Phone</option>
                  <option value="whatsapp">WhatsApp</option>
                </select>
              </div>
              <div>
                <label className="label">Message *</label>
                <textarea className="input min-h-28" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                {errors.message && <p className="text-xs text-error mt-1">{errors.message}</p>}
              </div>
              <button type="submit" disabled={busy} className="btn-primary disabled:opacity-60"><Send className="h-4 w-4" /> {busy ? 'Sending…' : 'Send Message'}</button>
            </form>
          )}

          {/* Branch details */}
          <div className="mt-6">
            <h3 className="font-heading font-semibold text-lg mb-3">Our Branches</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {branches.slice(0, 4).map((b) => (
                <div key={b.id} className="card p-4 text-sm">
                  <p className="font-semibold text-charcoal">{b.city}</p>
                  <p className="text-charcoal/60 text-xs mt-1">{b.address}</p>
                  <p className="text-primary text-xs mt-1">{b.phone}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
