import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { storeApi, type StoreCategoryItem, type StoreInfo } from '../api/storeApi';
import type { Product } from '../types';
import { ProductCard } from '../components/product/ProductCard';
import { MobileProductCard } from '../components/product/MobileProductCard';
import { useCartStore } from '../store/useCartStore';
import { useToastStore } from '../store/useToastStore';
import { formatINR } from '../utils/formatters';
import { isNativePlatform, shareContent } from '../services/capacitorService';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  LayoutGrid,
  List as ListIcon,
  MapPin,
  Package,
  Plus,
  Search,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Star,
  Store,
  X,
  Zap,
} from 'lucide-react';

type SortOption = 'popular' | 'price_low' | 'price_high' | 'rating';

export const StoreDetailPage: React.FC = () => {
  const { storeId } = useParams<{ storeId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const initialStore = (location.state as { store?: StoreInfo } | null)?.store || null;

  const { cart, addItem } = useCartStore();
  const { showToast } = useToastStore();

  const [store, setStore] = useState<StoreInfo | null>(initialStore);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<StoreCategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(!initialStore);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<SortOption>('popular');

  const searchInputRef = useRef<HTMLInputElement>(null);

  const loadStoreData = useCallback(async () => {
    if (!storeId) return;
    if (!initialStore) setIsLoading(true);
    setIsLoadingProducts(true);

    try {
      const [detailRes, prodsRes, catsRes] = await Promise.allSettled([
        storeApi.getStoreDetail(storeId),
        storeApi.getStoreProducts(storeId, { limit: 100 }),
        storeApi.getStoreCategories(storeId),
      ]);

      if (detailRes.status === 'fulfilled' && detailRes.value) {
        setStore((prev) => ({ ...(prev || ({} as StoreInfo)), ...detailRes.value! }));
      }
      if (prodsRes.status === 'fulfilled') {
        setProducts(Array.isArray(prodsRes.value) ? prodsRes.value : []);
      }
      if (catsRes.status === 'fulfilled' && Array.isArray(catsRes.value)) {
        setCategories(catsRes.value);
      }
    } catch (err) {
      console.warn('Error loading store details:', err);
    } finally {
      setIsLoading(false);
      setIsLoadingProducts(false);
    }
  }, [storeId, initialStore]);

  useEffect(() => {
    loadStoreData();
  }, [loadStoreData]);

  // Build Category Filter Pills (matching VendorDetailScreen)
  const displayCategories = useMemo(() => {
    if (categories.length > 0) {
      return [
        { id: 'all', name: 'All Products', count: products.length },
        ...categories.map((c) => ({
          id: String(c.categoryId || c.id || c.name),
          name: c.name || 'Category',
          count: c.productCount || 0,
        })),
      ];
    }

    const catMap = new Map<string, number>();
    products.forEach((p) => {
      const catName = p.categoryName || p.category || 'General';
      catMap.set(catName, (catMap.get(catName) || 0) + 1);
    });

    return [
      { id: 'all', name: 'All Products', count: products.length },
      ...Array.from(catMap.entries()).map(([name, count]) => ({
        id: name,
        name,
        count,
      })),
    ];
  }, [categories, products]);

  // Filter & Sort products (matching VendorDetailScreen)
  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== 'all') {
      list = list.filter((p) => {
        const catId = String(p.categoryId || '');
        const catName = String(p.categoryName || p.category || 'General');
        return catId === selectedCategory || catName.toLowerCase() === selectedCategory.toLowerCase();
      });
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          (p.title || '').toLowerCase().includes(q) ||
          (p.brandName || p.brand || '').toLowerCase().includes(q) ||
          (p.categoryName || p.category || '').toLowerCase().includes(q) ||
          (p.sku || '').toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price_low') {
      list.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sortBy === 'price_high') {
      list.sort((a, b) => (b.price || 0) - (a.price || 0));
    } else if (sortBy === 'rating') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const storeName = store?.name || store?.sellerCompanyName || 'HINCH MART Store';
  const storeBanner = store?.bannerUrl || '';
  const storeLogo = store?.logoUrl || '';
  const storeInitials = storeName
    .split(' ')
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('') || 'HM';
  const storeRating = typeof store?.rating === 'number' && store.rating > 0 ? store.rating.toFixed(1) : '4.8';
  const storeReviewCount = store?.reviewCount || store?.totalReviews || 120;
  const storeDesc =
    store?.description ||
    'Verified wholesale building materials, hardware, and industrial supplies with fast site delivery and ITC GST billing.';
  const storeRadius = store?.serviceRadiusKm || 50;

  const handleShareStore = async () => {
    const res = await shareContent({
      title: storeName,
      text: `Browse verified industrial & construction materials at ${storeName} on HINCH MART`,
      url: `https://hinchmart.com/store/${encodeURIComponent(storeId || '')}`,
    });
    if (res === 'copied') {
      showToast('success', 'Store link copied to clipboard.', 'Link Copied');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7F8] pb-28 md:pb-20">
      {/* Play Store Sticky Store Header Bar (Mobile, Tablet & Web) */}
      <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-30 safe-area-top shadow-2xs">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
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
                <h1 className="text-sm sm:text-base font-extrabold text-[#0F172A] truncate">
                  {storeName}
                </h1>
                <span className="w-2 h-2 rounded-full bg-[#16A34A] shrink-0" />
              </div>
              <p className="text-[11px] text-[#64748B] truncate">
                Official Verified Store • ⚡ Instant Dispatch
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {!isNativePlatform() && (
              <a
                href="https://play.google.com/store/apps/details?id=com.hinch"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#ECFDF0] border border-[#BBF7D0] text-[#07852B] hover:bg-[#DCFCE7] text-[11px] font-bold transition-colors mr-1"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Play Store App</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}

            <button
              type="button"
              onClick={() => searchInputRef.current?.focus()}
              aria-label="Search in store"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-gray-100 cursor-pointer"
            >
              <Search className="w-4.5 h-4.5" />
            </button>

            <button
              type="button"
              onClick={handleShareStore}
              aria-label="Share store"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-gray-100 cursor-pointer"
            >
              <Share2 className="w-4.5 h-4.5" />
            </button>

            <Link
              to="/cart"
              aria-label="My Cart"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-gray-100 relative"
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

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-4 sm:space-y-5">
        {/* Store Hero Card (Matching VendorDetailScreen) */}
        <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_2px_10px_rgba(16,44,80,0.05)] overflow-hidden">
          {/* Cover Banner */}
          {storeBanner ? (
            <div className="h-32 sm:h-44 w-full bg-gray-100 relative">
              <img
                src={storeBanner}
                alt={storeName}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div
              className="h-28 sm:h-36 w-full relative overflow-hidden flex items-center justify-end pr-6"
              style={{ background: 'linear-gradient(135deg, #E02424 0%, #991B1B 100%)' }}
            >
              <Store className="w-28 h-28 text-white/10 -mr-2" />
            </div>
          )}

          {/* Identity Body */}
          <div className="px-4 sm:px-6 pb-4 sm:pb-5">
            <div className="flex items-end gap-3.5 -mt-8 sm:-mt-10 relative z-10">
              {/* Store Avatar with Verified Checkmark */}
              <div className="relative shrink-0">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white border-2 border-white shadow-md flex items-center justify-center overflow-hidden p-1">
                  {storeLogo ? (
                    <img
                      src={storeLogo}
                      alt={storeName}
                      className="w-full h-full object-contain rounded-xl"
                    />
                  ) : (
                    <div className="w-full h-full rounded-xl bg-[#1E293B] text-white font-black text-lg sm:text-xl flex items-center justify-center">
                      {storeInitials}
                    </div>
                  )}
                </div>
                <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center absolute -bottom-1 -right-1 shadow-xs">
                  <CheckCircle2 className="w-4.5 h-4.5 text-[#16A34A] fill-[#DCFCE7]" />
                </span>
              </div>

              {/* Store Name + Active + Rating Pills */}
              <div className="min-w-0 flex-1 pt-9 sm:pt-11">
                <h2 className="text-lg sm:text-2xl font-black text-[#0F172A] truncate">
                  {storeName}
                </h2>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#16A34A] text-[10px] font-extrabold tracking-wide">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                    ACTIVE STORE
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/12 text-[#078B01] text-[11px] font-bold">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    {storeRating} ({storeReviewCount})
                  </span>
                  {store?.city && (
                    <span className="text-[11px] font-medium text-[#64748B]">
                      {store.city}
                      {store.state ? `, ${store.state}` : ''}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#64748B] mt-3 line-clamp-2 leading-relaxed">
              {storeDesc}
            </p>

            {/* Trust Highlights Row */}
            <div className="mt-3.5 pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center gap-4 sm:gap-6 text-xs text-[#64748B] font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
                100% Genuine
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-[#16A34A]" />
                24h Dispatch
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#078B01]" />
                Within {storeRadius} km
              </span>
            </div>
          </div>
        </section>

        {/* In-Store Search Bar */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] px-3.5 py-2.5 flex items-center gap-2.5 shadow-2xs">
          <Search className="w-4.5 h-4.5 text-[#94A3B8] shrink-0" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search in ${storeName}...`}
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

        {/* Category Filter Pills */}
        {displayCategories.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {displayCategories.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-full text-xs whitespace-nowrap border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#078B01] border-[#078B01] text-white font-bold shadow-2xs'
                      : 'bg-white border-[#E2E8F0] text-[#0F172A] font-medium hover:border-[#078B01]/40'
                  }`}
                >
                  {cat.name}
                  {cat.count > 0 ? ` (${cat.count})` : ''}
                </button>
              );
            })}
          </div>
        )}

        {/* Store Catalog Controls & View Toggle */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-black text-[#0F172A]">Store Catalog</h3>
            <p className="text-xs text-[#64748B]">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'Product' : 'Products'} Available
            </p>
          </div>

          <div className="inline-flex items-center bg-[#EEF2F6] border border-[#E2E8F0] rounded-xl p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid View"
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-[#078B01] shadow-2xs'
                  : 'text-[#64748B]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List View"
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white text-[#078B01] shadow-2xs'
                  : 'text-[#64748B]'
              }`}
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sort Chips (Matching VendorDetailScreen) */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {[
            { key: 'popular', label: 'Popular' },
            { key: 'price_low', label: 'Price: Low to High' },
            { key: 'price_high', label: 'Price: High to Low' },
            { key: 'rating', label: 'Top Rated' },
          ].map((opt) => {
            const active = sortBy === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setSortBy(opt.key as SortOption)}
                className={`px-3 py-1.5 rounded-full text-xs border whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-[#DCFCE7] border-[#078B01] text-[#078B01] font-bold'
                    : 'bg-white border-[#E2E8F0] text-[#64748B] font-medium hover:text-[#0F172A]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Store Products Grid / List */}
        {isLoading || isLoadingProducts ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-3.5 space-y-3 animate-pulse"
              >
                <div className="aspect-square bg-gray-100 rounded-xl" />
                <div className="h-3.5 bg-gray-100 rounded w-3/4" />
                <div className="h-4 bg-gray-100 rounded w-1/2" />
                <div className="h-8 bg-gray-100 rounded-xl" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-[#F1F5F9] text-[#94A3B8] flex items-center justify-center mx-auto">
              <Package className="w-8 h-8" />
            </div>
            <h4 className="text-base font-extrabold text-[#0F172A]">
              {searchQuery ? 'No Matching Products' : 'No Products Listed'}
            </h4>
            <p className="text-xs text-[#64748B] max-w-sm mx-auto">
              {searchQuery
                ? `We couldn't find any products matching "${searchQuery}" in this store.`
                : 'This store has no active products listed in the selected category.'}
            </p>
            {(searchQuery.length > 0 || selectedCategory !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="px-4 py-2 rounded-xl bg-[#078B01] text-white text-xs font-bold cursor-pointer"
              >
                Clear All Filters
              </button>
            )}
          </div>
        ) : viewMode === 'grid' ? (
          <>
            <div className="grid grid-cols-2 sm:hidden gap-2.5">
              {filteredProducts.map((p) => (
                <MobileProductCard key={p.id} product={p} />
              ))}
            </div>
            <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </>
        ) : (
          <div className="space-y-3">
            {filteredProducts.map((p) => {
              const imgSrc =
                (p.images && p.images[0]) ||
                p.imageUrl ||
                'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=400&q=80';
              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-[#E2E8F0] p-3.5 sm:p-4 flex items-center gap-3.5 sm:gap-4 shadow-2xs hover:border-[#078B01]/40 transition-all"
                >
                  <Link
                    to={`/product/${p.id}`}
                    state={{ product: p }}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-[#F8FAFC] border border-gray-100 p-2 shrink-0 flex items-center justify-center"
                  >
                    <img src={imgSrc} alt={p.title} className="max-w-full max-h-full object-contain" />
                  </Link>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-[11px] font-bold text-[#07852B] uppercase tracking-wide truncate">
                      {p.brandName || p.brand || storeName}
                    </div>
                    <Link
                      to={`/product/${p.id}`}
                      state={{ product: p }}
                      className="text-sm sm:text-base font-bold text-[#0F172A] hover:text-[#078B01] line-clamp-2 block"
                    >
                      {p.title}
                    </Link>
                    <div className="flex items-center gap-2 text-xs text-[#64748B]">
                      <span className="text-base font-black text-[#0F172A]">{formatINR(p.price)}</span>
                      <span>/ {p.unit}</span>
                      {p.mrp && p.mrp > p.price && (
                        <span className="line-through text-[11px]">{formatINR(p.mrp)}</span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await addItem(p, p.moq || 1);
                      showToast('success', `Added ${p.title} to cart.`, 'Added to Cart');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#078B01] hover:bg-[#067401] text-white text-xs font-extrabold flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Bottom View Cart Pill (Matching VendorDetailScreen) */}
      {cart.items.length > 0 && (
        <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-30">
          <Link
            to="/cart"
            className="bg-[#078B01] hover:bg-[#067401] text-white rounded-full pl-3.5 pr-4 py-2.5 shadow-[0_8px_24px_rgba(7,139,1,0.35)] flex items-center gap-3 active:scale-95 transition-transform"
          >
            <div className="flex items-center gap-1.5 font-extrabold text-xs">
              <ShoppingCart className="w-4 h-4" />
              <span>{cart.items.length}</span>
            </div>
            <span className="text-xs font-extrabold">{formatINR(cart.grandTotal || cart.subtotal)}</span>
            <span className="inline-flex items-center gap-0.5 text-xs font-black pl-1 border-l border-white/25">
              <span>View Cart</span>
              <ChevronRight className="w-4 h-4" />
            </span>
          </Link>
        </div>
      )}
    </div>
  );
};

