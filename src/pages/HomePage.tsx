import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Cylinder, GitMerge, CircleDot, Bath, ShowerHead, Wrench,
  Search, FileText, MapPin, Award, Building2, Truck, Users, Quote as QuoteIcon, ArrowRight, CheckCircle2,
} from 'lucide-react';
import SEO from '@/components/SEO';
import WaveDivider from '@/components/WaveDivider';
import SectionHeading from '@/components/SectionHeading';
import ProductCard from '@/components/ProductCard';
import StarRating from '@/components/StarRating';
import LoadingSpinner from '@/components/LoadingSpinner';
import DataErrorState from '@/components/DataErrorState';
import { fetchCategories, fetchBrands } from '@/data/catalog';
import { getFeaturedProducts, getNewArrivals, getBestSellers } from '@/data/products';
import { fetchProjects, fetchTestimonials, fetchCertifications } from '@/data/content';
import { useAsyncData } from '@/lib/useAsyncData';
import { siteConfig } from '@/config/site';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Cylinder, GitMerge, CircleDot, Bath, ShowerHead, Wrench,
};

export default function HomePage() {
  const { t } = useTranslation();
  const featuredState = useAsyncData(() => getFeaturedProducts(), []);
  const newArrivalsState = useAsyncData(() => getNewArrivals(), []);
  const bestSellersState = useAsyncData(() => getBestSellers(), []);
  const categoriesState = useAsyncData(() => fetchCategories(), []);
  const brandsState = useAsyncData(() => fetchBrands(), []);
  const projectsState = useAsyncData(() => fetchProjects(), []);
  const testimonialsState = useAsyncData(() => fetchTestimonials(), []);
  const certificationsState = useAsyncData(() => fetchCertifications(), []);

  const featured = featuredState.data ?? [];
  const newArrivals = newArrivalsState.data ?? [];
  const bestSellers = bestSellersState.data ?? [];
  const categories = categoriesState.data ?? [];
  const brands = brandsState.data ?? [];
  const projects = projectsState.data ?? [];
  const testimonials = testimonialsState.data ?? [];
  const certifications = certificationsState.data ?? [];

  const anyLoading =
    featuredState.loading || newArrivalsState.loading || bestSellersState.loading ||
    categoriesState.loading || projectsState.loading;
  const anyError =
    featuredState.error || newArrivalsState.error || bestSellersState.error ||
    categoriesState.error || projectsState.error ||
    testimonialsState.error || certificationsState.error;

  return (
    <>
      <SEO title="JMC | Pipes, Fittings, Valves & Sanitary Ware" description="Wholesale & retail supplier of pipes, fittings, valves and sanitary ware across Gujarat, India." />

      {anyLoading ? (
        <LoadingSpinner fullPage label="Loading…" />
      ) : anyError ? (
        <DataErrorState message={anyError} onRetry={() => window.location.reload()} />
      ) : (
      <>
      {/* Hero */}
      <section className="relative bg-charcoal text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <svg viewBox="0 0 1200 500" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <path d="M0 300 Q300 250 600 300 T1200 300 L1200 500 L0 500 Z" fill="#3AA0DC" />
            <path d="M0 350 Q300 300 600 350 T1200 350 L1200 500 L0 500 Z" fill="#3AA0DC" opacity="0.5" />
          </svg>
        </div>
        <div className="container-page relative py-16 sm:py-24 text-center">
          <h1 className="font-heading font-extrabold text-3xl sm:text-5xl lg:text-6xl mb-4 leading-tight">
            {t('home.heroTitle')}
          </h1>
          <p className="text-lg sm:text-xl text-white/70 max-w-2xl mx-auto mb-8">
            {t('home.heroSubtitle')}
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Link to="/quote" className="btn-primary px-6 py-3 text-base">
              <FileText className="h-5 w-5" /> {t('common.requestQuoteCta')}
            </Link>
            <Link to="/products" className="btn-outline px-6 py-3 text-base bg-white/10 border-white/20 text-white hover:bg-white hover:text-charcoal">
              {t('common.shopNow')}
            </Link>
          </div>
        </div>
        <WaveDivider color="#F5F7FA" />
      </section>

      {/* Trust stats */}
      <section className="bg-surface py-10">
        <div className="container-page grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Award, value: '25+', label: t('home.yearsService') },
            { icon: Building2, value: '500+', label: t('home.projectsDelivered') },
            { icon: Wrench, value: '2000+', label: t('home.productsInStock') },
            { icon: MapPin, value: '7', label: t('home.branches') },
          ].map((stat, i) => (
            <div key={i} className="card p-5 text-center">
              <stat.icon className="h-8 w-8 text-primary mx-auto mb-2" />
              <p className="font-heading font-bold text-2xl text-charcoal">{stat.value}</p>
              <p className="text-xs text-charcoal/60 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-12">
        <SectionHeading title={t('home.shopByCategory')} linkTo="/products" linkLabel={t('common.viewAll')} />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => {
            const Icon = iconMap[cat.icon] || Cylinder;
            return (
              <Link
                key={cat.slug}
                to={`/products/${cat.slug}`}
                className="card p-5 text-center group hover:shadow-card-hover hover:border-primary/30 transition-all"
              >
                <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors mb-3">
                  <Icon className="h-7 w-7" />
                </div>
                <h3 className="font-heading font-semibold text-sm text-charcoal group-hover:text-primary transition-colors">
                  {t(`categories.${cat.slug}`)}
                </h3>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured products */}
      <section className="container-page py-12">
        <SectionHeading title={t('common.featured')} linkTo="/products" linkLabel={t('common.viewAll')} />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {featured.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* Bulk / Project Quote banner */}
      <section className="container-page py-6">
        <div className="rounded-xl2 bg-gradient-to-r from-primary to-primary-dark p-8 sm:p-12 text-white text-center relative overflow-hidden">
          <div className="absolute right-0 top-0 opacity-10">
            <Building2 className="h-48 w-48" />
          </div>
          <div className="relative">
            <h2 className="font-heading font-bold text-2xl sm:text-3xl mb-3">{t('common.bulkQuote')}</h2>
            <p className="text-white/80 max-w-xl mx-auto mb-5">
              Contractors, builders and dealers — get bulk pricing and project quotes within 24 hours.
            </p>
            <Link to="/quote" className="btn bg-white text-primary hover:bg-surface px-6 py-3">
              <FileText className="h-5 w-5" /> {t('common.requestQuoteCta')}
            </Link>
          </div>
        </div>
      </section>

      {/* New arrivals */}
      <section className="container-page py-12">
        <SectionHeading title={t('common.newArrivals')} linkTo="/products" linkLabel={t('common.viewAll')} />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {newArrivals.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* Best sellers */}
      <section className="container-page py-12">
        <SectionHeading title={t('common.bestSellers')} linkTo="/products" linkLabel={t('common.viewAll')} />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {bestSellers.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* Brand strip */}
      <section className="bg-white py-10 border-y border-charcoal/5">
        <div className="container-page">
          <SectionHeading title={t('common.brands')} />
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            {brands.map((b) => (
              <span key={b.slug} className="font-heading font-bold text-xl text-charcoal/30 hover:text-charcoal/60 transition-colors cursor-default">
                {b.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Showroom teaser */}
      <section className="container-page py-12">
        <div className="card p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left">
            <h2 className="font-heading font-bold text-2xl text-charcoal mb-2">{t('common.showroomLocator')}</h2>
            <p className="text-charcoal/60 mb-4">7 branches across Gujarat. Visit us or check delivery to your pincode.</p>
            <Link to="/showrooms" className="btn-primary">
              <MapPin className="h-4 w-4" /> {t('nav.showrooms')}
            </Link>
          </div>
          <div className="w-full sm:w-80 h-48 bg-surface rounded-xl flex items-center justify-center">
            <MapPin className="h-16 w-16 text-primary/30" />
          </div>
        </div>
      </section>

      {/* Projects */}
      <section className="bg-surface py-12">
        <div className="container-page">
          <SectionHeading title={t('nav.projects')} linkTo="/projects" linkLabel={t('common.viewAll')} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.slice(0, 3).map((proj) => (
              <Link key={proj.id} to="/projects" className="card overflow-hidden group hover:shadow-card-hover transition-all">
                <img src={proj.image} alt={proj.title} loading="lazy" className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="p-4">
                  <span className="badge bg-primary/10 text-primary mb-2">{proj.category}</span>
                  <h3 className="font-heading font-semibold text-charcoal mb-1">{proj.title}</h3>
                  <p className="text-xs text-charcoal/50 flex items-center gap-1"><MapPin className="h-3 w-3" /> {proj.location}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="container-page py-12">
        <SectionHeading title={t('common.testimonials')} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {testimonials.map((tm) => (
            <div key={tm.id} className="card p-5">
              <QuoteIcon className="h-8 w-8 text-primary/20 mb-3" />
              <p className="text-sm text-charcoal/70 mb-4 leading-relaxed">"{tm.quote}"</p>
              <StarRating rating={tm.rating} size="md" />
              <div className="mt-3 pt-3 border-t border-charcoal/5">
                <p className="font-semibold text-sm text-charcoal">{tm.name}</p>
                <p className="text-xs text-charcoal/50">{tm.role}, {tm.company}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Certifications */}
      <section className="bg-surface py-12">
        <div className="container-page">
          <SectionHeading title={t('common.certifications')} />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {certifications.map((cert) => (
              <div key={cert.id} className="card p-5 text-center">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-success/10 text-success mb-2">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <p className="font-heading font-semibold text-sm text-charcoal">{cert.name}</p>
                <p className="text-xs text-charcoal/50 mt-0.5">{cert.issuer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page py-12">
        <div className="card p-8 text-center bg-charcoal text-white">
          <h2 className="font-heading font-bold text-2xl mb-3">Ready to start your project?</h2>
          <p className="text-white/70 mb-5 max-w-lg mx-auto">Get a quote, find a showroom, or chat with us on WhatsApp.</p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Link to="/quote" className="btn-primary"><FileText className="h-4 w-4" /> {t('common.requestQuote')}</Link>
            <Link to="/contact" className="btn-outline bg-white/10 border-white/20 text-white hover:bg-white hover:text-charcoal">{t('nav.contact')}</Link>
          </div>
        </div>
      </section>
      </>
      )}
    </>
  );
}
