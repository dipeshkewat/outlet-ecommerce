import { useState } from 'react';
import toast from 'react-hot-toast';
import { Mail, MapPin, Phone } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div className="bg-white rounded-3xl border border-[#DCE6DF] p-8 space-y-4">
        <h1 className="text-3xl font-bold text-[#0F3D2E]">About Outlet</h1>
        <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
          Outlet is a modern online shopping destination built around simplicity, transparent pricing, and reliable service. From everyday electronics and minimalist home essentials to wardrobe staples, every product in our catalog is carefully curated.
        </p>
        <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
          We support secure online payments via Razorpay as well as Cash on Delivery across India, backed by a 30-day return policy and responsive customer support.
        </p>
      </div>
    </div>
  );
}

export function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success('Message received! Our support team will reply within 24 hours.');
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="bg-white rounded-3xl border border-[#DCE6DF] p-8 space-y-5">
        <h1 className="text-2xl font-bold text-[#0F3D2E]">Contact Us</h1>
        <p className="text-sm text-[#64748B]">
          Have a question about an order, product, or return? Reach out to our team.
        </p>
        <div className="space-y-3 text-sm text-[#1F2937]">
          <p className="flex items-center gap-2.5">
            <Mail className="w-4 h-4 text-[#15803D]" /> support@novacart.in
          </p>
          <p className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-[#15803D]" /> +91 98765 00001
          </p>
          <p className="flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-[#15803D]" /> 42 MG Road, Indiranagar, Bengaluru 560038
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-[#DCE6DF] p-8 space-y-4">
        <h2 className="text-lg font-bold text-[#0F3D2E]">Send a Message</h2>
        <input
          type="text"
          required
          placeholder="Your Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border border-[#DCE6DF] rounded-xl px-4 py-2.5 text-sm"
        />
        <input
          type="email"
          required
          placeholder="Your Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full border border-[#DCE6DF] rounded-xl px-4 py-2.5 text-sm"
        />
        <textarea
          rows={4}
          required
          placeholder="How can we help?"
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="w-full border border-[#DCE6DF] rounded-xl px-4 py-2.5 text-sm"
        />
        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition"
        >
          Send Message
        </button>
      </form>
    </div>
  );
}

export function PoliciesPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div id="shipping" className="bg-white rounded-2xl border border-[#DCE6DF] p-6 space-y-2">
        <h2 className="text-lg font-bold text-[#0F3D2E]">Shipping Policy</h2>
        <p className="text-sm text-[#64748B]">
          Orders are processed within 1–2 business days. Free shipping is available on orders over ₹999; otherwise a flat ₹49 delivery fee applies.
        </p>
      </div>
      <div id="returns" className="bg-white rounded-2xl border border-[#DCE6DF] p-6 space-y-2">
        <h2 className="text-lg font-bold text-[#0F3D2E]">Return &amp; Refund Policy</h2>
        <p className="text-sm text-[#64748B]">
          We offer a 30-day return window for unused items in original packaging. Approved refunds are processed back to the original payment method.
        </p>
      </div>
      <div id="privacy" className="bg-white rounded-2xl border border-[#DCE6DF] p-6 space-y-2">
        <h2 className="text-lg font-bold text-[#0F3D2E]">Privacy Policy</h2>
        <p className="text-sm text-[#64748B]">
          We only collect information required to fulfill your orders and support your account. Card details and CVV are never stored on our servers.
        </p>
      </div>
      <div id="terms" className="bg-white rounded-2xl border border-[#DCE6DF] p-6 space-y-2">
        <h2 className="text-lg font-bold text-[#0F3D2E]">Terms &amp; Conditions</h2>
        <p className="text-sm text-[#64748B]">
          Prices are listed in INR. Orders are subject to stock availability and backend verification.
        </p>
      </div>
    </div>
  );
}
