import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Phone, Mail, MapPin, Facebook, Instagram, Youtube, Clock } from 'lucide-react';
import Logo from './Logo';
import { siteConfig } from '@/config/site';
import { fetchBranches } from '@/data/content';
import { fetchBrands } from '@/data/catalog';
import { useAsyncData } from '@/lib/useAsyncData';

export default function Footer() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();
  const branchesState = useAsyncData(() => fetchBranches(), []);
  const brandsState = useAsyncData(() => fetchBrands(), []);
  const branches = branchesState.data ?? [];
  const brands = brandsState.data ?? [];

  return (
    <footer className="bg-charcoal text-white mt-16">
      {/* Main footer */}
      <div className="container-page py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company */}
          <div className="space-y-4">
            <Logo />
            <p className="text-sm text-white/70 leading-relaxed">{siteConfig.tagline}</p>
            <div className="flex items-start gap-2 text-sm text-white/70">
              <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
              <span>{siteConfig.address}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-white/70">
              <Phone className="h-4 w-4 text-primary" />
              <a href={`tel:${siteConfig.phone}`} className="hover:text-primary-light">{siteConfig.phone}</a>
            </div>
            <div className="flex items-center gap-2 text-sm text-white/70">
              <Mail className="h-4 w-4 text-primary" />
              <a href={`mailto:${siteConfig.email}`} className="hover:text-primary-light">{siteConfig.email}</a>
            </div>
            {/* Social */}
            <div className="flex items-center gap-3 pt-2">
              {siteConfig.social.facebook && (
                <a href={siteConfig.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="p-2 rounded-full bg-white/10 hover:bg-primary transition-colors">
                  <Facebook className="h-4 w-4" />
                </a>
              )}
              {siteConfig.social.instagram && (
                <a href={siteConfig.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="p-2 rounded-full bg-white/10 hover:bg-primary transition-colors">
                  <Instagram className="h-4 w-4" />
                </a>
              )}
              {siteConfig.social.youtube && (
                <a href={siteConfig.social.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="p-2 rounded-full bg-white/10 hover:bg-primary transition-colors">
                  <Youtube className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-heading font-semibold text-sm uppercase tracking-wider mb-4 text-primary">{t('footer.quickLinks')}</h3>
            <ul className="space-y-2 text-sm text-white/70">
              <li><Link to="/products" className="hover:text-primary-light">{t('nav.products')}</Link></li>
              <li><Link to="/quote" className="hover:text-primary-light">{t('nav.quote')}</Link></li>
              <li><Link to="/projects" className="hover:text-primary-light">{t('nav.projects')}</Link></li>
              <li><Link to="/showrooms" className="hover:text-primary-light">{t('nav.showrooms')}</Link></li>
              <li><Link to="/dealer-inquiry" className="hover:text-primary-light">{t('nav.dealerInquiry')}</Link></li>
              <li><Link to="/resources" className="hover:text-primary-light">{t('nav.resources')}</Link></li>
              <li><Link to="/blog" className="hover:text-primary-light">{t('nav.blog')}</Link></li>
              <li><Link to="/about" className="hover:text-primary-light">{t('nav.about')}</Link></li>
            </ul>
          </div>

          {/* Branches */}
          <div>
            <h3 className="font-heading font-semibold text-sm uppercase tracking-wider mb-4 text-primary">{t('footer.branches')}</h3>
            <ul className="space-y-2 text-sm text-white/70">
              {branches.slice(0, 6).map((b) => (
                <li key={b.id}>
                  <Link to="/showrooms" className="hover:text-primary-light">
                    {b.city} — {b.phone}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/showrooms" className="text-primary hover:text-primary-light font-medium">
                  {t('common.viewAll')} →
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies + brands */}
          <div>
            <h3 className="font-heading font-semibold text-sm uppercase tracking-wider mb-4 text-primary">{t('footer.policies')}</h3>
            <ul className="space-y-2 text-sm text-white/70 mb-6">
              <li><Link to="/privacy" className="hover:text-primary-light">{t('footer.privacy')}</Link></li>
              <li><Link to="/terms" className="hover:text-primary-light">{t('footer.terms')}</Link></li>
              <li><Link to="/shipping" className="hover:text-primary-light">{t('footer.shipping')}</Link></li>
              <li><Link to="/returns" className="hover:text-primary-light">{t('footer.returns')}</Link></li>
              <li><Link to="/warranty" className="hover:text-primary-light">{t('footer.warranty')}</Link></li>
            </ul>
            <h3 className="font-heading font-semibold text-sm uppercase tracking-wider mb-3 text-primary">Brands</h3>
            <div className="flex flex-wrap gap-2">
              {brands.slice(0, 8).map((b) => (
                <span key={b.slug} className="text-xs text-white/60 bg-white/5 rounded px-2 py-1">{b.name}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container-page py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/50">
          <p>© {year} {siteConfig.companyName}. {t('footer.rights')}</p>
          <div className="flex items-center gap-4">
            <Link to="/contact" className="hover:text-primary-light">{t('footer.contactUs')}</Link>
            <Link to="/faq" className="hover:text-primary-light">{t('nav.faq')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
