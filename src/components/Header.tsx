import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, Phone, ShoppingCart, User, Menu, X, Heart, GitCompare, FileText, MapPin, Globe, ChevronDown } from 'lucide-react';
import Logo from './Logo';
import { siteConfig, whatsappLink } from '@/config/site';
import { fetchCategories } from '@/data/catalog';
import { getAutosuggestions } from '@/data/products';
import { useAsyncData } from '@/lib/useAsyncData';
import { useQuoteStore, useCartStore, useWishlistStore, useCompareStore } from '@/store';
import { changeLanguage } from '@/i18n';

export default function Header() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggest, setShowSuggest] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<{ type: string; label: string }[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);

  const categoriesState = useAsyncData(() => fetchCategories(), []);
  const categories = categoriesState.data ?? [];

  const quoteCount = useQuoteStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const compareCount = useCompareStore((s) => s.items.length);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowSuggest(false);
  }, [location.pathname]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggest(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }
    let cancelled = false;
    getAutosuggestions(q).then((rows) => {
      if (!cancelled) setSuggestions(rows);
    }).catch(() => {
      if (!cancelled) setSuggestions([]);
    });
    return () => {
      cancelled = true;
    };
  }, [searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowSuggest(false);
    }
  };

  const handleLangChange = (lang: string) => {
    changeLanguage(lang);
    setLangOpen(false);
  };

  const currentLang = siteConfig.languages.find((l) => l.code === i18n.language) || siteConfig.languages[0];

  return (
    <header className="sticky top-0 z-40 bg-charcoal text-white shadow-lg">
      {/* Top bar */}
      <div className="hidden sm:flex items-center justify-between border-b border-white/10 text-xs px-4 py-1.5">
        <div className="flex items-center gap-4">
          <a href={`tel:${siteConfig.phone}`} className="flex items-center gap-1.5 hover:text-primary-light transition-colors">
            <Phone className="h-3 w-3" /> {siteConfig.phone}
          </a>
          <span className="flex items-center gap-1.5 text-white/70">
            <MapPin className="h-3 w-3" /> Gujarat, India
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/showrooms" className="hover:text-primary-light transition-colors">{t('nav.showrooms')}</Link>
          <Link to="/dealer-inquiry" className="hover:text-primary-light transition-colors">{t('nav.dealerInquiry')}</Link>
          <Link to="/quotation-status" className="hover:text-primary-light transition-colors">{t('nav.quotationStatus')}</Link>
        </div>
      </div>

      {/* Main header */}
      <div className="container-page flex items-center gap-3 py-3">
        <button
          className="lg:hidden text-white"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        <Link to="/" className="shrink-0" aria-label="JMC home">
          <Logo />
        </Link>

        {/* Search */}
        <div ref={searchRef} className="flex-1 max-w-2xl relative hidden md:block">
          <form onSubmit={handleSearch} role="search">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setShowSuggest(true); }}
                onFocus={() => searchQuery.length >= 2 && setShowSuggest(true)}
                placeholder={t('common.search')}
                className="w-full rounded-lg bg-white pl-9 pr-4 py-2.5 text-sm text-charcoal placeholder:text-charcoal/40 focus:ring-2 focus:ring-primary"
                aria-label={t('common.search')}
              />
            </div>
          </form>
          {showSuggest && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-xl border border-charcoal/10 overflow-hidden z-50 animate-slide-up">
              {suggestions.map((s, i) => (
                <Link
                  key={i}
                  to={`/search?q=${encodeURIComponent(s.label)}`}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm text-charcoal hover:bg-surface transition-colors"
                  onClick={() => setShowSuggest(false)}
                >
                  <Search className="h-3.5 w-3.5 text-charcoal/40" />
                  {s.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 sm:gap-2 ml-auto">
          {/* Language switcher */}
          <div className="relative">
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-1 px-2 py-1.5 rounded-lg hover:bg-white/10 text-sm"
              aria-label="Change language"
            >
              <Globe className="h-4 w-4" />
              <span className="hidden sm:inline">{currentLang.nativeLabel}</span>
              <ChevronDown className="h-3 w-3" />
            </button>
            {langOpen && (
              <div className="absolute right-0 top-full mt-1 bg-white text-charcoal rounded-lg shadow-xl border border-charcoal/10 overflow-hidden min-w-32 z-50">
                {siteConfig.languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => handleLangChange(lang.code)}
                    className={`block w-full px-4 py-2 text-sm text-left hover:bg-surface transition-colors ${
                      i18n.language === lang.code ? 'text-primary font-semibold' : ''
                    }`}
                  >
                    {lang.nativeLabel}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* WhatsApp */}
          <a
            href={whatsappLink(`Hello ${siteConfig.companyName}, I'd like to inquire about your products.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex btn-whatsapp px-3 py-2 text-sm"
          >
            WhatsApp
          </a>

          {/* Quote basket */}
          <Link to="/quote" className="relative p-2 rounded-lg hover:bg-white/10" aria-label={t('nav.quote')}>
            <FileText className="h-5 w-5" />
            {quoteCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-primary text-white text-[10px] font-bold rounded-full h-4.5 min-w-4.5 flex items-center justify-center px-1" style={{ height: '1.125rem', minWidth: '1.125rem' }}>
                {quoteCount}
              </span>
            )}
          </Link>

          {/* Wishlist */}
          <Link to="/wishlist" className="relative p-2 rounded-lg hover:bg-white/10 hidden sm:block" aria-label={t('nav.wishlist')}>
            <Heart className="h-5 w-5" />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-primary text-white text-[10px] font-bold rounded-full h-4.5 min-w-4.5 flex items-center justify-center px-1" style={{ height: '1.125rem', minWidth: '1.125rem' }}>
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Compare */}
          <Link to="/compare" className="relative p-2 rounded-lg hover:bg-white/10 hidden sm:block" aria-label={t('nav.compare')}>
            <GitCompare className="h-5 w-5" />
            {compareCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-primary text-white text-[10px] font-bold rounded-full h-4.5 min-w-4.5 flex items-center justify-center px-1" style={{ height: '1.125rem', minWidth: '1.125rem' }}>
                {compareCount}
              </span>
            )}
          </Link>

          {/* Cart (if checkout enabled) */}
          {siteConfig.enableCheckout && (
            <Link to="/cart" className="relative p-2 rounded-lg hover:bg-white/10" aria-label={t('nav.cart')}>
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-primary text-white text-[10px] font-bold rounded-full h-4.5 min-w-4.5 flex items-center justify-center px-1" style={{ height: '1.125rem', minWidth: '1.125rem' }}>
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          {/* Account */}
          <Link to="/account" className="p-2 rounded-lg hover:bg-white/10" aria-label={t('nav.account')}>
            <User className="h-5 w-5" />
          </Link>
        </div>
      </div>

      {/* Mobile search */}
      <div className="md:hidden px-4 pb-3">
        <form onSubmit={handleSearch} role="search">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('common.search')}
              className="w-full rounded-lg bg-white pl-9 pr-4 py-2 text-sm text-charcoal"
              aria-label={t('common.search')}
            />
          </div>
        </form>
      </div>

      {/* Category nav (desktop) */}
      <nav className="hidden lg:block border-t border-white/10 bg-charcoal-dark">
        <div className="container-page flex items-center gap-1">
          <Link to="/products" className="px-3 py-2.5 text-sm font-medium hover:text-primary-light transition-colors">
            {t('common.allCategories')}
          </Link>
          {categories.map((cat) => (
            <div key={cat.slug} className="group relative">
              <Link
                to={`/products/${cat.slug}`}
                className="flex items-center gap-1 px-3 py-2.5 text-sm font-medium hover:text-primary-light transition-colors"
              >
                {t(`categories.${cat.slug}`)}
                <ChevronDown className="h-3 w-3 opacity-60" />
              </Link>
              {/* Dropdown */}
              <div className="absolute top-full left-0 hidden group-hover:block bg-white text-charcoal shadow-xl rounded-b-lg border border-charcoal/10 min-w-52 z-50">
                {cat.subcategories.map((sub) => (
                  <Link
                    key={sub.slug}
                    to={`/products/${cat.slug}/${sub.slug}`}
                    className="block px-4 py-2.5 text-sm hover:bg-surface hover:text-primary transition-colors border-b border-charcoal/5 last:border-0"
                  >
                    {sub.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
          <Link to="/projects" className="px-3 py-2.5 text-sm font-medium hover:text-primary-light transition-colors ml-auto">
            {t('nav.projects')}
          </Link>
          <Link to="/blog" className="px-3 py-2.5 text-sm font-medium hover:text-primary-light transition-colors">
            {t('nav.blog')}
          </Link>
          <Link to="/resources" className="px-3 py-2.5 text-sm font-medium hover:text-primary-light transition-colors">
            {t('nav.resources')}
          </Link>
          <Link to="/about" className="px-3 py-2.5 text-sm font-medium hover:text-primary-light transition-colors">
            {t('nav.about')}
          </Link>
          <Link to="/contact" className="px-3 py-2.5 text-sm font-medium hover:text-primary-light transition-colors">
            {t('nav.contact')}
          </Link>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-charcoal-dark max-h-[70vh] overflow-y-auto">
          <div className="px-4 py-3 space-y-1">
            <Link to="/products" className="block py-2 text-sm font-medium hover:text-primary-light">{t('common.allCategories')}</Link>
            {categories.map((cat) => (
              <div key={cat.slug}>
                <Link to={`/products/${cat.slug}`} className="block py-2 text-sm font-medium hover:text-primary-light">
                  {t(`categories.${cat.slug}`)}
                </Link>
                <div className="pl-4 space-y-0.5">
                  {cat.subcategories.slice(0, 4).map((sub) => (
                    <Link key={sub.slug} to={`/products/${cat.slug}/${sub.slug}`} className="block py-1.5 text-xs text-white/70 hover:text-primary-light">
                      {sub.name}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
            <div className="border-t border-white/10 pt-2 mt-2 space-y-1">
              <Link to="/projects" className="block py-2 text-sm hover:text-primary-light">{t('nav.projects')}</Link>
              <Link to="/blog" className="block py-2 text-sm hover:text-primary-light">{t('nav.blog')}</Link>
              <Link to="/resources" className="block py-2 text-sm hover:text-primary-light">{t('nav.resources')}</Link>
              <Link to="/showrooms" className="block py-2 text-sm hover:text-primary-light">{t('nav.showrooms')}</Link>
              <Link to="/dealer-inquiry" className="block py-2 text-sm hover:text-primary-light">{t('nav.dealerInquiry')}</Link>
              <Link to="/about" className="block py-2 text-sm hover:text-primary-light">{t('nav.about')}</Link>
              <Link to="/contact" className="block py-2 text-sm hover:text-primary-light">{t('nav.contact')}</Link>
              <Link to="/faq" className="block py-2 text-sm hover:text-primary-light">{t('nav.faq')}</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
