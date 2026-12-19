import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Upload, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { LoadingSpinner } from '../components/StateFeedback';

export default function AdminProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    mrp: '',
    categoryId: '',
    stock: '10',
    sku: '',
    images: [],
    isFeatured: false,
    isNewArrival: false,
    isActive: true,
  });

  useEffect(() => {
    api.get('/admin/categories').then((res) => {
      const cats = res.data.categories || [];
      setCategories(cats);
      if (!isEdit && cats.length > 0) {
        setForm((prev) => ({ ...prev, categoryId: cats[0]._id }));
      }
    });

    if (isEdit) {
      api
        .get('/admin/products')
        .then((res) => {
          const found = (res.data.products || []).find((p) => p._id === id);
          if (!found) {
            toast.error('Product not found.');
            navigate('/admin/products');
            return;
          }
          setForm({
            name: found.name,
            description: found.description,
            price: String(found.price / 100),
            mrp: found.mrp ? String(found.mrp / 100) : '',
            categoryId: found.categoryId?._id || found.categoryId,
            stock: String(found.stock),
            sku: found.sku || '',
            images: found.images || [],
            isFeatured: Boolean(found.isFeatured),
            isNewArrival: Boolean(found.isNewArrival),
            isActive: Boolean(found.isActive),
          });
        })
        .finally(() => setLoading(false));
    }
  }, [id, isEdit, navigate]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    try {
      setUploading(true);
      const { data } = await api.post('/admin/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, images: [...prev.images, data] }));
      toast.success('Image uploaded!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, { url: imageUrlInput.trim(), publicId: '' }],
    }));
    setImageUrlInput('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (isEdit) {
        await api.patch(`/admin/products/${id}`, form);
        toast.success('Product updated!');
      } else {
        await api.post('/admin/products', form);
        toast.success('Product created!');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading product..." />;

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        to="/admin/products"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#0F3D2E]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Products
      </Link>

      <h2 className="text-xl font-bold text-[#0F3D2E]">
        {isEdit ? 'Edit Product' : 'Add New Product'}
      </h2>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-[#DCE6DF] p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#1F2937] mb-1">Product Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border border-[#DCE6DF] rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1F2937] mb-1">Selling Price (₹)</label>
            <input
              type="number"
              required
              min="1"
              step="0.01"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="w-full border border-[#DCE6DF] rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1F2937] mb-1">MRP / Original Price (₹)</label>
            <input
              type="number"
              min="1"
              step="0.01"
              value={form.mrp}
              onChange={(e) => setForm({ ...form, mrp: e.target.value })}
              placeholder="Optional"
              className="w-full border border-[#DCE6DF] rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1F2937] mb-1">Category</label>
            <select
              required
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="w-full border border-[#DCE6DF] rounded-xl px-3.5 py-2.5 text-sm bg-white"
            >
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1F2937] mb-1">Stock Quantity</label>
            <input
              type="number"
              required
              min="0"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="w-full border border-[#DCE6DF] rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#1F2937] mb-1">SKU (Unique Code)</label>
            <input
              type="text"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
              placeholder="e.g. NC-HD-105"
              className="w-full border border-[#DCE6DF] rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#1F2937] mb-1">Description</label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full border border-[#DCE6DF] rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        {/* Images */}
        <div className="space-y-3 border-t border-[#DCE6DF] pt-4">
          <label className="block text-xs font-semibold text-[#1F2937]">Product Images</label>
          <div className="flex flex-col sm:flex-row gap-2">
            <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#DCE6DF] bg-[#F4F8F5] hover:bg-slate-100 text-sm font-medium cursor-pointer">
              <Upload className="w-4 h-4 text-[#15803D]" />
              {uploading ? 'Uploading...' : 'Upload via Cloudinary'}
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
            <div className="flex flex-1 gap-2">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Or paste image URL (https://...)"
                className="flex-1 border border-[#DCE6DF] rounded-xl px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="px-3.5 py-2 rounded-xl bg-[#0F3D2E] text-white text-sm font-semibold inline-flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
          </div>

          {form.images.length > 0 && (
            <div className="flex flex-wrap gap-3 pt-2">
              {form.images.map((img, idx) => (
                <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden border border-[#DCE6DF]">
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        images: prev.images.filter((_, i) => i !== idx),
                      }))
                    }
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Toggles */}
        <div className="flex flex-wrap gap-6 border-t border-[#DCE6DF] pt-4 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Active (Visible in Store)
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
            />
            Featured Deal
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.isNewArrival}
              onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
            />
            New Arrival
          </label>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition disabled:opacity-60"
          >
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
