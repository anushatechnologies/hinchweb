import React from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../../types';

import { useVariantModalStore } from '../../store/useVariantModalStore';
import { useRFQModalStore } from '../../store/useRFQModalStore';

import { formatINR } from '../../utils/formatters';
import { calculateBulkPrice } from '../../utils/tax';

import {
  Star,
  ShieldCheck,
  ShoppingCart,
  FileText,
  Heart,
  ChevronRight,
} from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { openVariantModal } = useVariantModalStore();
  const { openRFQModal } = useRFQModalStore();

  // Calculate displayed price using default quantity of 1.
  const pricing = calculateBulkPrice(product, 1);

  const hasDiscount =
    pricing.savings > 0 && pricing.discountPercent > 0;

  const imageUrl = product.images?.[0];

  // ==========================================
  // CART HANDLER
  // ==========================================

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    openVariantModal(product);
  };

  // ==========================================
  // RFQ HANDLER
  // ==========================================

  const handleQuickRFQ = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    openRFQModal(product);
  };

  return (
    <article className="group relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-industrial-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-card-hover sm:rounded-2xl">

      {/* ======================================
          1. PRODUCT IMAGE
      ======================================= */}

      <div className="relative">

        <Link
          to={`/product/${product.id}`}
          className="relative block aspect-[4/3] overflow-hidden bg-industrial-50"
          aria-label={`View ${product.title}`}
        >

          {imageUrl ? (
            <img
              src={imageUrl}
              alt={product.title}
              loading="lazy"
              className="h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-105 sm:p-5"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-industrial-400">
              No image available
            </div>
          )}

        </Link>

        {/* Product badges */}

        <div className="absolute left-2 top-2 z-10 flex flex-col items-start gap-1.5 sm:left-3 sm:top-3">

          {hasDiscount && (
            <span className="rounded-r-md rounded-bl-md bg-red-600 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide text-white shadow-sm sm:text-[11px]">
              Sale
            </span>
          )}

          {product.isBulkDeal && (
            <span className="rounded-md bg-orange-500 px-2 py-1 text-[8px] font-bold uppercase tracking-wide text-white shadow-sm sm:text-[10px]">
              Bulk Deal
            </span>
          )}

          <span className="rounded-md bg-industrial-900/90 px-2 py-1 font-mono text-[8px] font-bold text-white shadow-sm backdrop-blur-sm sm:text-[10px]">
            MOQ: {product.moq} {product.unit}
          </span>

        </div>

        {/* GST badge */}

        <div className="absolute right-2 top-2 z-10 sm:right-3 sm:top-3">

          <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[8px] font-bold text-emerald-800 shadow-sm sm:text-[10px]">
            GST {product.gstRate}%
          </span>

        </div>

        {/* Wishlist visual icon */}

        <div
          className="absolute right-2 top-12 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-industrial-200 bg-white/95 text-industrial-500 shadow-sm sm:right-3 sm:top-14 sm:h-9 sm:w-9"
          aria-hidden="true"
        >
          <Heart className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
        </div>

      </div>

      {/* ======================================
          2. PRODUCT DETAILS
      ======================================= */}

      <div className="flex flex-1 flex-col gap-3 p-3 sm:gap-3.5 sm:p-4">

        {/* Brand and HSN */}

        <div className="flex min-w-0 items-center justify-between gap-2">

          <span className="max-w-[65%] truncate rounded-md bg-brand-50 px-2 py-1 text-[10px] font-bold text-brand-800 sm:text-xs">
            {product.brand || 'HinchMart'}
          </span>

          <span className="truncate text-[9px] text-industrial-400 sm:text-[10px]">
            HSN: {product.hsnCode || 'N/A'}
          </span>

        </div>

        {/* Product title */}

        <Link
          to={`/product/${product.id}`}
          className="line-clamp-2 min-h-[40px] font-sans text-sm font-bold leading-5 text-industrial-950 transition-colors hover:text-brand-700 sm:min-h-[44px] sm:text-[15px] sm:leading-6"
        >
          {product.title}
        </Link>

        {/* ==================================
            3. RATING AND VERIFICATION
        =================================== */}

        <div className="flex min-w-0 items-center justify-between gap-2">

          <div className="flex min-w-0 items-center gap-2">

            <div className="flex shrink-0 items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-1.5 py-1 text-[10px] font-bold text-amber-900">

              <Star className="h-3 w-3 fill-amber-500 text-amber-500" />

              <span>{product.rating ?? 0}</span>

            </div>

            <span className="truncate text-[10px] text-industrial-500 sm:text-xs">
              ({product.ratingCount ?? 0} orders)
            </span>

          </div>

          <div className="flex shrink-0 items-center gap-1 text-emerald-600">

            <ShieldCheck className="h-4 w-4" />

            <span className="hidden text-[10px] font-medium text-industrial-500 min-[400px]:inline">
              {product.seller?.city || 'Verified'}
            </span>

          </div>

        </div>

        {/* ==================================
            4. PRICING SECTION
            REFERENCE DESIGN
        =================================== */}

        <div className="mt-auto px-1 py-2">

          {/* First row: MRP and discount */}

          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">

            <div className="flex items-center gap-1.5">

              <span className="font-sans text-sm text-industrial-500">
                MRP:
              </span>

              <span className="font-sans text-sm text-industrial-500 line-through">
                {formatINR(product.price)}
              </span>

            </div>

            {hasDiscount && (
              <span className="font-sans text-sm font-extrabold text-emerald-800">
                {pricing.discountPercent} % OFF
              </span>
            )}

          </div>

          {/* Second row: Selling price and unit */}

          <div className="mt-2 flex items-baseline gap-2">

            <span className="font-sans text-[30px] font-medium leading-tight tracking-tight text-black">
              {formatINR(pricing.unitPrice)}
            </span>

            <span className="font-sans text-sm text-black">
              / {product.unit?.toLowerCase()}
            </span>

          </div>

        </div>

        {/* ==================================
            5. CART AND QUOTATION BUTTONS
        =================================== */}

        <div className="space-y-2">

          {/* Add to Cart */}

          <button
            type="button"
            onClick={handleAddToCart}
            className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-industrial-300 bg-white px-3 py-2.5 text-xs font-bold text-industrial-900 transition-all duration-200 hover:border-brand-600 hover:bg-brand-50 hover:text-brand-800 active:scale-[0.98] sm:min-h-[44px] sm:rounded-xl sm:text-sm"
          >

            <ShoppingCart className="h-4 w-4" />

            <span>Add to Cart</span>

          </button>

          {/* Request Quotation */}

          <button
            type="button"
            onClick={handleQuickRFQ}
            className="flex min-h-[38px] w-full items-center justify-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-[10px] font-semibold text-brand-800 transition-colors hover:bg-brand-100 sm:min-h-[40px] sm:rounded-xl sm:text-xs"
          >

            <FileText className="h-3.5 w-3.5" />

            <span>Request Custom Bulk Quotation</span>

            <ChevronRight className="h-3.5 w-3.5" />

          </button>

        </div>

      </div>

    </article>
  );
};

export default ProductCard;