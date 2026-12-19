import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setSubmitting(true);
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'admin' && from === '/') {
        navigate('/admin', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl border border-[#DCE6DF] p-8 shadow-sm space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#0F3D2E]">Sign In</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Access your orders, wishlist, and saved addresses
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-[#DC2626] text-sm rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#1F2937] mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full border border-[#DCE6DF] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#15803D]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1F2937] mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border border-[#DCE6DF] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#15803D]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Quick Demo Credentials Helper */}
        <div className="bg-[#F4F8F5] border border-[#DCE6DF] rounded-xl p-3.5 text-xs space-y-2">
          <p className="font-semibold text-[#0F3D2E]">Demo Accounts (for testing):</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail('customer@novacart.in');
                setPassword('Customer@123');
              }}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-[#DCE6DF] hover:border-[#15803D] text-[#1F2937] font-medium"
            >
              Fill Customer
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@novacart.in');
                setPassword('Admin@123');
              }}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-[#DCE6DF] hover:border-[#15803D] text-[#0F3D2E] font-medium"
            >
              Fill Admin
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-[#64748B]">
          New to Outlet?{' '}
          <Link to="/register" className="text-[#15803D] font-semibold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
