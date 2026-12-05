import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Home as HomeIcon, Search } from 'lucide-react';
import SEO from '@/components/SEO';

export default function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <>
      <SEO title="Page Not Found | JMC" />
      <div className="container-page py-20 text-center">
        <div className="relative inline-block mb-6">
          <p className="font-heading font-extrabold text-8xl sm:text-9xl text-primary/20">404</p>
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="font-heading font-extrabold text-4xl sm:text-5xl text-charcoal">404</p>
          </div>
        </div>
        <h1 className="font-heading font-bold text-2xl text-charcoal mb-3">Page Not Found</h1>
        <p className="text-charcoal/60 max-w-md mx-auto mb-8">
          The page you're looking for doesn't exist or has been moved. Let's get you back on track.
        </p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link to="/" className="btn-primary"><HomeIcon className="h-4 w-4" /> {t('nav.home')}</Link>
          <Link to="/products" className="btn-outline"><Search className="h-4 w-4" /> {t('common.browseProducts')}</Link>
        </div>
      </div>
    </>
  );
}
