import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { storeApi, type StoreInfo } from '../api/storeApi';
import { useCartStore } from '../store/useCartStore';
import { isNativePlatform } from '../services/capacitorService';
import {
  ArrowLeft,
  Building2,
  ExternalLink,
  MapPin,
  Search,
  ShoppingCart,
  Smartphone,
  Star,
  Store,
  X,
} from 'lucide-react';

export const StoresPage: React.FC = () => {
  const navigate = useNavigate();
  const { cart } = useCartStore();

  const [stores, setStores] = useState<StoreInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const loadStores = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await storeApi.getStores({ limit: 100 });
      setStores(list);
    } catch (err: any) {
      setError(err?.message || 'Unable to load Hinch Stores');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStores();
  }, []);

  const filteredStores = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return stores;
    return stores.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.city && s.city.toLowerCase().includes(q)) ||
        (s.sellerCompanyName && s.sellerCompanyName.toLowerCase().includes(q)) ||
        (s.description && s.description.toLowerCase().includes(q))
    );
  }, [stores, searchQuery]);

  return (
    <div className="min-h-screen bg-[#F5F7F8] pb-24 md:pb-16">
      {/* Unified Play Store Top Bar (Mobile, Tablet & Web) */}
      <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-30 safe-area-top shadow-2xs">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="w-9 h-9 -ml-1 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-gray-100 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-base sm:text-lg font-black text-[#0F172A] truncate">
                  Hinch Stores
                </h1>
                <span className="w-2 h-2 rounded-full bg-[#16A34A] shrink-0" />
              </div>
              <p className="text-[11px] text-[#64748B] truncate">
                Official Verified Stores • Instant Dispatch
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isNativePlatform() && (
              <a
                href="https://play.google.com/store/apps/details?id=com.hinch"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#ECFDF0] border border-[#BBF7D0] text-[#07852B] hover:bg-[#DCFCE7] text-[11px] font-bold transition-colors"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Play Store App</span>
                <span className="sm:hidden">App</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}

            <Link
              to="/cart"
              aria-label="My Cart"
              className="w-9 h-9 rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-100 relative"
            >
              <ShoppingCart className="w-4.5 h-4.5" />
              {cart.items.length > 0 && (
                <span className="min-w-[16px] h-4 px-1 bg-[#078B01] text-white text-[9px] font-black rounded-full absolute top-0.5 right-0 flex items-center justify-center">
                  {cart.items.length}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-5">
        {/* Search Bar matching Play Store */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] px-3.5 py-2.5 flex items-center gap-2.5 shadow-2xs">
          <Search className="w-4.5 h-4.5 text-[#94A3B8] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search verified Hinch Stores, cities, or suppliers..."
            className="flex-1 bg-transparent text-xs sm:text-sm font-medium text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="text-[#94A3B8] hover:text-[#0F172A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Section Count */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#991B1B] tracking-tight">
              All Verified Hinch Stores
            </h2>
            <p className="text-xs text-[#64748B]">
              {filteredStores.length} {filteredStores.length === 1 ? 'store' : 'stores'} available
            </p>
          </div>
          <Link to="/catalog" className="text-xs font-bold text-[#07852B] hover:underline">
            Browse All Products →
          </Link>
        </div>

        {/* Store Cards Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div
                key={i}
                className="bg-white rounded-[18px] border border-[#E2E8F0] p-4 h-[196px] flex flex-col items-center justify-center gap-3 animate-pulse"
              >
                <div className="w-14 h-14 rounded-2xl bg-[#F1F5F9]" />
                <div className="w-24 h-3 rounded bg-[#F1F5F9]" />
                <div className="w-16 h-2.5 rounded bg-[#F1F5F9]" />
              </div>
            ))}
          </div>
        ) : error && stores.length === 0 ? (
          <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-3">
            <p className="text-sm font-bold text-rose-600">{error}</p>
            <button
              type="button"
              onClick={loadStores}
              className="px-4 py-2 rounded-xl bg-[#078B01] text-white text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : filteredStores.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center space-y-2.5">
            <Store className="w-10 h-10 text-[#94A3B8] mx-auto" />
            <div className="text-sm font-bold text-[#0F172A]">No Hinch Stores Found</div>
            <p className="text-xs text-[#64748B]">
              {searchQuery
                ? `No stores match "${searchQuery}". Try clearing your search.`
                : 'No active stores are currently listed.'}
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 rounded-xl bg-[#078B01] text-white text-xs font-bold cursor-pointer"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {filteredStores.map((store) => {
              const subtitle =
                store.city ||
                (store.sellerCompanyName && store.sellerCompanyName !== store.name
                  ? store.sellerCompanyName
                  : 'Verified Supplier');
              const storeHref = `/store/${encodeURIComponent(store.slug || String(store.storeId))}`;
              return (
                <Link
                  key={store.storeId}
                  to={storeHref}
                  state={{ store }}
                  className="bg-white rounded-[18px] border border-[#E2E8F0] hover:border-[#07852B]/40 p-3.5 sm:p-4 flex flex-col items-center justify-between text-center shadow-[0_2px_8px_rgba(16,44,80,0.05)] hover:shadow-md active:scale-[0.98] transition-all min-h-[188px]"
                >
                  <div className="w-16 h-14 flex items-center justify-center">
                    {store.logoUrl ? (
                      <img
                        src={store.logoUrl}
                        alt={store.name}
                        className="w-14 h-13 object-contain rounded-lg"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-[#FEF2F2] text-[#991B1B] flex items-center justify-center">
                        <Building2 className="w-7 h-7" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-0.5 mt-1">
                    <div className="text-xs sm:text-sm font-bold text-[#0F172A] line-clamp-2 leading-snug">
                      {store.name}
                    </div>
                    <div className="text-[11px] text-[#64748B] flex items-center justify-center gap-1 truncate max-w-full">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{subtitle}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-1.5 mt-2 flex-wrap">
                    <span className="inline-flex items-center gap-1 bg-[#16A34A]/10 px-2 py-0.5 rounded-lg text-[10px] font-bold text-[#16A34A]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                      Open
                    </span>
                    {typeof store.rating === 'number' && store.rating > 0 && (
                      <span className="inline-flex items-center gap-0.5 bg-amber-500/12 px-1.5 py-0.5 rounded-md text-[10px] font-bold text-[#078B01]">
                        <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                        {store.rating.toFixed(1)}
                      </span>
                    )}
                  </div>

                  {typeof store.serviceRadiusKm === 'number' && store.serviceRadiusKm > 0 && (
                    <div className="text-[10px] text-[#64748B] mt-1">
                      {store.serviceRadiusKm} km radius
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

