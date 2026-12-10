import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchApi } from '../../api/searchApi';
import { productApi } from '../../api/productApi';
import type { SearchSuggestions } from '../../types';
import { ArrowLeft, Search, X, Layers, Tag, ArrowUpRight } from 'lucide-react';

interface MobileSearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
}

export const MobileSearchOverlay: React.FC<MobileSearchOverlayProps> = ({
  isOpen,
  onClose,
  initialQuery = '',
}) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<SearchSuggestions>({
    suggestions: [],
    matchingCategories: [],
    matchingBrands: [],
  });

  useEffect(() => {
    if (isOpen) {
      setQuery(initialQuery);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen, initialQuery]);

  useEffect(() => {
    if (!isOpen || !query.trim()) {
      setSuggestions({ suggestions: [], matchingCategories: [], matchingBrands: [] });
      return;
    }

    const timer = setTimeout(() => {
      Promise.all([
        searchApi
          .getSuggestions(query)
          .catch(() => ({ suggestions: [], matchingCategories: [], matchingBrands: [] })),
        productApi.getSearchSuggestions(query).catch(() => []),
      ])
        .then(([searchData, productItems]) => {
          const extraSuggestions = productItems.map((p) => p.title).filter(Boolean);
          const combined = Array.from(
            new Set([...(searchData.suggestions || []), ...extraSuggestions])
          );
          setSuggestions({
            ...searchData,
            suggestions: combined,
          });
        })
        .catch(() => {});
    }, 200);

    return () => clearTimeout(timer);
  }, [isOpen, query]);

  if (!isOpen) return null;

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    onClose();
    navigate(`/catalog?search=${encodeURIComponent(query.trim())}`);
  };

  const selectResult = (type: 'query' | 'category' | 'brand', value: string) => {
    onClose();
    if (type === 'category') {
      navigate(`/category/${encodeURIComponent(value.toLowerCase().replace(/\s+/g, '-'))}`);
    } else if (type === 'brand') {
      navigate(`/catalog?brand=${encodeURIComponent(value)}`);
    } else {
      navigate(`/catalog?search=${encodeURIComponent(value)}`);
    }
  };

  const hasResults =
    suggestions.matchingCategories.length > 0 ||
    suggestions.matchingBrands.length > 0 ||
    suggestions.suggestions.length > 0;

  return (
    <div className="fixed inset-0 z-50 bg-white md:hidden flex flex-col safe-area-top safe-area-bottom animate-in fade-in duration-150">
      {/* Top Search Header */}
      <form
        onSubmit={submitSearch}
        className="flex items-center gap-2.5 px-3 py-3 border-b border-gray-200 bg-white"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Back"
          className="w-9 h-9 rounded-full flex items-center justify-center text-gray-800 hover:bg-gray-100 shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex-1 flex items-center bg-[#f4f6f9] border border-gray-200 focus-within:border-[#166534] rounded-xl px-3 py-1.5">
          <Search className="w-4 h-4 text-gray-400 mr-2 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search building materials..."
            className="flex-1 bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>

      {/* Suggestions Body */}
      <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
        {!query.trim() ? (
          <div className="p-5 space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Popular Searches
            </div>
            <div className="flex flex-wrap gap-2">
              {['Electrical', 'Switches', 'Plumbing', 'Power Tools', 'Cables', 'Paints'].map(
                (term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => selectResult('query', term)}
                    className="px-3.5 py-2 rounded-full bg-gray-100 hover:bg-emerald-50 text-xs font-semibold text-gray-700 hover:text-[#166534] transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                )
              )}
            </div>
          </div>
        ) : !hasResults ? (
          <div className="p-6 text-center space-y-3">
            <p className="text-xs text-gray-500">Press Search to view results for "{query}"</p>
            <button
              type="button"
              onClick={submitSearch}
              className="px-5 py-2.5 rounded-xl bg-[#166534] text-white text-xs font-bold cursor-pointer"
            >
              Search "{query}"
            </button>
          </div>
        ) : (
          <>
            {suggestions.matchingCategories.length > 0 && (
              <div className="p-3">
                <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                  <Layers className="w-3 h-3 text-[#166534]" />
                  <span>Categories</span>
                </div>
                {suggestions.matchingCategories.map((cat, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => selectResult('category', cat)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-gray-50 text-left text-xs font-semibold text-gray-800 cursor-pointer"
                  >
                    <span>{cat}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-gray-400" />
                  </button>
                ))}
              </div>
            )}

            {suggestions.matchingBrands.length > 0 && (
              <div className="p-3">
                <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                  <Tag className="w-3 h-3 text-[#166534]" />
                  <span>Brands</span>
                </div>
                {suggestions.matchingBrands.map((brand, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => selectResult('brand', brand)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-gray-50 text-left text-xs font-semibold text-gray-800 cursor-pointer"
                  >
                    <span>{brand}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-gray-400" />
                  </button>
                ))}
              </div>
            )}

            {suggestions.suggestions.length > 0 && (
              <div className="p-3">
                <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  Products & Keywords
                </div>
                {suggestions.suggestions.map((sug, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => selectResult('query', sug)}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-gray-50 text-left text-xs font-medium text-gray-800 cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <span className="truncate">{sug}</span>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

