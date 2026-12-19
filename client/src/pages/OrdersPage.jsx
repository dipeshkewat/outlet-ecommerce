import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { formatINR, formatDate, ORDER_STATUS_STYLES } from '../utils/format';
import { LoadingSpinner, EmptyState, ErrorState } from '../components/StateFeedback';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await api.get('/orders/my');
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  if (loading) return <LoadingSpinner fullScreen label="Loading your orders..." />;
  if (error) return <ErrorState message={error} onRetry={loadOrders} />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-[#0F3D2E] mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders yet"
          description="Once you place an order, you can track its delivery status and details right here."
          action={
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15803D] text-white text-sm font-semibold"
            >
              Start Shopping <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-2xl border border-[#DCE6DF] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-base font-bold text-[#0F3D2E]">{order.orderNumber}</span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                      ORDER_STATUS_STYLES[order.orderStatus] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-[#64748B] capitalize">
                    Payment: {order.paymentStatus}
                  </span>
                </div>
                <p className="text-xs text-[#64748B]">
                  Placed on {formatDate(order.createdAt)} · {order.items.length} item(s) ·{' '}
                  {order.paymentMethod.toUpperCase()}
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-5">
                <div className="text-left sm:text-right">
                  <p className="text-xs text-[#64748B]">Total</p>
                  <p className="text-base font-bold text-[#0F3D2E]">
                    {formatINR(order.totals?.total)}
                  </p>
                </div>
                <Link
                  to={`/orders/${order._id}`}
                  className="px-4 py-2 rounded-xl border border-[#15803D] text-[#15803D] hover:bg-emerald-50 text-sm font-semibold transition"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
