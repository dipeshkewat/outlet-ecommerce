import { useEffect, useState } from 'react';
import api from '../services/api';
import { formatINR, formatDate } from '../utils/format';
import { LoadingSpinner } from '../components/StateFeedback';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/customers')
      .then((res) => setCustomers(res.data.customers || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading customers..." />;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-[#0F3D2E]">Customers ({customers.length})</h2>

      <div className="bg-white rounded-2xl border border-[#DCE6DF] overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-[#64748B] bg-[#F4F8F5] border-b border-[#DCE6DF]">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Total Spent</th>
              <th className="px-4 py-3">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE6DF]">
            {customers.map((c) => (
              <tr key={c._id}>
                <td className="px-4 py-3 font-semibold text-[#0F3D2E]">{c.name}</td>
                <td className="px-4 py-3 text-[#64748B]">{c.email}</td>
                <td className="px-4 py-3 text-[#64748B]">{c.phone || '—'}</td>
                <td className="px-4 py-3 font-medium">{c.orderCount}</td>
                <td className="px-4 py-3 font-semibold text-[#0F3D2E]">
                  {formatINR(c.totalSpent)}
                </td>
                <td className="px-4 py-3 text-[#64748B]">{formatDate(c.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
