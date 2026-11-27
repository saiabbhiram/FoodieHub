import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import api from '../services/api';
import OrderStatusTracker from '../components/OrderStatusTracker';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function OrderTrackingPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadOrder = async () => {
    try {
      const res = await api.get(`/orders/${id}`);
      setOrder(res.data.data);
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
    const interval = setInterval(loadOrder, 15000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center text-slate-500">
        Loading order status...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center text-slate-500">
        Order not found.
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Orders
        </Link>
        <button
          type="button"
          onClick={loadOrder}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Status
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Order Number</p>
            <h1 className="text-2xl font-extrabold text-slate-900">{order.orderNumber}</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {order.restaurantName} &middot; Placed {formatDateTime(order.createdAt)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500">Payment: {order.paymentMethod}</p>
            <p className="text-xl font-extrabold text-brand-600">
              {formatCurrency(order.totalAmount)}
            </p>
          </div>
        </div>
      </div>

      <OrderStatusTracker status={order.status} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-base font-bold text-slate-900 mb-3">Delivery Details</h2>
          <p className="text-sm text-slate-600">{order.deliveryAddress}</p>
          {order.notes && (
            <p className="text-xs text-slate-500 mt-3 bg-slate-50 p-3 rounded-xl">
              Note: {order.notes}
            </p>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-base font-bold text-slate-900 mb-3">Items</h2>
          <div className="space-y-2 text-sm">
            {order.items?.map((item) => (
              <div key={item.id} className="flex justify-between">
                <span className="text-slate-700">
                  {item.quantity}x {item.name}
                </span>
                <span className="font-semibold text-slate-900">
                  {formatCurrency(item.lineTotal)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
