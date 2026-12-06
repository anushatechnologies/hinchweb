import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import { Link, useLocation } from 'react-router-dom';

import {
  ArrowUpRight,
  Cable,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircuitBoard,
  Layers3,
  Lightbulb,
  Package,
  Plug,
  Wrench,
  Zap,
} from 'lucide-react';

import { categoryApi } from '../../api/categoryApi';

import type { Category, Subcategory } from '../../types';

// ==========================================
// TYPES
// ==========================================

interface CategoryRibbonProps {
  activeSlug?: string;
  activeName?: string;
}

// ==========================================
// SLUG HELPER
// ==========================================

const createSlug = (value: string) => {
  return value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-');
};

// ==========================================
// CATEGORY IMAGE RESOLVER
// ==========================================

export function getCategoryCutoutIcon(cat: {
  name?: string;
  slug?: string;
  imageUrl?: string;
}): string {
  if (cat.imageUrl && cat.imageUrl.trim() !== '') {
    return cat.imageUrl;
  }

  const name = (cat.name || cat.slug || '').toLowerCase();

  if (
    name.includes('elect') ||
    name.includes('appliance') ||
    name.includes('wire') ||
    name.includes('switch')
  ) {
    return 'https://cdn-icons-png.flaticon.com/512/3652/3652191.png';
  }

  if (
    name.includes('civil') ||
    name.includes('construct') ||
    name.includes('steel') ||
    name.includes('cement') ||
    name.includes('rebar')
  ) {
    return 'https://cdn-icons-png.flaticon.com/512/2821/2821915.png';
  }

  if (
    name.includes('tool') ||
    name.includes('machin') ||
    name.includes('hardware')
  ) {
    return 'https://cdn-icons-png.flaticon.com/512/3076/3076935.png';
  }

  if (
    name.includes('furnitur') ||
    name.includes('office') ||
    name.includes('chair') ||
    name.includes('desk') ||
    name.includes('wood')
  ) {
    return 'https://cdn-icons-png.flaticon.com/512/2965/2965300.png';
  }

  if (
    name.includes('safety') ||
    name.includes('ppe') ||
    name.includes('helmet') ||
    name.includes('shoe')
  ) {
    return 'https://cdn-icons-png.flaticon.com/512/3061/3061614.png';
  }

  if (
    name.includes('plumb') ||
    name.includes('pipe') ||
    name.includes('valve')
  ) {
    return 'https://cdn-icons-png.flaticon.com/512/1039/1039328.png';
  }

  if (
    name.includes('exterior') ||
    name.includes('facade') ||
    name.includes('roof') ||
    name.includes('paint')
  ) {
    return 'https://cdn-icons-png.flaticon.com/512/3176/3176396.png';
  }

  if (
    name.includes('interior') ||
    name.includes('decor') ||
    name.includes('light') ||
    name.includes('glass')
  ) {
    return 'https://cdn-icons-png.flaticon.com/512/2590/2590505.png';
  }

  if (name.includes('medical') || name.includes('lab')) {
    return 'https://cdn-icons-png.flaticon.com/512/2869/2869684.png';
  }

  if (name.includes('agri') || name.includes('garden')) {
    return 'https://cdn-icons-png.flaticon.com/512/3043/3043888.png';
  }

  if (name.includes('packag') || name.includes('handl')) {
    return 'https://cdn-icons-png.flaticon.com/512/2897/2897818.png';
  }

  if (name.includes('auto')) {
    return 'https://cdn-icons-png.flaticon.com/512/3063/3063823.png';
  }

  return 'https://cdn-icons-png.flaticon.com/512/2821/2821915.png';
}

// ==========================================
// SUBCATEGORY ICON RESOLVER
// ==========================================

const getSubcategoryIcon = (name: string) => {
  const value = name.toLowerCase();

  if (
    value.includes('wire') ||
    value.includes('cable')
  ) {
    return Cable;
  }

  if (
    value.includes('switch') ||
    value.includes('socket') ||
    value.includes('plug')
  ) {
    return Plug;
  }

  if (
    value.includes('circuit') ||
    value.includes('breaker') ||
    value.includes('panel')
  ) {
    return CircuitBoard;
  }

  if (
    value.includes('light') ||
    value.includes('lamp') ||
    value.includes('bulb')
  ) {
    return Lightbulb;
  }

  if (
    value.includes('tool') ||
    value.includes('machine') ||
    value.includes('hardware')
  ) {
    return Wrench;
  }

  if (
    value.includes('power') ||
    value.includes('motor') ||
    value.includes('electrical')
  ) {
    return Zap;
  }

  return Package;
};

