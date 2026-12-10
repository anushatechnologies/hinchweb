import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { useAuthModalStore } from '../store/useAuthModalStore';
import { useLocationStore } from '../store/useLocationStore';
import { formatINR } from '../utils/formatters';
import { couponApi } from '../api/couponApi';
import type { EligibleCoupon, CustomerDiscount, Coupon } from '../types';
import {
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Tag,
  ArrowLeft,
  Percent,
  CheckCircle2,
  Award,
  User,
  LogIn,
  UserPlus,
  ShoppingBag,
  MapPin,
} from 'lucide-react';

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const { cart, updateQuantity, removeItem, clearCart, applyCoupon, removeCoupon, fetchCart } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  const { openAuthModal } = useAuthModalStore();
  const { city, state, openPincodeModal } = useLocationStore();
  const isUserLoggedIn = Boolean(isAuthenticated && (user.id || user.phone || user.email));

  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [, setEligibleCoupons] = useState<EligibleCoupon[]>([]);
  const [customerDiscounts, setCustomerDiscounts] = useState<CustomerDiscount[]>([]);
  const [allCoupons, setAllCoupons] = useState<Coupon[]>([]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  useEffect(() => {
    couponApi.getEligibleCoupons(cart.subtotal).then(setEligibleCoupons).catch(() => { });
    couponApi.getCustomerDiscounts().then(setCustomerDiscounts).catch(() => { });
    couponApi.getCoupons().then(setAllCoupons).catch(() => { });
  }, [cart.subtotal]);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    const res = await applyCoupon(couponInput.trim());
    if (res.success) {
      setCouponMessage({ text: res.message, isError: false });
      setCouponInput('');
    } else {
      setCouponMessage({ text: res.message, isError: true });
    }
  };

  if (cart.items.length === 0) {
    return (
      <>
        {/* Unified Play Store Empty / Guest Cart View (Mobile, Tablet & Web) */}
        <div className="min-h-screen bg-[#f8fafc] flex flex-col">
          <header className="bg-white border-b border-gray-200 px-4 py-3.5 flex items-center gap-3 safe-area-top">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="w-8 h-8 -ml-1 rounded-full flex items-center justify-center text-gray-800 hover:bg-gray-100 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-black text-gray-950">My Cart</h1>
          </header>

          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center space-y-4">
            {!isUserLoggedIn ? (
              <>
                <div className="w-16 h-16 rounded-full bg-gray-100 border border-gray-200 text-gray-700 flex items-center justify-center">
                  <User className="w-8 h-8" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-lg font-black text-gray-950">
                    Login or Create an Account
                  </h2>
                  <p className="text-xs text-gray-500 max-w-xs leading-relaxed">
                    Please log in or register to add products to your shopping cart and continue shopping.
                  </p>
                </div>
                <div className="w-full max-w-xs space-y-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => openAuthModal()}
                    className="w-full py-3 rounded-xl bg-[#07852B] hover:bg-[#14532d] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Login</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthModal()}
                    className="w-full py-3 rounded-xl bg-white border border-gray-300 text-gray-900 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Create Account</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/')}
                    className="w-full py-2 text-xs font-semibold text-gray-500 hover:text-gray-800 cursor-pointer"
                  >
                    Continue Browsing
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="w-16 h-16 rounded-full bg-gray-100 border border-gray-200 text-gray-400 flex items-center justify-center">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg font-black text-gray-950">Your Cart is Empty</h2>
                  <p className="text-xs text-gray-500 max-w-xs">
                    Browse our wholesale catalog and add building materials to get started.
                  </p>
                </div>
                <Link
                  to="/categories"
                  className="px-6 py-3 rounded-xl bg-[#07852B] text-white text-xs font-bold shadow-sm"
                >
                  Explore Categories
                </Link>
              </>
            )}
          </div>
        </div>

      </>
    );
  }

  return (
    <div className="max-w-[1720px] w-full mx-auto px-3.5 sm:px-8 lg:px-12 pb-24 md:py-8 md:pb-8 space-y-6 md:space-y-8">
      {/* Unified Play Store Cart Top Bar */}
      <div className="-mx-3.5 sm:mx-0 px-4 py-3 bg-white border-b border-gray-200 flex items-center justify-between sticky top-0 z-30 safe-area-top">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="w-8 h-8 -ml-1 rounded-full flex items-center justify-center text-gray-800 hover:bg-gray-100 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-black text-gray-950">
            My Cart ({cart.items.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={() => clearCart()}
          className="text-xs font-bold text-rose-600 cursor-pointer"
        >
          Clear All
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Cart Items (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {/* Deliver to Address Card (Matching Mobile App) */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-[0_2px_8px_rgba(16,44,80,0.04)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                  Deliver to Address
                </div>
                <div className="text-sm font-extrabold text-[#0F172A] truncate">{city}</div>
                <div className="text-xs text-[#64748B] truncate">
                  {city}{state ? `, ${state}` : ''}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={openPincodeModal}
              className="px-3 py-1.5 rounded-xl bg-[#F0F7FF] hover:bg-[#E0EEFF] text-[#2563EB] border border-[#BFDBFE] text-xs font-bold shrink-0 cursor-pointer transition-colors"
            >
              Change &gt;
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-industrial-200 shadow-card divide-y divide-industrial-100 overflow-hidden">
            {cart.items.map((item) => {
              const itemId = item.cartItemId ? String(item.cartItemId) : String(item.productId || item.id || '');
              const title = item.title || item.product?.title || 'Industrial Material';
              const brand = item.brand || item.product?.brand || '';
              const img = item.imageUrl || item.product?.imageUrl || (item.product?.images && item.product.images[0]) || '';
              const unitPrice = item.selectedUnitPrice || item.unitPrice || item.price || 0;
              const bulkSavings = item.bulkSavings || 0;

              return (
                <div key={itemId} className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex gap-4">
                      {img && (
                        <img
                          src={img}
                          alt={title}
                          className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-2xl border border-industrial-200 shrink-0 bg-industrial-50"
                        />
                      )}
                      <div className="space-y-1">
                        <h3 className="font-black text-sm sm:text-base text-industrial-950 leading-snug">
                          {title}
                        </h3>
                        {brand && (
                          <div className="text-xs text-industrial-500">
                            Brand: <strong className="text-industrial-800">{brand}</strong>
                          </div>
                        )}
                        {bulkSavings > 0 && (
                          <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 mt-1">
                            <Percent className="w-3 h-3" />
                            <span>Bulk Savings: {formatINR(bulkSavings)} (Wholesale Tier Rate)</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => removeItem(itemId)}
                      className="text-industrial-400 hover:text-rose-600 p-2 rounded-xl hover:bg-rose-50 transition-colors self-end sm:self-start cursor-pointer"
                      title="Remove item"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Quantity & Unit Pricing Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-industrial-50 bg-industrial-50/50 p-3 rounded-2xl">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-industrial-600">Quantity:</span>
                      <div className="flex items-center gap-2 bg-white border border-industrial-300 rounded-xl p-1 shadow-2xs">
                        <button
                          type="button"
                          onClick={() => {
                            if (item.quantity <= 1) {
                              removeItem(itemId);
                            } else {
                              updateQuantity(itemId, item.quantity - 1);
                            }
                          }}
                          className="w-8 h-8 flex items-center justify-center rounded-lg text-industrial-600 hover:bg-industrial-100 active:scale-95 cursor-pointer"
                          title="Decrease quantity"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <input
                          type="number"
                          min={1}
                          value={item.quantity || 1}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            if (!isNaN(val) && val >= 1) {
                              updateQuantity(itemId, val);
                            }
                          }}
                          className="w-12 text-center font-mono font-bold text-sm text-industrial-900 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <button
                          type="button"
                          onClick={() => updateQuantity(itemId, (item.quantity || 1) + 1)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg text-industrial-600 hover:bg-industrial-100 active:scale-95 cursor-pointer"
                          title="Increase quantity"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="text-left sm:text-right">
                      <div className="text-lg font-black text-industrial-950 font-mono">
                        {formatINR(item.totalPrice)}
                      </div>
                      <div className="text-xs text-industrial-500">
                        {item.originalPrice && item.originalPrice > unitPrice && (
                          <span className="line-through text-industrial-400 mr-1.5 font-mono">
                            {formatINR(item.originalPrice)}
                          </span>
                        )}
                        <span className="font-mono">{formatINR(unitPrice)}</span> / {item.unit || 'Piece'} (+{item.gstRate || 18}% GST)
                      </div>
                      {item.appliedTier && (
                        <div className="mt-1">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {item.appliedTier}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Free Delivery Unlocked Banner (Left Column) */}
          <div className="bg-[#ECFDF0] border border-[#BBF7D0] rounded-2xl px-4 py-3 flex items-center gap-2 text-xs sm:text-sm font-bold text-[#07852B]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Free Delivery Unlocked</span>
          </div>
        </div>

        {/* Right Column: Order Summary & Coupon (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl border border-industrial-200 p-6 shadow-card space-y-6">
            <h2 className="text-lg font-black text-industrial-950 border-b border-industrial-100 pb-3">
              Order Financial Breakdown
            </h2>

            {/* Coupon Code Input */}
            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="block text-xs font-semibold text-industrial-700">
                Corporate Discount / Project Coupon
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. INFRA5, BUILD10"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  className="flex-1 px-3.5 py-2.5 bg-industrial-50 border border-industrial-300 rounded-xl text-xs font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-industrial-900 hover:bg-industrial-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Tag className="w-3.5 h-3.5" />
                  <span>Apply</span>
                </button>
              </div>

              {couponMessage && (
                <div
                  className={`text-xs font-semibold flex items-center gap-1 ${couponMessage.isError ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                >
                  {!couponMessage.isError && <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>{couponMessage.text}</span>
                </div>
              )}
            </form>

            {/* Approved Buyer Commercial Discounts */}
            {customerDiscounts.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-industrial-100">
                <div className="text-[11px] font-bold text-industrial-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Approved Buyer Commercial Discounts</span>
                </div>
                <div className="space-y-2">
                  {customerDiscounts.map((disc) => {
                    const isApplied =
                      cart.appliedCoupon?.code === disc.code ||
                      cart.appliedCoupon === disc.code;
                    const isMinMet = (cart.subtotal || 0) >= (disc.minimumOrderAmount || 0);

                    return (
                      <div
                        key={disc.code || disc.discountId}
                        className={`p-3 rounded-2xl border transition-all text-xs flex flex-col gap-2 ${isApplied
                          ? 'bg-emerald-50 border-emerald-300 ring-1 ring-emerald-400'
                          : isMinMet
                            ? 'bg-amber-50/50 border-amber-200 hover:border-amber-300'
                            : 'bg-industrial-50/40 border-industrial-200/60 opacity-80'
                          }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-black text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded text-[11px]">
                                {disc.code}
                              </span>
                              <span className="font-bold text-industrial-950 truncate">
                                {disc.discountType === 'PERCENTAGE'
                                  ? `${disc.discountValue}% Commercial Discount`
                                  : `${formatINR(disc.discountValue)} Flat Discount`}
                              </span>
                            </div>
                            <p className="text-[11px] text-industrial-600">
                              {disc.description}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={isApplied || !isMinMet}
                            onClick={async () => {
                              setCouponInput(disc.code);
                              const res = await applyCoupon(disc.code);
                              if (res.success) {
                                setCouponMessage({ text: res.message, isError: false });
                                setCouponInput('');
                              } else {
                                setCouponMessage({ text: res.message, isError: true });
                              }
                            }}
                            className={`px-3 py-1 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${isApplied
                              ? 'bg-emerald-600 text-white cursor-default'
                              : isMinMet
                                ? 'bg-industrial-900 hover:bg-brand-600 text-white shadow-sm'
                                : 'bg-industrial-200 text-industrial-400 cursor-not-allowed'
                              }`}
                          >
                            {isApplied ? 'Applied' : 'Apply'}
                          </button>
                        </div>

                        <div className="pt-1.5 border-t border-industrial-100 flex items-center justify-between text-[10px]">
                          <span className="text-industrial-500">
                            Min Order: {formatINR(disc.minimumOrderAmount)}
                          </span>
                          <span className="text-emerald-700 font-bold">
                            Max Benefit: {formatINR(disc.maxDiscountAmount)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Coupons */}
            {allCoupons.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-industrial-100">
                <div className="text-[11px] font-bold text-industrial-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-brand-600" />
                  <span>Coupons ({allCoupons.length})</span>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {allCoupons.map((coupon) => {
                    const isApplied =
                      cart.appliedCoupon?.code === coupon.code ||
                      cart.appliedCoupon === coupon.code;
                    const isMinMet = (cart.subtotal || 0) >= (coupon.minimumOrderAmount || 0);

                    return (
                      <div
                        key={coupon.couponId || coupon.code}
                        className={`p-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 transition-all ${isApplied
                          ? 'bg-emerald-50 border-emerald-300 ring-1 ring-emerald-400'
                          : 'bg-white border-industrial-200 hover:border-brand-300'
                          }`}
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-brand-700 bg-brand-50 border border-brand-200 px-1.5 py-0.5 rounded text-[10px]">
                              {coupon.code}
                            </span>
                            <span className="text-[11px] font-semibold text-industrial-800">
                              {coupon.discountType === 'PERCENTAGE'
                                ? `${coupon.discountValue}% OFF`
                                : `${formatINR(coupon.discountValue)} OFF`}
                            </span>
                          </div>
                          <p className="text-[10px] text-industrial-500 truncate">
                            {coupon.description || `Min spend ${formatINR(coupon.minimumOrderAmount)}`}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={isApplied}
                          onClick={async () => {
                            setCouponInput(coupon.code);
                            const res = await applyCoupon(coupon.code);
                            if (res.success) {
                              setCouponMessage({ text: res.message, isError: false });
                              setCouponInput('');
                            } else {
                              setCouponMessage({ text: res.message, isError: true });
                            }
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold shrink-0 transition-all ${isApplied
                            ? 'bg-emerald-600 text-white cursor-default'
                            : isMinMet
                              ? 'bg-brand-600 hover:bg-brand-700 text-white'
                              : 'bg-industrial-100 text-industrial-600 hover:bg-industrial-200'
                            }`}
                        >
                          {isApplied ? 'Applied' : 'Apply'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Price Calculations */}
            <div className="space-y-2.5 text-xs pt-2 border-t border-industrial-100">
              <div className="flex justify-between text-industrial-600">
                <span>Subtotal (Base Value):</span>
                <span className="font-semibold text-industrial-900 font-mono">{formatINR(cart.subtotal)}</span>
              </div>

              {((cart.couponDiscount || cart.discountTotal || 0) > 0 || cart.appliedCoupon) && (
                <div className="flex justify-between items-center text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1.5 rounded-xl border border-emerald-200">
                  <div className="flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-emerald-600" />
                    <span>
                      Coupon {cart.appliedCoupon?.code || (typeof cart.appliedCoupon === 'string' ? cart.appliedCoupon : 'Discount')}:
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono">-{formatINR(cart.couponDiscount || cart.discountTotal || 0)}</span>
                    <button
                      type="button"
                      onClick={() => removeCoupon()}
                      className="text-[10px] text-rose-500 hover:text-rose-700 underline font-normal cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}

              {(cart.totalBulkDiscount || 0) > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Bulk Tier Savings:</span>
                  <span className="font-mono">-{formatINR(cart.totalBulkDiscount || 0)}</span>
                </div>
              )}

              <div className="flex justify-between text-industrial-600">
                <span>GST Tax (CGST + SGST):</span>
                <span className="font-semibold text-industrial-900 font-mono">
                  {formatINR(cart.totalGst || cart.gstTotal || cart.taxTotal || 0)}
                </span>
              </div>

              <div className="flex justify-between text-industrial-600">
                <span>Freight & Transit Insurance:</span>
                <span className="font-semibold text-industrial-900 font-mono">
                  {(cart.deliveryCharge || cart.deliveryTotal || 0) === 0 ? 'FREE' : formatINR(cart.deliveryCharge || cart.deliveryTotal || 0)}
                </span>
              </div>

              <div className="pt-3 border-t border-industrial-200 flex justify-between items-baseline font-black text-base text-industrial-950">
                <span>Grand Total:</span>
                <span className="text-xl text-brand-700 font-mono">{formatINR(cart.grandTotal)}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-3.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-bold text-xs shadow-lg shadow-brand-600/25 flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer"
            >
              <span>Proceed to Enterprise Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
