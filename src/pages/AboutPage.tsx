import { useTranslation } from 'react-i18next';
import { Award, Building2, Truck, Users, MapPin, Phone, Mail, Target, Eye } from 'lucide-react';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';
import WaveDivider from '@/components/WaveDivider';
import LoadingSpinner from '@/components/LoadingSpinner';
import { siteConfig } from '@/config/site';
import { fetchCertifications, fetchBranches } from '@/data/content';
import { useAsyncData } from '@/lib/useAsyncData';

export default function AboutPage() {
  const { t } = useTranslation();
  const certsState = useAsyncData(() => fetchCertifications(), []);
  const branchesState = useAsyncData(() => fetchBranches(), []);
  const certifications = certsState.data ?? [];
  const branches = branchesState.data ?? [];
  return (
    <>
      <SEO title={`${t('nav.about')} | JMC`} description="About JMC — pipes, fittings, valves and sanitary ware supplier in Gujarat." />
      <div className="container-page pt-4">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('nav.about') }]} />
      </div>

      {/* Hero */}
      <section className="bg-charcoal text-white py-16 mt-4 relative overflow-hidden">
        <div className="container-page relative text-center">
          <h1 className="font-heading font-bold text-3xl sm:text-4xl mb-4">About JMC</h1>
          <p className="text-lg text-white/70 max-w-2xl mx-auto">{siteConfig.tagline}</p>
        </div>
        <WaveDivider color="#F5F7FA" />
      </section>

      {/* Story */}
      <section className="container-page py-12 max-w-3xl">
        <h2 className="font-heading font-bold text-2xl text-charcoal mb-4">Our Story</h2>
        <div className="space-y-4 text-charcoal/70 leading-relaxed">
          <p>Founded in 1999, JMC has grown from a single shop in Ahmedabad to one of Gujarat's most trusted suppliers of pipes, fittings, valves and sanitary ware. For over 25 years, we've served contractors, builders, architects and homeowners across the state.</p>
          <p>We stock genuine products from India's leading brands — Supreme, Finolex, Astral, Prince, Jindal, Jaquar, Hindware, Cera, Parryware and Sintex — at competitive wholesale and retail prices. Our 7 branches ensure fast delivery and easy access across Gujarat.</p>
          <p>Whether you're building a single bathroom or supplying a 200-unit township, our team is here to help with product selection, bulk pricing and project quotes.</p>
        </div>
      </section>

      {/* Mission / Vision */}
      <section className="bg-surface py-12">
        <div className="container-page grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl">
          <div className="card p-6">
            <Target className="h-8 w-8 text-primary mb-3" />
            <h3 className="font-heading font-semibold text-lg mb-2">Our Mission</h3>
            <p className="text-sm text-charcoal/60">To be Gujarat's most reliable and accessible supplier of plumbing and sanitary products, delivering quality and value to every customer — from individual homeowners to large contractors.</p>
          </div>
          <div className="card p-6">
            <Eye className="h-8 w-8 text-primary mb-3" />
            <h3 className="font-heading font-semibold text-lg mb-2">Our Vision</h3>
            <p className="text-sm text-charcoal/60">To build lasting partnerships with dealers, contractors and builders across India by consistently delivering genuine products, fair pricing and dependable service.</p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="container-page py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Award, value: '25+', label: t('home.yearsService') },
            { icon: Building2, value: '500+', label: t('home.projectsDelivered') },
            { icon: Truck, value: '2000+', label: t('home.productsInStock') },
            { icon: Users, value: '10,000+', label: 'Happy Customers' },
          ].map((s, i) => (
            <div key={i} className="card p-5 text-center">
              <s.icon className="h-8 w-8 text-primary mx-auto mb-2" />
              <p className="font-heading font-bold text-2xl">{s.value}</p>
              <p className="text-xs text-charcoal/60 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Certifications */}
      <section className="bg-surface py-12">
        <div className="container-page">
          <h2 className="font-heading font-bold text-2xl text-charcoal mb-6 text-center">{t('common.certifications')}</h2>
          {certsState.loading ? (
            <LoadingSpinner label="Loading…" />
          ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {certifications.map((c) => (
              <div key={c.id} className="card p-5 text-center">
                <p className="font-heading font-semibold text-sm text-charcoal">{c.name}</p>
                <p className="text-xs text-charcoal/50 mt-1">{c.issuer}</p>
              </div>
            ))}
          </div>
          )}
        </div>
      </section>

      {/* Branches */}
      <section className="container-page py-12">
        <h2 className="font-heading font-bold text-2xl text-charcoal mb-6">{t('footer.branches')}</h2>
        {branchesState.loading ? (
          <LoadingSpinner label="Loading branches…" />
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {branches.map((b) => (
            <div key={b.id} className="card p-5">
              <h3 className="font-heading font-semibold text-charcoal mb-2">{b.name}</h3>
              <p className="text-sm text-charcoal/60 flex items-start gap-2 mb-1"><MapPin className="h-4 w-4 text-primary mt-0.5 shrink-0" /> {b.address}</p>
              <p className="text-sm text-charcoal/60 flex items-center gap-2"><Phone className="h-4 w-4 text-primary" /> {b.phone}</p>
            </div>
          ))}
        </div>
        )}
      </section>
    </>
  );
}
