import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Minus, Plus, Tag, ArrowRight, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/format';
import { EmptyState, LoadingSpinner } from '../components/StateFeedback';

export default function CartPage() {
  const {
    items,
    totals,
    couponCode,
    loading,
    updateQuantity,
    removeItem,
    applyCoupon,
    clearCoupon,
  } = useCart();
  const [couponInput, setCouponInput] = useState(couponCode || '');
  const navigate = useNavigate();

  if (loading && items.length === 0) {
    return <LoadingSpinner fullScreen label="Loading your cart..." />;
  }

  if (items.length === 0) {
    return (
      <div className="w-full px-4 py-12">
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Looks like you haven't added any products yet. Explore our catalog to find something you love."
          action={
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition"
            >
              Continue Shopping
              <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
      </div>
    );
  }

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    await applyCoupon(couponInput.trim());
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-[#0F3D2E] mb-6">
        Shopping Cart ({items.reduce((s, i) => s + i.quantity, 0)} items)
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const product = item.productId;
            if (!product) return null;
            const img =
              product.images?.[0]?.url ||
              'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80';

            return (
              <div
                key={item._id}
                className="bg-white rounded-2xl border border-[#DCE6DF] p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4"
              >
                <Link to={`/products/${product._id}`} className="w-24 h-24 rounded-xl overflow-hidden bg-[#F4F8F5] border border-[#DCE6DF] shrink-0">
                  <img src={img} alt={product.name} className="w-full h-full object-cover" />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link
                    to={`/products/${product._id}`}
                    className="text-base font-semibold text-[#0F3D2E] hover:text-[#15803D] line-clamp-1"
                  >
                    {product.name}
                  </Link>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Unit price: {formatINR(product.price)} · {product.stock} in stock
                  </p>

                  <div className="flex items-center gap-4 mt-3">
                    <div className="inline-flex items-center border border-[#DCE6DF] rounded-lg bg-[#F4F8F5]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                        className="p-2 text-[#0F3D2E] hover:bg-slate-200/60 rounded-l-lg"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-sm font-semibold text-[#0F3D2E]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= product.stock}
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        className="p-2 text-[#0F3D2E] hover:bg-slate-200/60 rounded-r-lg disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item._id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#DC2626] hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>

                <div className="text-right self-end sm:self-center">
                  <p className="text-base font-bold text-[#0F3D2E]">
                    {formatINR(product.price * item.quantity)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-2xl border border-[#DCE6DF] p-6 h-fit space-y-5">
          <h2 className="text-lg font-bold text-[#0F3D2E]">Order Summary</h2>

          {/* Coupon Form */}
          <form onSubmit={handleApplyCoupon} className="space-y-2">
            <label className="block text-xs font-semibold text-[#64748B] uppercase">
              Promo / Coupon Code
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="e.g. WELCOME10"
                  className="w-full pl-9 pr-3 py-2 border border-[#DCE6DF] rounded-lg text-sm focus:outline-none focus:border-[#15803D]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#0F3D2E] hover:bg-[#15803D] text-white text-sm font-semibold transition"
              >
                Apply
              </button>
            </div>
            {couponCode && (
              <div className="flex items-center justify-between text-xs bg-teal-50 text-[#0F766E] px-3 py-1.5 rounded-lg border border-teal-200">
                <span>Coupon <strong>{couponCode}</strong> applied</span>
                <button
                  type="button"
                  onClick={() => {
                    setCouponInput('');
                    clearCoupon();
                  }}
                  aria-label="Remove coupon"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </form>

          <div className="border-t border-[#DCE6DF] pt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-[#64748B]">
              <span>Subtotal</span>
              <span className="font-medium text-[#1F2937]">{formatINR(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-[#15803D]">
                <span>Discount</span>
                <span className="font-medium">-{formatINR(totals.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#64748B]">
              <span>Delivery Charge</span>
              <span className="font-medium text-[#1F2937]">
                {totals.deliveryCharge === 0 ? (
                  <span className="text-[#15803D] font-semibold">Free</span>
                ) : (
                  formatINR(totals.deliveryCharge)
                )}
              </span>
            </div>
            <div className="border-t border-[#DCE6DF] pt-3 flex justify-between text-base font-bold text-[#0F3D2E]">
              <span>Total</span>
              <span>{formatINR(totals.total)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={items.length === 0}
            onClick={() => navigate('/checkout')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold text-sm flex items-center justify-center gap-2 transition shadow-sm"
          >
            Proceed to Checkout
            <ArrowRight className="w-4 h-4" />
          </button>

          <Link
            to="/shop"
            className="block text-center text-sm font-medium text-[#15803D] hover:underline"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
