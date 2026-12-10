import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { categoryApi } from '../api/categoryApi';
import { productApi } from '../api/productApi';
import type { Category, Subcategory, Product } from '../types';
import { MobileProductCard } from '../components/product/MobileProductCard';
import { MobileSearchOverlay } from '../components/mobile/MobileSearchOverlay';
import { CategoryPageSkeleton } from '../components/common/SkeletonLoaders';
import { useRFQModalStore } from '../store/useRFQModalStore';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { useAuthModalStore } from '../store/useAuthModalStore';
import { useWishlistStore } from '../store/useWishlistStore';
import { getCategoryImageUrl } from './HomePage';
import {
  ArrowLeft,
  Search,
  Heart,
  ShoppingCart,
  Package,
} from 'lucide-react';


interface SubcategoryShowcase {
  subcategory: Subcategory;
  products: Product[];
  brands: { name: string; count: number }[];
}

export const CategoryLandingPage: React.FC = () => {
  const { categorySlug } = useParams<{ categorySlug: string }>();
  const navigate = useNavigate();
  const { openRFQModal } = useRFQModalStore();
  const { cart } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  const { openAuthModal } = useAuthModalStore();
  const { items: wishlistItems } = useWishlistStore();
  const isUserLoggedIn = Boolean(isAuthenticated && (user.id || user.phone || user.email));

  const [category, setCategory] = useState<Category | null>(null);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMobileSubSlug, setSelectedMobileSubSlug] = useState<string>('all');
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  useEffect(() => {
    setSelectedMobileSubSlug('all');
  }, [categorySlug]);

  useEffect(() => {
    if (!categorySlug) return;
    setIsLoading(true);

    async function fetchCat() {
      let cat = await categoryApi.getCategoryBySlug(categorySlug!);
      if (!cat) {
        const resolvedId = await categoryApi.resolveCategoryId(categorySlug!);
        if (resolvedId) {
          try {
            cat = await categoryApi.getCategoryById(resolvedId);
          } catch {}
        }
      }
      return cat;
    }

    fetchCat()
      .then(async (cat) => {
        if (!cat) {
          setIsLoading(false);
          return;
        }
        setCategory(cat);

        // Fetch subcategories and category products in parallel
        const [subsRes, prodsRes] = await Promise.allSettled([
          cat.categoryId ? categoryApi.getSubcategories({ categoryId: cat.categoryId }) : Promise.resolve([]),
          productApi.getProducts({
            categoryId: cat.categoryId,
            category: cat.name,
            limit: 500,
          }),
        ]);

        let allSubs: Subcategory[] = (cat.subcategories || []).filter((s) => s.active !== false);
        if (subsRes.status === 'fulfilled' && subsRes.value.length > 0) {
          allSubs = subsRes.value.filter((s) => s.active !== false);
        }

        let catProducts: Product[] = [];
        if (prodsRes.status === 'fulfilled') {
          catProducts = prodsRes.value.products;
          setProducts(catProducts);
        }

        // If subcategories were not returned directly by backend, derive any mentioned in products
        const uniqueSubNames = new Set(allSubs.map((s) => s.name.toLowerCase()));
        catProducts.forEach((p) => {
          const sName = p.subcategoryName || p.subcategory;
          if (sName && !uniqueSubNames.has(sName.toLowerCase())) {
            uniqueSubNames.add(sName.toLowerCase());
            allSubs.push({
              id: `sub_${sName}`,
              subcategoryId: typeof p.subcategoryId === 'number' ? p.subcategoryId : 0,
              categoryId: cat.categoryId,
              name: sName,
              slug: sName.toLowerCase().replace(/\s+/g, '-'),
              active: true,
              sortOrder: 1,
              productCount: 1,
            });
          }
        });

        setSubcategories(allSubs.filter((s) => s.active !== false));
        setIsLoading(false);
      })
      .catch((err) => {
        console.error('Error loading category landing page:', err);
        setIsLoading(false);
      });
  }, [categorySlug]);

  // Group products into subcategory showcases
  const showcases: SubcategoryShowcase[] = useMemo(() => {
    if (!category) return [];

    return subcategories.map((sub) => {
      const subId = Number(sub.subcategoryId || sub.id || 0);
      const subName = (sub.name || '').toLowerCase().trim();
      const subSlug = (sub.slug || '').toLowerCase().trim();

      const subProds = products.filter((p) => {
        const pSubId = Number(p.subcategoryId || 0);
        if (subId > 0 && pSubId > 0 && pSubId === subId) return true;
        const pSubName = (p.subcategoryName || p.subcategory || '').toLowerCase().trim();
        if (subName && pSubName && (pSubName === subName || pSubName.includes(subName) || subName.includes(pSubName))) return true;
        const pSubSlug = pSubName.replace(/\s+/g, '-');
        if (subSlug && (pSubSlug === subSlug || pSubSlug.includes(subSlug))) return true;
        return false;
      });

      // Extract unique brands for this subcategory
      const brandMap = new Map<string, number>();
      subProds.forEach((p) => {
        if (p.brand) {
          brandMap.set(p.brand, (brandMap.get(p.brand) || 0) + 1);
        }
      });

      const brands = Array.from(brandMap.entries()).map(([name, count]) => ({
        name,
        count,
      }));

      return {
        subcategory: sub,
        products: subProds,
        brands,
      };
    });
  }, [category, subcategories, products]);

  const activeMobileShowcase = useMemo(() => {
    if (selectedMobileSubSlug === 'all') return null;
    return (
      showcases.find(
        (s) =>
          (s.subcategory.slug || s.subcategory.name.toLowerCase().replace(/\s+/g, '-')) ===
          selectedMobileSubSlug
      ) || null
    );
  }, [selectedMobileSubSlug, showcases]);

  if (isLoading) {
    return <CategoryPageSkeleton />;
  }

  if (!category) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-industrial-100 text-industrial-400 flex items-center justify-center mx-auto text-2xl">
          ??
        </div>
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-industrial-950">Category Not Found</h2>
          <p className="text-xs text-industrial-500 max-w-sm mx-auto">
            The requested category could not be located in our wholesale directory.
          </p>
        </div>
        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-600/20"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Browse All Materials</span>
        </Link>
      </div>
    );
  }

  const mobileDisplayedProducts = activeMobileShowcase ? activeMobileShowcase.products : products;
  const mobileHeadingTitle = activeMobileShowcase ? activeMobileShowcase.subcategory.name : 'All Products';

  return (
    <>
      <MobileSearchOverlay
        isOpen={isMobileSearchOpen}
        onClose={() => setIsMobileSearchOpen(false)}
      />

      {/* ================================================================
          UNIFIED SPLIT-RAIL CATEGORY VIEW (MOBILE, TABLET & WEB)
         ================================================================ */}
      <div className="min-h-screen flex flex-col bg-white">
        {/* Top App Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-3 pb-2.5 pt-[calc(env(safe-area-inset-top,0px)+0.625rem)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="w-9 h-9 -ml-1 rounded-full flex items-center justify-center text-[#07852B] hover:bg-gray-100 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-base font-black text-gray-950 truncate">
              {category.name}
            </h1>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileSearchOpen(true)}
              aria-label="Search"
              className="w-9 h-9 rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-100 cursor-pointer"
            >
              <Search className="w-4.5 h-4.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (!isUserLoggedIn) openAuthModal();
                else navigate('/wishlist');
              }}
              aria-label="Wishlist"
              className="w-9 h-9 rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-100 relative cursor-pointer"
            >
              <Heart className="w-4.5 h-4.5" />
              {wishlistItems.length > 0 && (
                <span className="w-4 h-4 bg-rose-500 text-white text-[9px] font-bold rounded-full absolute top-0.5 right-0 flex items-center justify-center">
                  {wishlistItems.length}
                </span>
              )}
            </button>
            <Link
              to="/cart"
              aria-label="Cart"
              className="w-9 h-9 rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-100 relative"
            >
              <ShoppingCart className="w-4.5 h-4.5" />
              {cart.items.length > 0 && (
                <span className="min-w-[16px] h-4 px-1 bg-[#07852B] text-white text-[9px] font-black rounded-full absolute top-0.5 right-0 flex items-center justify-center">
                  {cart.items.length}
                </span>
              )}
            </Link>
          </div>
        </header>

        {/* Split Body: Left Subcategory Rail + Right Product Grid */}
        <div className="flex-1 flex max-w-7xl w-full mx-auto min-h-[calc(100vh-58px)]">
          {/* Left Vertical Subcategory Rail */}
          <aside className="w-[88px] sm:w-[136px] md:w-[172px] shrink-0 bg-[#f5f7fa] border-r border-gray-200 overflow-y-auto no-scrollbar pb-8">
            {/* All Category Tile */}
            <button
              type="button"
              onClick={() => setSelectedMobileSubSlug('all')}
              className={`w-full px-1.5 py-3 flex flex-col items-center text-center gap-1.5 relative transition-colors cursor-pointer ${
                selectedMobileSubSlug === 'all'
                  ? 'bg-white text-[#07852B] font-extrabold'
                  : 'text-gray-600 font-medium hover:bg-white/60'
              }`}
            >
              {selectedMobileSubSlug === 'all' && (
                <span className="absolute left-0 top-2 bottom-2 w-1 bg-[#07852B] rounded-r-full" />
              )}
              <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-xl bg-white border border-gray-200/80 overflow-hidden p-1.5 flex items-center justify-center">
                <img
                  src={getCategoryImageUrl(category)}
                  alt={category.name}
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
              <span className="text-[10px] sm:text-xs leading-tight line-clamp-2 px-1">
                All {category.name}
              </span>
            </button>

            {/* Subcategory Tiles */}
            {subcategories.map((sub) => {
              const subSlug =
                sub.slug || sub.name.toLowerCase().replace(/\s+/g, '-');
              const active = selectedMobileSubSlug === subSlug;
              const subImg =
                sub.imageUrl && sub.imageUrl.trim() !== ''
                  ? sub.imageUrl
                  : getCategoryImageUrl({ name: sub.name });

              return (
                <button
                  key={sub.id || sub.name}
                  type="button"
                  onClick={() => setSelectedMobileSubSlug(subSlug)}
                  className={`w-full px-1.5 py-3 flex flex-col items-center text-center gap-1.5 relative transition-colors cursor-pointer border-t border-gray-200/50 ${
                    active
                      ? 'bg-white text-[#07852B] font-extrabold'
                      : 'text-gray-600 font-medium hover:bg-white/60'
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-2 bottom-2 w-1 bg-[#07852B] rounded-r-full" />
                  )}
                  <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-xl bg-white border border-gray-200/80 overflow-hidden p-1.5 flex items-center justify-center">
                    <img
                      src={subImg}
                      alt={sub.name}
                      className="w-full h-full object-contain rounded-lg"
                    />
                  </div>
                  <span className="text-[10px] sm:text-xs leading-snug line-clamp-2 px-1.5">
                    {sub.name}
                  </span>
                </button>
              );
            })}
          </aside>

          {/* Right Product Grid Pane */}
          <main className="flex-1 p-3 overflow-y-auto bg-white pb-12">
            <div className="mb-3">
              <div className="text-sm font-black text-gray-950 leading-tight">
                {mobileHeadingTitle}
              </div>
              <div className="text-[11px] text-gray-500 mt-0.5">
                {mobileDisplayedProducts.length} of {products.length} items
              </div>
            </div>

            {mobileDisplayedProducts.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3.5">
                {mobileDisplayedProducts.map((prod) => (
                  <MobileProductCard key={prod.id} product={prod} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center py-20 px-4 space-y-2.5">
                <div className="w-16 h-16 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center">
                  <Package className="w-8 h-8" />
                </div>
                <div className="text-sm font-extrabold text-gray-900">
                  No Products Available
                </div>
                <p className="text-xs text-gray-500 max-w-[220px]">
                  No products currently listed under this subcategory.
                </p>
                <button
                  type="button"
                  onClick={() => openRFQModal()}
                  className="mt-2 px-4 py-2 rounded-xl bg-[#07852B] text-white text-xs font-bold cursor-pointer"
                >
                  Request Custom Quote
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

    </>
  );
};
