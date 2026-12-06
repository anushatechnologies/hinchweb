import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useCartStore } from '../../store/useCartStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useLocationStore } from '../../store/useLocationStore';
import { useAuthModalStore } from '../../store/useAuthModalStore';
import { useWishlistStore } from '../../store/useWishlistStore';

import { searchApi } from '../../api/searchApi';
import { productApi } from '../../api/productApi';

import type { SearchSuggestions } from '../../types';

import {
  Search,
  MapPin,
  ShoppingBag,
  ChevronDown,
  Package,
  Sparkles,
  User,
  Tag,
  Layers,
  Heart,
  Briefcase,
  ClipboardList,
  LogOut,
  LifeBuoy,
} from 'lucide-react';

export const Header: React.FC = () => {
  const navigate = useNavigate();

  // Stores
  const { cart, openCart } = useCartStore();
  const { user, isAuthenticated, logout } = useAuthStore();

  const { pincode, city, openPincodeModal } = useLocationStore();
  const { openAuthModal } = useAuthModalStore();
  const { items: wishlistItems } = useWishlistStore();

  const isUserLoggedIn = Boolean(
    isAuthenticated && (user.id || user.phone || user.email)
  );

  // Search states
  const [searchQuery, setSearchQuery] = useState('');

  const [suggestions, setSuggestions] = useState<SearchSuggestions>({
    suggestions: [],
    matchingCategories: [],
    matchingBrands: [],
  });

  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // Refs
  const userMenuRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(target)
      ) {
        setIsUserMenuOpen(false);
      }

      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(target)
      ) {
        setIsSuggestionsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Debounced search suggestions
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions({
        suggestions: [],
        matchingCategories: [],
        matchingBrands: [],
      });

      setIsSuggestionsOpen(false);
      return;
    }

    const timer = setTimeout(() => {
      Promise.all([
        searchApi.getSuggestions(searchQuery).catch(() => ({
          suggestions: [],
          matchingCategories: [],
          matchingBrands: [],
        })),

        productApi.getSearchSuggestions(searchQuery).catch(() => []),
      ])
        .then(([searchData, productItems]) => {
          const extraSuggestions = productItems
            .map((product) => product.title)
            .filter(Boolean);

          const combinedSuggestions = Array.from(
            new Set([
              ...(searchData.suggestions || []),
              ...extraSuggestions,
            ])
          );

          const mergedData: SearchSuggestions = {
            ...searchData,
            suggestions: combinedSuggestions,
          };

          setSuggestions(mergedData);

          const hasResults =
            mergedData.suggestions.length > 0 ||
            mergedData.matchingCategories.length > 0 ||
            mergedData.matchingBrands.length > 0;

          setIsSuggestionsOpen(hasResults);
        })
        .catch(() => {
          setIsSuggestionsOpen(false);
        });
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Search handler
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    const query = searchQuery.trim();

    if (!query) return;

    setIsSuggestionsOpen(false);

    navigate(`/catalog?search=${encodeURIComponent(query)}`);
  };

  // Suggestion selection
  const handleSelectSuggestion = (
    type: 'query' | 'category' | 'brand',
    value: string
  ) => {
    setIsSuggestionsOpen(false);
    setSearchQuery(value);

    if (type === 'category') {
      navigate(
        `/category/${encodeURIComponent(
          value.toLowerCase().replace(/\s+/g, '-')
        )}`
      );
    } else if (type === 'brand') {
      navigate(`/catalog?brand=${encodeURIComponent(value)}`);
    } else {
      navigate(`/catalog?search=${encodeURIComponent(value)}`);
    }
  };

  // Wishlist navigation
  const handleWishlist = () => {
    if (!isUserLoggedIn) {
      openAuthModal();
      return;
    }

    navigate('/wishlist');
  };

  // Account navigation
  const handleAccountNavigation = (path: string) => {
    setIsUserMenuOpen(false);

    if (!isUserLoggedIn) {
      openAuthModal();
      return;
    }

    navigate(path);
  };

  // Search suggestions
  const renderSearchSuggestions = () => {
    if (!isSuggestionsOpen) return null;

    return (
      <div className="absolute left-0 right-0 top-full z-[60] mt-2 max-h-[70vh] overflow-y-auto rounded-xl border border-industrial-200 bg-white shadow-elevated">

        {suggestions.matchingCategories.length > 0 && (
          <div className="border-b border-industrial-100 p-3">

            <div className="mb-2 flex items-center gap-2 px-2 text-[10px] font-bold uppercase tracking-wider text-industrial-400">
              <Layers className="h-3.5 w-3.5 text-brand-600" />
              Categories
            </div>

            {suggestions.matchingCategories.map((category, index) => (
              <button
                key={`${category}-${index}`}
                type="button"
                onClick={() =>
                  handleSelectSuggestion('category', category)
                }
                className="flex min-h-10 w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium text-industrial-800 transition-colors hover:bg-brand-50 hover:text-brand-700"
              >
                <span>{category}</span>
                <span className="text-xs text-industrial-400">
                  Category
                </span>
              </button>
            ))}

          </div>
        )}

        {suggestions.matchingBrands.length > 0 && (
          <div className="border-b border-industrial-100 p-3">

            <div className="mb-2 flex items-center gap-2 px-2 text-[10px] font-bold uppercase tracking-wider text-industrial-400">
              <Tag className="h-3.5 w-3.5 text-brand-600" />
              Brands
            </div>

            {suggestions.matchingBrands.map((brand, index) => (
              <button
                key={`${brand}-${index}`}
                type="button"
                onClick={() =>
                  handleSelectSuggestion('brand', brand)
                }
                className="flex min-h-10 w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium text-industrial-800 transition-colors hover:bg-brand-50 hover:text-brand-700"
              >
                <span>{brand}</span>
                <span className="text-xs text-industrial-400">
                  Brand
                </span>
              </button>
            ))}

          </div>
        )}

        {suggestions.suggestions.length > 0 && (
          <div className="p-3">

            <div className="mb-2 px-2 text-[10px] font-bold uppercase tracking-wider text-industrial-400">
              Search Suggestions
            </div>

            {suggestions.suggestions.map((suggestion, index) => (
              <button
                key={`${suggestion}-${index}`}
                type="button"
                onClick={() =>
                  handleSelectSuggestion('query', suggestion)
                }
                className="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-industrial-800 transition-colors hover:bg-industrial-50"
              >
                <Search className="h-4 w-4 shrink-0 text-industrial-400" />
                <span className="truncate">{suggestion}</span>
              </button>
            ))}

          </div>
        )}

      </div>
    );
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-industrial-200 bg-white shadow-subtle">

      {/* MAIN HEADER */}

      <div className="mx-auto flex w-full max-w-[1720px] items-center gap-3 px-3 py-2.5 sm:gap-5 sm:px-5 lg:gap-7 lg:px-8">

        {/* LOGO */}

        <Link
          to="/"
          aria-label="HinchMart Home"
          className="flex shrink-0 items-center"
        >
          <img
            src="/hinchmart-logo.png"
            alt="HinchMart"
            className="h-9 w-auto max-w-[115px] object-contain transition-transform duration-200 hover:scale-[1.02] sm:h-11 sm:max-w-[145px] lg:h-12 lg:max-w-[165px]"
          />
        </Link>

        {/* DELIVERY LOCATION */}

        <button
          type="button"
          onClick={openPincodeModal}
          className="hidden shrink-0 flex-col items-start border-l border-industrial-200 pl-4 text-left transition-colors hover:text-brand-700 lg:flex"
        >
          <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-industrial-500">
            <MapPin className="h-3.5 w-3.5 text-brand-600" />
            Deliver to
          </span>

          <span className="mt-0.5 flex items-center gap-1 text-xs font-bold text-industrial-900">
            <span className="max-w-[125px] truncate">
              {city} ({pincode})
            </span>

            <ChevronDown className="h-3.5 w-3.5 text-industrial-400" />
          </span>
        </button>

        {/* DESKTOP SEARCH */}

        <div
          className="relative hidden min-w-0 flex-1 md:block"
          ref={searchContainerRef}
        >
          <form
            onSubmit={handleSearch}
            className="flex h-11 w-full items-center overflow-hidden rounded-lg border border-industrial-300 bg-white transition-all duration-200 focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-100"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => {
                if (
                  suggestions.suggestions.length > 0 ||
                  suggestions.matchingCategories.length > 0 ||
                  suggestions.matchingBrands.length > 0
                ) {
                  setIsSuggestionsOpen(true);
                }
              }}
              placeholder="Search products, categories, brands..."
              aria-label="Search products"
              aria-expanded={isSuggestionsOpen}
              className="h-full min-w-0 flex-1 bg-transparent px-4 text-sm font-medium text-industrial-900 outline-none placeholder:text-industrial-400"
            />

            <button
              type="submit"
              aria-label="Search"
              className="flex h-full w-14 shrink-0 items-center justify-center bg-industrial-nav text-white transition-colors hover:bg-industrial-700"
            >
              <Search className="h-5 w-5" />
            </button>
          </form>

          {renderSearchSuggestions()}
        </div>

        {/* HEADER ACTIONS */}

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3 lg:gap-4">

          {/* WISHLIST */}

          <button
            type="button"
            onClick={handleWishlist}
            aria-label="Wishlist"
            title="Wishlist"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-industrial-800 transition-colors hover:bg-brand-50 hover:text-brand-700 sm:h-11 sm:w-11"
          >
            <Heart className="h-5 w-5 sm:h-6 sm:w-6" />

            {wishlistItems.length > 0 && (
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-white bg-red-600 px-1 text-[9px] font-bold text-white">
                {wishlistItems.length}
              </span>
            )}
          </button>

          {/* ACCOUNT */}

          <div
            ref={userMenuRef}
            className="relative"
          >
            <button
              type="button"
              onClick={() => setIsUserMenuOpen((previous) => !previous)}
              aria-label="Account menu"
              aria-expanded={isUserMenuOpen}
              className="flex h-10 items-center justify-center gap-2 rounded-full px-2 text-industrial-800 transition-colors hover:bg-brand-50 hover:text-brand-700 sm:h-11 sm:px-3"
            >
              {isUserLoggedIn ? (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">
                  {(
                    user.companyName ||
                    user.fullName ||
                    user.name ||
                    'U'
                  )
                    .charAt(0)
                    .toUpperCase()}
                </span>
              ) : (
                <User className="h-5 w-5 sm:h-6 sm:w-6" />
              )}

              <span className="hidden max-w-[90px] truncate text-xs font-semibold lg:block">
                {isUserLoggedIn
                  ? (
                      user.fullName ||
                      user.name ||
                      user.companyName ||
                      'Account'
                    ).split(' ')[0]
                  : 'Account'}
              </span>

              <ChevronDown className="hidden h-3.5 w-3.5 text-industrial-400 lg:block" />
            </button>

            {/* ACCOUNT DROPDOWN */}

            {isUserMenuOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close account menu"
                  className="fixed inset-0 z-40 cursor-default bg-black/10 sm:bg-transparent"
                  onClick={() => setIsUserMenuOpen(false)}
                />

                <div className="absolute right-0 top-full z-50 mt-3 w-72 max-w-[calc(100vw-24px)] overflow-hidden rounded-xl border border-industrial-200 bg-white shadow-elevated">

                  <div className="border-b border-industrial-100 bg-industrial-50 px-4 py-3">

                    {isUserLoggedIn ? (
                      <>
                        <p className="truncate text-sm font-bold text-industrial-900">
                          {user.companyName ||
                            user.fullName ||
                            user.name ||
                            'Enterprise Buyer'}
                        </p>

                        <p className="mt-1 truncate text-xs text-industrial-500">
                          {user.gstin
                            ? `GSTIN: ${user.gstin}`
                            : user.email || user.phone || 'Verified Account'}
                        </p>
                      </>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-industrial-700">
                          Welcome to HinchMart
                        </span>

                        <button
                          type="button"
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            openAuthModal();
                          }}
                          className="text-xs font-bold text-brand-700 hover:underline"
                        >
                          Login / Sign Up
                        </button>
                      </div>
                    )}

                  </div>

                  <div className="max-h-[65vh] overflow-y-auto p-2">

                    <button
                      type="button"
                      onClick={() => handleAccountNavigation('/account')}
                      className="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-industrial-700 transition-colors hover:bg-brand-50 hover:text-brand-700"
                    >
                      <User className="h-4 w-4" />
                      My Profile
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAccountNavigation('/orders')}
                      className="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-industrial-700 transition-colors hover:bg-brand-50 hover:text-brand-700"
                    >
                      <ClipboardList className="h-4 w-4" />
                      My Orders
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAccountNavigation('/rfq')}
                      className="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-industrial-700 transition-colors hover:bg-brand-50 hover:text-brand-700"
                    >
                      <Package className="h-4 w-4" />
                      My RFQs
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        navigate('/estimations');
                      }}
                      className="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
                    >
                      <Sparkles className="h-4 w-4" />
                      AI Estimations & Quotes
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAccountNavigation('/account')}
                      className="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-industrial-700 transition-colors hover:bg-brand-50 hover:text-brand-700"
                    >
                      <Briefcase className="h-4 w-4" />
                      My Business Details
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        handleWishlist();
                      }}
                      className="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-industrial-700 transition-colors hover:bg-brand-50 hover:text-brand-700"
                    >
                      <Heart className="h-4 w-4" />
                      My Wishlist
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAccountNavigation('/account')}
                      className="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-industrial-700 transition-colors hover:bg-brand-50 hover:text-brand-700"
                    >
                      <MapPin className="h-4 w-4" />
                      My Address
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAccountNavigation('/support')}
                      className="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
                    >
                      <LifeBuoy className="h-4 w-4" />
                      Help & Support
                    </button>

                    {isUserLoggedIn && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          logout();
                        }}
                        className="mt-2 flex min-h-10 w-full items-center gap-3 rounded-lg border-t border-industrial-100 px-3 py-2 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    )}

                  </div>
                </div>
              </>
            )}
          </div>

          {/* CART - MATCHES WISHLIST AND ACCOUNT */}

          <button
            type="button"
            onClick={openCart}
            aria-label={`Shopping bag, ${cart.items.length} items`}
            title="Shopping Cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-industrial-800 transition-colors hover:bg-brand-50 hover:text-brand-700 sm:h-11 sm:w-11"
          >
            <ShoppingBag
              className="h-6 w-6 sm:h-7 sm:w-7"
              strokeWidth={1.7}
            />

            {cart.items.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-600 px-1 text-[10px] font-bold text-white">
                {cart.items.length}
              </span>
            )}
          </button>

        </div>
      </div>

      {/* MOBILE SEARCH */}

      <div className="border-t border-industrial-100 px-3 py-2.5 md:hidden sm:px-5">

        <div
          ref={searchContainerRef}
          className="relative mx-auto w-full max-w-[1720px]"
        >
          <form
            onSubmit={handleSearch}
            className="flex h-10 w-full items-center overflow-hidden rounded-lg border border-industrial-300 bg-industrial-50 transition-all focus-within:border-brand-600 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-100"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => {
                if (
                  suggestions.suggestions.length > 0 ||
                  suggestions.matchingCategories.length > 0 ||
                  suggestions.matchingBrands.length > 0
                ) {
                  setIsSuggestionsOpen(true);
                }
              }}
              placeholder="Search products, categories, brands..."
              aria-label="Search products"
              className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-industrial-900 outline-none placeholder:text-industrial-400"
            />

            <button
              type="submit"
              aria-label="Search"
              className="flex h-full w-12 shrink-0 items-center justify-center bg-brand-600 text-white transition-colors hover:bg-brand-700"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {renderSearchSuggestions()}
        </div>
      </div>

    </header>
  );
};

export default Header;