import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { productApi } from '../api/productApi';
import { categoryApi } from '../api/categoryApi';
import { bannerApi } from '../api/bannerApi';
import { promotionApi } from '../api/promotionApi';
import type { Product, Category, Banner, ActiveVideoBanner } from '../types';
import { MobileProductCard } from '../components/product/MobileProductCard';
import { useCartStore } from '../store/useCartStore';
import {
  ArrowRight,
  Flame,
  ChevronRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  ArrowUp,
  ShoppingCart,
} from 'lucide-react';

export function getCategoryImageUrl(cat: { name?: string; slug?: string; imageUrl?: string; image?: string }): string {
  if (cat.imageUrl && cat.imageUrl.trim() !== '') return cat.imageUrl;
  if (cat.image && cat.image.trim() !== '') return cat.image;

  const name = (cat.name || cat.slug || '').toLowerCase();
  if (name.includes('steel') || name.includes('tmt') || name.includes('rebar')) {
    return 'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=400&q=80';
  }
  if (name.includes('cement') || name.includes('civil') || name.includes('concrete')) {
    return 'https://images.unsplash.com/photo-1590069261209-f8e9b8642343?auto=format&fit=crop&w=400&q=80';
  }
  if (name.includes('electrical') || name.includes('wire') || name.includes('switch')) {
    return 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=400&q=80';
  }
  if (name.includes('glass') || name.includes('glazing')) {
    return 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=80';
  }
  if (name.includes('exterior') || name.includes('facade') || name.includes('roof')) {
    return 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?auto=format&fit=crop&w=400&q=80';
  }
  if (name.includes('furniture') || name.includes('wood') || name.includes('interior')) {
    return 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=400&q=80';
  }
  if (name.includes('paint') || name.includes('finish') || name.includes('coat')) {
    return 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=400&q=80';
  }
  if (name.includes('pipe') || name.includes('plumb')) {
    return 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80';
  }
  if (name.includes('tool') || name.includes('machine')) {
    return 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=400&q=80';
  }
  if (name.includes('safety') || name.includes('ppe')) {
    return 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80';
  }
  return 'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=400&q=80';
}

