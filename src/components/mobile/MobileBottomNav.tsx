import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, LayoutGrid, User } from 'lucide-react';

const TAB_ROUTES = ['/', '/categories', '/account'];

export const MobileBottomNav: React.FC = () => {
  const { pathname } = useLocation();

  if (!TAB_ROUTES.includes(pathname)) {
    return null;
  }

  const tabs = [
    { label: 'Home', to: '/', icon: Home, active: pathname === '/' },
    {
      label: 'Categories',
      to: '/categories',
      icon: LayoutGrid,
      active: pathname === '/categories',
    },
    { label: 'Account', to: '/account', icon: User, active: pathname === '/account' },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 rounded-t-[20px] bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-6px_24px_rgba(16,44,80,0.08)] safe-area-bottom"
    >
      <div className="grid grid-cols-3 h-16 px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={`flex flex-col items-center justify-center gap-1 transition-colors ${
                tab.active
                  ? 'text-[#07852B] font-semibold'
                  : 'text-[#64748B] hover:text-[#102C50] font-medium'
              }`}
            >
              <div
                className={`px-4 py-1 rounded-full transition-colors ${
                  tab.active ? 'bg-[#07852B]/10' : 'bg-transparent'
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${tab.active ? 'text-[#07852B]' : 'text-[#64748B]'}`}
                  strokeWidth={tab.active ? 2.3 : 1.9}
                />
              </div>
              <span className="text-[11px] leading-none">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
