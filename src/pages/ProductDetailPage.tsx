import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { productApi } from '../api/productApi';
import { reviewApi } from '../api/reviewApi';
import { locationApi } from '../api/locationApi';
import type { Product, ProductReview, ServiceabilityResult } from '../types';
import { BulkPricingTable } from '../components/product/BulkPricingTable';
import { MobileProductCard } from '../components/product/MobileProductCard';
import { ProductDetailSkeleton } from '../components/common/SkeletonLoaders';
import { useCartStore } from '../store/useCartStore';
import { useWishlistStore } from '../store/useWishlistStore';
import { useLocationStore } from '../store/useLocationStore';
import { useToastStore } from '../store/useToastStore';
import { formatINR } from '../utils/formatters';
import { calculateBulkPrice } from '../utils/tax';
import { isNativePlatform, shareContent } from '../services/capacitorService';
import {
  Star,
  ShieldCheck,
  Truck,
  Plus,
  Minus,
  ShoppingCart,
  Zap,
  ChevronRight,
  Heart,
  MessageSquareQuote,
  CheckCircle2,
  Share2,
  ArrowLeft,
  Receipt,
  BadgeCheck,
  MapPin,
  Loader2,
  ExternalLink,
  Smartphone,
} from 'lucide-react';

export const ProductDetailPage: React.FC = () => {
  const { id, slug } = useParams<{ id?: string; slug?: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const stateProduct = (location.state as { product?: Product } | null)?.product || null;
  const { cart, addItem, updateQuantity, removeItem } = useCartStore();
  const { city, pincode, setPincode, openPincodeModal } = useLocationStore();
  const { showToast } = useToastStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [isImageZoomed, setIsImageZoomed] = useState(false);
  const [quantity, setQuantity] = useState<number>(10);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  // Delivery pincode check state (matching Play Store ProductDetailScreen)
  const [pincodeInput, setPincodeInput] = useState<string>(pincode || '');
  const [checkingPincode, setCheckingPincode] = useState<boolean>(false);
  const [pincodeResult, setPincodeResult] = useState<ServiceabilityResult | null>(null);
  const [pincodeError, setPincodeError] = useState<string>('');

  // Reviews state
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);

  // Wishlist state
  const { isInWishlist, toggleWishlist } = useWishlistStore();
  const isWishlisted = product ? isInWishlist(product.id) : false;

  const handleToggleWishlist = async () => {
    if (!product) return;
    const added = await toggleWishlist(product);
    showToast(
      'success',
      added
        ? `Added "${product.title}" to your wishlist.`
        : `Removed "${product.title}" from wishlist.`,
      'Wishlist'
    );
  };

  useEffect(() => {
    const idOrSlug = id || slug;
    if (!idOrSlug) return;

    if (stateProduct && (String(stateProduct.id) === idOrSlug || stateProduct.slug === idOrSlug)) {
      setProduct(stateProduct);
      setSelectedImage(stateProduct.images?.[0] || stateProduct.imageUrl || '');
      setQuantity(1);
      setIsLoading(false);
    } else {
      setIsLoading(true);
    }

    const numericIdFromRoute = /^\d+$/.test(idOrSlug) ? idOrSlug : null;
    const numericIdFromState = stateProduct?.productId || stateProduct?.id;
    const targetNumericId =
      numericIdFromRoute ||
      (numericIdFromState && /^\d+$/.test(String(numericIdFromState))
        ? String(numericIdFromState)
        : null);

    const loadProduct = targetNumericId
      ? productApi.getProductById(targetNumericId).catch(() => productApi.getProductBySlug(idOrSlug))
      : productApi.getProductBySlug(idOrSlug);

    loadProduct
      .then((prod) => {
        if (!prod) {
          if (stateProduct) return;
          throw new Error('Not found');
        }
        setProduct(prod);
        setSelectedImage(prod.images?.[0] || prod.imageUrl || '');
        setQuantity(1);
        setIsLoading(false);

        const resolvedReviewId = prod.productId || prod.id;
        if (resolvedReviewId && /^\d+$/.test(String(resolvedReviewId))) {
          setIsLoadingReviews(true);
          reviewApi
            .getProductReviews(resolvedReviewId)
            .then((data) => setReviews(Array.isArray(data) ? data : []))
            .catch((err) => console.warn('Could not load reviews:', err))
            .finally(() => setIsLoadingReviews(false));
        } else {
          setReviews([]);
          setIsLoadingReviews(false);
        }

        // Fetch similar
        productApi.getProducts({ category: prod.category }).then((res) => {
          setSimilarProducts(res.products.filter((p) => p.id !== prod.id).slice(0, 4));
        });
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
        setIsLoadingReviews(false);
      });
  }, [id, slug, stateProduct]);

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-industrial-900">Product Not Found</h2>
        <p className="text-xs text-industrial-500">The requested material item could not be located.</p>
        <Link
          to="/catalog"
          className="inline-block px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold"
        >
          Browse Catalog
        </Link>
      </div>
    );
  }

  const pricing = calculateBulkPrice(product, quantity);

  const galleryImages =
    product.images && product.images.length > 0
      ? product.images
      : product.imageUrl
        ? [product.imageUrl]
        : ['https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80'];
  const currentImg = selectedImage || galleryImages[0];
  const currentImgIdx = Math.max(0, galleryImages.indexOf(currentImg));

  const mrpValue = product.mrp && product.mrp > pricing.unitPrice ? product.mrp : 0;
  const discountPct =
    mrpValue > 0
      ? Math.round(((mrpValue - pricing.unitPrice) / mrpValue) * 100)
      : pricing.discountPercent;

  const cartItem = cart.items.find(
    (it) =>
      String(it.productId) === String(product.id) ||
      String(it.productId) === String(product.productId) ||
      String(it.product?.id) === String(product.id)
  );
  const cartQty = cartItem?.quantity || 0;
  const inStock = (product.stockQty ?? product.stock ?? 1) > 0;

  const handleCheckPincode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = pincodeInput.replace(/\D/g, '').slice(0, 6);
    if (clean.length !== 6) {
      setPincodeError('Enter a valid 6-digit pincode');
      return;
    }
    setPincodeError('');
    setCheckingPincode(true);
    try {
      const res = await locationApi.checkServiceability(clean);
      setPincodeResult(res);
      if (res.serviceable) {
        setPincode(clean, res.city, res.state);
      }
    } catch {
      setPincodeError('Unable to check serviceability right now.');
    } finally {
      setCheckingPincode(false);
    }
  };

  const handleShareProduct = async () => {
    const res = await shareContent({
      title: product.title,
      text: `Check out ${product.title} on HINCH MART`,
      url: `https://hinchmart.com/product/${product.id}`,
    });
    if (res === 'copied') {
      showToast('success', 'Product link copied to clipboard.', 'Link Copied');
    }
  };

  const handleAddToCart = async () => {
    setIsAdding(true);
    try {
      await addItem(product, quantity);
      showToast('success', `Added ${quantity} ${product.unit} of ${product.title} to cart.`, 'Added to Cart');
    } catch (e: any) {
      console.error(e);
      showToast('error', e?.message || 'Failed to add item to cart.', 'Cart Error');
    } finally {
      setIsAdding(false);
    }
  };

  const handleCartStepDecrement = async () => {
    if (!cartItem) return;
    if (cartQty <= 1) {
      await removeItem(cartItem.productId);
    } else {
      await updateQuantity(cartItem.productId, cartQty - 1);
    }
  };

  const handleCartStepIncrement = async () => {
    if (!cartItem) {
      await handleAddToCart();
      return;
    }
    await updateQuantity(cartItem.productId, cartQty + 1);
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] pb-20 md:pb-16">
      {/* Unified Play Store Product Header Bar (Mobile, Tablet & Web) */}
      <div className="bg-white border-b border-[#E2E8F0] sticky top-0 z-30 safe-area-top shadow-2xs">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="w-9 h-9 -ml-1 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-gray-100 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-[10px] font-extrabold text-[#07852B] uppercase tracking-wider truncate">
                {product.brandName || product.brand || 'HINCH MART'}
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#0F172A] truncate">
                {product.title}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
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
              onClick={handleToggleWishlist}
              aria-label="Wishlist"
              className="w-9 h-9 rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-100 cursor-pointer"
            >
              <Heart className={`w-4.5 h-4.5 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
            <button
              type="button"
              onClick={handleShareProduct}
              aria-label="Share"
              className="w-9 h-9 rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-100 cursor-pointer"
            >
              <Share2 className="w-4.5 h-4.5" />
            </button>
            <Link
              to="/cart"
              aria-label="My Cart"
              className="w-9 h-9 rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-100 relative"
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
      </div>

      <div className="max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-6 md:space-y-8">
        {/* 2. Main Play Store Product Detail Grid (Mobile, Tablet & Web) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
          {/* Left Gallery (5 cols) */}
          <div className="lg:col-span-5 space-y-3 lg:sticky lg:top-20">
            <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_2px_8px_rgba(16,44,80,0.04)] overflow-hidden relative">
              <div className="h-[300px] sm:h-[380px] lg:h-[420px] flex items-center justify-center p-5 bg-white">
                <img
                  src={currentImg}
                  alt={product.title}
                  className="max-h-full max-w-full object-contain"
                onDoubleClick={() => setIsImageZoomed(true)}
                title="Double-click to view full size"
                />
              </div>

              {/* Discount / Bulk Badge Top Left */}
              {discountPct > 0 ? (
                <span className="absolute top-3.5 left-3.5 bg-[#CC0C39] text-white text-[11px] font-black px-2.5 py-1 rounded-lg shadow-xs">
                  -{discountPct}% OFF
                </span>
              ) : product.isBulkDeal ? (
                <span className="absolute top-3.5 left-3.5 bg-[#CC0C39] text-white text-[11px] font-black px-2.5 py-1 rounded-lg shadow-xs uppercase">
                  Bulk Deal
                </span>
              ) : null}

              {/* Floating Share Top-Right */}
              <button
                type="button"
                onClick={handleShareProduct}
                aria-label="Share product"
                title="Share product"
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#334155] border border-[#E2E8F0] shadow-sm flex items-center justify-center transition-all cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
              </button>

              {/* Floating Wishlist Bottom-Right */}
              <button
                type="button"
                onClick={handleToggleWishlist}
                aria-label="Wishlist"
                title={isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
                className="absolute bottom-3.5 right-3.5 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#334155] border border-[#E2E8F0] shadow-sm flex items-center justify-center transition-all cursor-pointer"
              >
                <Heart className={`w-4.5 h-4.5 transition-transform active:scale-125 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>

              {/* Image Counter Pill Bottom-Left */}
              {galleryImages.length > 1 && (
                <span className="absolute bottom-3.5 left-3.5 px-2.5 py-1 rounded-full bg-black/55 text-white text-[11px] font-bold">
                  {currentImgIdx + 1} / {galleryImages.length}
                </span>
              )}
            </div>

            {/* Pagination Dots + Horizontal Thumbnail Strip */}
            {galleryImages.length > 1 && (
              <>
                <div className="flex items-center justify-center gap-1.5">
                  {galleryImages.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSelectedImage(img)}
                      aria-label={`View image ${i + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        currentImg === img ? 'w-5 bg-[#078B01]' : 'w-1.5 bg-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                  {galleryImages.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSelectedImage(img)}
                      className={`w-16 h-16 sm:w-18 sm:h-18 rounded-xl bg-white p-1 border-2 transition-all shrink-0 cursor-pointer flex items-center justify-center ${
                        currentImg === img
                          ? 'border-[#078B01] ring-2 ring-[#078B01]/15'
                          : 'border-[#E2E8F0] hover:border-gray-300'
                      }`}
                    >
                      <img src={img} alt="" className="max-w-full max-h-full object-contain" />
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Mill Test Certificate removed */}
          </div>

          {/* Right Info, Price, Beside-Price Cart, Trust & Delivery (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Play Store Core Info & Pricing Card */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-[0_2px_8px_rgba(16,44,80,0.04)] space-y-3">
              {/* Top Meta & Badges */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(product.categoryName || product.category) && (
                      <Link
                        to={`/catalog?category=${encodeURIComponent(product.categoryName || product.category || '')}`}
                        className="px-2.5 py-0.5 rounded-full bg-[#ECFDF0] text-[#07852B] border border-[#BBF7D0] text-[11px] font-bold hover:bg-[#DCFCE7]"
                      >
                        {product.categoryName || product.category}
                      </Link>
                    )}
                    {product.is24HourDelivery && (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-extrabold inline-flex items-center gap-1">
                        <Zap className="w-3 h-3 fill-amber-500 text-amber-500" />
                        24H EXPRESS
                      </span>
                    )}
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                      inStock
                        ? 'bg-[#DCFCE7] text-[#07852B]'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {inStock ? 'In Stock' : 'Out of Stock'}
                  </span>
                </div>

                <h1 className="text-xl sm:text-2xl font-black text-[#0F172A] leading-snug">
                  {product.title}
                </h1>

                <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                  {product.rating > 0 && (
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= Math.round(product.rating)
                              ? 'fill-[#FFA41C] text-[#FFA41C]'
                              : 'fill-gray-200 text-gray-200'
                          }`}
                        />
                      ))}
                      <span className="font-extrabold text-[#0F172A] ml-1">{product.rating}</span>
                    </div>
                  )}
                  {(product.ratingCount || 0) > 0 && <span>({product.ratingCount} Verified Orders)</span>}
                  {product.sku && <span className="font-mono text-[11px] bg-gray-100 px-2 py-0.5 rounded">SKU: {product.sku}</span>}
                  {product.hsnCode && <span className="font-mono text-[11px] bg-gray-100 px-2 py-0.5 rounded">HSN: {product.hsnCode}</span>}
                </div>
              </div>

              <hr className="border-[#E2E8F0]" />

              {/* Play Store Price Block + Beside-Price Add to Cart / Stepper */}
              <div className="space-y-2.5">
                {(discountPct > 0 || product.isBulkDeal) && (
                  <span className="inline-block bg-[#CC0C39] text-white text-[11px] font-extrabold px-2.5 py-0.5 rounded">
                    Limited time deal
                  </span>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      {discountPct > 0 && (
                        <span className="text-2xl sm:text-3xl font-extrabold text-[#CC0C39]">
                          -{discountPct}%
                        </span>
                      )}
                      <span className="text-2xl sm:text-3xl font-black text-[#0F172A]">
                        {formatINR(pricing.unitPrice)}
                      </span>
                      {mrpValue > 0 && (
                        <span className="text-xs sm:text-sm font-semibold text-[#64748B] line-through">
                          {formatINR(mrpValue)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Signature Play Store Beside-Price Cart CTA / Active Stepper */}
                  {cartQty > 0 ? (
                    <div className="inline-flex items-center rounded-xl border-2 border-[#078B01] bg-[#ECFDF0] overflow-hidden shadow-xs">
                      <button
                        type="button"
                        onClick={handleCartStepDecrement}
                        aria-label="Decrease cart quantity"
                        className="w-9 h-9 flex items-center justify-center text-[#07852B] hover:bg-[#DCFCE7] font-black cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-3 text-xs font-black text-[#07852B] whitespace-nowrap">
                        {cartQty}
                      </span>
                      <button
                        type="button"
                        onClick={handleCartStepIncrement}
                        aria-label="Increase cart quantity"
                        className="w-9 h-9 flex items-center justify-center text-[#07852B] hover:bg-[#DCFCE7] font-black cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      disabled={isAdding || !inStock}
                      className="px-4 py-2.5 rounded-xl bg-[#078B01] hover:bg-[#067401] disabled:opacity-50 text-white text-xs sm:text-sm font-extrabold shadow-sm inline-flex items-center gap-2 transition-all active:scale-98 cursor-pointer"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>{isAdding ? 'Adding...' : 'Add to Cart'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* 4 Play Store Trust Badges Row */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-[0_2px_8px_rgba(16,44,80,0.04)] grid grid-cols-4 gap-2 text-center">
              {[
                { icon: Receipt, label: 'GST Invoice' },
                { icon: BadgeCheck, label: '100% Genuine' },
                { icon: Truck, label: 'Fast Dispatch' },
                { icon: ShieldCheck, label: 'Quality Checked' },
              ].map((badge) => {
                const BadgeIcon = badge.icon;
                return (
                  <div key={badge.label} className="flex flex-col items-center gap-1.5">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#DCFCE7] text-[#07852B] flex items-center justify-center">
                      <BadgeIcon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold text-[#0F172A] leading-tight">
                      {badge.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Inline Delivery & Pincode Check Card (matching Play Store ProductDetailScreen) */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-[0_2px_8px_rgba(16,44,80,0.04)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#ECFDF0] text-[#07852B] flex items-center justify-center shrink-0">
                    <MapPin className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-[#0F172A] truncate">
                      Deliver to: {pincodeResult?.city || city} ({pincodeResult?.pincode || pincode})
                    </div>
                    <div className="text-[11px] text-[#64748B]">
                      Estimated delivery in{' '}
                      <strong className="text-[#07852B]">
                        {pincodeResult?.estimatedDays || product.deliveryDays || 2} working days
                      </strong>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={openPincodeModal}
                  className="text-xs font-bold text-[#07852B] hover:underline shrink-0 cursor-pointer"
                >
                  GPS / Map
                </button>
              </div>

              <form onSubmit={handleCheckPincode} className="flex items-center gap-2">
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={6}
                  value={pincodeInput}
                  onChange={(e) => {
                    setPincodeInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                    if (pincodeError) setPincodeError('');
                  }}
                  placeholder="Enter 6-digit delivery pincode"
                  className="flex-1 h-10 px-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] focus:outline-none focus:border-[#078B01]"
                />
                <button
                  type="submit"
                  disabled={checkingPincode}
                  className="h-10 px-4 rounded-xl bg-[#078B01] hover:bg-[#067401] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  {checkingPincode ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Check'}
                </button>
              </form>

              {pincodeError && (
                <p className="text-[11px] font-semibold text-rose-600">{pincodeError}</p>
              )}
              {pincodeResult && !pincodeError && (
                <div className="text-[11px] font-semibold text-[#07852B] bg-[#ECFDF0] border border-[#BBF7D0] px-3 py-2 rounded-xl flex items-center justify-between gap-2">
                  <span>
                    Serviceable in {pincodeResult.city}, {pincodeResult.state} ({pincodeResult.pincode})
                  </span>
                  <span>
                    {pincodeResult.isExpressAvailable ? '24H Express Eligible' : `${pincodeResult.estimatedDays} Days`}
                  </span>
                </div>
              )}
            </div>

            {/* Volume Discount Tiers */}
            <BulkPricingTable
              product={product}
              currentQuantity={quantity}
              onSelectTierQuantity={(qty) => setQuantity(qty)}
            />

      {/* 3. About this item & Technical Details */}
      <div className="bg-white rounded-3xl p-5 sm:p-8 border border-industrial-200 shadow-subtle space-y-6">
          {(product.description || (product as any).shortDescription || (product as any).about) && (
            <div className="space-y-2.5">
              <h3 className="text-base sm:text-lg font-extrabold text-[#102C50]">About this item</h3>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed whitespace-pre-line">
                {product.description || (product as any).shortDescription || (product as any).about}
              </p>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-base sm:text-lg font-extrabold text-[#102C50]">Technical Details</h3>
            <div className="rounded-2xl border border-[#E2E8F0] overflow-hidden divide-y divide-[#E2E8F0] text-xs sm:text-[13px]">
              {product.brand && (
                <div className="flex items-center justify-between px-4 py-3 bg-white">
                  <span className="text-[#64748B] font-medium">Brand / Manufacturer</span>
                  <span className="font-bold text-[#0F172A] text-right">{product.brand}</span>
                </div>
              )}
              {(product.sku || product.id) && (
                <div className="flex items-center justify-between px-4 py-3 bg-[#F8FAFC]/60">
                  <span className="text-[#64748B] font-medium">SKU / Item Code</span>
                  <span className="font-bold text-[#0F172A] text-right">{product.sku || product.id}</span>
                </div>
              )}
              {product.unit && (
                <div className="flex items-center justify-between px-4 py-3 bg-white">
                  <span className="text-[#64748B] font-medium">Unit Packaging</span>
                  <span className="font-bold text-[#0F172A] text-right">{product.unit}</span>
                </div>
              )}
              <div className="flex items-center justify-between px-4 py-3 bg-[#F8FAFC]/60">
                <span className="text-[#64748B] font-medium">Minimum Order (MOQ)</span>
                <span className="font-bold text-[#0F172A] text-right">
                  {product.moq || 1} {product.unit || 'PIECE'}
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3 bg-white">
                <span className="text-[#64748B] font-medium">GST Rate</span>
                <span className="font-bold text-[#0F172A] text-right">{product.gstRate ?? 18}%</span>
              </div>
              {product.specifications.map((spec, i) => (
                <div
                  key={i}
                  className={`flex items-center justify-between px-4 py-3 ${
                    i % 2 === 0 ? 'bg-[#F8FAFC]/60' : 'bg-white'
                  }`}
                >
                  <span className="text-[#64748B] font-medium">{spec.name}</span>
                  <span className="font-bold text-[#0F172A] text-right">{spec.value}</span>
                </div>
              ))}
              <div className="flex items-center justify-between px-4 py-3 bg-white">
                <span className="text-[#64748B] font-medium">Stock Status</span>
                {(() => {
                  const isInStock =
                    product.inStock === true ||
                    (product.inStock !== false && (typeof product.stock !== 'number' || product.stock > 0));
                  return (
                    <span
                      className={`font-bold text-right ${
                        isInStock ? 'text-[#07852B]' : 'text-rose-600'
                      }`}
                    >
                      {isInStock
                        ? `In Stock${product.stock ? ` (${product.stock} ${product.unit || 'PIECE'}s)` : ''}`
                        : 'Out of Stock'}
                    </span>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>

      {/* 3.5 Verified Buyer Reviews (only when reviews exist or loading) */}
      {(isLoadingReviews || reviews.length > 0) && (
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-industrial-200 shadow-subtle space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-industrial-100 pb-5">
          <div>
            <h3 className="text-xl font-black text-industrial-950 flex items-center gap-2">
              <MessageSquareQuote className="w-5 h-5 text-brand-600" />
              <span>Verified Buyer Ratings & Material Quality</span>
            </h3>
            <p className="text-xs text-industrial-500 mt-1">
              Feedback submitted exclusively by verified industrial contractors and enterprise procurement teams post-delivery.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/orders"
              className="text-xs font-bold text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 px-4 py-2 rounded-xl transition-colors"
            >
              Rate Delivered Order
            </Link>
          </div>
        </div>

        {/* Rating Overview Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 rounded-2xl bg-industrial-50 border border-industrial-200">
          <div className="text-center md:text-left flex flex-col justify-center space-y-1">
            <div className="text-4xl sm:text-5xl font-black text-industrial-900 flex items-center justify-center md:justify-start gap-2">
              <span>{product.rating ? product.rating.toFixed(1) : '0.0'}</span>
              <span className="text-sm font-bold text-industrial-400">/ 5.0</span>
            </div>
            <div className="flex items-center justify-center md:justify-start gap-1 py-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 ${
                    star <= Math.round(product.rating || 0)
                      ? 'fill-amber-400 text-amber-400'
                      : 'fill-industrial-200 text-industrial-200'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-industrial-500 font-semibold">
              Based on {Math.max(product.ratingCount || 0, reviews.length)} verified procurement orders
            </span>
          </div>

          <div className="md:col-span-2 space-y-2 flex flex-col justify-center">
            {[5, 4, 3, 2, 1].map((stars) => {
              const countForStar = reviews.filter((r) => Math.round(r.rating) === stars).length;
              const total = reviews.length || 1;
              const percentage = reviews.length ? Math.round((countForStar / total) * 100) : stars === 5 ? 85 : stars === 4 ? 12 : 3;
              return (
                <div key={stars} className="flex items-center gap-3 text-xs">
                  <span className="w-12 font-bold text-industrial-600 shrink-0">{stars} Stars</span>
                  <div className="flex-1 h-2 rounded-full bg-industrial-200 overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-industrial-400 font-mono text-[11px] shrink-0">
                    {percentage}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Reviews List */}
        {isLoadingReviews ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="p-4 rounded-2xl border border-industrial-100 animate-pulse space-y-3">
                <div className="h-4 bg-industrial-100 rounded w-1/4" />
                <div className="h-4 bg-industrial-100 rounded w-3/4" />
                <div className="h-12 bg-industrial-100 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-industrial-100">
            {reviews.map((rev, idx) => (
              <div key={rev.id || rev.reviewId || idx} className="py-5 space-y-2.5 first:pt-2 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs sm:text-sm text-industrial-900">
                      {rev.customerName || 'Verified Buyer'}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-extrabold border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      Verified Purchase
                    </span>
                  </div>
                  <span className="text-[11px] text-industrial-400">
                    {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Recent'}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-3.5 h-3.5 ${
                        star <= rev.rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-industrial-200 text-industrial-200'
                      }`}
                    />
                  ))}
                  <span className="text-xs font-black text-industrial-800 ml-1.5">{rev.title}</span>
                </div>

                <p className="text-xs sm:text-sm text-industrial-600 leading-relaxed">
                  {rev.comment}
                </p>

                {rev.imageUrls && rev.imageUrls.length > 0 && (
                  <div className="flex gap-2 pt-1 overflow-x-auto">
                    {rev.imageUrls.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt="Buyer inspection"
                        className="w-16 h-16 rounded-xl object-cover border border-industrial-200"
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
      )}
          </div>
        </div>

      {/* 4. Similar Materials */}
      {similarProducts.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-industrial-950">
              Related Materials & Cross-Category Supplies
            </h3>
            <Link
              to={`/catalog?category=${encodeURIComponent(product.categoryName || product.category || '')}`}
              className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
            >
              <span>View More in {product.categoryName || product.category}</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
            {similarProducts.map((p) => (
              <MobileProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
      </div>

      {/* Fullscreen Image Lightbox on Double-Click */}
      {isImageZoomed && (
        <div
          onClick={() => setIsImageZoomed(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in cursor-zoom-out"
        >
          <button
            type="button"
            onClick={() => setIsImageZoomed(false)}
            aria-label="Close image preview"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white font-bold flex items-center justify-center cursor-pointer"
          >
            ✕
          </button>
          <img
            src={selectedImage || galleryImages[0]}
            alt={product.title}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[90vh] object-contain rounded-2xl bg-white p-2 shadow-2xl cursor-default"
          />
        </div>
      )}
    </div>
  );
};
