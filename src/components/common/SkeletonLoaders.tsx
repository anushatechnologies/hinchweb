import React from 'react';

export const ProductCardSkeleton: React.FC<{ compact?: boolean }> = ({
  compact,
}) => {
  return (
    <div
      className={`min-w-0 bg-white rounded-xl sm:rounded-2xl border border-gray-200 p-2.5 sm:p-4 flex flex-col justify-between shadow-2xs animate-pulse ${
        compact
          ? 'w-[min(72vw,14rem)] sm:w-56 md:w-60 shrink-0'
          : 'w-full'
      }`}
    >
      <div className="space-y-2 sm:space-y-3">
        {/* Top Badge Placeholder */}
        <div className="flex items-center justify-between gap-2">
          <div className="h-3 sm:h-4 bg-gray-200 rounded-md w-16 sm:w-20" />
          <div className="h-3 sm:h-4 bg-gray-200 rounded-md w-10 sm:w-14" />
        </div>

        {/* Product Image Placeholder */}
        <div className="w-full aspect-[4/3] bg-gray-100 rounded-lg sm:rounded-xl flex items-center justify-center">
          <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-gray-200/80" />
        </div>

        {/* Title & Brand Placeholder */}
        <div className="space-y-2 pt-1">
          <div className="h-3 sm:h-3.5 bg-gray-200 rounded-md w-full" />
          <div className="h-3 sm:h-3.5 bg-gray-200 rounded-md w-3/4" />
          <div className="h-2.5 sm:h-3 bg-gray-200 rounded-md w-20 sm:w-24" />
        </div>
      </div>

      {/* Price & CTA Button Placeholder */}
      <div className="pt-3 sm:pt-4 border-t border-gray-100 space-y-2 sm:space-y-3 mt-2">
        <div className="flex items-baseline gap-2">
          <div className="h-4 sm:h-5 bg-gray-200 rounded-md w-20 sm:w-24" />
          <div className="h-3 sm:h-3.5 bg-gray-200 rounded-md w-12 sm:w-16" />
        </div>

        <div className="h-8 sm:h-9 bg-gray-200 rounded-lg sm:rounded-xl w-full" />
      </div>
    </div>
  );
};

export const BrandCircleSkeleton: React.FC = () => {
  return (
    <div className="flex flex-col items-center shrink-0 text-center space-y-2 animate-pulse min-w-[76px] sm:min-w-[90px]">
      <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full border-2 border-gray-200 bg-gray-100 flex items-center justify-center p-3 shadow-xs">
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-200" />
      </div>

      <div className="space-y-1 w-16 flex flex-col items-center">
        <div className="h-3 bg-gray-200 rounded w-14" />
        <div className="h-2 bg-gray-200 rounded w-10" />
      </div>
    </div>
  );
};

