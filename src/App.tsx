import { BrowserRouter, Routes, Route, useLocation, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { AuthProvider } from '@/lib/auth';
import RequireRole from '@/components/RequireRole';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import LoadingSpinner from '@/components/LoadingSpinner';

import HomePage from '@/pages/HomePage';
import ProductsPage from '@/pages/ProductsPage';
import ProductDetailPage from '@/pages/ProductDetailPage';
import SearchPage from '@/pages/SearchPage';
import ComparePage from '@/pages/ComparePage';
import WishlistPage from '@/pages/WishlistPage';
import QuotePage from '@/pages/QuotePage';
import QuotationStatusPage from '@/pages/QuotationStatusPage';
import DealerInquiryPage from '@/pages/DealerInquiryPage';
import ShowroomsPage from '@/pages/ShowroomsPage';
import ProjectsPage from '@/pages/ProjectsPage';
import ResourcesPage from '@/pages/ResourcesPage';
import { BlogListPage, BlogArticlePage } from '@/pages/BlogPage';
import AboutPage from '@/pages/AboutPage';
import ContactPage from '@/pages/ContactPage';
import FaqPage from '@/pages/FaqPage';
import { PrivacyPage, TermsPage, ShippingPage, ReturnsPage, WarrantyPage } from '@/pages/PolicyPages';
import AccountPage from '@/pages/AccountPage';
import CartPage from '@/pages/CartPage';
import CheckoutPage from '@/pages/CheckoutPage';
import OrderConfirmationPage, { OrderTrackingPage } from '@/pages/OrderPages';
import NotFoundPage from '@/pages/NotFoundPage';
import AdminLayout from '@/pages/admin/AdminLayout';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminProducts from '@/pages/admin/AdminProducts';
import AdminCategories from '@/pages/admin/AdminCategories';
import AdminBrands from '@/pages/admin/AdminBrands';
import AdminInventory from '@/pages/admin/AdminInventory';
import AdminAudit from '@/pages/admin/AdminAudit';
import { siteConfig } from '@/config/site';
import { fetchCategories } from '@/data/catalog';
import { getProductBySlug } from '@/data/products';
import { useAsyncData } from '@/lib/useAsyncData';
import type { Category } from '@/types';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

/** Resolves /products/:category/:second — if :second is a product slug, show detail; if subcategory, show listing. */
function ProductOrSubcategory() {
  const { category, second } = useParams<{ category: string; second: string }>();
  const [resolved, setResolved] = useState<'loading' | 'product' | 'listing' | 'none'>('loading');

  const categoriesState = useAsyncData(() => fetchCategories(), []);
  const categories = categoriesState.data ?? [];

  useEffect(() => {
    let cancelled = false;
    if (!category || !second) {
      setResolved('none');
      return;
    }
    setResolved('loading');
    getProductBySlug(second).then((product) => {
      if (cancelled) return;
      if (product) {
        setResolved('product');
        return;
      }
      const cat: Category | undefined = categories.find((c) => c.slug === category);
      if (cat && cat.subcategories.some((s) => s.slug === second)) setResolved('listing');
      else setResolved('none');
    });
    return () => {
      cancelled = true;
    };
  }, [category, second, categories]);

  if (resolved === 'loading' || categoriesState.loading) return <LoadingSpinner fullPage />;
  if (resolved === 'product') return <ProductDetailPage />;
  if (resolved === 'listing') return <ProductsPage />;
  return <NotFoundPage />;
}

function SiteChrome() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  if (isAdmin) {
    return (
      <Routes>
        <Route
          path="/admin"
          element={
            <RequireRole roles={['admin', 'content', 'warehouse']}>
              <AdminLayout />
            </RequireRole>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="brands" element={<AdminBrands />} />
          <Route path="inventory" element={<AdminInventory />} />
          <Route path="audit" element={<AdminAudit />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:category" element={<ProductsPage />} />
            <Route path="/products/:category/:second" element={<ProductOrSubcategory />} />
            <Route path="/products/:category/:subcategory/:slug" element={<ProductDetailPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/quote" element={<QuotePage />} />
            <Route path="/quotation-status" element={<QuotationStatusPage />} />
            <Route path="/dealer-inquiry" element={<DealerInquiryPage />} />
            <Route path="/showrooms" element={<ShowroomsPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/resources" element={<ResourcesPage />} />
            <Route path="/blog" element={<BlogListPage />} />
            <Route path="/blog/:slug" element={<BlogArticlePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/shipping" element={<ShippingPage />} />
            <Route path="/returns" element={<ReturnsPage />} />
            <Route path="/warranty" element={<WarrantyPage />} />
            <Route path="/account" element={<AccountPage />} />
            {siteConfig.enableCheckout && (
              <>
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
                <Route path="/order-tracking" element={<OrderTrackingPage />} />
              </>
            )}
            <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <SiteChrome />
      </BrowserRouter>
    </AuthProvider>
  );
}
