import { useEffect, useState } from 'react';
import { Star, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { formatDate } from '../utils/format';
import { LoadingSpinner } from '../components/StateFeedback';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/admin/reviews');
      setReviews(data.reviews || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleToggle = async (id) => {
    await api.patch(`/admin/reviews/${id}/visibility`);
    toast.success('Review visibility updated.');
    load();
  };

  if (loading) return <LoadingSpinner label="Loading reviews..." />;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-[#0F3D2E]">Product Reviews</h2>

      <div className="bg-white rounded-2xl border border-[#DCE6DF] overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-[#64748B] bg-[#F4F8F5] border-b border-[#DCE6DF]">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3">Comment</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3 text-right">Moderation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE6DF]">
            {reviews.map((r) => (
              <tr key={r._id} className={r.isHidden ? 'bg-slate-50 opacity-70' : ''}>
                <td className="px-4 py-3 font-semibold text-[#0F3D2E]">
                  {r.productId?.name || 'Product'}
                </td>
                <td className="px-4 py-3 text-[#64748B]">{r.userId?.name || 'Customer'}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {r.rating}
                  </span>
                </td>
                <td className="px-4 py-3 max-w-xs truncate">{r.comment}</td>
                <td className="px-4 py-3 text-[#64748B]">{formatDate(r.createdAt)}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleToggle(r._id)}
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-lg border ${
                      r.isHidden
                        ? 'border-emerald-200 text-[#15803D] bg-emerald-50'
                        : 'border-red-200 text-[#DC2626] bg-red-50'
                    }`}
                  >
                    {r.isHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    {r.isHidden ? 'Unhide' : 'Hide'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
