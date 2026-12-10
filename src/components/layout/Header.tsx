import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { NotificationBell } from '../common/NotificationBell';
import { useCartStore } from '../../store/useCartStore';
import { useLocationStore } from '../../store/useLocationStore';
import { MobileDrawer } from '../mobile/MobileDrawer';
import { MobileSearchOverlay } from '../mobile/MobileSearchOverlay';
import {
  Search,
  MapPin,
  ShoppingCart,
  ChevronDown,
  Menu,
  Phone,
  ArrowLeft,
} from 'lucide-react';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const { cart } = useCartStore();
  const { pincode, city, openPincodeModal } = useLocationStore();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  const hasCustomMobileHeader =
    pathname === '/categories' ||
    pathname.startsWith('/category/') ||
    pathname.startsWith('/product/') ||
    pathname === '/stores' ||
    pathname.startsWith('/store/') ||
    pathname === '/orders' ||
    pathname === '/account' ||
    pathname === '/cart' ||
    pathname === '/support' ||
    pathname === '/help' ||
    pathname === '/about' ||
    pathname === '/about-hinch-mart' ||
    pathname === '/terms' ||
    pathname === '/privacy' ||
    pathname === '/refund-policy' ||
    pathname === '/returns' ||
    pathname === '/cancellation';
  return (
    <>
      <MobileDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
      <MobileSearchOverlay
        isOpen={isMobileSearchOpen}
        onClose={() => setIsMobileSearchOpen(false)}
      />

      {/* UNIFIED PLAY STORE APP HEADER (MOBILE, TABLET & WEB) */}
      {!hasCustomMobileHeader && (
        <header className="sticky top-0 z-40 bg-white border-b border-[#E4E9EE] shadow-[0_3px_8px_rgba(16,44,80,0.06)] safe-area-top">
          <div className="max-w-7xl mx-auto">
          <div className="px-4 pt-2.5 pb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {pathname === '/' ? (
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(true)}
                  aria-label="Open menu"
                  className="w-8.5 h-8.5 -ml-1 rounded-xl flex items-center justify-center text-[#102C50] hover:bg-[#F5F7F8] active:scale-95 transition-all cursor-pointer shrink-0"
                >
                  <Menu className="w-6 h-6" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  aria-label="Go back"
                  className="w-8.5 h-8.5 -ml-1 rounded-xl flex items-center justify-center text-[#102C50] hover:bg-[#F5F7F8] active:scale-95 transition-all cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
              <Link to="/" className="flex items-center shrink-0">
                <img
                  src="/logo-horizontal-color.png"
                  alt="HINCHMART"
                  className="h-7 w-auto object-contain"
                />
              </Link>
            </div>

            {pathname === '/' && (
              <div className="hidden md:flex items-center gap-2.5 flex-1 max-w-2xl mx-3">
                <button
                  type="button"
                  onClick={openPincodeModal}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#F5F7F8] border border-[#DCE4EC] text-xs hover:bg-gray-100 transition-colors cursor-pointer shrink-0 max-w-[210px]"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#07852B] shrink-0" />
                  <span className="truncate text-[11.5px] text-[#5B6775] font-medium">
                    <strong className="text-[#102C50] font-semibold">
                      {city} - {pincode}
                    </strong>
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#5B6775] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsMobileSearchOpen(true)}
                  className="flex-1 h-9 flex items-center gap-2 px-3 rounded-xl bg-[#F8FAFC] border border-[#D9E2EC] text-[13px] text-[#64748B] text-left hover:border-[#07852B]/40 transition-colors cursor-pointer"
                >
                  <Search className="w-4 h-4 text-[#5B6775] shrink-0" />
                  <span className="font-medium truncate">Search by Products...</span>
                </button>
              </div>
            )}

            <div className="flex items-center gap-2 shrink-0">
              <NotificationBell className="w-9 h-9 bg-[#F5F7F8]" />
              <Link
                to="/support"
                aria-label="Contact support"
                className="w-9 h-9 rounded-full bg-[#F5F7F8] flex items-center justify-center text-[#102C50] hover:bg-gray-200/60 transition-colors"
              >
                <Phone className="w-4.5 h-4.5" />
              </Link>
              <Link
                to="/cart"
                aria-label="Open shopping cart"
                className="w-9 h-9 rounded-full bg-[#F5F7F8] flex items-center justify-center text-[#102C50] hover:bg-gray-200/60 relative transition-colors"
              >
                <ShoppingCart className="w-5 h-5" />
                {cart.items.length > 0 && (
                  <span className="min-w-[16px] h-4 px-1 bg-[#07852B] text-white text-[8.5px] font-bold rounded-full absolute -top-0.5 -right-1 flex items-center justify-center border-[1.5px] border-white">
                    {cart.items.length > 99 ? '99+' : cart.items.length}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {pathname === '/' && (
            <div className="px-4 pb-3 space-y-2.5 md:hidden">
              <button
                type="button"
                onClick={openPincodeModal}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-[#F5F7F8] border border-[#DCE4EC] text-xs active:scale-[0.99] transition-transform cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="w-5.5 h-5.5 rounded-full bg-[#E6F5EA] flex items-center justify-center shrink-0">
                    <MapPin className="w-3.5 h-3.5 text-[#07852B]" />
                  </span>
                  <span className="truncate text-[11.5px] text-[#5B6775] font-medium">
                    Deliver to:{' '}
                    <strong className="text-[12px] text-[#102C50] font-semibold">
                      {city} - {pincode}
                    </strong>
                  </span>
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#5B6775] shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => setIsMobileSearchOpen(true)}
                className="w-full h-11 flex items-center gap-2.5 px-3.5 rounded-xl bg-white border border-[#D9E2EC] shadow-[0_2px_6px_rgba(16,44,80,0.05)] text-[13.5px] text-[#64748B] text-left cursor-pointer"
              >
                <Search className="w-4.5 h-4.5 text-[#5B6775] shrink-0" />
                <span className="font-medium">Search by Products...</span>
              </button>
            </div>
          )}
          </div>
        </header>
      )}
    </>
  );
};
