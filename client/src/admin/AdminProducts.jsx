import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { formatINR } from '../utils/format';
import { LoadingSpinner } from '../components/StateFeedback';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadProducts = async (q = search) => {
    try {
      setLoading(true);
      const { data } = await api.get(`/admin/products${q ? `?search=${encodeURIComponent(q)}` : ''}`);
      setProducts(data.products || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts('');
  }, []);

  const handleToggleActive = async (product) => {
    try {
      await api.patch(`/admin/products/${product._id}`, { isActive: !product.isActive });
      toast.success(`Product ${product.isActive ? 'deactivated' : 'activated'}.`);
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete or deactivate "${product.name}"?`)) return;
    try {
      const { data } = await api.delete(`/admin/products/${product._id}`);
      toast.success(data.message);
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-[#0F3D2E]">Products</h2>
        <Link
          to="/admin/products/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition w-fit"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </Link>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadProducts(search);
        }}
        className="flex gap-2 max-w-md"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or SKU..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-[#DCE6DF] rounded-xl text-sm"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-[#0F3D2E] text-white text-sm font-semibold"
        >
          Search
        </button>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading products..." />
      ) : (
        <div className="bg-white rounded-2xl border border-[#DCE6DF] overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-[#64748B] bg-[#F4F8F5] border-b border-[#DCE6DF]">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE6DF]">
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          p.images?.[0]?.url ||
                          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=100&q=60'
                        }
                        alt=""
                        className="w-10 h-10 rounded-lg object-cover border border-[#DCE6DF]"
                      />
                      <div>
                        <p className="font-semibold text-[#0F3D2E]">{p.name}</p>
                        <p className="text-xs text-[#64748B]">SKU: {p.sku || '—'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#64748B]">{p.categoryId?.name || '—'}</td>
                  <td className="px-4 py-3 font-semibold text-[#0F3D2E]">{formatINR(p.price)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`font-semibold ${
                        p.stock <= 5 ? 'text-[#D97706]' : 'text-[#1F2937]'
                      }`}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(p)}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        p.isActive
                          ? 'bg-green-50 text-[#15803D]'
                          : 'bg-slate-100 text-[#64748B]'
                      }`}
                    >
                      {p.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <Link
                      to={`/admin/products/${p._id}/edit`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:underline"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(p)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] hover:underline"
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
