import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IndianRupee, ShoppingBag, Clock, Users, AlertTriangle } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../services/api';
import { formatINR, formatDate, ORDER_STATUS_STYLES } from '../utils/format';
import { LoadingSpinner, ErrorState } from '../components/StateFeedback';

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/admin/dashboard');
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) return <LoadingSpinner label="Loading dashboard overview..." />;
  if (error || !data) return <ErrorState message={error} onRetry={loadDashboard} />;

  const { stats, lowStockProducts, recentOrders, salesChart } = data;

  const cards = [
    {
      label: 'Total Revenue',
      value: formatINR(stats.totalRevenue),
      icon: IndianRupee,
      color: 'bg-emerald-50 text-[#15803D]',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: 'bg-teal-50 text-[#0F766E]',
    },
    {
      label: 'Pending Orders',
      value: stats.pendingOrders,
      icon: Clock,
      color: 'bg-amber-50 text-[#D97706]',
    },
    {
      label: 'Customers',
      value: stats.totalCustomers,
      icon: Users,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Low Stock Items',
      value: stats.lowStockCount,
      icon: AlertTriangle,
      color: 'bg-red-50 text-[#DC2626]',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#0F3D2E]">Dashboard Overview</h2>
        <Link
          to="/admin/products/new"
          className="px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition"
        >
          + Add Product
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="bg-white rounded-2xl border border-[#DCE6DF] p-5 flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-medium text-[#64748B]">{c.label}</p>
                <p className="text-2xl font-bold text-[#0F3D2E] mt-1">{c.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#DCE6DF] p-6">
          <h3 className="text-base font-bold text-[#0F3D2E] mb-4">Sales Trend (₹)</h3>
          {salesChart.length === 0 ? (
            <p className="text-sm text-[#64748B] py-12 text-center">No sales data yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DCE6DF" />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#15803D"
                    fill="#DCFCE7"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Low Stock Alert */}
        <div className="bg-white rounded-2xl border border-[#DCE6DF] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#0F3D2E]">Low Stock Alert</h3>
            <Link to="/admin/inventory" className="text-xs font-semibold text-[#15803D] hover:underline">
              Manage
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-[#64748B]">All active products are well-stocked.</p>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map((p) => (
                <div
                  key={p._id}
                  className="flex items-center justify-between text-sm border-b border-[#DCE6DF] pb-2.5 last:border-b-0"
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-medium text-[#1F2937] truncate">{p.name}</p>
                    <p className="text-xs text-[#64748B]">{p.sku || 'No SKU'}</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-[#D97706] shrink-0">
                    {p.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl border border-[#DCE6DF] p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-[#0F3D2E]">Recent Orders</h3>
          <Link to="/admin/orders" className="text-xs font-semibold text-[#15803D] hover:underline">
            View All Orders
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-[#64748B] border-b border-[#DCE6DF]">
              <tr>
                <th className="py-3 pr-4">Order #</th>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE6DF]">
              {recentOrders.map((o) => (
                <tr key={o._id}>
                  <td className="py-3 pr-4 font-semibold text-[#0F3D2E]">{o.orderNumber}</td>
                  <td className="py-3 pr-4 text-[#1F2937]">{o.userId?.name || 'Customer'}</td>
                  <td className="py-3 pr-4 text-[#64748B]">{formatDate(o.createdAt)}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                        ORDER_STATUS_STYLES[o.orderStatus] || 'bg-slate-100'
                      }`}
                    >
                      {o.orderStatus}
                    </span>
                  </td>
                  <td className="py-3 text-right font-semibold text-[#0F3D2E]">
                    {formatINR(o.totals?.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
