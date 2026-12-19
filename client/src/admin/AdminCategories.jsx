import { useEffect, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { LoadingSpinner } from '../components/StateFeedback';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/admin/categories');
      setCategories(data.categories || []);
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
      await api.post('/admin/categories', { name, description });
      toast.success('Category created!');
      setName('');
      setDescription('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create category.');
    }
  };

  const handleToggle = async (cat) => {
    try {
      await api.patch(`/admin/categories/${cat._id}`, { isActive: !cat.isActive });
      toast.success('Category updated.');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await api.delete(`/admin/categories/${cat._id}`);
      toast.success('Category deleted.');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot delete category.');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-[#0F3D2E]">Categories</h2>

      <form
        onSubmit={handleCreate}
        className="bg-white rounded-2xl border border-[#DCE6DF] p-5 flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category name"
          className="border border-[#DCE6DF] rounded-xl px-3.5 py-2 text-sm flex-1"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description (optional)"
          className="border border-[#DCE6DF] rounded-xl px-3.5 py-2 text-sm flex-1"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl bg-[#15803D] text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading categories..." />
      ) : (
        <div className="bg-white rounded-2xl border border-[#DCE6DF] overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-[#64748B] bg-[#F4F8F5] border-b border-[#DCE6DF]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Products</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE6DF]">
              {categories.map((cat) => (
                <tr key={cat._id}>
                  <td className="px-4 py-3 font-semibold text-[#0F3D2E]">{cat.name}</td>
                  <td className="px-4 py-3 text-[#64748B]">{cat.slug}</td>
                  <td className="px-4 py-3">{cat.productCount}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleToggle(cat)}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        cat.isActive
                          ? 'bg-green-50 text-[#15803D]'
                          : 'bg-slate-100 text-[#64748B]'
                      }`}
                    >
                      {cat.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(cat)}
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
