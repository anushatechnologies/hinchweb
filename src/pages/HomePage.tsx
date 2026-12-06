import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';

import { productApi } from '../api/productApi';
import { bannerApi } from '../api/bannerApi';
import { promotionApi } from '../api/promotionApi';

import type {
  Product,
  Banner,
  ActiveVideoBanner,
} from '../types';

import { ProductCard } from '../components/product/ProductCard';
import { CategoryRibbon } from '../components/layout/CategoryRibbon';

import {
  ArrowRight,
  Flame,
  ChevronRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
  RefreshCw,
  ShoppingBag,
  Package,
  Truck,
  ShieldCheck,
} from 'lucide-react';

export function getCategoryImageUrl(cat: {
  name?: string;
  slug?: string;
  imageUrl?: string;
  image?: string;
}): string {
  if (cat.imageUrl && cat.imageUrl.trim() !== '') {
    return cat.imageUrl;
  }

  if (cat.image && cat.image.trim() !== '') {
    return cat.image;
  }

  const name = (cat.name || cat.slug || '').toLowerCase();

  if (
    name.includes('steel') ||
    name.includes('tmt') ||
    name.includes('rebar')
  ) {
    return 'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=400&q=80';
  }

  if (
    name.includes('cement') ||
    name.includes('civil') ||
    name.includes('concrete')
  ) {
    return 'https://images.unsplash.com/photo-1590069261209-f8e9b8642343?auto=format&fit=crop&w=400&q=80';
  }

  if (
    name.includes('electrical') ||
    name.includes('wire') ||
    name.includes('switch')
  ) {
    return 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=400&q=80';
  }

  if (
    name.includes('glass') ||
    name.includes('glazing')
  ) {
    return 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=80';
  }

  if (
    name.includes('exterior') ||
    name.includes('facade') ||
    name.includes('roof')
  ) {
    return 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?auto=format&fit=crop&w=400&q=80';
  }

  if (
    name.includes('furniture') ||
    name.includes('wood') ||
    name.includes('interior')
  ) {
    return 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=400&q=80';
  }

  if (
    name.includes('paint') ||
    name.includes('finish') ||
    name.includes('coat')
  ) {
    return 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=400&q=80';
  }

  if (
    name.includes('pipe') ||
    name.includes('plumb')
  ) {
    return 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80';
  }

  if (
    name.includes('tool') ||
    name.includes('machine')
  ) {
    return 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=400&q=80';
  }

  if (
    name.includes('safety') ||
    name.includes('ppe')
  ) {
    return 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80';
  }

  return 'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=400&q=80';
}

const heroSlides = [
  {
    label: 'YOUR B2B MARKETPLACE',
    title: 'Everything Your Business Needs, All in One Place.',
    description:
      'Discover construction materials, electricals, hardware and more. Simplify the way your business sources products.',
    buttonText: 'Explore Products',
    targetUrl: '/catalog',
    benefits: [
      'Business-focused Marketplace',
      'Wide Product Selection',
      'Simplified Procurement',
    ],
  },
  {
    label: 'BULK PURCHASING',
    title: 'Buy Smarter. Save More on Every Order.',
    description:
      'Find wholesale products and bulk purchasing opportunities for your business. Discover the right products for your next project.',
    buttonText: 'Explore Bulk Deals',
    targetUrl: '/catalog?deals=true',
    benefits: [
      'Wholesale Product Discovery',
      'Bulk Purchasing Opportunities',
      'Business-focused Marketplace',
    ],
  },
  {
    label: 'SMARTER PROCUREMENT',
    title: 'Make Your Next Procurement Simpler.',
    description:
      'Bring your product discovery and purchasing journey together with HinchMart. Find materials for your business in one place.',
    buttonText: 'Start Shopping',
    targetUrl: '/catalog',
    benefits: [
      'Multiple Product Categories',
      'Simplified Product Discovery',
      'Wholesale Product Discovery',
    ],
  },
];