export const HomePage: React.FC = () => {
  const { cart } = useCartStore();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [bulkDeals, setBulkDeals] = useState<Product[]>([]);
  const [moreProducts, setMoreProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [videoBanner, setVideoBanner] = useState<ActiveVideoBanner | null>(null);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const mobileVideoRef = useRef<HTMLVideoElement | null>(null);
  const mobileVideoContainerRef = useRef<HTMLDivElement | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 320);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setIsLoading(true);
    Promise.allSettled([
      productApi.getFeaturedProducts(),
      productApi.getBulkDeals(),
      productApi.getProducts({ limit: 20 }),
      categoryApi.getCategories({ includeSubcategories: true }),
      bannerApi.getBanners(),
      promotionApi.getActiveVideo(),
    ]).then(([featRes, dealsRes, allRes, catRes, banRes, promoRes]) => {
      if (featRes.status === 'fulfilled') setFeaturedProducts(featRes.value);
      if (dealsRes.status === 'fulfilled') setBulkDeals(dealsRes.value);
      if (allRes.status === 'fulfilled') setMoreProducts(allRes.value.products || []);
      if (catRes.status === 'fulfilled') setCategories(catRes.value);
      if (banRes.status === 'fulfilled') setBanners(banRes.value);
      if (promoRes.status === 'fulfilled' && promoRes.value) {
        setVideoBanner(promoRes.value);
      }
      setIsLoading(false);
    });
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const currentBanner = banners[activeSlide % (banners.length || 1)];

  const latestCartItem = cart.items.length > 0 ? cart.items[cart.items.length - 1] : null;
  const latestCartImg =
    latestCartItem?.imageUrl ||
    latestCartItem?.product?.imageUrl ||
    (latestCartItem?.product?.images && latestCartItem.product.images[0]) ||
    '';

  const combinedDeals = React.useMemo(() => {
    const seen = new Set<string>();
    const list: Product[] = [];
    for (const p of [...bulkDeals, ...featuredProducts, ...moreProducts]) {
      const k = String(p.id);
      if (!seen.has(k)) {
        seen.add(k);
        list.push(p);
      }
    }
    return list.slice(0, 20);
  }, [bulkDeals, featuredProducts, moreProducts]);

  return (
    <>
      {/* ================================================================
          UNIFIED PLAY STORE HOME UI (MOBILE, TABLET & WEB)
         ================================================================ */}
      <div
        className={`bg-[#F5F7F8] min-h-screen pt-3.5 sm:pt-5 ${cart.items.length > 0 ? 'pb-36 md:pb-8' : 'pb-24 md:pb-8'
          }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-7">
          {/* 1. Explore Categories (3-Column Full-Bleed Cards with Dark Navy Gradient) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-extrabold text-[#18212B] tracking-tight">
                Explore Categories
              </h2>
              <Link
                to="/categories"
                className="text-[12.5px] font-semibold text-[#07852B] flex items-center gap-0.5"
              >
                <span>View All</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5 sm:gap-3">
              {isLoading && categories.length === 0
                ? [...Array(9)].map((_, i) => (
                  <div
                    key={i}
                    className="aspect-[1/1.18] rounded-2xl bg-gray-200 animate-pulse"
                  />
                ))
                : categories.slice(0, 9).map((cat) => {
                  const subCount = Array.isArray(cat.subcategories) ? cat.subcategories.length : 0;
                  return (
                    <Link
                      key={cat.id}
                      to={`/category/${encodeURIComponent(
                        cat.slug || cat.name.toLowerCase().replace(/\s+/g, '-')
                      )}`}
                      className="aspect-[1/1.18] rounded-2xl overflow-hidden relative bg-[#EEF2F6] border border-[#102C50]/10 shadow-[0_3px_6px_rgba(16,44,80,0.09)] active:scale-[0.97] transition-transform"
                    >
                      <img
                        src={getCategoryImageUrl(cat)}
                        alt={cat.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <div
                        className="absolute inset-x-0 bottom-0 h-[58%] flex flex-col justify-end items-center pb-2 px-1.5 text-center"
                        style={{
                          background:
                            'linear-gradient(to bottom, rgba(16,44,80,0) 0%, rgba(16,44,80,0.22) 44%, rgba(10,26,48,0.85) 100%)',
                        }}
                      >
                        <span className="text-[13px] font-bold text-white leading-tight line-clamp-1 drop-shadow">
                          {cat.name}
                        </span>
                        {subCount > 0 && (
                          <span className="text-[10.5px] font-medium text-white/90 mt-0.5 leading-tight truncate max-w-full">
                            {subCount} {subCount === 1 ? 'Subcategory' : 'Subcategories'}
                          </span>
                        )}
                      </div>
                    </Link>
                  );
                })}
            </div>
          </section>

          {/* 2. Promotional Video Banner Card */}
          {(isLoading && !videoBanner && banners.length === 0) ? (
            <div className="rounded-2xl bg-gray-200 aspect-[16/10] sm:aspect-auto sm:h-[260px] md:h-[320px] lg:h-[360px] animate-pulse" />
          ) : videoBanner ? (
            <div
              ref={mobileVideoContainerRef}
              className="relative rounded-2xl overflow-hidden shadow-md bg-black aspect-[16/10] sm:aspect-auto sm:h-[260px] md:h-[320px] lg:h-[360px]"
            >
              <Link
                to={videoBanner.targetScreen || '/catalog'}
                className="absolute inset-0 block w-full h-full z-10"
                aria-label={videoBanner.title || 'Promotional Banner'}
              >
                <video
                  ref={mobileVideoRef}
                  src={videoBanner.videoUrl}
                  poster={videoBanner.posterUrl}
                  autoPlay
                  muted={isVideoMuted}
                  loop
                  playsInline
                  className="w-full h-full object-cover object-center"
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                />
              </Link>

              {/* Top-Right Controls: Mute & Fullscreen */}
              <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (mobileVideoRef.current) {
                      mobileVideoRef.current.muted = !isVideoMuted;
                      setIsVideoMuted(!isVideoMuted);
                    }
                  }}
                  aria-label={isVideoMuted ? 'Unmute video' : 'Mute video'}
                  className="w-9 h-9 rounded-full bg-black/55 backdrop-blur-md text-white flex items-center justify-center cursor-pointer"
                >
                  {isVideoMuted ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const el = mobileVideoContainerRef.current || mobileVideoRef.current;
                    if (el && el.requestFullscreen) {
                      el.requestFullscreen().catch(() => { });
                    }
                  }}
                  aria-label="Fullscreen video"
                  className="w-9 h-9 rounded-full bg-black/55 backdrop-blur-md text-white flex items-center justify-center cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>

              {/* Bottom-Left Pill: Pause / Play */}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (mobileVideoRef.current) {
                    if (isPlaying) {
                      mobileVideoRef.current.pause();
                      setIsPlaying(false);
                    } else {
                      mobileVideoRef.current.play().catch(() => { });
                      setIsPlaying(true);
                    }
                  }
                }}
                className="absolute left-3 bottom-3 z-20 px-3.5 py-2 rounded-full bg-black/65 backdrop-blur-md text-white text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-white" />
                    <span>Pause Video</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Play Video</span>
                  </>
                )}
              </button>

              {/* Bottom-Right Pill: Playing Live */}
              <div className="absolute right-3 bottom-3 z-20 px-3 py-1.5 rounded-full bg-black/65 backdrop-blur-md text-white text-[11px] font-semibold flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-emerald-400 animate-pulse' : 'bg-gray-400'
                    }`}
                />
                <span>{isPlaying ? 'Playing Live' : 'Paused'}</span>
              </div>
            </div>
          ) : banners.length > 0 && currentBanner ? (
            <Link
              to={currentBanner.targetUrl || '/catalog'}
              className="block rounded-2xl overflow-hidden shadow-md bg-[#102C50] text-white p-5 relative"
            >
              <div className="text-lg font-black uppercase">{currentBanner.title}</div>
              <div className="text-xs text-white/80 mt-1">
                {currentBanner.subtitle || 'Direct Mill & Manufacturer Wholesale Deals'}
              </div>
              <span className="inline-flex items-center gap-1 mt-3 px-3.5 py-1.5 rounded-full bg-white text-[#102C50] text-[11px] font-extrabold">
                Shop Now <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
          ) : null}

          {/* 3. More Categories (3-Column Full-Bleed Grid) */}
          {categories.length > 9 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-extrabold text-[#18212B] tracking-tight">
                  More Categories
                </h2>
                <Link
                  to="/categories"
                  className="text-[12.5px] font-semibold text-[#07852B] flex items-center gap-0.5"
                >
                  <span>View All</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5 sm:gap-3">
                {categories.slice(9).map((cat) => {
                  const subCount = Array.isArray(cat.subcategories) ? cat.subcategories.length : 0;
                  return (
                    <Link
                      key={cat.id}
                      to={`/category/${encodeURIComponent(
                        cat.slug || cat.name.toLowerCase().replace(/\s+/g, '-')
                      )}`}
                      className="aspect-[1/1.18] rounded-2xl overflow-hidden relative bg-[#EEF2F6] border border-[#102C50]/10 shadow-[0_3px_6px_rgba(16,44,80,0.09)] active:scale-[0.97] transition-transform"
                    >
                      <img
                        src={getCategoryImageUrl(cat)}
                        alt={cat.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <div
                        className="absolute inset-x-0 bottom-0 h-[58%] flex flex-col justify-end items-center pb-2 px-1.5 text-center"
                        style={{
                          background:
                            'linear-gradient(to bottom, rgba(16,44,80,0) 0%, rgba(16,44,80,0.22) 44%, rgba(10,26,48,0.85) 100%)',
                        }}
                      >
                        <span className="text-[13px] font-bold text-white leading-tight line-clamp-1 drop-shadow">
                          {cat.name}
                        </span>
                        {subCount > 0 && (
                          <span className="text-[10.5px] font-medium text-white/90 mt-0.5 leading-tight truncate max-w-full">
                            {subCount} {subCount === 1 ? 'Subcategory' : 'Subcategories'}
                          </span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* 4. Hot Deals (2-Column Product Feed with Flame Badge) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-[#FFF3E6] flex items-center justify-center animate-pulse">
                  <Flame className="w-4 h-4 text-[#EA580C]" />
                </span>
                <h2 className="text-[18px] font-extrabold text-[#18212B] tracking-tight">
                  Hot Deals
                </h2>
              </div>
              <Link
                to="/catalog?deals=true"
                className="text-[12.5px] font-semibold text-[#07852B] flex items-center gap-0.5"
              >
                <span>View All</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-4">
              {isLoading && combinedDeals.length === 0
                ? [...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-2xl border border-gray-200 p-3 space-y-2.5 animate-pulse"
                  >
                    <div className="aspect-square bg-gray-200 rounded-xl" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                    <div className="h-3.5 bg-gray-200 rounded w-5/6" />
                    <div className="h-7 bg-gray-100 rounded-xl" />
                  </div>
                ))
                : combinedDeals.map((product) => (
                  <MobileProductCard key={product.id} product={product} />
                ))}
            </div>
          </section>

          {/* Floating View Cart Pill (Matching Play Store HomeScreen) */}
          {cart.items.length > 0 && (
            <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-30 md:hidden">
              <Link
                to="/cart"
                className="bg-[#07852B] hover:bg-[#066F24] text-white rounded-full pl-2 pr-3.5 py-1.5 shadow-[0_8px_24px_rgba(7,133,43,0.35)] flex items-center gap-2.5 active:scale-95 transition-transform"
              >
                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center overflow-hidden shrink-0">
                  {latestCartImg ? (
                    <img
                      src={latestCartImg}
                      alt=""
                      className="w-full h-full object-contain p-0.5"
                    />
                  ) : (
                    <ShoppingCart className="w-4 h-4 text-[#07852B]" />
                  )}
                </div>
                <div className="leading-tight">
                  <div className="text-xs font-extrabold">View cart</div>
                  <div className="text-[10px] text-white/90 font-medium">
                    {cart.items.length} {cart.items.length === 1 ? 'Item' : 'Items'}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-white shrink-0" />
              </Link>
            </div>
          )}

          {/* Floating Scroll to Top Pill */}
          {showScrollTop && (
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className={`fixed right-4 z-30 md:hidden bg-[#07852B] hover:bg-[#066F24] text-white text-xs font-bold px-3.5 py-2 rounded-full shadow-lg flex items-center gap-1 active:scale-95 transition-transform cursor-pointer ${cart.items.length > 0 ? 'bottom-32 md:bottom-6' : 'bottom-20 md:bottom-6'
                }`}
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>Top</span>
            </button>
          )}
        </div>
      </div>
    </>
  );
};