export const SubcategoryPageSkeleton: React.FC<{
  categoryName?: string;
}> = () => {
  return (
    <div className="max-w-[1720px] w-full mx-auto px-2.5 min-[375px]:px-3 sm:px-6 lg:px-8 py-3 sm:py-6 space-y-4 sm:space-y-6 animate-pulse overflow-hidden">
      {/* 1. Breadcrumbs Skeleton */}
      <div className="flex items-center gap-2 min-w-0">
        <div className="h-3 bg-gray-200 rounded w-10 sm:w-12 shrink-0" />
        <span className="text-gray-300">/</span>
        <div className="h-3 bg-gray-200 rounded w-16 sm:w-20 shrink-0" />
        <span className="text-gray-300">/</span>
        <div className="h-3 bg-gray-300 rounded w-20 sm:w-28" />
      </div>

      {/* 2. Bestsellers Carousel Skeleton */}
      <div className="bg-blue-50/70 rounded-xl sm:rounded-3xl p-2.5 sm:p-5 md:p-6 border border-blue-100 shadow-2xs space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-2 h-5 sm:w-2.5 sm:h-6 bg-gray-300 rounded-full shrink-0" />
            <div className="h-4 sm:h-6 bg-gray-200 rounded w-28 sm:w-32" />
          </div>

          <div className="flex gap-1.5 sm:gap-2 shrink-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white border border-gray-200" />
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white border border-gray-200" />
          </div>
        </div>

        <div className="flex gap-2 sm:gap-4 overflow-hidden py-1">
          {[...Array(5)].map((_, i) => (
            <ProductCardSkeleton key={i} compact />
          ))}
        </div>
      </div>

      {/* 3. Hot New Releases Carousel Skeleton */}
      <div className="bg-amber-50/70 rounded-xl sm:rounded-3xl p-2.5 sm:p-5 md:p-6 border border-amber-100 shadow-2xs space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-2 h-5 sm:w-2.5 sm:h-6 bg-gray-300 rounded-full shrink-0" />
            <div className="h-4 sm:h-6 bg-gray-200 rounded w-32 sm:w-40" />
          </div>

          <div className="flex gap-1.5 sm:gap-2 shrink-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white border border-gray-200" />
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white border border-gray-200" />
          </div>
        </div>

        <div className="flex gap-2 sm:gap-4 overflow-hidden py-1">
          {[...Array(5)].map((_, i) => (
            <ProductCardSkeleton key={i} compact />
          ))}
        </div>
      </div>

      {/* 4. Sidebar & Products Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-6 items-start">
        {/* Left Filter Skeleton */}
        <div className="hidden lg:block lg:col-span-3 bg-white rounded-2xl border border-gray-200 p-5 space-y-5">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <div className="h-5 bg-gray-200 rounded w-20" />
            <div className="h-4 bg-gray-200 rounded w-10" />
          </div>

          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-24" />

            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex justify-between items-center">
                  <div className="h-3.5 bg-gray-200 rounded w-28" />
                  <div className="h-3 bg-gray-200 rounded w-8" />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-gray-100">
            <div className="h-4 bg-gray-200 rounded w-20" />
            <div className="h-8 bg-gray-100 rounded-xl w-full" />

            <div className="space-y-2">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="flex justify-between items-center">
                  <div className="h-3.5 bg-gray-200 rounded w-24" />
                  <div className="h-3 bg-gray-200 rounded w-6" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Products Grid Skeleton */}
        <div className="col-span-1 lg:col-span-9 space-y-3 sm:space-y-5 min-w-0">
          <div className="h-9 sm:h-12 bg-white rounded-xl sm:rounded-2xl border border-gray-200 w-full" />

          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-5">
            {[...Array(6)].map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const CategoryPageSkeleton: React.FC = () => {
  return (
    <div className="max-w-[1720px] w-full mx-auto px-2.5 min-[375px]:px-3 sm:px-6 lg:px-12 py-4 sm:py-8 space-y-4 sm:space-y-8 animate-pulse overflow-hidden">
      {/* Breadcrumb Skeleton */}
      <div className="flex items-center gap-2">
        <div className="h-3 sm:h-3.5 bg-gray-200 rounded w-12 sm:w-16" />
        <span className="text-gray-300">/</span>
        <div className="h-3 sm:h-3.5 bg-gray-300 rounded w-24 sm:w-32" />
      </div>

      {/* Shop by Categories Grid Skeleton */}
      <div className="bg-white rounded-xl sm:rounded-3xl p-3 sm:p-6 md:p-8 border border-gray-200 space-y-4 sm:space-y-6">
        <div className="flex justify-between items-center gap-2 border-b border-gray-100 pb-3 sm:pb-4">
          <div className="space-y-1 min-w-0">
            <div className="h-3 sm:h-3.5 bg-gray-200 rounded w-24 sm:w-32" />
            <div className="h-5 sm:h-6 bg-gray-300 rounded w-36 sm:w-48" />
          </div>

          <div className="h-3 sm:h-4 bg-gray-200 rounded w-20 sm:w-36 shrink-0" />
        </div>

        <div className="grid grid-cols-2 min-[520px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-4">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="min-w-0 bg-white rounded-lg sm:rounded-2xl border border-gray-200 p-2 sm:p-3 space-y-2 sm:space-y-3 flex flex-col items-center"
            >
              <div className="w-full aspect-square bg-gray-100 rounded-lg sm:rounded-xl" />
              <div className="h-3 sm:h-3.5 bg-gray-200 rounded w-16 sm:w-20" />
            </div>
          ))}
        </div>
      </div>

      {/* Subcategory Showcase Rows Skeleton */}
      {[...Array(2)].map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-xl sm:rounded-3xl p-3 sm:p-6 md:p-8 border border-gray-200 space-y-4 sm:space-y-6"
        >
          <div className="flex justify-between items-center gap-2 border-b border-gray-100 pb-3 sm:pb-4">
            <div className="h-5 sm:h-6 bg-gray-300 rounded w-32 sm:w-48" />
            <div className="h-7 sm:h-8 bg-gray-200 rounded-lg sm:rounded-xl w-20 sm:w-24 shrink-0" />
          </div>

          <div className="grid grid-cols-1 min-[520px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5">
            {[...Array(4)].map((_, j) => (
              <ProductCardSkeleton key={j} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export const ProductDetailSkeleton: React.FC = () => {
  return (
    <div className="max-w-[1720px] w-full mx-auto px-2.5 min-[375px]:px-3 sm:px-6 lg:px-12 py-4 sm:py-8 space-y-5 sm:space-y-12 animate-pulse overflow-hidden">
      {/* Breadcrumbs Skeleton */}
      <div className="flex items-center gap-2 min-w-0">
        <div className="h-3 sm:h-3.5 bg-gray-200 rounded w-10 sm:w-14 shrink-0" />
        <span className="text-gray-300">/</span>
        <div className="h-3 sm:h-3.5 bg-gray-200 rounded w-16 sm:w-24 shrink-0" />
        <span className="text-gray-300">/</span>
        <div className="h-3 sm:h-3.5 bg-gray-200 rounded w-20 sm:w-32 shrink-0" />
        <span className="text-gray-300 hidden sm:block">/</span>
        <div className="h-3.5 bg-gray-300 rounded w-48 hidden sm:block" />
      </div>

      {/* Main Info Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 items-start">
        {/* Left Gallery */}
        <div className="lg:col-span-5 space-y-3 sm:space-y-4">
          <div className="aspect-[4/3] rounded-xl sm:rounded-3xl bg-gray-200" />

          <div className="flex gap-2 sm:gap-3 overflow-hidden">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="w-14 h-14 sm:w-20 sm:h-20 rounded-lg sm:rounded-xl bg-gray-200 shrink-0"
              />
            ))}
          </div>

          <div className="h-16 sm:h-24 bg-gray-200 rounded-xl sm:rounded-2xl" />
        </div>

        {/* Right Details */}
        <div className="lg:col-span-7 space-y-4 sm:space-y-6">
          <div className="space-y-3">
            <div className="flex gap-2">
              <div className="h-5 sm:h-6 bg-gray-200 rounded-lg w-20 sm:w-24" />
              <div className="h-5 sm:h-6 bg-gray-200 rounded-lg w-24 sm:w-32" />
            </div>

            <div className="h-6 sm:h-8 bg-gray-300 rounded-xl w-4/5" />
            <div className="h-3 sm:h-4 bg-gray-200 rounded w-36 sm:w-48" />
          </div>

          {/* Pricing Box Skeleton */}
          <div className="p-3 sm:p-6 rounded-xl sm:rounded-3xl bg-white border border-gray-200 space-y-3 sm:space-y-4">
            <div className="flex items-baseline gap-3">
              <div className="h-6 sm:h-8 bg-gray-300 rounded-lg w-28 sm:w-36" />
              <div className="h-4 sm:h-5 bg-gray-200 rounded w-20 sm:w-24" />
            </div>

            <div className="h-24 sm:h-32 bg-gray-100 rounded-xl sm:rounded-2xl" />

            <div className="flex flex-col min-[400px]:flex-row gap-2 sm:gap-4 pt-2">
              <div className="h-10 sm:h-12 bg-gray-200 rounded-xl sm:rounded-2xl flex-1" />
              <div className="h-10 sm:h-12 bg-gray-300 rounded-xl sm:rounded-2xl flex-1" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CatalogPageSkeleton: React.FC = () => {
  return (
    <div className="max-w-[1720px] w-full mx-auto px-2.5 min-[375px]:px-3 sm:px-6 lg:px-12 py-4 sm:py-8 space-y-4 sm:space-y-6 animate-pulse overflow-hidden">
      {/* Catalog Heading */}
      <div className="flex justify-between items-center gap-2 border-b border-gray-200 pb-3 sm:pb-4">
        <div className="space-y-2 min-w-0">
          <div className="h-3 sm:h-3.5 bg-gray-200 rounded w-24 sm:w-32" />
          <div className="h-6 sm:h-7 bg-gray-300 rounded w-40 sm:w-56" />
        </div>

        <div className="h-8 sm:h-9 bg-gray-200 rounded-lg sm:rounded-xl w-20 sm:w-44 shrink-0" />
      </div>

      {/* Sidebar & Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-6 items-start">
        {/* Filter Sidebar */}
        <div className="hidden lg:block lg:col-span-3 bg-white rounded-2xl border border-gray-200 p-5 space-y-5">
          <div className="h-5 bg-gray-200 rounded w-24" />

          <div className="space-y-2">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-4 bg-gray-100 rounded w-full" />
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <div className="col-span-1 lg:col-span-9 grid grid-cols-1 min-[360px]:grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-5 min-w-0">
          {[...Array(6)].map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
};