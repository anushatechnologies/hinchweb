import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { useAuthModalStore } from '../../store/useAuthModalStore';
import { isNativePlatform } from '../../services/capacitorService';
import {
  X,
  ArrowRight,
  Home,
  LayoutGrid,
  User,
  ClipboardList,
  Info,
  PhoneCall,
  RotateCcw,
  FileText,
  BookOpen,
  LogOut,
  Smartphone,
  ExternalLink,
} from 'lucide-react';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { openAuthModal } = useAuthModalStore();
  const isUserLoggedIn = Boolean(isAuthenticated && (user.id || user.phone || user.email));

  if (!isOpen) return null;

  const goTo = (path: string, requiresAuth = false) => {
    onClose();
    if (requiresAuth && !isUserLoggedIn) {
      openAuthModal();
      return;
    }
    navigate(path);
  };

  const primaryItems = [
    { label: 'Home', icon: Home, path: '/', active: pathname === '/' },
    {
      label: 'Shop by Category',
      icon: LayoutGrid,
      path: '/categories',
      active: pathname === '/categories' || pathname.startsWith('/category/'),
    },
    { label: 'My Account', icon: User, path: '/account', active: pathname === '/account' },
    {
      label: 'My Orders',
      icon: ClipboardList,
      path: '/orders',
      active: pathname === '/orders',
      requiresAuth: true,
    },
  ];

  const secondaryItems = [
    { label: 'All Products Catalog', icon: BookOpen, path: '/catalog' },
    { label: 'About Hinch Mart', icon: Info, path: '/about' },
    { label: 'Contact Us', icon: PhoneCall, path: '/support' },
    { label: 'Cancellation, Returns & Refund', icon: RotateCcw, path: '/refund-policy' },
    { label: 'Terms & Conditions', icon: FileText, path: '/terms' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px] animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <aside className="relative w-[82%] max-w-[320px] bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200 safe-area-top safe-area-bottom">
        {/* Top Brand Row */}
        <div className="px-5 pt-4 pb-3 flex items-center justify-between">
          <img
            src="/logo-horizontal-color.png"
            alt="HINCHMART"
            className="h-8 w-auto object-contain"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="w-9 h-9 rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-100 active:scale-95 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auth CTA or User Badge */}
        <div className="px-5 pb-4 border-b border-gray-100">
          {isUserLoggedIn ? (
            <button
              type="button"
              onClick={() => goTo('/account', true)}
              className="w-full text-left flex items-center gap-3 p-3 rounded-xl bg-[#ECFDF0] hover:bg-[#DCFCE7] border border-[#BBF7D0] active:scale-[0.99] transition-all cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-[#07852B] text-white font-black text-sm flex items-center justify-center shrink-0">
                {(user.companyName || user.fullName || user.name || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-sm text-gray-900 truncate">
                  {user.companyName || user.fullName || user.name || 'Buyer'}
                </div>
                <div className="text-[11px] text-gray-600 truncate">
                  {user.phone || user.email || 'Verified Account'}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#07852B] shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                openAuthModal();
              }}
              className="w-full py-3 px-4 rounded-xl bg-[#07852B] hover:bg-[#066F24] text-white font-extrabold text-xs tracking-wide uppercase flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all cursor-pointer"
            >
              <span>LOGIN / SIGNUP</span>
              <ArrowRight className="w-4 h-4 bg-white text-[#07852B] rounded-full p-0.5" />
            </button>
          )}
        </div>

        {/* Menu List */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {primaryItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => goTo(item.path, item.requiresAuth)}
                className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-[13px] transition-colors cursor-pointer ${
                  item.active
                    ? 'bg-[#ECFDF0] text-[#07852B] font-bold'
                    : 'text-gray-700 hover:bg-gray-50 font-medium'
                }`}
              >
                <Icon
                  className={`w-4.5 h-4.5 shrink-0 ${
                    item.active ? 'text-[#07852B]' : 'text-gray-500'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          <div className="my-2 border-t border-gray-100" />

          {secondaryItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.path;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => goTo(item.path)}
                className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-[13px] transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#edf7f0] text-[#166534] font-bold'
                    : 'text-gray-700 hover:bg-gray-50 font-medium'
                }`}
              >
                <Icon className="w-4.5 h-4.5 shrink-0 text-gray-500" />
                <span className="truncate text-left">{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => goTo('/rfq')}
            className="w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-[13px] text-gray-700 hover:bg-gray-50 font-medium transition-colors cursor-pointer"
          >
            <BookOpen className="w-4.5 h-4.5 shrink-0 text-gray-500" />
            <span>Buying Guides</span>
          </button>

          {!isNativePlatform() && (
            <a
              href="https://play.google.com/store/apps/details?id=com.hinch"
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-[13px] text-[#07852B] bg-[#ECFDF0] hover:bg-[#DCFCE7] font-bold transition-colors mt-1"
            >
              <span className="flex items-center gap-3.5">
                <Smartphone className="w-4.5 h-4.5 shrink-0" />
                <span>Get App on Google Play</span>
              </span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          )}

          {isUserLoggedIn && (
            <button
              type="button"
              onClick={() => {
                onClose();
                logout();
              }}
              className="w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-[13px] text-rose-600 hover:bg-rose-50 font-bold transition-colors cursor-pointer mt-2"
            >
              <LogOut className="w-4.5 h-4.5 shrink-0" />
              <span>Logout</span>
            </button>
          )}
        </nav>

        {/* Bottom Version Info */}
        <div className="px-5 py-3.5 border-t border-gray-100 text-center text-[11px] text-gray-400 font-medium">
          All rights reserved | Ver 1.0.80
        </div>
      </aside>
    </div>
  );
};

