import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  User,
  Heart,
  ShoppingCart,
  Menu,
  X,
  LayoutGrid,
  ShieldCheck,
  Truck,
  RotateCcw,
  ChevronDown,
  LogOut,
  Package,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import api from '../services/api';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount, wishlistIds } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState([]);
  const [showCatMenu, setShowCatMenu] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowCatMenu(false);
    setShowAccountMenu(false);
  }, [location.pathname, location.search]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#DCE6DF]">
      {/* Top announcement bar */}
      <div className="bg-[#0F3D2E] text-white text-xs py-2 px-4">
        <div className="w-full flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
          <span className="flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 text-teal-300" />
            Free Shipping on Orders Over ₹999
          </span>
          <span className="hidden sm:inline text-slate-400">|</span>
          <span className="flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5 text-teal-300" />
            30-Day Easy Returns
          </span>
          <span className="hidden sm:inline text-slate-400">|</span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-300" />
            Secure Razorpay &amp; COD Payments
          </span>
        </div>
      </div>

      {/* Main header */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Mobile menu toggle + Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg text-[#0F3D2E] hover:bg-slate-100"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#0F3D2E] text-white flex items-center justify-center font-bold text-lg shadow-sm">
              O
            </div>
            <div className="leading-tight">
              <span className="block text-lg font-extrabold tracking-tight text-[#0F3D2E]">
                OUTLET
              </span>
              <span className="block text-[10px] font-semibold tracking-widest text-[#0F766E] uppercase">
                Live Better
              </span>
            </div>
          </Link>
        </div>

        {/* Search Bar (Desktop) */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex flex-1 max-w-xl items-center bg-[#F4F8F5] border border-[#DCE6DF] rounded-full overflow-hidden focus-within:border-[#15803D] focus-within:ring-2 focus-within:ring-emerald-100 transition"
        >
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search products, categories, or SKU..."
            className="flex-1 bg-transparent px-5 py-2.5 text-sm text-[#1F2937] placeholder-[#64748B] focus:outline-none"
          />
          <button
            type="submit"
            className="bg-[#0F3D2E] hover:bg-[#15803D] text-white px-5 py-2.5 transition flex items-center justify-center"
            aria-label="Search products"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        {/* Action Icons */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Account Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowAccountMenu((v) => !v)}
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-sm font-medium text-[#1F2937] hover:bg-slate-100 transition"
            >
              <User className="w-5 h-5 text-[#0F3D2E]" />
              <span className="hidden sm:inline max-w-[100px] truncate">
                {isAuthenticated ? user.name.split(' ')[0] : 'Account'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#64748B] hidden sm:inline" />
            </button>

            {showAccountMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-[#DCE6DF] py-2 z-50">
                {isAuthenticated ? (
                  <>
                    <div className="px-4 py-2 border-b border-[#DCE6DF]">
                      <p className="text-sm font-semibold text-[#0F3D2E] truncate">{user.name}</p>
                      <p className="text-xs text-[#64748B] truncate">{user.email}</p>
                    </div>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-[#15803D] hover:bg-emerald-50"
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        Admin Dashboard
                      </Link>
                    )}
                    <Link
                      to="/account"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#1F2937] hover:bg-slate-50"
                    >
                      <User className="w-4 h-4 text-[#64748B]" />
                      My Account
                    </Link>
                    <Link
                      to="/orders"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#1F2937] hover:bg-slate-50"
                    >
                      <Package className="w-4 h-4 text-[#64748B]" />
                      My Orders
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#DC2626] hover:bg-red-50 text-left mt-1 border-t border-[#DCE6DF]"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="block px-4 py-2 text-sm font-medium text-[#0F3D2E] hover:bg-slate-50"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      className="block px-4 py-2 text-sm text-[#15803D] hover:bg-emerald-50"
                    >
                      Create Account
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Wishlist */}
          <Link
            to="/wishlist"
            className="relative flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-sm font-medium text-[#1F2937] hover:bg-slate-100 transition"
            aria-label="Wishlist"
          >
            <Heart className="w-5 h-5 text-[#0F3D2E]" />
            <span className="hidden lg:inline">Wishlist</span>
            {wishlistIds.length > 0 && (
              <span className="absolute -top-0.5 left-6 lg:static bg-[#0F766E] text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link
            to="/cart"
            className="relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-[#1F2937] hover:bg-slate-100 transition"
            aria-label="Shopping Cart"
          >
            <ShoppingCart className="w-5 h-5 text-[#0F3D2E]" />
            <span className="hidden lg:inline">Cart</span>
            <span className="bg-[#15803D] text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full leading-none">
              {itemCount}
            </span>
          </Link>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="md:hidden px-4 pb-3">
        <form
          onSubmit={handleSearch}
          className="flex items-center bg-[#F4F8F5] border border-[#DCE6DF] rounded-full overflow-hidden"
        >
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search products..."
            className="flex-1 bg-transparent px-4 py-2 text-sm text-[#1F2937] focus:outline-none"
          />
          <button
            type="submit"
            className="bg-[#0F3D2E] text-white px-4 py-2"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Secondary Nav Bar */}
      <nav className="hidden lg:block border-t border-[#DCE6DF] bg-white">
        <div className="w-full px-8 py-2.5 flex items-center gap-7 text-sm font-medium">
          {/* All Categories Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowCatMenu((v) => !v)}
              className="flex items-center gap-2 bg-[#0F3D2E] hover:bg-[#14533E] text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
            >
              <LayoutGrid className="w-4 h-4" />
              All Categories
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {showCatMenu && (
              <div className="absolute left-0 mt-2 w-60 bg-white rounded-xl shadow-lg border border-[#DCE6DF] py-2 z-50">
                <Link
                  to="/shop"
                  className="block px-4 py-2 text-sm font-semibold text-[#15803D] hover:bg-emerald-50"
                >
                  All Products
                </Link>
                {categories.map((cat) => (
                  <Link
                    key={cat._id}
                    to={`/shop?category=${cat.slug}`}
                    className="block px-4 py-2 text-sm text-[#1F2937] hover:bg-slate-50"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link to="/" className="text-[#0F3D2E] hover:text-[#15803D] transition">
            Home
          </Link>
          <Link to="/shop" className="text-[#1F2937] hover:text-[#15803D] transition">
            Shop
          </Link>
          <Link to="/shop?featured=true" className="text-[#1F2937] hover:text-[#15803D] transition">
            Featured Deals
          </Link>
          <Link to="/shop?newArrival=true" className="text-[#1F2937] hover:text-[#15803D] transition">
            New Arrivals
          </Link>
          <Link to="/orders" className="text-[#1F2937] hover:text-[#15803D] transition">
            Track Order
          </Link>
          <Link to="/about" className="text-[#1F2937] hover:text-[#15803D] transition">
            About
          </Link>
          <Link to="/contact" className="text-[#1F2937] hover:text-[#15803D] transition">
            Contact
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              className="ml-auto text-[#0F766E] font-semibold hover:underline flex items-center gap-1"
            >
              <LayoutDashboard className="w-4 h-4" />
              Admin Panel
            </Link>
          )}
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#DCE6DF] bg-white px-4 py-4 space-y-2">
          <Link to="/" className="block py-2 text-sm font-medium text-[#0F3D2E]">
            Home
          </Link>
          <Link to="/shop" className="block py-2 text-sm font-medium text-[#1F2937]">
            Shop All
          </Link>
          <Link to="/shop?featured=true" className="block py-2 text-sm font-medium text-[#1F2937]">
            Featured Deals
          </Link>
          <Link to="/shop?newArrival=true" className="block py-2 text-sm font-medium text-[#1F2937]">
            New Arrivals
          </Link>
          <Link to="/orders" className="block py-2 text-sm font-medium text-[#1F2937]">
            My Orders
          </Link>
          <Link to="/about" className="block py-2 text-sm font-medium text-[#1F2937]">
            About &amp; Policies
          </Link>
          <Link to="/contact" className="block py-2 text-sm font-medium text-[#1F2937]">
            Contact
          </Link>
          {isAdmin && (
            <Link to="/admin" className="block py-2 text-sm font-semibold text-[#15803D]">
              Admin Dashboard
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
