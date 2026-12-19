import { useEffect, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { formatINR, formatDate } from '../utils/format';
import { LoadingSpinner } from '../components/StateFeedback';

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: '10',
    minCartValue: '499',
    startAt: new Date().toISOString().slice(0, 10),
    expiresAt: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    usageLimit: '100',
  });

  const load = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/admin/coupons');
      setCoupons(data.coupons || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/coupons', form);
      toast.success('Coupon created!');
      setForm({ ...form, code: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create coupon.');
    }
  };

  const handleToggle = async (id) => {
    await api.patch(`/admin/coupons/${id}/toggle`);
    toast.success('Coupon updated.');
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    await api.delete(`/admin/coupons/${id}`);
    toast.success('Coupon deleted.');
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-[#0F3D2E]">Coupons</h2>

      <form
        onSubmit={handleCreate}
        className="bg-white rounded-2xl border border-[#DCE6DF] p-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3"
      >
        <input
          type="text"
          required
          placeholder="Code (e.g. SAVE20)"
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
          className="border border-[#DCE6DF] rounded-xl px-3 py-2 text-sm"
        />
        <select
          value={form.discountType}
          onChange={(e) => setForm({ ...form, discountType: e.target.value })}
          className="border border-[#DCE6DF] rounded-xl px-3 py-2 text-sm bg-white"
        >
          <option value="percentage">Percentage (%)</option>
          <option value="fixed">Fixed Amount (₹)</option>
        </select>
        <input
          type="number"
          required
          min="1"
          placeholder="Value (% or ₹)"
          value={form.discountValue}
          onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
          className="border border-[#DCE6DF] rounded-xl px-3 py-2 text-sm"
        />
        <input
          type="number"
          min="0"
          placeholder="Min Cart (₹)"
          value={form.minCartValue}
          onChange={(e) => setForm({ ...form, minCartValue: e.target.value })}
          className="border border-[#DCE6DF] rounded-xl px-3 py-2 text-sm"
        />
        <input
          type="date"
          required
          value={form.startAt}
          onChange={(e) => setForm({ ...form, startAt: e.target.value })}
          className="border border-[#DCE6DF] rounded-xl px-3 py-2 text-sm"
        />
        <input
          type="date"
          required
          value={form.expiresAt}
          onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
          className="border border-[#DCE6DF] rounded-xl px-3 py-2 text-sm"
        />
        <input
          type="number"
          min="1"
          placeholder="Usage Limit"
          value={form.usageLimit}
          onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
          className="border border-[#DCE6DF] rounded-xl px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#15803D] text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          Create Coupon
        </button>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading coupons..." />
      ) : (
        <div className="bg-white rounded-2xl border border-[#DCE6DF] overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-[#64748B] bg-[#F4F8F5] border-b border-[#DCE6DF]">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3">Min Cart</th>
                <th className="px-4 py-3">Usage</th>
                <th className="px-4 py-3">Expires</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE6DF]">
              {coupons.map((c) => (
                <tr key={c._id}>
                  <td className="px-4 py-3 font-bold text-[#0F3D2E]">{c.code}</td>
                  <td className="px-4 py-3">
                    {c.discountType === 'percentage'
                      ? `${c.discountValue}%`
                      : formatINR(c.discountValue)}
                  </td>
                  <td className="px-4 py-3">{formatINR(c.minCartValue)}</td>
                  <td className="px-4 py-3">
                    {c.usedCount} / {c.usageLimit}
                  </td>
                  <td className="px-4 py-3 text-[#64748B]">{formatDate(c.expiresAt)}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleToggle(c._id)}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        c.isActive
                          ? 'bg-green-50 text-[#15803D]'
                          : 'bg-slate-100 text-[#64748B]'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(c._id)}
                      className="text-[#DC2626] hover:underline inline-flex items-center gap-1 text-xs font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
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
