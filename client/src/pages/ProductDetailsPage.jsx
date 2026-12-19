import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Star,
  ShoppingCart,
  Heart,
  CheckCircle2,
  AlertTriangle,
  Minus,
  Plus,
  ArrowLeft,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { formatINR, getDiscountPercent, formatDate } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner, ErrorState } from '../components/StateFeedback';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await api.get(`/products/${id}`);
      setProduct(data.product);
      setReviews(data.reviews || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Product not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
    setQuantity(1);
    setSelectedImage(0);
  }, [id]);

  if (loading) return <LoadingSpinner fullScreen label="Loading product details..." />;
  if (error || !product) {
    return (
      <div className="w-full px-4 py-10">
        <ErrorState message={error || 'Product not found'} onRetry={loadProduct} />
      </div>
    );
  }

  const discount = getDiscountPercent(product.price, product.mrp);
  const outOfStock = product.stock <= 0;
  const isWishlisted = wishlistIds.includes(product._id);
  const images =
    product.images?.length > 0
      ? product.images
      : [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80' }];

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to add items to your cart.');
      navigate('/login');
      return;
    }
    await addToCart(product._id, quantity);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      setSubmittingReview(true);
      await api.post('/reviews', {
        productId: product._id,
        rating,
        comment,
      });
      toast.success('Thank you! Your review has been posted.');
      setComment('');
      loadProduct();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      <div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#0F3D2E] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Shop
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 bg-white rounded-3xl border border-[#DCE6DF] p-6 sm:p-8">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square rounded-2xl bg-[#F4F8F5] border border-[#DCE6DF] overflow-hidden">
              <img
                src={images[selectedImage]?.url}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 ${
                      selectedImage === idx ? 'border-[#15803D]' : 'border-[#DCE6DF]'
                    }`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="flex flex-col space-y-5">
            {product.categoryId && (
              <Link
                to={`/shop?category=${product.categoryId.slug}`}
                className="text-xs font-semibold uppercase tracking-wider text-[#0F766E] hover:underline w-fit"
              >
                {product.categoryId.name}
              </Link>
            )}

            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F3D2E] leading-tight">
              {product.name}
            </h1>

            {/* Rating & SKU */}
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-[#1F2937]">
                  {product.rating > 0 ? product.rating.toFixed(1) : 'No ratings yet'}
                </span>
                {product.numReviews > 0 && (
                  <span className="text-[#64748B]">({product.numReviews} reviews)</span>
                )}
              </div>
              {product.sku && (
                <span className="text-xs text-[#64748B] bg-[#F4F8F5] px-2.5 py-1 rounded-md border border-[#DCE6DF]">
                  SKU: {product.sku}
                </span>
              )}
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-3xl font-extrabold text-[#0F3D2E]">
                {formatINR(product.price)}
              </span>
              {product.mrp > product.price && (
                <>
                  <span className="text-base text-[#64748B] line-through">
                    {formatINR(product.mrp)}
                  </span>
                  <span className="text-xs font-bold bg-red-50 text-[#DC2626] px-2.5 py-1 rounded-full">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            {/* Stock Indicator */}
            <div>
              {outOfStock ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DC2626]">
                  <AlertTriangle className="w-4 h-4" />
                  Currently Out of Stock
                </span>
              ) : product.stock <= 5 ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D97706]">
                  <AlertTriangle className="w-4 h-4" />
                  Hurry! Only {product.stock} left in stock
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D]">
                  <CheckCircle2 className="w-4 h-4" />
                  In Stock ({product.stock} available)
                </span>
              )}
            </div>

            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed border-t border-[#DCE6DF] pt-4">
              {product.description}
            </p>

            {/* Quantity & Actions */}
            <div className="pt-4 space-y-4 mt-auto">
              {!outOfStock && (
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-[#1F2937]">Quantity:</span>
                  <div className="inline-flex items-center border border-[#DCE6DF] rounded-xl bg-[#F4F8F5]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="p-2.5 text-[#0F3D2E] hover:bg-slate-200/60 rounded-l-xl"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-4 text-sm font-bold text-[#0F3D2E]">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                      className="p-2.5 text-[#0F3D2E] hover:bg-slate-200/60 rounded-r-xl"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={handleAddToCart}
                  className={`flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-semibold text-sm transition ${
                    outOfStock
                      ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      : 'bg-[#15803D] hover:bg-[#166534] text-white shadow-sm'
                  }`}
                >
                  <ShoppingCart className="w-4 h-4" />
                  {outOfStock ? 'Out of Stock' : 'Add to Cart'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!isAuthenticated) {
                      navigate('/login');
                      return;
                    }
                    toggleWishlist(product._id);
                  }}
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl border border-[#DCE6DF] hover:border-[#15803D] bg-white text-[#0F3D2E] font-semibold text-sm transition"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isWishlisted ? 'fill-[#DC2626] text-[#DC2626]' : 'text-[#64748B]'
                    }`}
                  />
                  {isWishlisted ? 'Saved' : 'Add to Wishlist'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-[#DCE6DF] p-6 sm:p-8 space-y-6">
          <h2 className="text-xl font-bold text-[#0F3D2E]">
            Customer Reviews ({reviews.length})
          </h2>

          {reviews.length === 0 ? (
            <p className="text-sm text-[#64748B]">
              No reviews yet. Customers who purchase this product can leave a review.
            </p>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev._id}
                  className="border-b border-[#DCE6DF] last:border-b-0 pb-4 last:pb-0 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#0F3D2E]">
                      {rev.userId?.name || 'Verified Customer'}
                    </span>
                    <span className="text-xs text-[#64748B]">{formatDate(rev.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-[#1F2937]">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Write a Review */}
        <div className="bg-white rounded-3xl border border-[#DCE6DF] p-6 space-y-4 h-fit">
          <h3 className="text-lg font-bold text-[#0F3D2E]">Write a Review</h3>
          <p className="text-xs text-[#64748B]">
            Verified buyers who have ordered this item can share their feedback.
          </p>
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1F2937] mb-1">Rating</label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full border border-[#DCE6DF] rounded-lg px-3 py-2 text-sm"
              >
                <option value={5}>5 Stars — Excellent</option>
                <option value={4}>4 Stars — Good</option>
                <option value={3}>3 Stars — Average</option>
                <option value={2}>2 Stars — Poor</option>
                <option value={1}>1 Star — Very Poor</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1F2937] mb-1">Your Review</label>
              <textarea
                rows={4}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share what you liked or disliked..."
                className="w-full border border-[#DCE6DF] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#15803D]"
              />
            </div>
            <button
              type="submit"
              disabled={submittingReview}
              className="w-full py-2.5 px-4 rounded-xl bg-[#0F3D2E] hover:bg-[#15803D] text-white text-sm font-semibold transition disabled:opacity-60"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
