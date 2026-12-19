import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Headphones,
  Shirt,
  Home,
  Sparkles,
  Dumbbell,
  Briefcase,
  BookOpen,
  Watch,
  LayoutGrid,
  Star,
  CheckCircle2,
  ShieldCheck,
  Tag,
  Users,
  Mail,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton, ErrorState } from '../components/StateFeedback';

const CATEGORY_ICON_MAP = {
  Headphones,
  Shirt,
  Home,
  Sparkles,
  Dumbbell,
  Briefcase,
  BookOpen,
  Watch,
};

const CATEGORY_PASTELS = [
  'bg-emerald-50 text-[#15803D]',
  'bg-teal-50 text-[#0F766E]',
  'bg-amber-50 text-[#D97706]',
  'bg-rose-50 text-rose-600',
  'bg-indigo-50 text-indigo-600',
  'bg-emerald-50 text-emerald-700',
  'bg-purple-50 text-purple-600',
  'bg-slate-100 text-[#0F3D2E]',
];

const TESTIMONIALS = [
  {
    name: 'Sarah J.',
    rating: 5,
    quote:
      'Amazing quality and fast delivery! Outlet has become my go-to store for everyday essentials.',
  },
  {
    name: 'Michael T.',
    rating: 5,
    quote:
      'Great prices, responsive customer service, and super easy returns. Highly recommend!',
  },
  {
    name: 'Priya K.',
    rating: 5,
    quote:
      'I love the curated variety they offer. I can find electronics, apparel, and home goods in one place.',
  },
];

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const loadHomeData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [catRes, featRes, newRes] = await Promise.all([
        api.get('/categories'),
        api.get('/products?featured=true&limit=4'),
        api.get('/products?newArrival=true&limit=4'),
      ]);
      setCategories(catRes.data.categories || []);
      setFeatured(featRes.data.products || []);
      setNewArrivals(newRes.data.products || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load store catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHomeData();
  }, []);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    toast.success('Thanks for subscribing! Check your inbox for deals.');
    setNewsletterEmail('');
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-12">
      {/* Hero Banner */}
      <section className="relative rounded-3xl bg-gradient-to-br from-[#E6EFE8] via-[#F4F8F5] to-[#DCE6DF] border border-[#DCE6DF] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-8 p-8 sm:p-12 lg:p-14">
          <div className="space-y-5 z-10">
            <span className="inline-flex items-center gap-1.5 bg-white border border-[#DCE6DF] text-[#0F766E] text-xs font-semibold px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              Curated Season Collection
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#0F3D2E] tracking-tight leading-[1.12]">
              Elevate Your Everyday
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] max-w-md leading-relaxed">
              Discover quality products across every category — thoughtfully designed for the way you live, work, and travel.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-sm px-6 py-3 rounded-full shadow-sm transition"
              >
                Shop Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/shop?featured=true"
                className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-[#0F3D2E] border border-[#DCE6DF] font-semibold text-sm px-5 py-3 rounded-full transition"
              >
                Explore Deals
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-3 text-xs text-[#64748B] font-medium">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
                Premium Quality
              </span>
              <span className="flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-[#0F766E]" />
                Great Prices
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#0F766E]" />
                Trusted by 10K+ Customers
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-[16/10] lg:aspect-[4/3] rounded-2xl overflow-hidden shadow-md border border-white">
              <img
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80"
                alt="Curated lifestyle essentials and fashion collection"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute top-4 right-4 bg-[#0F3D2E] text-white rounded-2xl px-4 py-3 text-center shadow-lg">
              <span className="block text-[10px] uppercase tracking-wider text-teal-300 font-semibold">
                Season Sale
              </span>
              <span className="block text-lg font-extrabold leading-tight">UP TO 30% OFF</span>
            </div>
          </div>
        </div>
      </section>

      {/* Circular Category Icons Row */}
      <section>
        <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-9 gap-4">
          {categories.slice(0, 8).map((cat, idx) => {
            const IconComponent = CATEGORY_ICON_MAP[cat.icon] || LayoutGrid;
            const colorClass = CATEGORY_PASTELS[idx % CATEGORY_PASTELS.length];
            return (
              <Link
                key={cat._id}
                to={`/shop?category=${cat.slug}`}
                className="group flex flex-col items-center text-center gap-2"
              >
                <div
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full ${colorClass} border border-[#DCE6DF] flex items-center justify-center group-hover:scale-105 group-hover:shadow-sm transition`}
                >
                  <IconComponent className="w-6 h-6" />
                </div>
                <span className="text-xs font-medium text-[#1F2937] group-hover:text-[#15803D] line-clamp-1">
                  {cat.name}
                </span>
              </Link>
            );
          })}
          <Link
            to="/shop"
            className="group flex flex-col items-center text-center gap-2"
          >
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white border border-[#DCE6DF] text-[#0F3D2E] flex items-center justify-center group-hover:scale-105 group-hover:border-[#15803D] transition">
              <LayoutGrid className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium text-[#0F3D2E] group-hover:text-[#15803D]">
              View All
            </span>
          </Link>
        </div>
      </section>

      {/* Top Picks For You */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F3D2E]">Top Picks For You</h2>
            <p className="text-sm text-[#64748B]">Customer favorites with verified ratings</p>
          </div>
          <Link
            to="/shop?featured=true"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#15803D] hover:underline"
          >
            See All Deals
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadHomeData} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 3-Column Promo Banner Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link
          to="/shop?category=fashion"
          className="group relative rounded-2xl bg-[#EEF2EE] border border-[#DCE6DF] p-6 flex items-center justify-between overflow-hidden hover:shadow-md transition"
        >
          <div className="space-y-1.5 z-10">
            <span className="text-xs font-semibold text-[#0F766E]">New Arrivals</span>
            <h3 className="text-lg font-bold text-[#0F3D2E]">Fresh Styles<br />Just In</h3>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D2E] group-hover:text-[#15803D] pt-2">
              Shop Now <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <img
            src="https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=300&q=80"
            alt="Fashion bags"
            className="w-24 h-24 object-cover rounded-xl shadow-sm group-hover:scale-105 transition"
          />
        </Link>

        <Link
          to="/shop?category=home-living"
          className="group relative rounded-2xl bg-[#F5F1EB] border border-[#DCE6DF] p-6 flex items-center justify-between overflow-hidden hover:shadow-md transition"
        >
          <div className="space-y-1.5 z-10">
            <span className="text-xs font-semibold text-[#D97706]">Home Refresh</span>
            <h3 className="text-lg font-bold text-[#0F3D2E]">Make Your<br />Space Better</h3>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D2E] group-hover:text-[#15803D] pt-2">
              Shop Now <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <img
            src="https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=300&q=80"
            alt="Home lighting"
            className="w-24 h-24 object-cover rounded-xl shadow-sm group-hover:scale-105 transition"
          />
        </Link>

        <Link
          to="/shop?category=electronics"
          className="group relative rounded-2xl bg-[#EBF2F7] border border-[#DCE6DF] p-6 flex items-center justify-between overflow-hidden hover:shadow-md transition"
        >
          <div className="space-y-1.5 z-10">
            <span className="text-xs font-semibold text-[#15803D]">Tech Essentials</span>
            <h3 className="text-lg font-bold text-[#0F3D2E]">Upgrade Your<br />Lifestyle</h3>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D2E] group-hover:text-[#15803D] pt-2">
              Shop Now <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <img
            src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80"
            alt="Smartwatch"
            className="w-24 h-24 object-cover rounded-xl shadow-sm group-hover:scale-105 transition"
          />
        </Link>
      </section>

      {/* New Arrivals */}
      {!loading && newArrivals.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#0F3D2E]">New Arrivals</h2>
              <p className="text-sm text-[#64748B]">Freshly added to our catalog</p>
            </div>
            <Link
              to="/shop?newArrival=true"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#15803D] hover:underline"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Loved By Thousands */}
      <section className="bg-white rounded-3xl border border-[#DCE6DF] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <h2 className="text-xl font-bold text-[#0F3D2E]">Loved By Thousands</h2>
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold text-[#0F3D2E]">4.8/5 Average Rating</span>
            <div className="flex items-center gap-0.5 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="bg-[#F4F8F5] rounded-2xl border border-[#DCE6DF] p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-[#0F3D2E] text-white font-bold text-sm flex items-center justify-center">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0F3D2E] flex items-center gap-1">
                      {t.name}
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                    </p>
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[...Array(t.rating)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-sm text-[#64748B] leading-relaxed">"{t.quote}"</p>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter Banner */}
      <section className="rounded-3xl bg-[#0F3D2E] text-white p-8 sm:p-10">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <Mail className="w-6 h-6 text-teal-300" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Stay in the Loop</h2>
              <p className="text-sm text-slate-300">
                Get exclusive deals, coupon codes, and new arrival alerts straight to your inbox.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleNewsletter}
            className="w-full md:w-auto flex items-center bg-white rounded-xl p-1.5 min-w-[280px] sm:min-w-[340px]"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 bg-transparent px-3 py-2 text-sm text-[#1F2937] placeholder-[#64748B] focus:outline-none"
            />
            <button
              type="submit"
              className="bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold px-4 py-2 rounded-lg transition shrink-0"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
