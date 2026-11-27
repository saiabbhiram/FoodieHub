import { DollarSign, ShoppingBag, Users, Store } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function DashboardStatistics({ stats }) {
  const cards = [
    {
      label: 'Total Revenue',
      value: formatCurrency(stats?.totalRevenue || 0),
      icon: DollarSign,
      accent: 'bg-emerald-100 text-emerald-700'
    },
    {
      label: 'Total Orders',
      value: stats?.totalOrders ?? 0,
      icon: ShoppingBag,
      accent: 'bg-brand-100 text-brand-700'
    },
    {
      label: 'Active Restaurants',
      value: stats?.totalRestaurants ?? 0,
      icon: Store,
      accent: 'bg-indigo-100 text-indigo-700'
    },
    {
      label: 'Registered Customers',
      value: stats?.totalCustomers ?? 0,
      icon: Users,
      accent: 'bg-amber-100 text-amber-700'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between shadow-sm"
          >
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {card.label}
              </p>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{card.value}</p>
            </div>
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${card.accent}`}>
              <Icon className="w-6 h-6" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
