import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MapPin, ArrowRight, FileText } from 'lucide-react';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';
import LoadingSpinner from '@/components/LoadingSpinner';
import DataErrorState from '@/components/DataErrorState';
import { fetchProjects } from '@/data/content';
import { useAsyncData } from '@/lib/useAsyncData';

export default function ProjectsPage() {
  const { t } = useTranslation();
  const projectsState = useAsyncData(() => fetchProjects(), []);
  const projects = projectsState.data ?? [];

  return (
    <>
      <SEO title={`${t('nav.projects')} | JMC`} description="Projects and gallery showcasing JMC supply across Gujarat." />
      <div className="container-page pt-4">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('nav.projects') }]} />
        <h1 className="font-heading font-bold text-3xl text-charcoal mb-2">{t('nav.projects')}</h1>
        <p className="text-charcoal/60 mb-8">A selection of projects we've supplied across Gujarat.</p>

        {projectsState.loading ? (
          <LoadingSpinner label="Loading projects…" />
        ) : projectsState.error ? (
          <DataErrorState message={projectsState.error} onRetry={projectsState.reload} />
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((proj) => (
            <div key={proj.id} className="card overflow-hidden group hover:shadow-card-hover transition-all">
              <img src={proj.image} alt={proj.title} loading="lazy" className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="badge bg-primary/10 text-primary">{proj.category}</span>
                  <span className="text-xs text-charcoal/40">{proj.year}</span>
                </div>
                <h3 className="font-heading font-semibold text-lg text-charcoal mb-1">{proj.title}</h3>
                <p className="text-xs text-charcoal/50 flex items-center gap-1 mb-3"><MapPin className="h-3 w-3" /> {proj.location}</p>
                <p className="text-sm text-charcoal/60 mb-3 line-clamp-2">{proj.description}</p>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {proj.productsUsed.slice(0, 3).map((p, i) => (
                    <span key={i} className="badge bg-surface text-charcoal/60">{p}</span>
                  ))}
                  {proj.productsUsed.length > 3 && <span className="badge bg-surface text-charcoal/40">+{proj.productsUsed.length - 3}</span>}
                </div>
                <Link to="/quote" className="btn-outline w-full text-sm">
                  <FileText className="h-4 w-4" /> {t('common.requestQuote')} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    </>
  );
}
