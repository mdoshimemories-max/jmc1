import { useTranslation } from 'react-i18next';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';

interface PolicyPageProps {
  title: string;
  slug: string;
  sections: { heading: string; body: string }[];
}

export function PolicyPage({ title, slug, sections }: PolicyPageProps) {
  const { t } = useTranslation();
  return (
    <>
      <SEO title={`${title} | JMC`} description={`${title} for JMC.`} />
      <div className="container-page pt-4 max-w-3xl">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: title }]} />
        <h1 className="font-heading font-bold text-3xl text-charcoal mb-2">{title}</h1>
        <p className="text-xs text-charcoal/40 mb-8">Last updated: November 2024</p>

        <div className="space-y-6">
          {sections.map((s, i) => (
            <div key={i}>
              <h2 className="font-heading font-semibold text-lg text-charcoal mb-2">{s.heading}</h2>
              <p className="text-sm text-charcoal/70 leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 p-4 bg-surface rounded-lg text-sm text-charcoal/50">
          <p>This is placeholder policy text. Please replace with your actual {title.toLowerCase()} before going live.</p>
        </div>
      </div>
    </>
  );
}

export function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy Policy"
      slug="privacy"
      sections={[
        { heading: 'Information We Collect', body: 'We collect information you provide when you request a quote, place an order, or contact us — including your name, phone number, email, delivery address and GSTIN. We also collect browsing data via standard cookies.' },
        { heading: 'How We Use Your Information', body: 'Your information is used to process quotes and orders, communicate with you about your enquiries, improve our services, and send occasional offers (only if you opt in).' },
        { heading: 'Data Security', body: 'We take reasonable measures to protect your personal data. We do not sell or share your information with third parties except as required for order fulfillment (e.g., delivery partners).' },
        { heading: 'Your Rights', body: 'You may request access to, correction of, or deletion of your personal data at any time by contacting us at the email listed on our Contact page.' },
        { heading: 'Cookies', body: 'We use cookies to remember your language preference and shopping cart. You can disable cookies in your browser settings.' },
      ]}
    />
  );
}

export function TermsPage() {
  return (
    <PolicyPage
      title="Terms & Conditions"
      slug="terms"
      sections={[
        { heading: 'Acceptance of Terms', body: 'By using this website, you agree to these terms and conditions. If you do not agree, please discontinue use of the site.' },
        { heading: 'Product Information', body: 'We strive to keep product details, pricing and availability accurate. However, errors may occur. We reserve the right to correct errors and update information at any time.' },
        { heading: 'Quotes & Orders', body: 'Quotes are valid for 30 days unless otherwise stated. Orders are confirmed upon acceptance of the quote and payment terms. Bulk pricing is subject to stock availability.' },
        { heading: 'Pricing', body: 'Prices listed are indicative and may vary based on quantity, delivery location and current market rates. Final pricing is confirmed in your quotation.' },
        { heading: 'Governing Law', body: 'These terms are governed by the laws of India. Any disputes shall be subject to the jurisdiction of courts in Ahmedabad, Gujarat.' },
      ]}
    />
  );
}

export function ShippingPage() {
  return (
    <PolicyPage
      title="Shipping & Delivery"
      slug="shipping"
      sections={[
        { heading: 'Delivery Areas', body: 'We deliver across Gujarat from our 7 branches. Use the pincode checker on the Showrooms page to confirm serviceability to your location.' },
        { heading: 'Delivery Charges', body: 'Delivery charges are calculated based on distance, weight and volume. Charges are shown at quote confirmation. Orders above ₹50,000 within Ahmedabad qualify for free delivery.' },
        { heading: 'Delivery Time', body: 'Standard delivery within Gujarat is 1-3 business days. Made-to-order items may take 7-14 days. You will be informed of the expected timeline in your quotation.' },
        { heading: 'Store Pickup', body: 'You can choose to pick up your order from any of our branches at no additional cost. Select store pickup during checkout or quote confirmation.' },
        { heading: 'Bulk Orders', body: 'For bulk and project orders, delivery is coordinated with your project schedule. Our team will arrange suitable transport for large quantities.' },
      ]}
    />
  );
}

export function ReturnsPage() {
  return (
    <PolicyPage
      title="Return & Refund"
      slug="returns"
      sections={[
        { heading: 'Return Window', body: 'Returns are accepted within 7 days of delivery for unused, unopened products in their original packaging.' },
        { heading: 'Non-Returnable Items', body: 'Solvent cement, sealants, adhesive tapes, cut-to-length pipes, and products marked as made-to-order are non-returnable.' },
        { heading: 'How to Initiate a Return', body: 'Contact us via the Contact page or WhatsApp with your order number and reason for return. We will arrange pickup or guide you to the nearest branch.' },
        { heading: 'Refunds', body: 'Approved refunds are processed within 7-10 business days to the original payment method. For credit accounts, adjustments are made to your account.' },
        { heading: 'Damaged or Wrong Items', body: 'If you receive damaged or incorrect products, notify us within 48 hours with photos. We will arrange replacement or refund at no cost to you.' },
      ]}
    />
  );
}

export function WarrantyPage() {
  return (
    <PolicyPage
      title="Warranty"
      slug="warranty"
      sections={[
        { heading: 'Manufacturer Warranty', body: 'Most products carry manufacturer warranties ranging from 2 to 15 years. The specific warranty period is listed on each product page.' },
        { heading: 'Warranty Coverage', body: 'Warranties cover manufacturing defects under normal use. They do not cover damage from improper installation, misuse, or normal wear and tear.' },
        { heading: 'How to Claim', body: 'To claim warranty, contact us with your invoice and product details. We will facilitate the claim with the manufacturer on your behalf.' },
        { heading: 'Replacement vs Repair', body: 'Depending on the product and defect, the manufacturer may repair, replace, or refund the product at their discretion.' },
        { heading: 'Extended Warranty', body: 'Some premium brands offer extended warranties. Check the product page or ask our team for details.' },
      ]}
    />
  );
}
