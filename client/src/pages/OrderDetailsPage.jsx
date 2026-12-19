import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MapPin, CreditCard, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { formatINR, formatDate, ORDER_STATUS_STYLES } from '../utils/format';
import { LoadingSpinner, ErrorState } from '../components/StateFeedback';

export default function OrderDetailsPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.order);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load order details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      setCancelling(true);
      const { data } = await api.post(`/orders/${id}/cancel`);
      setOrder(data.order);
      toast.success('Order cancelled and stock restored.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading order details..." />;
  if (error || !order) return <ErrorState message={error} onRetry={loadOrder} />;

  const canCancel = ['Pending', 'Confirmed', 'Processing'].includes(order.orderStatus);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#0F3D2E]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to My Orders
      </Link>

      <div className="bg-white rounded-2xl border border-[#DCE6DF] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F3D2E]">{order.orderNumber}</h1>
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                ORDER_STATUS_STYLES[order.orderStatus] || 'bg-slate-100'
              }`}
            >
              {order.orderStatus}
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            Placed on {formatDate(order.createdAt)}
          </p>
        </div>

        {canCancel && (
          <button
            type="button"
            disabled={cancelling}
            onClick={handleCancel}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 text-[#DC2626] hover:bg-red-50 text-sm font-semibold transition"
          >
            <XCircle className="w-4 h-4" />
            {cancelling ? 'Cancelling...' : 'Cancel Order'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items & Timeline */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-[#DCE6DF] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F3D2E]">Order Items</h2>
            <div className="divide-y divide-[#DCE6DF]">
              {order.items.map((item, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 rounded-lg object-cover border border-[#DCE6DF] shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <Link
                        to={`/products/${item.productId}`}
                        className="text-sm font-semibold text-[#0F3D2E] hover:text-[#15803D] truncate block"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-[#64748B]">
                        {formatINR(item.price)} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-[#0F3D2E] shrink-0">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Order Timeline */}
          <div className="bg-white rounded-2xl border border-[#DCE6DF] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F3D2E]">Order Timeline</h2>
            <div className="space-y-4">
              {order.statusHistory?.map((entry, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-[#0F3D2E]">
                      {entry.status}{' '}
                      <span className="text-xs font-normal text-[#64748B]">
                        · {formatDate(entry.updatedAt)}
                      </span>
                    </p>
                    {entry.note && <p className="text-xs text-[#64748B]">{entry.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary, Address & Payment */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#DCE6DF] p-6 space-y-3 text-sm">
            <h2 className="text-base font-bold text-[#0F3D2E]">Payment Summary</h2>
            <div className="flex justify-between text-[#64748B]">
              <span>Subtotal</span>
              <span>{formatINR(order.totals?.subtotal)}</span>
            </div>
            {order.totals?.discount > 0 && (
              <div className="flex justify-between text-[#15803D]">
                <span>Discount ({order.couponCode})</span>
                <span>-{formatINR(order.totals.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#64748B]">
              <span>Delivery</span>
              <span>
                {order.totals?.deliveryCharge === 0
                  ? 'Free'
                  : formatINR(order.totals?.deliveryCharge)}
              </span>
            </div>
            <div className="border-t border-[#DCE6DF] pt-3 flex justify-between font-bold text-[#0F3D2E] text-base">
              <span>Total</span>
              <span>{formatINR(order.totals?.total)}</span>
            </div>

            <div className="pt-3 border-t border-[#DCE6DF] flex items-center gap-2 text-xs text-[#64748B]">
              <CreditCard className="w-4 h-4 text-[#15803D]" />
              <span>
                Method: <strong className="uppercase text-[#1F2937]">{order.paymentMethod}</strong> ·
                Status: <strong className="capitalize text-[#1F2937]">{order.paymentStatus}</strong>
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#DCE6DF] p-6 space-y-2 text-sm">
            <h2 className="text-base font-bold text-[#0F3D2E] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#15803D]" />
              Delivery Address
            </h2>
            <p className="font-semibold text-[#1F2937]">{order.addressSnapshot?.fullName}</p>
            <p className="text-xs text-[#64748B] leading-relaxed">
              {order.addressSnapshot?.street}, {order.addressSnapshot?.city},{' '}
              {order.addressSnapshot?.state} - {order.addressSnapshot?.postalCode},{' '}
              {order.addressSnapshot?.country}
            </p>
            <p className="text-xs text-[#64748B]">Phone: {order.addressSnapshot?.phone}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
