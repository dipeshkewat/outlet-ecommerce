import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { formatINR, formatDate, ORDER_STATUS_STYLES } from '../utils/format';
import { LoadingSpinner } from '../components/StateFeedback';

const ALL_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Refunded',
];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const { data } = await api.get(`/admin/orders?${params.toString()}`);
      setOrders(data.orders || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status: newStatus });
      toast.success(`Order updated to ${newStatus}`);
      loadOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid status transition.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-[#0F3D2E]">Orders</h2>

        <div className="flex flex-wrap gap-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadOrders();
            }}
            className="relative"
          >
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Order # or customer..."
              className="pl-9 pr-3 py-2 bg-white border border-[#DCE6DF] rounded-xl text-sm"
            />
          </form>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-[#DCE6DF] rounded-xl px-3 py-2 text-sm"
          >
            <option value="all">All Statuses</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading orders..." />
      ) : (
        <div className="bg-white rounded-2xl border border-[#DCE6DF] overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-[#64748B] bg-[#F4F8F5] border-b border-[#DCE6DF]">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE6DF]">
              {orders.map((o) => (
                <tr key={o._id}>
                  <td className="px-4 py-3 font-semibold text-[#0F3D2E]">{o.orderNumber}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#1F2937]">{o.userId?.name || 'Customer'}</p>
                    <p className="text-xs text-[#64748B]">{o.addressSnapshot?.city}</p>
                  </td>
                  <td className="px-4 py-3 text-[#64748B]">{formatDate(o.createdAt)}</td>
                  <td className="px-4 py-3">
                    <span className="uppercase text-xs font-semibold text-[#0F3D2E]">
                      {o.paymentMethod}
                    </span>
                    <span className="block text-xs text-[#64748B] capitalize">
                      {o.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#0F3D2E]">
                    {formatINR(o.totals?.total)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                        ORDER_STATUS_STYLES[o.orderStatus] || 'bg-slate-100'
                      }`}
                    >
                      {o.orderStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={o.orderStatus}
                      onChange={(e) => handleStatusChange(o._id, e.target.value)}
                      className="border border-[#DCE6DF] rounded-lg px-2.5 py-1.5 text-xs bg-white"
                    >
                      {ALL_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