export const HomePage: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [bulkDeals, setBulkDeals] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);

  const [videoBanner, setVideoBanner] =
    useState<ActiveVideoBanner | null>(null);

  const [activeSlide, setActiveSlide] = useState(0);

  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHeroHovered, setIsHeroHovered] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  const [featuredError, setFeaturedError] = useState(false);
  const [bulkDealsError, setBulkDealsError] = useState(false);
  const [bannerError, setBannerError] = useState(false);

  const loadHomePageData = async () => {
    setIsLoading(true);

    setFeaturedError(false);
    setBulkDealsError(false);
    setBannerError(false);

    try {
      const results = await Promise.allSettled([
        productApi.getFeaturedProducts(),
        productApi.getBulkDeals(),
        bannerApi.getBanners(),
        promotionApi.getActiveVideo(),
      ]);

      const [featRes, dealsRes, banRes, promoRes] = results;

      if (featRes.status === 'fulfilled') {
        setFeaturedProducts(featRes.value);
      } else {
        setFeaturedProducts([]);
        setFeaturedError(true);
      }

      if (dealsRes.status === 'fulfilled') {
        setBulkDeals(dealsRes.value);
      } else {
        setBulkDeals([]);
        setBulkDealsError(true);
      }

      if (banRes.status === 'fulfilled') {
        setBanners(banRes.value);
      } else {
        setBanners([]);
        setBannerError(true);
      }

      if (promoRes.status === 'fulfilled') {
        setVideoBanner(promoRes.value || null);
      } else {
        setVideoBanner(null);
      }
    } catch (error) {
      console.error('Unexpected homepage loading error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadHomePageData();
  }, []);

  useEffect(() => {
    if (isHeroHovered) return;

    const timer = window.setInterval(() => {
      setActiveSlide((previous) =>
        (previous + 1) % heroSlides.length
      );
    }, 6000);

    return () => window.clearInterval(timer);
  }, [isHeroHovered]);

  const toggleVideoPlayback = () => {
    if (!videoRef.current) return;

    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch((error) => {
        console.error('Video playback failed:', error);
      });
    }
  };

  const toggleVideoMute = () => {
    if (!videoRef.current) return;

    const nextMutedState = !isVideoMuted;

    videoRef.current.muted = nextMutedState;

    setIsVideoMuted(nextMutedState);
  };

  const currentSlide = heroSlides[activeSlide];

  return (
    <div className="space-y-6 bg-industrial-50/60 pb-16">
      <CategoryRibbon />

      <section className="mx-auto w-full max-w-[1720px] px-3 sm:px-6 lg:px-12">
        {isLoading && !videoBanner ? (
          <div className="grid min-h-[460px] animate-pulse overflow-hidden rounded-2xl bg-industrial-100 lg:grid-cols-[65fr_35fr] lg:rounded-3xl">
            <div className="p-8 sm:p-12">
              <div className="mb-5 h-5 w-40 rounded bg-industrial-200" />
              <div className="mb-4 h-12 w-3/4 rounded bg-industrial-200" />
              <div className="h-4 w-full rounded bg-industrial-200" />
              <div className="mt-3 h-4 w-2/3 rounded bg-industrial-200" />
              <div className="mt-8 h-12 w-40 rounded-xl bg-industrial-200" />
            </div>

            <div className="min-h-[220px] bg-industrial-200 lg:min-h-full" />
          </div>
        ) : (
          <div
            className="relative grid min-h-[460px] overflow-hidden rounded-2xl border border-industrial-200 bg-white shadow-card lg:grid-cols-[65fr_35fr] lg:rounded-3xl"
            onMouseEnter={() => setIsHeroHovered(true)}
            onMouseLeave={() => setIsHeroHovered(false)}
          >
            <div className="relative flex min-h-[430px] flex-col justify-between overflow-hidden bg-gradient-to-br from-white via-white to-brand-50 px-6 py-10 sm:px-10 sm:py-12 lg:px-12 lg:py-12 xl:px-16">
              <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-100/40 blur-3xl" />

              <div className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-blue-100/30 blur-3xl" />

              <div className="relative z-10">
                <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-4 py-2.5">
                  <span className="h-2 w-2 rounded-full bg-brand-600" />

                  <span className="font-sans text-[10px] font-extrabold tracking-[0.16em] text-brand-800 sm:text-xs">
                    {currentSlide.label}
                  </span>
                </div>

                <div
                  key={activeSlide}
                  className="animate-[heroFadeIn_500ms_ease-out]"
                >
                  <h1 className="max-w-[760px] font-sans text-[34px] font-extrabold leading-[1.12] tracking-[-0.04em] text-industrial-950 sm:text-[42px] lg:text-[46px] xl:text-[54px]">
                    {currentSlide.title}
                  </h1>

                  <p className="mt-6 max-w-[650px] font-sans text-[15px] leading-7 text-industrial-600 sm:text-base sm:leading-8 lg:text-[17px]">
                    {currentSlide.description}
                  </p>
                </div>

                <div className="mt-9">
                  <Link
                    to={currentSlide.targetUrl}
                    className="group inline-flex min-h-[54px] items-center justify-center gap-4 rounded-xl bg-brand-700 px-8 py-4 font-sans text-sm font-bold text-white shadow-lg shadow-brand-700/20 transition-all duration-300 hover:-translate-y-1 hover:bg-brand-800 hover:shadow-xl"
                  >
                    {currentSlide.buttonText}

                    <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </div>

                <div className="mt-10 border-t border-industrial-200 pt-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                        <ShieldCheck className="h-[18px] w-[18px]" />
                      </div>

                      <span className="font-sans text-xs font-semibold leading-5 text-industrial-700">
                        {currentSlide.benefits[0]}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                        <Package className="h-[18px] w-[18px]" />
                      </div>

                      <span className="font-sans text-xs font-semibold leading-5 text-industrial-700">
                        {currentSlide.benefits[1]}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                        <Truck className="h-[18px] w-[18px]" />
                      </div>

                      <span className="font-sans text-xs font-semibold leading-5 text-industrial-700">
                        {currentSlide.benefits[2]}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="group relative min-h-[280px] overflow-hidden bg-industrial-950 sm:min-h-[360px] lg:min-h-full">
              {videoBanner ? (
                <>
                  <video
                    ref={videoRef}
                    src={videoBanner.videoUrl}
                    poster={videoBanner.posterUrl}
                    autoPlay
                    muted={isVideoMuted}
                    loop
                    playsInline
                    className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.015]"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                  />

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />

                  <div className="absolute left-4 top-5 z-20 sm:left-5 sm:top-7">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-3 py-1.5 backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />

                      <span className="font-sans text-[9px] font-bold tracking-[0.1em] text-white sm:text-xs">
                        DISCOVER HINCHMART
                      </span>
                    </div>
                  </div>

                  <div className="pointer-events-none absolute bottom-7 left-4 z-20 max-w-[75%] sm:left-5">
                    <p className="font-sans text-xs font-semibold text-white sm:text-sm">
                      A smarter way to source products.
                    </p>

                    <p className="mt-1 font-sans text-[10px] text-white/70 sm:text-xs">
                      Discover. Compare. Procure.
                    </p>
                  </div>

                  <div className="absolute bottom-5 right-4 z-30 flex items-center gap-2 sm:right-5 sm:bottom-7">
                    <button
                      type="button"
                      onClick={toggleVideoPlayback}
                      aria-label={
                        isPlaying ? 'Pause video' : 'Play video'
                      }
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:bg-black/80"
                    >
                      {isPlaying ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="ml-0.5 h-4 w-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={toggleVideoMute}
                      aria-label={
                        isVideoMuted ? 'Unmute video' : 'Mute video'
                      }
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:bg-black/80"
                    >
                      {isVideoMuted ? (
                        <VolumeX className="h-4 w-4" />
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </>
              ) : (
                <div className="relative flex min-h-[280px] h-full flex-col items-center justify-center bg-gradient-to-br from-industrial-900 to-industrial-950 p-6 text-center text-white sm:min-h-[360px]">
                  {banners[activeSlide]?.imageUrl && (
                    <img
                      src={banners[activeSlide].imageUrl}
                      alt={currentSlide.title}
                      className="absolute inset-0 h-full w-full object-cover opacity-50"
                    />
                  )}

                  <div className="absolute inset-0 bg-black/30" />

                  <div className="relative z-10">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
                      <ShoppingBag className="h-7 w-7" />
                    </div>

                    <h2 className="font-sans text-xl font-bold">
                      Discover HinchMart
                    </h2>

                    <p className="mt-2 font-sans text-sm text-white/70">
                      Your B2B marketplace for smarter procurement.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {bannerError && !isLoading && (
          <p className="mt-2 text-xs text-industrial-500">
            Some promotional content could not be loaded. Default hero content is being displayed.
          </p>
        )}
      </section>

      {(isLoading || bulkDeals.length > 0 || bulkDealsError) && (
        <section className="mx-auto w-full max-w-[1720px] px-3 sm:px-6 lg:px-12">
          <div className="rounded-2xl border border-industrial-800 bg-gradient-to-r from-industrial-950 via-slate-900 to-industrial-950 p-3 text-white shadow-2xl sm:rounded-3xl sm:p-8">
            <div className="mb-4 flex flex-col items-start justify-between gap-3 border-b border-industrial-800 pb-4 sm:mb-6 sm:flex-row sm:items-end sm:gap-4 sm:pb-6">
              <div>
                <div className="mb-1 inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-amber-400 sm:text-xs">
                  <Flame className="h-4 w-4 animate-bounce text-amber-400" />
                  <span>Direct Mill & Manufacturer Deals</span>
                </div>

                <h2 className="text-xl font-black text-white sm:text-3xl">
                  Bulk Wholesale Tier Pricing
                </h2>

                <p className="mt-1 text-[11px] text-industrial-400 sm:text-xs">
                  Direct factory wholesale rates with bulk volume discounts.
                </p>
              </div>

              <Link
                to="/catalog?deals=true"
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-[11px] font-bold text-white shadow-md shadow-brand-600/30 transition-all hover:bg-brand-500 sm:px-4 sm:text-xs"
              >
                <span>Explore All Deals</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {isLoading && (
              <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-6 lg:grid-cols-4">
                {[...Array(4)].map((_, index) => (
                  <div
                    key={index}
                    className="h-64 animate-pulse rounded-xl bg-white/10 sm:h-80"
                  />
                ))}
              </div>
            )}

            {!isLoading && bulkDealsError && (
              <div className="py-8 text-center">
                <p className="text-sm font-semibold text-white sm:text-base">
                  We couldn't load bulk deals.
                </p>

                <button
                  type="button"
                  onClick={loadHomePageData}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-industrial-950 hover:bg-industrial-100"
                >
                  <RefreshCw className="h-4 w-4" />
                  Retry
                </button>
              </div>
            )}

            {!isLoading &&
              !bulkDealsError &&
              bulkDeals.length === 0 && (
                <p className="py-8 text-center text-sm text-industrial-300">
                  No bulk wholesale deals are available right now.
                </p>
              )}

            {!isLoading &&
              !bulkDealsError &&
              bulkDeals.length > 0 && (
                <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-6 lg:grid-cols-4">
                  {bulkDeals.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                    />
                  ))}
                </div>
              )}
          </div>
        </section>
      )}

      <section className="mx-auto w-full max-w-[1720px] px-3 sm:px-6 lg:px-12">
        <div className="mb-4 flex items-start justify-between gap-2 sm:mb-6 sm:gap-4">
          <div className="min-w-0">
            <div className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-brand-600 sm:text-xs">
              Primary B2B Inventory
            </div>

            <h2 className="text-lg font-black leading-tight text-industrial-950 min-[400px]:text-xl sm:text-3xl">
              Verified Wholesale Catalog
            </h2>
          </div>

          <Link
            to="/catalog"
            className="mt-4 flex shrink-0 items-center gap-1 text-[10px] font-bold text-industrial-600 hover:text-industrial-900 sm:text-xs"
          >
            <span>View Full Catalog</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {isLoading &&
            [...Array(4)].map((_, index) => (
              <div
                key={index}
                className="h-72 animate-pulse space-y-3 rounded-xl border border-industrial-200 bg-white p-2.5 sm:h-96 sm:space-y-4 sm:rounded-2xl sm:p-4"
              >
                <div className="aspect-[4/3] rounded-xl bg-industrial-200" />
                <div className="h-4 w-3/4 rounded bg-industrial-200" />
                <div className="h-3 w-1/2 rounded bg-industrial-200" />
                <div className="mt-4 h-10 rounded-xl bg-industrial-100" />
              </div>
            ))}

          {!isLoading && featuredError && (
            <div className="col-span-full rounded-2xl border border-red-200 bg-white p-6 text-center sm:p-10">
              <p className="text-sm font-semibold text-industrial-800 sm:text-base">
                We couldn't load featured products.
              </p>

              <p className="mt-2 text-xs text-industrial-500 sm:text-sm">
                Please check your connection and try again.
              </p>

              <button
                type="button"
                onClick={loadHomePageData}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
              >
                <RefreshCw className="h-4 w-4" />
                Retry
              </button>
            </div>
          )}

          {!isLoading &&
            !featuredError &&
            featuredProducts.length === 0 && (
              <div className="col-span-full rounded-2xl border border-industrial-200 bg-white p-6 text-center sm:p-10">
                <p className="text-sm font-semibold text-industrial-800 sm:text-base">
                  No featured products are available right now.
                </p>

                <p className="mt-2 text-xs text-industrial-500 sm:text-sm">
                  Please check the full catalog for available products.
                </p>

                <Link
                  to="/catalog"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
                >
                  Browse Catalog
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}

          {!isLoading &&
            !featuredError &&
            featuredProducts.length > 0 &&
            featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
        </div>
      </section>

      <style>
        {`
          @keyframes heroFadeIn {
            from {
              opacity: 0;
              transform: translateY(12px);
            }

            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .animate-\\[heroFadeIn_500ms_ease-out\\] {
              animation: none;
            }
          }
        `}
      </style>
    </div>
  );
};

export default HomePage;