// ==========================================
// CATEGORY RIBBON COMPONENT
// ==========================================

export const CategoryRibbon: React.FC<CategoryRibbonProps> = ({
  activeSlug,
  activeName,
}) => {
  // ========================================
  // STATE
  // ========================================

  const [categories, setCategories] = useState<Category[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  const [canScrollLeft, setCanScrollLeft] = useState(false);

  const [canScrollRight, setCanScrollRight] = useState(false);

  const [hoveredCategory, setHoveredCategory] =
    useState<Category | null>(null);

  const [mobileOpenCategory, setMobileOpenCategory] =
    useState<string | null>(null);

  const location = useLocation();

  // ========================================
  // REFS
  // ========================================

  const ribbonRef = useRef<HTMLDivElement>(null);

  const megaMenuRef = useRef<HTMLDivElement>(null);

  const closeMenuTimer =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  // ========================================
  // FETCH DYNAMIC CATEGORIES
  // ========================================

  useEffect(() => {
    let isMounted = true;

    const fetchCategories = async () => {
      try {
        const data = await categoryApi.getCategories({
          active: true,
          includeSubcategories: true,
        });

        if (isMounted) {
          setCategories(data);
        }
      } catch (error) {
        console.error('Failed to load categories:', error);

        if (isMounted) {
          setCategories([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  // ========================================
  // SCROLL POSITION DETECTION
  // ========================================

  const updateScrollButtons = useCallback(() => {
    const container = ribbonRef.current;

    if (!container) return;

    const maxScrollLeft =
      container.scrollWidth - container.clientWidth;

    setCanScrollLeft(container.scrollLeft > 2);

    setCanScrollRight(
      container.scrollLeft < maxScrollLeft - 2
    );
  }, []);

  useEffect(() => {
    const container = ribbonRef.current;

    if (!container) return;

    updateScrollButtons();

    container.addEventListener(
      'scroll',
      updateScrollButtons,
      { passive: true }
    );

    const resizeObserver = new ResizeObserver(() => {
      updateScrollButtons();
    });

    resizeObserver.observe(container);

    window.addEventListener('resize', updateScrollButtons);

    return () => {
      container.removeEventListener(
        'scroll',
        updateScrollButtons
      );

      resizeObserver.disconnect();

      window.removeEventListener(
        'resize',
        updateScrollButtons
      );
    };
  }, [updateScrollButtons, categories, isLoading]);

  // ========================================
  // HORIZONTAL SCROLL
  // ========================================

  const scrollRibbon = (direction: 'left' | 'right') => {
    const container = ribbonRef.current;

    if (!container) return;

    const scrollAmount = Math.min(
      400,
      container.clientWidth * 0.65
    );

    container.scrollBy({
      left:
        direction === 'left'
          ? -scrollAmount
          : scrollAmount,
      behavior: 'smooth',
    });
  };

  // ========================================
  // ACTIVE CATEGORY DETECTION
  // ========================================

  const isFastDeliveryActive =
    location.pathname === '/catalog' &&
    new URLSearchParams(location.search).get('fastDelivery') ===
      'true';

  const isDealsActive =
    location.pathname === '/catalog' &&
    new URLSearchParams(location.search).get('deals') ===
      'true';

  const isCategoryActive = (cat: Category) => {
    if (isFastDeliveryActive || isDealsActive) {
      return false;
    }

    const categorySlug = createSlug(cat.slug || cat.name);

    if (activeSlug || activeName) {
      const targetSlug = createSlug(activeSlug || '');

      const targetName = (activeName || '').toLowerCase();

      return (
        categorySlug === targetSlug ||
        cat.name.toLowerCase() === targetName
      );
    }

    const pathParts = location.pathname
      .split('/')
      .filter(Boolean);

    if (pathParts[0] === 'category' && pathParts[1]) {
      const currentSlug = decodeURIComponent(pathParts[1]);

      return categorySlug === createSlug(currentSlug);
    }

    return false;
  };

  // ========================================
  // ACTIVE SUBCATEGORY DETECTION
  // ========================================

  const isSubcategoryActive = (subcategory: Subcategory) => {
    const pathParts = location.pathname
      .split('/')
      .filter(Boolean);

    if (
      pathParts.length >= 3 &&
      pathParts[0] === 'category'
    ) {
      const currentSubcategorySlug = decodeURIComponent(
        pathParts[2]
      );

      return (
        createSlug(currentSubcategorySlug) ===
        createSlug(subcategory.slug || subcategory.name)
      );
    }

    return false;
  };

  // ========================================
  // GET ACTIVE SUBCATEGORIES
  // ========================================

  const getActiveSubcategories = (category: Category) => {
    return (category.subcategories || [])
      .filter((subcategory) => subcategory.active !== false)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  };

  // ========================================
  // DROPDOWN OPEN / CLOSE
  // ========================================

  const openCategoryMenu = (category: Category) => {
    if (closeMenuTimer.current) {
      clearTimeout(closeMenuTimer.current);
    }

    setHoveredCategory(category);
  };

  const closeCategoryMenu = () => {
    if (closeMenuTimer.current) {
      clearTimeout(closeMenuTimer.current);
    }

    closeMenuTimer.current = setTimeout(() => {
      setHoveredCategory(null);
    }, 180);
  };

  // ========================================
  // MOBILE DROPDOWN
  // ========================================

  const toggleMobileMenu = (category: Category) => {
    const categoryKey = category.id || category.slug;

    setMobileOpenCategory((current) =>
      current === categoryKey ? null : categoryKey
    );

    setHoveredCategory(null);
  };

  // ========================================
  // IMAGE ERROR HANDLING
  // ========================================

  const handleImageError = (
    event: React.SyntheticEvent<HTMLImageElement>,
    cat: Category
  ) => {
    const image = event.currentTarget;

    if (!image.dataset.fallback) {
      image.dataset.fallback = 'true';

      image.src = getCategoryCutoutIcon({
        name: cat.name,
        slug: cat.slug,
      });
    } else {
      image.style.visibility = 'hidden';
    }
  };

  // ========================================
  // CLOSE DROPDOWN AFTER NAVIGATION
  // ========================================

  useEffect(() => {
    setHoveredCategory(null);
    setMobileOpenCategory(null);
  }, [location.pathname, location.search]);

  // ========================================
  // MEGA MENU ANIMATION
  // ========================================

  useEffect(() => {
    const element = megaMenuRef.current;

    if (!element || !hoveredCategory) return;

    const animation = element.animate(
      [
        {
          opacity: 0,
          transform: 'translateY(-8px)',
        },
        {
          opacity: 1,
          transform: 'translateY(0)',
        },
      ],
      {
        duration: 180,
        easing: 'ease-out',
        fill: 'both',
      }
    );

    return () => {
      animation.cancel();
    };
  }, [hoveredCategory]);

  // ========================================
  // CLEANUP
  // ========================================

  useEffect(() => {
    return () => {
      if (closeMenuTimer.current) {
        clearTimeout(closeMenuTimer.current);
      }
    };
  }, []);

  // ========================================
  // RENDER
  // ========================================

  return (
    <nav
      aria-label="Product categories"
      className="sticky top-[120px] z-30 w-full border-b border-industrial-200 bg-white shadow-subtle md:top-[69px]"
      onMouseLeave={closeCategoryMenu}
    >
      <div className="relative mx-auto w-full max-w-[1720px] px-3 sm:px-5 lg:px-8">

        {/* LEFT SCROLL BUTTON */}

        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scrollRibbon('left')}
            aria-label="Scroll categories left"
            className="absolute left-1 top-1/2 z-30 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-industrial-200 bg-white text-industrial-800 shadow-md transition-all hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700 md:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        {/* RIGHT SCROLL BUTTON */}

        {canScrollRight && (
          <button
            type="button"
            onClick={() => scrollRibbon('right')}
            aria-label="Scroll categories right"
            className="absolute right-1 top-1/2 z-30 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-industrial-200 bg-white text-industrial-800 shadow-md transition-all hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700 md:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}

        {/* CATEGORY SCROLL CONTAINER */}

        <div
          ref={ribbonRef}
          className="flex w-full items-stretch gap-3 overflow-x-auto scroll-smooth py-3 no-scrollbar sm:gap-4 md:px-10"
          style={{
            WebkitOverflowScrolling: 'touch',
            scrollbarWidth: 'none',
          }}
        >

          {/* 24 HOURS DELIVERY */}

          <Link
            to="/catalog?fastDelivery=true"
            className={`group relative flex min-h-[104px] min-w-[90px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 transition-all duration-200 sm:min-w-[105px] ${
              isFastDeliveryActive
                ? 'bg-brand-50'
                : 'hover:bg-brand-50'
            }`}
          >
            <div className="relative flex h-[60px] w-[60px] items-center justify-center">

              <span className="absolute -right-2 -top-1 z-10 rounded-full bg-amber-500 px-2 py-0.5 font-sans text-[9px] font-bold text-white shadow-sm">
                NEW
              </span>

              <svg
                className="h-[52px] w-[52px] transition-transform duration-200 group-hover:scale-105"
                viewBox="0 0 48 48"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle
                  cx="24"
                  cy="24"
                  r="19"
                  stroke="#1e3a54"
                  strokeWidth="2.5"
                  strokeDasharray="3 3"
                />

                <path
                  d="M12 24C12 17.3726 17.3726 12 24 12"
                  stroke="#2e7d32"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                <path
                  d="M12 8V12H16"
                  stroke="#2e7d32"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                <text
                  x="24"
                  y="27"
                  textAnchor="middle"
                  fill="#2e7d32"
                  fontSize="12"
                  fontWeight="900"
                  fontFamily="Inter, sans-serif"
                >
                  24
                </text>

                <text
                  x="24"
                  y="35"
                  textAnchor="middle"
                  fill="#1e3a54"
                  fontSize="7"
                  fontWeight="800"
                  fontFamily="Inter, sans-serif"
                >
                  HOURS
                </text>
              </svg>
            </div>

            <span
              className={`text-center font-sans text-sm font-bold leading-tight ${
                isFastDeliveryActive
                  ? 'text-brand-700'
                  : 'text-industrial-900 group-hover:text-brand-700'
              }`}
            >
              24 hrs
              <br />
              Delivery
            </span>

            {isFastDeliveryActive && (
              <span className="absolute bottom-0 left-3 right-3 h-[3px] rounded-t-full bg-brand-600" />
            )}
          </Link>

          {/* LOADING SKELETON */}

          {isLoading &&
            [...Array(8)].map((_, index) => (
              <div
                key={index}
                className="flex min-h-[104px] min-w-[90px] shrink-0 flex-col items-center justify-center gap-2 px-2 py-2 sm:min-w-[105px]"
              >
                <div className="h-[60px] w-[60px] animate-pulse rounded-xl bg-industrial-100" />

                <div className="h-3 w-16 animate-pulse rounded bg-industrial-100" />
              </div>
            ))}

          {/* DYNAMIC CATEGORIES */}

          {!isLoading &&
            categories.map((cat) => {
              const active = isCategoryActive(cat);

              const categorySlug = createSlug(
                cat.slug || cat.name
              );

              const iconUrl = getCategoryCutoutIcon(cat);

              const subcategories = getActiveSubcategories(cat);

              const categoryKey = cat.id || cat.slug;

              const isMobileMenuOpen =
                mobileOpenCategory === categoryKey;

              return (
                <div
                  key={cat.id}
                  className="group relative flex shrink-0 flex-col items-center"
                  onMouseEnter={() => openCategoryMenu(cat)}
                >

                  {/* CATEGORY ITEM */}

                  <div
                    className={`relative flex min-h-[104px] min-w-[90px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 transition-all duration-200 sm:min-w-[105px] ${
                      active || isMobileMenuOpen
                        ? 'bg-brand-50'
                        : 'hover:bg-brand-50'
                    }`}
                  >
                    <Link
                      to={`/category/${encodeURIComponent(categorySlug)}`}
                      aria-current={active ? 'page' : undefined}
                      className="flex flex-col items-center justify-center gap-1"
                      onFocus={() => openCategoryMenu(cat)}
                    >
                      <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white transition-transform duration-200 group-hover:scale-105">
                        <img
                          src={iconUrl}
                          alt={cat.name}
                          loading="lazy"
                          className="h-[60px] w-[60px] object-contain"
                          onError={(event) =>
                            handleImageError(event, cat)
                          }
                        />
                      </div>

                      <span
                        className={`line-clamp-2 max-w-[105px] text-center font-sans text-sm leading-tight transition-colors ${
                          active
                            ? 'font-bold text-brand-700'
                            : 'font-semibold text-industrial-900 group-hover:text-brand-700'
                        }`}
                      >
                        {cat.name}
                      </span>
                    </Link>

                    {/* MOBILE DROPDOWN BUTTON */}

                    {subcategories.length > 0 && (
                      <button
                        type="button"
                        aria-label={`Show ${cat.name} subcategories`}
                        aria-expanded={isMobileMenuOpen}
                        onClick={() => toggleMobileMenu(cat)}
                        className="absolute right-1 top-1 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-industrial-50 text-industrial-600 transition-colors hover:bg-brand-100 hover:text-brand-700 md:hidden"
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${
                            isMobileMenuOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    )}

                    {/* ACTIVE INDICATOR */}

                    {active && (
                      <span className="absolute bottom-0 left-3 right-3 h-[3px] rounded-t-full bg-brand-600" />
                    )}
                  </div>

                  {/* MOBILE SUBCATEGORY MENU */}

                  {isMobileMenuOpen &&
                    subcategories.length > 0 && (
                      <div className="mt-2 w-[230px] rounded-xl border border-industrial-200 bg-white p-3 shadow-lg md:hidden">

                        <Link
                          to={`/category/${encodeURIComponent(categorySlug)}`}
                          className="mb-2 flex items-center justify-between border-b border-industrial-100 pb-3 font-sans text-sm font-bold text-industrial-900 hover:text-brand-700"
                        >
                          View All {cat.name}

                          <ChevronRight className="h-4 w-4" />
                        </Link>

                        <div className="max-h-[260px] space-y-1 overflow-y-auto">

                          {subcategories.map((subcategory) => {
                            const subcategorySlug = createSlug(
                              subcategory.slug || subcategory.name
                            );

                            const subActive =
                              isSubcategoryActive(subcategory);

                            const Icon = getSubcategoryIcon(
                              subcategory.name
                            );

                            return (
                              <Link
                                key={
                                  subcategory.subcategoryId ||
                                  subcategory.id
                                }
                                to={`/category/${encodeURIComponent(categorySlug)}/${encodeURIComponent(subcategorySlug)}`}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 font-sans text-sm transition-colors ${
                                  subActive
                                    ? 'bg-brand-50 font-bold text-brand-700'
                                    : 'text-industrial-700 hover:bg-brand-50 hover:text-brand-700'
                                }`}
                              >
                                <Icon className="h-4 w-4 shrink-0" />

                                <span>{subcategory.name}</span>
                              </Link>
                            );
                          })}

                        </div>
                      </div>
                    )}

                </div>
              );
            })}

          {/* EMPTY STATE */}

          {!isLoading && categories.length === 0 && (
            <div className="flex min-h-[104px] items-center px-4">
              <span className="font-sans text-xs text-industrial-500">
                Categories are currently unavailable.
              </span>
            </div>
          )}

        </div>

        {/* DESKTOP MEGA MENU */}

        {hoveredCategory &&
          getActiveSubcategories(hoveredCategory).length > 0 && (
            <div
              ref={megaMenuRef}
              className="absolute left-0 top-full z-50 hidden w-full border-t border-industrial-100 bg-white shadow-xl md:block"
              onMouseEnter={() => {
                if (closeMenuTimer.current) {
                  clearTimeout(closeMenuTimer.current);
                }
              }}
              onMouseLeave={closeCategoryMenu}
            >
              <div className="mx-auto max-w-[1720px] px-6 py-6 sm:px-10 lg:px-12">

                {/* MEGA MENU HEADER */}

                <div className="mb-5 flex flex-col gap-3 border-b border-industrial-100 pb-4 sm:flex-row sm:items-center sm:justify-between">

                  <div className="flex items-center gap-2">

                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                      <Layers3 className="h-5 w-5" />
                    </div>

                    <div>
                      <h3 className="font-sans text-base font-bold text-industrial-950">
                        {hoveredCategory.name}
                      </h3>

                      <p className="mt-0.5 font-sans text-xs text-industrial-500">
                        Explore products and available subcategories
                      </p>
                    </div>

                  </div>

                  <div className="flex items-center gap-3">

                    <span className="font-sans text-xs text-industrial-500">
                      {getActiveSubcategories(hoveredCategory).length}{' '}
                      subcategories
                    </span>

                    <Link
                      to={`/category/${encodeURIComponent(
                        createSlug(
                          hoveredCategory.slug ||
                            hoveredCategory.name
                        )
                      )}`}
                      className="inline-flex items-center gap-2 rounded-lg bg-brand-50 px-4 py-2.5 font-sans text-sm font-bold text-brand-700 transition-all duration-200 hover:bg-brand-100 hover:shadow-sm"
                    >
                      View All

                      <ArrowUpRight className="h-4 w-4" />
                    </Link>

                  </div>
                </div>

                {/* SUBCATEGORY GRID */}

                <div className="grid max-h-[320px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">

                  {getActiveSubcategories(hoveredCategory).map(
                    (subcategory) => {
                      const categorySlug = createSlug(
                        hoveredCategory.slug ||
                          hoveredCategory.name
                      );

                      const subcategorySlug = createSlug(
                        subcategory.slug ||
                          subcategory.name
                      );

                      const subActive =
                        isSubcategoryActive(subcategory);

                      const Icon = getSubcategoryIcon(
                        subcategory.name
                      );

                      return (
                        <Link
                          key={
                            subcategory.subcategoryId ||
                            subcategory.id
                          }
                          to={`/category/${encodeURIComponent(categorySlug)}/${encodeURIComponent(subcategorySlug)}`}
                          aria-current={subActive ? 'page' : undefined}
                          className={`group/subcategory flex min-h-[64px] items-center justify-between gap-3 rounded-xl border px-4 py-3 font-sans transition-all duration-200 ${
                            subActive
                              ? 'border-brand-200 bg-brand-50 text-brand-700 shadow-sm'
                              : 'border-transparent bg-industrial-50 text-industrial-700 hover:-translate-y-0.5 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 hover:shadow-sm'
                          }`}
                        >

                          <div className="flex min-w-0 items-center gap-3">

                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                                subActive
                                  ? 'bg-white text-brand-700'
                                  : 'bg-white text-industrial-500 group-hover/subcategory:text-brand-700'
                              }`}
                            >
                              <Icon className="h-[18px] w-[18px]" />
                            </div>

                            <span
                              className={`line-clamp-2 text-sm leading-snug ${
                                subActive
                                  ? 'font-bold'
                                  : 'font-medium'
                              }`}
                            >
                              {subcategory.name}
                            </span>

                          </div>

                          <ChevronRight
                            className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                              subActive
                                ? 'translate-x-0.5 text-brand-600'
                                : 'text-industrial-400 group-hover/subcategory:translate-x-1 group-hover/subcategory:text-brand-600'
                            }`}
                          />

                        </Link>
                      );
                    }
                  )}

                </div>

                {/* MEGA MENU FOOTER */}

                <div className="mt-5 flex items-center justify-between border-t border-industrial-100 pt-4">

                  <p className="font-sans text-xs text-industrial-500">
                    Discover more products in {hoveredCategory.name}
                  </p>

                  <Link
                    to="/catalog"
                    className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-brand-700 transition-colors hover:text-brand-900"
                  >
                    Explore full catalog

                    <ChevronRight className="h-4 w-4" />
                  </Link>

                </div>

              </div>
            </div>
          )}

      </div>
    </nav>
  );
};

export default CategoryRibbon;