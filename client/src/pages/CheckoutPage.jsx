import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, Truck, MapPin, ShieldCheck, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/format';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, totals, couponCode, applyCoupon, clearLocalCart } = useCart();
  const navigate = useNavigate();

  const savedAddresses = user?.addresses || [];
  const defaultAddr = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];

  const [selectedAddressId, setSelectedAddressId] = useState(
    defaultAddr?._id || 'new'
  );
  const [formAddress, setFormAddress] = useState({
    fullName: defaultAddr?.fullName || user?.name || '',
    phone: defaultAddr?.phone || user?.phone || '',
    street: defaultAddr?.street || '',
    city: defaultAddr?.city || '',
    state: defaultAddr?.state || '',
    postalCode: defaultAddr?.postalCode || '',
    country: 'India',
  });

  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [couponInput, setCouponInput] = useState(couponCode || '');
  const [submitting, setSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  useEffect(() => {
    if (selectedAddressId !== 'new') {
      const found = savedAddresses.find((a) => a._id === selectedAddressId);
      if (found) {
        setFormAddress({
          fullName: found.fullName,
          phone: found.phone,
          street: found.street,
          city: found.city,
          state: found.state,
          postalCode: found.postalCode,
          country: found.country || 'India',
        });
      }
    }
  }, [selectedAddressId, savedAddresses]);

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#0F3D2E]">Your cart is empty</h1>
        <p className="text-sm text-[#64748B]">Add items to your cart before checking out.</p>
        <Link
          to="/shop"
          className="inline-block px-6 py-3 rounded-xl bg-[#15803D] text-white text-sm font-semibold"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setPaymentError('');

    try {
      setSubmitting(true);
      const { data } = await api.post('/orders', {
        address: formAddress,
        couponCode: couponCode || null,
        paymentMethod,
      });

      const order = data.order;

      if (paymentMethod === 'cod') {
        clearLocalCart();
        toast.success('Order placed successfully!');
        navigate(`/orders/${order._id}`);
        return;
      }

      // Razorpay online payment flow
      const { data: rzpData } = await api.post('/payments/create', {
        orderId: order._id,
      });

      if (!window.Razorpay) {
        setPaymentError('Razorpay checkout script failed to load. Please refresh and try again.');
        return;
      }

      const options = {
        key: rzpData.keyId,
        amount: rzpData.amount,
        currency: rzpData.currency,
        name: 'Outlet',
        description: `Order ${rzpData.orderNumber}`,
        order_id: rzpData.razorpayOrderId,
        prefill: {
          name: formAddress.fullName,
          email: user?.email || '',
          contact: formAddress.phone,
        },
        theme: { color: '#0F3D2E' },
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/payments/verify', {
              orderId: order._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            clearLocalCart();
            toast.success('Payment verified and order confirmed!');
            navigate(`/orders/${verifyRes.data.order._id}`);
          } catch (verifyErr) {
            setPaymentError(
              verifyErr.response?.data?.message ||
                'Payment verification failed. Please check My Orders before retrying.'
            );
          }
        },
        modal: {
          ondismiss: () => {
            setPaymentError(
              `Payment window closed. Your order (${order.orderNumber}) is saved as Pending — you can retry or use COD.`
            );
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not place order. Please try again.';
      setPaymentError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-[#0F3D2E] mb-6">Checkout</h1>

      {paymentError && (
        <div className="mb-6 bg-red-50 border border-red-200 text-[#DC2626] rounded-2xl p-4 flex items-start gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Payment / Order Notice</p>
            <p>{paymentError}</p>
          </div>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Delivery Address & Payment Method */}
        <div className="lg:col-span-2 space-y-6">
          {/* Address Section */}
          <div className="bg-white rounded-2xl border border-[#DCE6DF] p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F3D2E] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#15803D]" />
              1. Delivery Address
            </h2>

            {savedAddresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr._id}
                    type="button"
                    onClick={() => setSelectedAddressId(addr._id)}
                    className={`text-left p-4 rounded-xl border transition ${
                      selectedAddressId === addr._id
                        ? 'border-[#15803D] bg-emerald-50/50 ring-1 ring-[#15803D]'
                        : 'border-[#DCE6DF] hover:border-slate-300'
                    }`}
                  >
                    <p className="text-xs font-bold uppercase text-[#0F766E] mb-1">
                      {addr.label || 'Saved Address'}
                    </p>
                    <p className="text-sm font-semibold text-[#0F3D2E]">{addr.fullName}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      {addr.street}, {addr.city}, {addr.state} - {addr.postalCode}
                    </p>
                    <p className="text-xs text-[#64748B] mt-0.5">Phone: {addr.phone}</p>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAddressId('new');
                    setFormAddress({
                      fullName: user?.name || '',
                      phone: user?.phone || '',
                      street: '',
                      city: '',
                      state: '',
                      postalCode: '',
                      country: 'India',
                    });
                  }}
                  className={`text-left p-4 rounded-xl border border-dashed flex items-center justify-center text-sm font-semibold transition ${
                    selectedAddressId === 'new'
                      ? 'border-[#15803D] text-[#15803D] bg-emerald-50/30'
                      : 'border-[#DCE6DF] text-[#64748B] hover:border-slate-400'
                  }`}
                >
                  + Enter a New Address
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1F2937] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formAddress.fullName}
                  onChange={(e) => setFormAddress({ ...formAddress, fullName: e.target.value })}
                  className="w-full border border-[#DCE6DF] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#15803D]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1F2937] mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={formAddress.phone}
                  onChange={(e) => setFormAddress({ ...formAddress, phone: e.target.value })}
                  className="w-full border border-[#DCE6DF] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#15803D]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#1F2937] mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  value={formAddress.street}
                  onChange={(e) => setFormAddress({ ...formAddress, street: e.target.value })}
                  placeholder="House no., Building, Street, Area"
                  className="w-full border border-[#DCE6DF] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#15803D]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1F2937] mb-1">City</label>
                <input
                  type="text"
                  required
                  value={formAddress.city}
                  onChange={(e) => setFormAddress({ ...formAddress, city: e.target.value })}
                  className="w-full border border-[#DCE6DF] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#15803D]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1F2937] mb-1">State</label>
                <input
                  type="text"
                  required
                  value={formAddress.state}
                  onChange={(e) => setFormAddress({ ...formAddress, state: e.target.value })}
                  className="w-full border border-[#DCE6DF] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#15803D]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1F2937] mb-1">PIN Code</label>
                <input
                  type="text"
                  required
                  value={formAddress.postalCode}
                  onChange={(e) => setFormAddress({ ...formAddress, postalCode: e.target.value })}
                  className="w-full border border-[#DCE6DF] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#15803D]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1F2937] mb-1">Country</label>
                <input
                  type="text"
                  value={formAddress.country}
                  onChange={(e) => setFormAddress({ ...formAddress, country: e.target.value })}
                  className="w-full border border-[#DCE6DF] rounded-lg px-3.5 py-2.5 text-sm bg-slate-50"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl border border-[#DCE6DF] p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F3D2E] flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#15803D]" />
              2. Payment Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label
                className={`cursor-pointer p-4 rounded-xl border flex items-start gap-3 transition ${
                  paymentMethod === 'cod'
                    ? 'border-[#15803D] bg-emerald-50/50 ring-1 ring-[#15803D]'
                    : 'border-[#DCE6DF]'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-1"
                />
                <div>
                  <p className="text-sm font-semibold text-[#0F3D2E] flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-[#0F766E]" />
                    Cash on Delivery (COD)
                  </p>
                  <p className="text-xs text-[#64748B] mt-1">
                    Pay in cash or UPI when your order is delivered.
                  </p>
                </div>
              </label>

              <label
                className={`cursor-pointer p-4 rounded-xl border flex items-start gap-3 transition ${
                  paymentMethod === 'razorpay'
                    ? 'border-[#15803D] bg-emerald-50/50 ring-1 ring-[#15803D]'
                    : 'border-[#DCE6DF]'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="razorpay"
                  checked={paymentMethod === 'razorpay'}
                  onChange={() => setPaymentMethod('razorpay')}
                  className="mt-1"
                />
                <div>
                  <p className="text-sm font-semibold text-[#0F3D2E] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                    Online Payment (Razorpay)
                  </p>
                  <p className="text-xs text-[#64748B] mt-1">
                    UPI, Cards, NetBanking (Test Mode, verified on backend).
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Order Review */}
        <div className="bg-white rounded-2xl border border-[#DCE6DF] p-6 h-fit space-y-5">
          <h2 className="text-lg font-bold text-[#0F3D2E]">Order Review</h2>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item._id} className="flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-[#1F2937] truncate">
                    {item.productId?.name}
                  </p>
                  <p className="text-xs text-[#64748B]">Qty: {item.quantity}</p>
                </div>
                <span className="font-semibold text-[#0F3D2E] shrink-0">
                  {formatINR((item.productId?.price || 0) * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Coupon */}
          <div className="flex gap-2 pt-2 border-t border-[#DCE6DF]">
            <input
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              placeholder="Coupon code"
              className="flex-1 border border-[#DCE6DF] rounded-lg px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => couponInput.trim() && applyCoupon(couponInput.trim())}
              className="px-3.5 py-2 rounded-lg bg-[#0F3D2E] text-white text-xs font-semibold"
            >
              Apply
            </button>
          </div>

          <div className="border-t border-[#DCE6DF] pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-[#64748B]">
              <span>Subtotal</span>
              <span>{formatINR(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-[#15803D]">
                <span>Coupon Discount</span>
                <span>-{formatINR(totals.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#64748B]">
              <span>Delivery</span>
              <span>{totals.deliveryCharge === 0 ? 'Free' : formatINR(totals.deliveryCharge)}</span>
            </div>
            <div className="border-t border-[#DCE6DF] pt-3 flex justify-between text-base font-bold text-[#0F3D2E]">
              <span>Total Payable</span>
              <span>{formatINR(totals.total)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-sm transition disabled:opacity-60 shadow-sm"
          >
            {submitting
              ? 'Processing Order...'
              : paymentMethod === 'cod'
              ? `Confirm COD Order (${formatINR(totals.total)})`
              : `Pay ${formatINR(totals.total)} with Razorpay`}
          </button>
        </div>
      </form>
    </div>
  );
}
