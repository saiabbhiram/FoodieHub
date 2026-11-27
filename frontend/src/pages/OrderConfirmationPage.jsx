import { useEffect, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { formatCurrency } from '../utils/formatters';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);

  useEffect(() => {
    if (!order) {
      api.get(`/orders/${id}`).then((res) => setOrder(res.data.data)).catch(() => {});
    }
  }, [id, order]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 text-center shadow-sm">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Order Confirmed!
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          Thank you for ordering with FoodieHub. Your meal is being prepared.
        </p>

        {order && (
          <div className="mt-6 bg-slate-50 rounded-2xl p-5 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Order Number</span>
              <span className="font-bold text-slate-900">{order.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Restaurant</span>
              <span className="font-semibold text-slate-800">{order.restaurantName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Method</span>
              <span className="font-semibold text-slate-800">{order.paymentMethod}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200">
              <span className="font-bold text-slate-900">Total Amount</span>
              <span className="font-extrabold text-brand-600">
                {formatCurrency(order.totalAmount)}
              </span>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to={`/orders/${id}/track`}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand-600 text-white font-semibold rounded-xl hover:bg-brand-700"
          >
            Track Order <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/orders"
            className="px-6 py-3 border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50"
          >
            View Order History
          </Link>
        </div>
      </div>
    </div>
  );
}
