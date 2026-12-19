import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { LoadingSpinner } from '../components/StateFeedback';

export default function AdminSettings() {
  const [form, setForm] = useState({
    storeName: '',
    supportEmail: '',
    lowStockThreshold: '5',
    deliveryCharge: '49',
    freeShippingThreshold: '999',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/admin/settings')
      .then((res) => {
        const s = res.data.settings;
        if (s) {
          setForm({
            storeName: s.storeName || '',
            supportEmail: s.supportEmail || '',
            lowStockThreshold: String(s.lowStockThreshold ?? 5),
            deliveryCharge: String((s.deliveryCharge ?? 4900) / 100),
            freeShippingThreshold: String((s.freeShippingThreshold ?? 99900) / 100),
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await api.patch('/admin/settings', form);
      toast.success('Store settings saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading settings..." />;

  return (
    <div className="max-w-2xl space-y-6">
      <h2 className="text-xl font-bold text-[#0F3D2E]">Store Settings</h2>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-[#DCE6DF] p-6 space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-[#1F2937] mb-1">Store Name</label>
          <input
            type="text"
            required
            value={form.storeName}
            onChange={(e) => setForm({ ...form, storeName: e.target.value })}
            className="w-full border border-[#DCE6DF] rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1F2937] mb-1">Support Email</label>
          <input
            type="email"
            required
            value={form.supportEmail}
            onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
            className="w-full border border-[#DCE6DF] rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#1F2937] mb-1">
              Low-Stock Threshold
            </label>
            <input
              type="number"
              min="1"
              value={form.lowStockThreshold}
              onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
              className="w-full border border-[#DCE6DF] rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1F2937] mb-1">
              Delivery Charge (₹)
            </label>
            <input
              type="number"
              min="0"
              value={form.deliveryCharge}
              onChange={(e) => setForm({ ...form, deliveryCharge: e.target.value })}
              className="w-full border border-[#DCE6DF] rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1F2937] mb-1">
              Free Shipping Above (₹)
            </label>
            <input
              type="number"
              min="0"
              value={form.freeShippingThreshold}
              onChange={(e) => setForm({ ...form, freeShippingThreshold: e.target.value })}
              className="w-full border border-[#DCE6DF] rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
