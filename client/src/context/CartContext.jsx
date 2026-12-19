import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const EMPTY_TOTALS = {
  subtotal: 0,
  discount: 0,
  deliveryCharge: 0,
  total: 0,
  freeShippingThreshold: 99900,
};

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [totals, setTotals] = useState(EMPTY_TOTALS);
  const [couponCode, setCouponCode] = useState('');
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(
    async (activeCoupon = couponCode) => {
      if (!isAuthenticated) {
        setItems([]);
        setTotals(EMPTY_TOTALS);
        return;
      }
      try {
        setLoading(true);
        const query = activeCoupon ? `?coupon=${encodeURIComponent(activeCoupon)}` : '';
        const { data } = await api.get(`/cart${query}`);
        setItems(data.items || []);
        setTotals(data.totals || EMPTY_TOTALS);
      } catch {
        // Keep existing state on transient error
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated, couponCode]
  );

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlistIds([]);
      return;
    }
    try {
      const { data } = await api.get('/wishlist');
      setWishlistIds((data.products || []).map((p) => p._id));
    } catch {
      // ignore
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart('');
    fetchWishlist();
  }, [isAuthenticated]);

  const addToCart = async (productId, quantity = 1) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to add items to your cart.');
      return false;
    }
    try {
      const { data } = await api.post('/cart/items', { productId, quantity });
      setItems(data.items || []);
      setTotals(data.totals || EMPTY_TOTALS);
      toast.success('Added to cart');
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add item to cart.');
      return false;
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      const { data } = await api.patch(`/cart/items/${itemId}`, { quantity });
      setItems(data.items || []);
      setTotals(data.totals || EMPTY_TOTALS);
      if (couponCode) {
        await fetchCart(couponCode);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update quantity.');
    }
  };

  const removeItem = async (itemId) => {
    try {
      const { data } = await api.delete(`/cart/items/${itemId}`);
      setItems(data.items || []);
      setTotals(data.totals || EMPTY_TOTALS);
      toast.success('Removed from cart');
      if (couponCode) {
        await fetchCart(couponCode);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove item.');
    }
  };

  const applyCoupon = async (code) => {
    try {
      const { data } = await api.post('/cart/apply-coupon', { code });
      setItems(data.items || []);
      setTotals(data.totals || EMPTY_TOTALS);
      setCouponCode(code.trim().toUpperCase());
      toast.success('Coupon applied!');
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon.');
      return false;
    }
  };

  const clearCoupon = async () => {
    setCouponCode('');
    await fetchCart('');
  };

  const clearLocalCart = () => {
    setItems([]);
    setTotals(EMPTY_TOTALS);
    setCouponCode('');
  };

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to save items to your wishlist.');
      return false;
    }
    try {
      const { data } = await api.post('/wishlist/toggle', { productId });
      setWishlistIds((data.products || []).map((p) => p._id));
      toast.success(data.added ? 'Saved to wishlist' : 'Removed from wishlist');
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update wishlist.');
      return false;
    }
  };

  const itemCount = items.reduce((sum, item) => sum + (item.quantity || 0), 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totals,
        couponCode,
        itemCount,
        wishlistIds,
        loading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        applyCoupon,
        clearCoupon,
        clearLocalCart,
        toggleWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
