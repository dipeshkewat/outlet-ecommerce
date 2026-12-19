import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { formatINR, getDiscountPercent } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const discount = getDiscountPercent(product.price, product.mrp);
  const isWishlisted = wishlistIds.includes(product._id);
  const outOfStock = product.stock <= 0;
  const imageUrl =
    product.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await addToCart(product._id, 1);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await toggleWishlist(product._id);
  };

  return (
    <div className="group bg-white rounded-2xl border border-[#DCE6DF] hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col">
      <Link to={`/products/${product._id}`} className="relative block aspect-square bg-[#F4F8F5] overflow-hidden">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        {/* Discount badge */}
        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-[#DC2626] text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
            -{discount}%
          </span>
        )}

        {/* Out of stock badge */}
        {outOfStock && (
          <span className="absolute inset-x-3 bottom-3 bg-slate-900/80 text-white text-xs font-semibold text-center py-1.5 rounded-lg">
            Out of Stock
          </span>
        )}

        {/* Wishlist button */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white shadow-sm flex items-center justify-center transition"
        >
          <Heart
            className={`w-4 h-4 ${
              isWishlisted ? 'fill-[#DC2626] text-[#DC2626]' : 'text-[#64748B]'
            }`}
          />
        </button>
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        {product.categoryId?.name && (
          <span className="text-[11px] font-medium text-[#0F766E] uppercase tracking-wide mb-1">
            {product.categoryId.name}
          </span>
        )}

        <Link
          to={`/products/${product._id}`}
          className="text-sm font-semibold text-[#1F2937] hover:text-[#15803D] line-clamp-2 mb-1.5 leading-snug"
        >
          {product.name}
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-3">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span className="text-xs font-medium text-[#1F2937]">
            {product.rating > 0 ? product.rating.toFixed(1) : 'New'}
          </span>
          {product.numReviews > 0 && (
            <span className="text-xs text-[#64748B]">({product.numReviews})</span>
          )}
        </div>

        {/* Price + Quick Add */}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div>
            <span className="text-base font-bold text-[#0F3D2E]">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price && (
              <span className="ml-1.5 text-xs text-[#64748B] line-through">
                {formatINR(product.mrp)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={handleQuickAdd}
            title={outOfStock ? 'Out of stock' : 'Add to cart'}
            aria-label={`Add ${product.name} to cart`}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition ${
              outOfStock
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-[#0F3D2E] hover:bg-[#15803D] text-white shadow-sm'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
