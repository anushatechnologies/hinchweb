import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import type { StoreInfo } from '../../api/storeApi';
import { Building2, ChevronRight, RotateCcw, Star, Store } from 'lucide-react';

interface HinchStoresSectionProps {
  stores: StoreInfo[];
  isLoading: boolean;
  error?: string | null;
  onRetry?: () => void;
  title?: string;
  compactHeader?: boolean;
}

const StoreCard: React.FC<{ store: StoreInfo }> = ({ store }) => {
  const [imgError, setImgError] = useState(false);
  const hasValidLogo = Boolean(store.logoUrl && !imgError);
  const subtitle = store.city || (store.sellerCompanyName && store.sellerCompanyName !== store.name ? store.sellerCompanyName : '');
  const storeHref = `/store/${encodeURIComponent(store.slug || String(store.storeId))}`;

  return (
    <Link
      to={storeHref}
      state={{ store }}
      className="w-[144px] sm:w-[172px] shrink-0 min-h-[156px] rounded-[18px] bg-white border border-[#E2E8F0] hover:border-[#07852B]/40 p-3 flex flex-col items-center justify-between text-center shadow-[0_2px_6px_rgba(16,44,80,0.05)] hover:shadow-md active:scale-[0.98] transition-all"
    >
      {/* Store Logo / Monument Circle */}
      <div className="w-[68px] h-[58px] flex items-center justify-center mb-1">
        {hasValidLogo ? (
          <img
            src={store.logoUrl!}
            alt={store.name}
            onError={() => setImgError(true)}
            loading="lazy"
            className="w-14 h-[52px] object-contain rounded-lg"
          />
        ) : (
          <div className="w-14 h-14 rounded-[14px] bg-[#FEF2F2] text-[#991B1B] flex items-center justify-center">
            <Building2 className="w-8 h-8" />
          </div>
        )}
      </div>

      {/* Store Name */}
      <div className="text-[13px] font-bold text-[#0F172A] leading-snug line-clamp-2">
        {store.name}
      </div>

      {/* City / Seller Company */}
      {subtitle ? (
        <div className="text-[11px] text-[#64748B] truncate max-w-full mt-0.5">
          {subtitle}
        </div>
      ) : null}

      {/* Status & Rating Row */}
      <div className="flex items-center justify-center gap-1.5 mt-1.5 flex-wrap">
        {(!store.status || store.status === 'ACTIVE') && (
          <span className="inline-flex items-center gap-1 bg-[#16A34A]/10 px-1.5 py-0.5 rounded-lg text-[10px] font-bold text-[#16A34A]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
            Open
          </span>
        )}
        {typeof store.rating === 'number' && store.rating > 0 && (
          <span className="inline-flex items-center gap-0.5 bg-amber-500/12 px-1.5 py-0.5 rounded-md text-[10px] font-bold text-[#078B01]">
            <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
            {store.rating.toFixed(1)}
          </span>
        )}
      </div>

      {typeof store.serviceRadiusKm === 'number' && store.serviceRadiusKm > 0 && (
        <div className="text-[10px] text-[#64748B] mt-1 truncate max-w-full">
          {store.serviceRadiusKm} km radius
        </div>
      )}
    </Link>
  );
};

export const HinchStoresSection: React.FC<HinchStoresSectionProps> = ({
  stores,
  isLoading,
  error,
  onRetry,
  title = 'Hinch Stores',
  compactHeader = false,
}) => {
  if (isLoading && stores.length === 0) {
    return (
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] sm:text-xl font-extrabold text-[#991B1B] tracking-tight">
            {title}
          </h2>
          <Link to="/stores" className="text-xs font-bold text-[#07852B] flex items-center gap-0.5">
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1.5">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="w-[144px] sm:w-[172px] shrink-0 h-[156px] rounded-[18px] bg-white border border-[#E2E8F0] p-3 flex flex-col items-center justify-center gap-2.5 animate-pulse"
            >
              <div className="w-13 h-13 rounded-[14px] bg-[#F1F5F9]" />
              <div className="w-20 h-3 rounded bg-[#F1F5F9]" />
              <div className="w-14 h-2.5 rounded bg-[#F1F5F9]" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error && stores.length === 0) {
    return (
      <section className="space-y-3">
        <h2 className="text-[17px] sm:text-xl font-extrabold text-[#991B1B] tracking-tight">
          {title}
        </h2>
        <div className="bg-white rounded-2xl border border-rose-100 p-5 text-center space-y-2">
          <p className="text-xs font-semibold text-rose-600">Unable to load Hinch Stores</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#078B01] text-white text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  if (!isLoading && stores.length === 0) {
    return (
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] sm:text-xl font-extrabold text-[#991B1B] tracking-tight">
            {title}
          </h2>
          <Link to="/stores" className="text-xs font-bold text-[#07852B] flex items-center gap-0.5">
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 text-center space-y-1.5">
          <Store className="w-7 h-7 text-[#94A3B8] mx-auto" />
          <p className="text-xs font-medium text-[#64748B]">No Hinch Stores currently available</p>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2
            className={`${
              compactHeader ? 'text-[17px]' : 'text-[17px] sm:text-xl'
            } font-extrabold text-[#991B1B] tracking-tight`}
          >
            {title}
          </h2>
          {!compactHeader && (
            <p className="hidden sm:block text-xs text-[#64748B] mt-0.5">
              Tap a verified Hinch Store to browse store catalog, prices & 24h dispatch inventory
            </p>
          )}
        </div>
        <Link
          to="/stores"
          className="text-[12.5px] font-bold text-[#07852B] hover:underline flex items-center gap-0.5 shrink-0"
        >
          <span>View All Stores</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1.5">
        {stores.map((store) => (
          <StoreCard key={`hinch-store-${store.storeId}`} store={store} />
        ))}
      </div>
    </section>
  );
};

