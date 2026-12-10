import React from 'react';
import { Link } from 'react-router-dom';
import { OptimizedImage } from '../common/OptimizedImage';
import type { Product } from '../../types';
import { useCartStore } from '../../store/useCartStore';
import { useWishlistStore } from '../../store/useWishlistStore';
import { useToastStore } from '../../store/useToastStore';
import { formatINR } from '../../utils/formatters';
import { Heart, Minus, Plus, ShoppingCart, Zap } from 'lucide-react';

interface MobileProductCardProps {
  product: Product;
}

export const MobileProductCard: React.FC<MobileProductCardProps> = ({ product }) => {
  const { cart, addItem, updateQuantity, removeItem } = useCartStore();
  const { isInWishlist, toggleWishlist } = useWishlistStore();
  const { showToast } = useToastStore();

  const wishlisted = isInWishlist(product.id);
  const price = product.price || 0;
  const mrp = product.mrp && product.mrp > price ? product.mrp : 0;
  const discountPct = mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const imageSrc =
    (product.images && product.images[0]) ||
    product.imageUrl ||
    'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=400&q=80';
  const inStock = (product.stockQty ?? product.stock ?? 1) > 0;

  const cartItem = cart.items.find(
    (it) =>
      String(it.productId) === String(product.id) ||
      String(it.id) === String(product.id)
  );
  const cartQty = cartItem?.quantity || 0;
  const cartItemId = cartItem?.cartItemId || cartItem?.productId || product.id;

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = await toggleWishlist(product);
    showToast(
      'success',
      added ? 'Added to Wishlist' : 'Removed from Wishlist',
      'Wishlist'
    );
  };

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await addItem(product, product.moq || 1);
  };

  const handleInc = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await updateQuantity(cartItemId, cartQty + 1);
  };

  const handleDec = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (cartQty <= 1) {
      await removeItem(cartItemId);
    } else {
      await updateQuantity(cartItemId, cartQty - 1);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_2px_6px_rgba(16,44,80,0.04)] overflow-hidden flex flex-col relative">
      {/* Top Badge: Discount % or 24H Express */}
      <div className="absolute top-2 left-2 z-10">
        {discountPct > 0 ? (
          <span className="inline-block bg-[#07852B] text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md shadow-2xs">
            {discountPct}% Off
          </span>
        ) : (product.deliveryDays ?? 99) <= 1 ? (
          <span className="inline-flex items-center gap-0.5 bg-[#ECFDF0] text-[#07852B] border border-[#BBF7D0] text-[10px] font-extrabold px-1.5 py-0.5 rounded-md">
            <Zap className="w-2.5 h-2.5 fill-current" />
            24H
          </span>
        ) : null}
      </div>

      {/* Top-Right Wishlist Button */}
      <button
        type="button"
        onClick={handleToggleWishlist}
        aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-gray-100/90 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors cursor-pointer"
      >
        <Heart
          className={`w-3.5 h-3.5 ${wishlisted ? 'fill-rose-500 text-rose-500' : 'text-gray-500'}`}
        />
      </button>

      {/* Square Product Image */}
      <Link
        to={`/product/${product.id || product.slug}`}
        state={{ product }}
        className="aspect-square bg-white p-3 flex items-center justify-center overflow-hidden"
      >
        <OptimizedImage
          src={imageSrc}
          alt={product.title}
          className={`w-full h-full object-contain ${!inStock ? 'opacity-50' : ''}`}
        />
      </Link>

      {/* Content */}
      <div className="px-2.5 pb-2.5 pt-1.5 flex-1 flex flex-col justify-between gap-1.5 border-t border-gray-100">
        <div className="space-y-0.5">
          <div className="text-[10px] font-bold text-[#64748B] uppercase tracking-wide truncate">
            {product.brandName || product.brand || 'HINCH MART'}
          </div>
          <Link
            to={`/product/${product.id || product.slug}`}
            state={{ product }}
            className="block text-[12px] font-bold text-[#102C50] line-clamp-2 leading-[1.3]"
          >
            {product.title}
          </Link>
          <div className="text-[10px] text-[#64748B] font-medium pt-0.5">
            {inStock ? 'In Stock' : 'Out of Stock'} • {product.unit || 'Piece'}
          </div>
        </div>

        {/* Price + MRP */}
        <div className="pt-1 flex items-baseline gap-1.5 min-w-0">
          <span className="text-[14px] font-extrabold text-[#18212B] leading-tight">
            {formatINR(price)}
          </span>
          {mrp > price && (
            <span className="text-[10.5px] text-[#868E96] line-through truncate">
              {formatINR(mrp)}
            </span>
          )}
        </div>

        {/* Full-width Add to Cart / Quantity Stepper */}
        <div className="pt-1.5">
          {cartQty > 0 ? (
            <div className="w-full flex items-center justify-between bg-[#07852B] text-white rounded-lg h-8 px-2 shadow-xs">
              <button
                type="button"
                onClick={handleDec}
                aria-label="Decrease quantity"
                className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-[#066F24] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" strokeWidth={2.5} />
              </button>
              <span className="text-xs font-extrabold text-center">
                {cartQty}
              </span>
              <button
                type="button"
                onClick={handleInc}
                aria-label="Increase quantity"
                className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-[#066F24] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              disabled={!inStock}
              aria-label={`Add ${product.title} to cart`}
              className="w-full h-8 rounded-lg border border-[#07852B] text-[#07852B] hover:bg-[#ECFDF0] disabled:border-gray-200 disabled:text-gray-400 disabled:bg-gray-50 text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
            >
              <ShoppingCart className="w-3.5 h-3.5" strokeWidth={2.2} />
              <span>{inStock ? 'Add to Cart' : 'Out of Stock'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
