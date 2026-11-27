import { Link } from 'react-router-dom';
import { UtensilsCrossed } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <Link to="/" className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 bg-brand-600 text-white rounded-xl flex items-center justify-center">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <span className="text-xl font-extrabold text-white">
              Foodie<span className="text-brand-500">Hub</span>
            </span>
          </Link>
          <p className="text-sm text-slate-400 max-w-md leading-relaxed">
            Discover top-rated local restaurants, browse chef-curated menus, and enjoy fast,
            reliable doorstep delivery with real-time order tracking.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Explore</h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/restaurants" className="hover:text-white transition">
                Restaurants
              </Link>
            </li>
            <li>
              <Link to="/menu" className="hover:text-white transition">
                Food Menu
              </Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-white transition">
                Shopping Cart
              </Link>
            </li>
            <li>
              <Link to="/orders" className="hover:text-white transition">
                Track Orders
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Account</h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/login" className="hover:text-white transition">
                Sign In
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-white transition">
                Create Account
              </Link>
            </li>
            <li>
              <Link to="/profile" className="hover:text-white transition">
                Profile & Addresses
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} FoodieHub. Production Full-Stack & DevOps Platform.
      </div>
    </footer>
  );
}
