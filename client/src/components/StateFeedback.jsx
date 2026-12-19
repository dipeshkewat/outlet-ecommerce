import { AlertCircle, RefreshCw } from 'lucide-react';

export function LoadingSpinner({ fullScreen = false, label = 'Loading...' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${
        fullScreen ? 'min-h-[60vh]' : 'py-12'
      }`}
    >
      <div className="w-9 h-9 border-4 border-[#DCE6DF] border-t-[#15803D] rounded-full animate-spin" />
      <p className="text-sm text-[#64748B] font-medium">{label}</p>
    </div>
  );
}

export function ProductGridSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white rounded-2xl border border-[#DCE6DF] overflow-hidden animate-pulse"
        >
          <div className="aspect-square bg-slate-200" />
          <div className="p-4 space-y-3">
            <div className="h-3 w-1/3 bg-slate-200 rounded" />
            <div className="h-4 w-5/6 bg-slate-200 rounded" />
            <div className="h-4 w-1/2 bg-slate-200 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="bg-white rounded-2xl border border-[#DCE6DF] p-10 text-center max-w-lg mx-auto my-8">
      {Icon && (
        <div className="w-12 h-12 rounded-full bg-[#F4F8F5] border border-[#DCE6DF] text-[#64748B] flex items-center justify-center mx-auto mb-4">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-[#0F3D2E] mb-1.5">{title}</h3>
      <p className="text-sm text-[#64748B] mb-5">{description}</p>
      {action}
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="bg-white rounded-2xl border border-red-200 p-8 text-center max-w-lg mx-auto my-8">
      <div className="w-12 h-12 rounded-full bg-red-50 text-[#DC2626] flex items-center justify-center mx-auto mb-3">
        <AlertCircle className="w-6 h-6" />
      </div>
      <h3 className="text-base font-semibold text-[#0F3D2E] mb-1">Unable to load data</h3>
      <p className="text-sm text-[#64748B] mb-4">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium transition"
        >
          <RefreshCw className="w-4 h-4" />
          Retry
        </button>
      )}
    </div>
  );
}
