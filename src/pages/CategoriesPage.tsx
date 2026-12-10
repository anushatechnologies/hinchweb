import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { categoryApi } from '../api/categoryApi';
import { useCartStore } from '../store/useCartStore';
import type { Category } from '../types';
import { getCategoryImageUrl } from './HomePage';
import { ArrowLeft, Search, ShoppingCart, X } from 'lucide-react';

export const CategoriesPage: React.FC = () => {
  const navigate = useNavigate();
  const { cart } = useCartStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    categoryApi
      .getCategories({ active: true, includeSubcategories: true })
      .then((data) => {
        setCategories(data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  const filteredCategories = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((cat) => {
      if (cat.name.toLowerCase().includes(q)) return true;
      return cat.subcategories?.some((s) => s.name.toLowerCase().includes(q));
    });
  }, [categories, searchTerm]);

  return (
    <div className="min-h-screen bg-[#F5F7F8] pb-24 md:pb-12">
      {/* Top Header */}
      <div className="bg-white border-b border-[#E4E9EE] sticky top-0 z-30 safe-area-top">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-8 lg:px-12 pt-3.5 pb-3 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => navigate(-1)}
                aria-label="Go back"
                className="w-9 h-9 -ml-1 rounded-full flex items-center justify-center text-[#102C50] hover:bg-gray-100 shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-black text-[#102C50] tracking-tight truncate">
                  Categories
                </h1>
                <p className="text-xs text-[#64748B] mt-0.5 truncate">
                  Explore building &amp; improvement materials
                </p>
              </div>
            </div>

            <Link
              to="/cart"
              aria-label="Open shopping cart"
              className="w-9 h-9 rounded-full bg-[#F5F7F8] flex items-center justify-center text-[#102C50] relative shrink-0"
            >
              <ShoppingCart className="w-5 h-5" />
              {cart.items.length > 0 && (
                <span className="min-w-[16px] h-4 px-1 bg-[#07852B] text-white text-[8.5px] font-bold rounded-full absolute -top-0.5 -right-1 flex items-center justify-center border-[1.5px] border-white">
                  {cart.items.length > 99 ? '99+' : cart.items.length}
                </span>
              )}
            </Link>
          </div>

          <div className="flex items-center bg-[#F5F7F8] border border-[#D9E2EC] focus-within:border-[#07852B] focus-within:bg-white rounded-xl px-3.5 py-2 transition-colors">
            <Search className="w-4 h-4 text-[#64748B] mr-2.5 shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search categories..."
              className="flex-1 bg-transparent text-xs sm:text-sm text-[#102C50] placeholder:text-[#64748B] focus:outline-none font-medium"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear filter"
                className="p-0.5 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Full-Bleed 3-Column Dark-Gradient Cards (Matching Play Store CategoriesScreen) */}
      <div className="max-w-[1720px] mx-auto px-4 sm:px-8 lg:px-12 pt-4">
        {isLoading ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5 sm:gap-4">
            {[...Array(12)].map((_, idx) => (
              <div
                key={idx}
                className="aspect-[1/1.20] rounded-2xl bg-gray-200 animate-pulse"
              />
            ))}
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <p className="text-sm font-bold text-[#102C50]">No matching categories</p>
            <p className="text-xs text-[#64748B]">Try a different search term.</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5 sm:gap-4">
            {filteredCategories.map((cat) => {
              const subCount = cat.subcategories?.length || 0;
              const slug = encodeURIComponent(
                cat.slug || cat.name.toLowerCase().replace(/\s+/g, '-')
              );
              return (
                <Link
                  key={cat.id}
                  to={`/category/${slug}`}
                  className="aspect-[1/1.20] rounded-2xl overflow-hidden relative bg-white border border-black/5 shadow-[0_3px_6px_rgba(16,44,80,0.08)] active:scale-[0.96] transition-transform"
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
                        'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.20) 45%, rgba(0,0,0,0.75) 100%)',
                    }}
                  >
                    <div className="text-[12.5px] sm:text-xs font-bold text-white line-clamp-1 leading-tight drop-shadow">
                      {cat.name}
                    </div>
                    {subCount > 0 && (
                      <div className="text-[10px] text-white/90 font-medium mt-0.5 truncate max-w-full">
                        {subCount} {subCount === 1 ? 'Subcategory' : 'Subcategories'}
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
