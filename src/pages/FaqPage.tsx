import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';

const faqs = [
  { q: 'Do you deliver across Gujarat?', a: 'Yes, we deliver to all districts in Gujarat from our 7 branches. Use the pincode checker on the Showrooms page to confirm serviceability and delivery charges.' },
  { q: 'Can I get a bulk or project quote?', a: 'Absolutely. Use the Request Quote page to submit your requirements with quantities. You can also upload a BOQ file. We respond within 24 hours with pricing.' },
  { q: 'What is the minimum order quantity (MOQ)?', a: 'MOQ varies by product. Each product page lists its MOQ. For pipes, the MOQ is typically one full length (3-6 metres). For fittings, it may be 5-20 pieces.' },
  { q: 'Are your products genuine and certified?', a: 'Yes. We only stock genuine products from leading brands (Supreme, Finolex, Astral, Jaquar, Hindware, etc.) with ISI and ISO certifications where applicable.' },
  { q: 'Do you offer credit terms?', a: 'Credit terms are available for approved dealers and contractors. Apply through the Dealer Inquiry page. Once approved, you get wholesale pricing and credit facilities.' },
  { q: 'Can I return a product?', a: 'Returns are accepted within 7 days for unused, unopened products in original packaging. See our Return & Refund policy for details.' },
  { q: 'Do you provide installation support?', a: 'We supply products and can recommend plumbers and contractors in your area. Installation guides are available on each product page and in the Resources section.' },
  { q: 'What are your warranty terms?', a: 'Warranty periods vary by product and brand — from 2 years for tools to 15 years for premium faucets. Each product page lists its specific warranty.' },
  { q: 'How can I track my quotation?', a: 'Use the Quotation Status page and enter your reference number (e.g., JMC-Q123456) to see the current status and timeline.' },
  { q: 'Do you have a showroom I can visit?', a: 'Yes, we have 7 showrooms across Gujarat — Ahmedabad, Surat, Vadodara, Rajkot, Gandhinagar, Bhavnagar and Jamnagar. Visit the Showrooms page for addresses and hours.' },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="card overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 p-4 text-left"
        aria-expanded={open}
      >
        <span className="font-heading font-semibold text-sm text-charcoal">{q}</span>
        <ChevronDown className={`h-5 w-5 text-charcoal/40 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="px-4 pb-4 text-sm text-charcoal/60 leading-relaxed animate-slide-up">{a}</div>}
    </div>
  );
}

export default function FaqPage() {
  const { t } = useTranslation();
  return (
    <>
      <SEO title={`${t('nav.faq')} | JMC`} description="Frequently asked questions about JMC products and services." />
      <div className="container-page pt-4">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('nav.faq') }]} />
        <h1 className="font-heading font-bold text-3xl text-charcoal mb-2 text-center">{t('nav.faq')}</h1>
        <p className="text-charcoal/60 text-center mb-8">Answers to common questions about our products and services.</p>

        <div className="max-w-3xl mx-auto space-y-3">
          {faqs.map((faq, i) => <FaqItem key={i} q={faq.q} a={faq.a} />)}
        </div>
      </div>
    </>
  );
}
