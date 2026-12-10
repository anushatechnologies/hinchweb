import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { CartDrawer } from './components/layout/CartDrawer';
import { ChatDrawer } from './components/common/ChatDrawer';
import { RFQModal } from './components/common/RFQModal';
import { PincodeModal } from './components/common/PincodeModal';
import { AuthModal } from './components/common/AuthModal';
import { ToastContainer } from './components/common/ToastContainer';
import { VariantSelectModal } from './components/common/VariantSelectModal';
import { CartSnackbar } from './components/common/CartSnackbar';
import { StoreMismatchModal } from './components/common/StoreMismatchModal';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { CapacitorBridge } from './components/mobile/CapacitorBridge';
import { NetworkBanner } from './components/mobile/NetworkBanner';
import { MobileBottomNav } from './components/mobile/MobileBottomNav';

import { HomePage } from './pages/HomePage';

const CategoriesPage = lazy(() =>
  import('./pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage }))
);

const CategoryLandingPage = lazy(() =>
  import('./pages/CategoryLandingPage').then((m) => ({ default: m.CategoryLandingPage }))
);
const SubcategoryLandingPage = lazy(() =>
  import('./pages/SubcategoryLandingPage').then((m) => ({ default: m.SubcategoryLandingPage }))
);
const CatalogPage = lazy(() =>
  import('./pages/CatalogPage').then((m) => ({ default: m.CatalogPage }))
);
const StoresPage = lazy(() =>
  import('./pages/StoresPage').then((m) => ({ default: m.StoresPage }))
);
const StoreDetailPage = lazy(() =>
  import('./pages/StoreDetailPage').then((m) => ({ default: m.StoreDetailPage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CartPage = lazy(() =>
  import('./pages/CartPage').then((m) => ({ default: m.CartPage }))
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const OrderConfirmationPage = lazy(() =>
  import('./pages/OrderConfirmationPage').then((m) => ({ default: m.OrderConfirmationPage }))
);
const RFQPage = lazy(() =>
  import('./pages/RFQPage').then((m) => ({ default: m.RFQPage }))
);
const OrdersPage = lazy(() =>
  import('./pages/OrdersPage').then((m) => ({ default: m.OrdersPage }))
);
const NotificationsPage = lazy(() =>
  import('./pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const InvoicesPage = lazy(() =>
  import('./pages/InvoicesPage').then((m) => ({ default: m.InvoicesPage }))
);
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage }))
);
const WishlistPage = lazy(() =>
  import('./pages/WishlistPage').then((m) => ({ default: m.WishlistPage }))
);
const SupportPage = lazy(() =>
  import('./pages/SupportPage').then((m) => ({ default: m.SupportPage }))
);
const EstimationsPage = lazy(() =>
  import('./pages/EstimationsPage').then((m) => ({ default: m.EstimationsPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const RefundPolicyPage = lazy(() =>
  import('./pages/RefundPolicyPage').then((m) => ({ default: m.RefundPolicyPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/TermsPage').then((m) => ({ default: m.TermsPage }))
);
const AdminPanel = lazy(() =>
  import('./pages/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const AccessDeniedPage = lazy(() =>
  import('./pages/AccessDeniedPage').then((m) => ({ default: m.AccessDeniedPage }))
);

function RouteLoadingFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
        <span className="text-xs font-semibold text-industrial-500">Loading HINCH MART...</span>
      </div>
    </div>
  );
}

import { useCartStore } from './store/useCartStore';
import { useAuthStore } from './store/useAuthStore';
import { useWishlistStore } from './store/useWishlistStore';
import { useNotificationStore } from './store/useNotificationStore';
import { notificationSocket } from './services/notificationSocket';
import { tokenStorage } from './services/tokenStorage';

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  const { fetchCart } = useCartStore();
  const { initAuth } = useAuthStore();
  const { fetchWishlist } = useWishlistStore();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { fetchUnreadCount, addIncomingNotification, clearNotifications } = useNotificationStore();

  useEffect(() => {
    if (!isAuthenticated) {
      notificationSocket.disconnect();
      clearNotifications();
      return;
    }

    let cancelled = false;
    (async () => {
      const jwt = await tokenStorage.getAccessToken();
      if (cancelled || !jwt) return;
      fetchUnreadCount();
      notificationSocket.connect(jwt, (n) => addIncomingNotification(n));
    })();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, fetchUnreadCount, addIncomingNotification, clearNotifications]);

  useEffect(() => {
    fetchCart();
    initAuth();
    fetchWishlist();
    document.documentElement.classList.remove('mobile-dark');
  }, [fetchCart, initAuth, fetchWishlist]);

  return (
    <BrowserRouter>
      <CapacitorBridge />
      <ScrollToTop />
      <div className="min-h-screen flex flex-col bg-industrial-50 text-industrial-900 font-sans selection:bg-brand-500 selection:text-industrial-950 safe-area-bottom">
        <NetworkBanner />
        {/* Global Header */}
        <Header />

        {/* Global Modals & Drawers */}
        <CartDrawer />
        <ChatDrawer />
        <RFQModal />
        <PincodeModal />
        <AuthModal />
        <VariantSelectModal />
        <CartSnackbar />
        <StoreMismatchModal />
        <ToastContainer />

        {/* Main Routed Content */}
        <main className="flex-1">
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/category/:categorySlug" element={<CategoryLandingPage />} />
            <Route path="/category/:categorySlug/:subcategorySlug" element={<SubcategoryLandingPage />} />
            <Route path="/subcategory/:subcategorySlug" element={<SubcategoryLandingPage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/stores" element={<StoresPage />} />
            <Route path="/store/:storeId" element={<StoreDetailPage />} />
            <Route path="/stores/:storeId" element={<StoreDetailPage />} />
            <Route path="/product/:id" element={<ProductDetailPage />} />
            <Route path="/product/slug/:slug" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/rfq" element={<RFQPage />} />
            <Route path="/estimations" element={<EstimationsPage />} />
            <Route path="/estimations/:id" element={<EstimationsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/about-hinch-mart" element={<AboutPage />} />
            <Route path="/refund-policy" element={<RefundPolicyPage />} />
            <Route path="/returns" element={<RefundPolicyPage />} />
            <Route path="/cancellation" element={<RefundPolicyPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/signup" element={<RegisterPage />} />
            <Route path="/access-denied" element={<AccessDeniedPage />} />

            {/* Authenticated Customer Routes */}
            <Route path="/account" element={<AccountPage />} />
            <Route
              path="/checkout"
              element={
                <ProtectedRoute allowedRoles={['CUSTOMER', 'BUYER', 'SELLER', 'ADMIN']}>
                  <CheckoutPage />
                </ProtectedRoute>
              }
            />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route
              path="/order-confirmation/:id"
              element={
                <ProtectedRoute allowedRoles={['CUSTOMER', 'BUYER', 'SELLER', 'ADMIN']}>
                  <OrderConfirmationPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/invoices"
              element={
                <ProtectedRoute allowedRoles={['CUSTOMER', 'BUYER', 'SELLER', 'ADMIN']}>
                  <InvoicesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/wishlist"
              element={
                <ProtectedRoute allowedRoles={['CUSTOMER', 'BUYER', 'SELLER', 'ADMIN']}>
                  <WishlistPage />
                </ProtectedRoute>
              }
            />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/help" element={<SupportPage />} />

            {/* Protected Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminPanel />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </Suspense>
        </main>

        {/* Global Footer (Desktop) & Bottom Tab Bar (Mobile) */}
        <Footer />
        <MobileBottomNav />
      </div>
    </BrowserRouter>
  );
}

export default App;
