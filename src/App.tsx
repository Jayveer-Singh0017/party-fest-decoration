import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { MobileBottomBar } from './components/layout/MobileBottomBar';
import { AIThemeAssistantModal } from './components/common/AIThemeAssistantModal';
import { CartDrawer } from './components/common/CartDrawer';

// Pages
import { HomePage } from './pages/HomePage';
import { AllCategoriesPage } from './pages/AllCategoriesPage';
import { CategoryPage } from './pages/CategoryPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { PackagesPage } from './pages/PackagesPage';
import { SearchPage } from './pages/SearchPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { ServiceAreaPage } from './pages/ServiceAreaPage';
import { BookingTrackingPage } from './pages/BookingTrackingPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { PrivacyPolicyPage, TermsPage, CancellationRefundPage } from './pages/LegalPages';
import { NotFoundPage } from './pages/NotFoundPage';

// Scroll to top on route change helper
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

const AppShell: React.FC = () => {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  return (
    <>
      <ScrollToTop />
      {!isAdmin && <Header />}
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/categories" element={<AllCategoriesPage />} />
          <Route path="/categories/:slug" element={<CategoryPage />} />
          {/* Also support /decorations/:slug routing */}
          <Route path="/decorations/:slug" element={<CategoryPage />} />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/packages" element={<PackagesPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/areas/:slug" element={<ServiceAreaPage />} />
          <Route path="/track-booking" element={<BookingTrackingPage />} />
          <Route path="/booking" element={<Navigate to="/track-booking" replace />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/cancellation-refund" element={<CancellationRefundPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      {!isAdmin && <Footer />}
      {!isAdmin && <MobileBottomBar />}
      <AIThemeAssistantModal />
      <CartDrawer />
    </>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
