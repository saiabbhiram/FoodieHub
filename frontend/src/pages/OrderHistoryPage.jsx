import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { ListSkeleton } from '../components/LoadingSkeleton';
import { formatCurrency, formatDateTime, getStatusBadgeClass } from '../utils/formatters';

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders')
      .then((res) => setOrders(res.data.data || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Order History</h1>
      <p className="text-sm text-slate-500 mb-8">Track active orders or review past deliveries</p>

      {loading ? (
        <ListSkeleton rows={4} />
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <ClipboardList className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900">No orders yet</h2>
          <p className="text-sm text-slate-500 mt-1 mb-6">
            Place your first order from our menu to see it here.
          </p>
          <Link
            to="/menu"
            className="px-5 py-2.5 bg-brand-600 text-white font-semibold rounded-xl text-sm"
          >
            Explore Menu
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-md transition"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-900">{order.orderNumber}</span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadgeClass(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-1">
                  {order.restaurantName} &middot; {formatDateTime(order.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-lg font-extrabold text-slate-900">
                  {formatCurrency(order.totalAmount)}
                </span>
                <Link
                  to={`/orders/${order.id}/track`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-brand-50 text-slate-800 hover:text-brand-700 text-sm font-semibold transition"
                >
                  Track <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
