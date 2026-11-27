import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Utensils, Store, ClipboardList, ArrowLeft } from 'lucide-react';

export default function AdminSidebar() {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
      isActive
        ? 'bg-brand-600 text-white shadow-sm'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-white rounded-2xl border border-slate-200 p-4 h-fit">
      <div className="px-3 py-2 mb-3">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Admin Console</p>
      </div>
      <nav className="space-y-1.5">
        <NavLink to="/admin" end className={linkClass}>
          <LayoutDashboard className="w-4 h-4" />
          Dashboard
        </NavLink>
        <NavLink to="/admin/orders" className={linkClass}>
          <ClipboardList className="w-4 h-4" />
          Order Management
        </NavLink>
        <NavLink to="/admin/foods" className={linkClass}>
          <Utensils className="w-4 h-4" />
          Food & Categories
        </NavLink>
        <NavLink to="/admin/restaurants" className={linkClass}>
          <Store className="w-4 h-4" />
          Restaurants
        </NavLink>
      </nav>
      <div className="mt-6 pt-4 border-t border-slate-100">
        <NavLink
          to="/"
          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Storefront
        </NavLink>
      </div>
    </aside>
  );
}
