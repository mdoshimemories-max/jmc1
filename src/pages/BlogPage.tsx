import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, ArrowLeft, User, Tag } from 'lucide-react';
import SEO from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';
import LoadingSpinner from '@/components/LoadingSpinner';
import DataErrorState from '@/components/DataErrorState';
import { fetchBlogPosts } from '@/data/content';
import { useAsyncData } from '@/lib/useAsyncData';

export function BlogListPage() {
  const { t } = useTranslation();
  const postsState = useAsyncData(() => fetchBlogPosts(), []);
  const blogPosts = postsState.data ?? [];

  return (
    <>
      <SEO title={`${t('nav.blog')} | JMC`} description="Tips, guides and insights on plumbing and sanitary ware." />
      <div className="container-page pt-4">
        <Breadcrumbs crumbs={[{ label: t('nav.home'), to: '/' }, { label: t('nav.blog') }]} />
        <h1 className="font-heading font-bold text-3xl text-charcoal mb-2">{t('nav.blog')} & Tips</h1>
        <p className="text-charcoal/60 mb-8">Guides, tips and insights on plumbing, pipes and sanitary ware.</p>

        {postsState.loading ? (
          <LoadingSpinner label="Loading articles…" />
        ) : postsState.error ? (
          <DataErrorState message={postsState.error} onRetry={postsState.reload} />
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogPosts.map((post) => (
            <Link key={post.id} to={`/blog/${post.slug}`} className="card overflow-hidden group hover:shadow-card-hover transition-all">
              <img src={post.image} alt={post.title} loading="lazy" className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="p-5">
                <div className="flex items-center gap-2 text-xs text-charcoal/40 mb-2">
                  <Calendar className="h-3 w-3" /> {new Date(post.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </div>
                <h3 className="font-heading font-semibold text-lg text-charcoal group-hover:text-primary transition-colors mb-2 line-clamp-2">{post.title}</h3>
                <p className="text-sm text-charcoal/60 line-clamp-3 mb-3">{post.excerpt}</p>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {post.tags.slice(0, 2).map((tag) => (
                    <span key={tag} className="badge bg-primary/10 text-primary"><Tag className="h-2.5 w-2.5" /> {tag}</span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
        )}
      </div>
    </>
  );
}

export function BlogArticlePage() {
  const { slug } = useParams();
  const postsState = useAsyncData(() => fetchBlogPosts(), []);
  const post = (postsState.data ?? []).find((p) => p.slug === slug);

  if (postsState.loading) {
    return <LoadingSpinner fullPage label="Loading article…" />;
  }

  if (postsState.error) {
    return (
      <div className="container-page py-16">
        <DataErrorState message={postsState.error} onRetry={postsState.reload} />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="font-heading font-bold text-2xl mb-4">Article not found</h1>
        <Link to="/blog" className="btn-primary">Back to Blog</Link>
      </div>
    );
  }

  return (
    <>
      <SEO title={`${post.title} | JMC`} description={post.excerpt} />
      <div className="container-page pt-4 max-w-3xl">
        <Breadcrumbs crumbs={[{ label: 'Home', to: '/' }, { label: 'Blog', to: '/blog' }, { label: post.title }]} />
        <Link to="/blog" className="inline-flex items-center gap-1 text-sm text-primary hover:text-primary-dark mb-4">
          <ArrowLeft className="h-4 w-4" /> Back to Blog
        </Link>
        <img src={post.image} alt={post.title} className="w-full h-64 object-cover rounded-xl mb-6" />
        <div className="flex items-center gap-3 text-sm text-charcoal/50 mb-4">
          <span className="flex items-center gap-1"><Calendar className="h-4 w-4" /> {new Date(post.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          <span className="flex items-center gap-1"><User className="h-4 w-4" /> {post.author}</span>
        </div>
        <h1 className="font-heading font-bold text-3xl text-charcoal mb-4">{post.title}</h1>
        <div className="prose prose-sm max-w-none">
          {post.content.split('\n\n').map((para, i) => (
            <p key={i} className="text-charcoal/75 leading-relaxed mb-4">{para}</p>
          ))}
        </div>
        <div className="flex items-center gap-2 mt-8 pt-6 border-t border-charcoal/10">
          {post.tags.map((tag) => (
            <span key={tag} className="badge bg-primary/10 text-primary">{tag}</span>
          ))}
        </div>
      </div>
    </>
  );
}
