import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { LoadingSpinner } from '../components/StateFeedback';

export default function AdminInventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stockDrafts, setStockDrafts] = useState({});

  const load = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/admin/products');
      const list = data.products || [];
      setProducts(list);
      setStockDrafts(Object.fromEntries(list.map((p) => [p._id, String(p.stock)])));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveStock = async (productId) => {
    try {
      const stock = parseInt(stockDrafts[productId], 10);
      await api.patch(`/admin/products/${productId}`, { stock });
      toast.success('Stock updated!');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update stock.');
    }
  };

  if (loading) return <LoadingSpinner label="Loading inventory..." />;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-[#0F3D2E]">Inventory Management</h2>

      <div className="bg-white rounded-2xl border border-[#DCE6DF] overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-[#64748B] bg-[#F4F8F5] border-b border-[#DCE6DF]">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Current Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Adjust Stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE6DF]">
            {products.map((p) => (
              <tr key={p._id}>
                <td className="px-4 py-3 font-semibold text-[#0F3D2E]">{p.name}</td>
                <td className="px-4 py-3 text-[#64748B]">{p.sku || '—'}</td>
                <td className="px-4 py-3 font-bold">{p.stock}</td>
                <td className="px-4 py-3">
                  {p.stock === 0 ? (
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-red-50 text-[#DC2626]">
                      Out of Stock
                    </span>
                  ) : p.stock <= 5 ? (
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-[#D97706]">
                      Low Stock
                    </span>
                  ) : (
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-green-50 text-[#15803D]">
                      Healthy
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      value={stockDrafts[p._id] ?? ''}
                      onChange={(e) =>
                        setStockDrafts({ ...stockDrafts, [p._id]: e.target.value })
                      }
                      className="w-20 border border-[#DCE6DF] rounded-lg px-2.5 py-1 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveStock(p._id)}
                      className="px-3 py-1 rounded-lg bg-[#15803D] text-white text-xs font-semibold"
                    >
                      Save
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
