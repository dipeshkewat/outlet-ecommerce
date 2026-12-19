import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import api from '../services/api';
import { formatINR } from '../utils/format';
import { LoadingSpinner } from '../components/StateFeedback';

export default function AdminReports() {
  const [report, setReport] = useState(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      const { data } = await api.get(`/admin/reports?${params.toString()}`);
      setReport(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const exportCSV = () => {
    if (!report) return;
    const rows = [
      ['Best Selling Products', 'Units Sold', 'Revenue (INR)'],
      ...report.bestSellers.map((b) => [
        `"${b.name.replace(/"/g, '""')}"`,
        b.unitsSold,
        (b.revenue / 100).toFixed(2),
      ]),
    ];
    const csvContent = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSpinner label="Generating reports..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-[#0F3D2E]">Sales &amp; Inventory Reports</h2>
        <button
          type="button"
          onClick={exportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-sm font-semibold transition w-fit"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Date Filter */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadReports();
        }}
        className="bg-white rounded-2xl border border-[#DCE6DF] p-4 flex flex-wrap items-end gap-3"
      >
        <div>
          <label className="block text-xs font-semibold text-[#64748B] mb-1">From</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="border border-[#DCE6DF] rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#64748B] mb-1">To</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="border border-[#DCE6DF] rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-[#15803D] text-white text-sm font-semibold"
        >
          Apply Date Range
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-[#DCE6DF] p-5">
          <p className="text-xs font-medium text-[#64748B]">Sales Total (Selected Period)</p>
          <p className="text-2xl font-bold text-[#0F3D2E] mt-1">
            {formatINR(report?.summary?.totalRevenue)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#DCE6DF] p-5">
          <p className="text-xs font-medium text-[#64748B]">Completed / Active Orders</p>
          <p className="text-2xl font-bold text-[#0F3D2E] mt-1">
            {report?.summary?.orderCount || 0}
          </p>
        </div>
      </div>

      {/* Best Selling Products */}
      <div className="bg-white rounded-2xl border border-[#DCE6DF] p-6">
        <h3 className="text-base font-bold text-[#0F3D2E] mb-4">Best-Selling Products</h3>
        {report?.bestSellers?.length === 0 ? (
          <p className="text-sm text-[#64748B]">No product sales recorded for this range.</p>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-[#64748B] border-b border-[#DCE6DF]">
              <tr>
                <th className="py-2.5">Product</th>
                <th className="py-2.5">Units Sold</th>
                <th className="py-2.5 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE6DF]">
              {report.bestSellers.map((b) => (
                <tr key={b._id}>
                  <td className="py-2.5 font-semibold text-[#0F3D2E]">{b.name}</td>
                  <td className="py-2.5">{b.unitsSold}</td>
                  <td className="py-2.5 text-right font-semibold">{formatINR(b.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
