import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    try {
      setSubmitting(true);
      await register(form);
      toast.success('Account created! Welcome to Outlet.');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl border border-[#DCE6DF] p-8 shadow-sm space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#0F3D2E]">Create Account</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Join Outlet for fast checkout and order tracking
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-[#DC2626] text-sm rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#1F2937] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Aarav Sharma"
              className="w-full border border-[#DCE6DF] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#15803D]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1F2937] mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="w-full border border-[#DCE6DF] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#15803D]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1F2937] mb-1">Phone (Optional)</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98765 43210"
              className="w-full border border-[#DCE6DF] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#15803D]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1F2937] mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="At least 6 characters"
              className="w-full border border-[#DCE6DF] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#15803D]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition disabled:opacity-60"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-[#64748B]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#15803D] font-semibold hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
