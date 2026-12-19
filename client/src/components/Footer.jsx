import { Link } from 'react-router-dom';
import { Truck, RotateCcw, ShieldCheck, Headphones } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16">
      {/* Trust Strip */}
      <div className="bg-white border-t border-b border-[#DCE6DF] py-8">
        <div className="w-full px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#F4F8F5] border border-[#DCE6DF] flex items-center justify-center text-[#0F3D2E] shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0F3D2E]">Free Shipping</p>
              <p className="text-xs text-[#64748B]">On orders over ₹999</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#F4F8F5] border border-[#DCE6DF] flex items-center justify-center text-[#0F3D2E] shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0F3D2E]">Easy Returns</p>
              <p className="text-xs text-[#64748B]">30 days return policy</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#F4F8F5] border border-[#DCE6DF] flex items-center justify-center text-[#0F3D2E] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0F3D2E]">Secure Payments</p>
              <p className="text-xs text-[#64748B]">Razorpay &amp; Cash on Delivery</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#F4F8F5] border border-[#DCE6DF] flex items-center justify-center text-[#0F3D2E] shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0F3D2E]">Dedicated Support</p>
              <p className="text-xs text-[#64748B]">support@novacart.in</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Dark Navy Footer */}
      <div className="bg-[#0F3D2E] text-slate-300">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-white text-[#0F3D2E] flex items-center justify-center font-bold">
                O
              </div>
              <span className="text-lg font-extrabold text-white tracking-tight">OUTLET</span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Your curated online store for quality electronics, apparel, home essentials, and everyday gear.
            </p>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm mb-3">Shop</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/shop" className="hover:text-white transition">All Products</Link></li>
              <li><Link to="/shop?newArrival=true" className="hover:text-white transition">New Arrivals</Link></li>
              <li><Link to="/shop?featured=true" className="hover:text-white transition">Featured Deals</Link></li>
              <li><Link to="/wishlist" className="hover:text-white transition">My Wishlist</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm mb-3">Customer Service</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/orders" className="hover:text-white transition">Track Order</Link></li>
              <li><Link to="/policies#shipping" className="hover:text-white transition">Shipping Policy</Link></li>
              <li><Link to="/policies#returns" className="hover:text-white transition">Returns &amp; Refunds</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm mb-3">Company</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-white transition">About Us</Link></li>
              <li><Link to="/policies#privacy" className="hover:text-white transition">Privacy Policy</Link></li>
              <li><Link to="/policies#terms" className="hover:text-white transition">Terms &amp; Conditions</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-700/70">
          <div className="w-full px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2">
            <p>© {new Date().getFullYear()} Outlet. All rights reserved.</p>
            <p>Built with the MERN Stack · Currency: INR (₹)</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
