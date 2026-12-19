/**
 * Format paise (integer) into Indian Rupees string (e.g., 499900 -> ₹4,999.00 or ₹4,999)
 */
export function formatINR(paise = 0, showDecimals = false) {
  const rupees = Number(paise || 0) / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : rupees % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}

export function getDiscountPercent(pricePaise, mrpPaise) {
  if (!mrpPaise || mrpPaise <= pricePaise) return 0;
  return Math.round(((mrpPaise - pricePaise) / mrpPaise) * 100);
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const ORDER_STATUS_STYLES = {
  Pending: 'bg-amber-50 text-[#D97706] border-amber-200',
  Confirmed: 'bg-emerald-50 text-[#15803D] border-emerald-200',
  Processing: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Shipped: 'bg-teal-50 text-[#0F766E] border-teal-200',
  Delivered: 'bg-green-50 text-[#15803D] border-green-200',
  Cancelled: 'bg-red-50 text-[#DC2626] border-red-200',
  Refunded: 'bg-slate-100 text-[#64748B] border-slate-200',
};
