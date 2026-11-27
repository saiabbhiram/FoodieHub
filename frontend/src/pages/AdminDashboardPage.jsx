import { useEffect, useState } from 'react';
import api from '../services/api';
import AdminSidebar from '../components/AdminSidebar';
import DashboardStatistics from '../components/DashboardStatistics';
import { formatCurrency, formatDateTime, getStatusBadgeClass } from '../utils/formatters';
import { useToast } from '../contexts/ToastContext';

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [statsRes, custRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/customers')
      ]);
      setStats(statsRes.data.data);
      setCustomers(custRes.data.data || []);
    } catch {
      showToast('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleCustomer = async (id) => {
    try {
      await api.patch(`/admin/customers/${id}/toggle-status`);
      showToast('Customer status updated', 'success');
      loadData();
    } catch {
      showToast('Failed to update customer', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col lg:flex-row gap-8">
      <AdminSidebar />
      <div className="flex-1 space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Admin Dashboard</h1>
          <p className="text-sm text-slate-500">Platform overview, revenue reports, and customer management</p>
        </div>

        {loading ? (
          <div className="text-sm text-slate-500">Loading statistics...</div>
        ) : (
          <>
            <DashboardStatistics stats={stats} />

            {/* Recent Orders */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Recent Orders</h2>
              {stats?.recentOrders?.length === 0 ? (
                <p className="text-sm text-slate-500">No orders placed yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 uppercase border-b border-slate-100">
                      <tr>
                        <th className="py-3 pr-4">Order #</th>
                        <th className="py-3 pr-4">Customer</th>
                        <th className="py-3 pr-4">Restaurant</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3 pr-4">Amount</th>
                        <th className="py-3">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {stats?.recentOrders?.map((order) => (
                        <tr key={order.id}>
                          <td className="py-3 pr-4 font-semibold text-slate-900">
                            {order.orderNumber}
                          </td>
                          <td className="py-3 pr-4 text-slate-600">{order.customerName}</td>
                          <td className="py-3 pr-4 text-slate-600">{order.restaurantName}</td>
                          <td className="py-3 pr-4">
                            <span
                              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadgeClass(
                                order.status
                              )}`}
                            >
                              {order.status}
                            </span>
                          </td>
                          <td className="py-3 pr-4 font-bold text-slate-900">
                            {formatCurrency(order.totalAmount)}
                          </td>
                          <td className="py-3 text-slate-500">{formatDateTime(order.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Registered Customers */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Registered Customers</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 uppercase border-b border-slate-100">
                    <tr>
                      <th className="py-3 pr-4">Name</th>
                      <th className="py-3 pr-4">Email</th>
                      <th className="py-3 pr-4">Orders</th>
                      <th className="py-3 pr-4">Total Spent</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customers.map((c) => (
                      <tr key={c.id}>
                        <td className="py-3 pr-4 font-semibold text-slate-900">{c.fullName}</td>
                        <td className="py-3 pr-4 text-slate-600">{c.email}</td>
                        <td className="py-3 pr-4">{c.orderCount}</td>
                        <td className="py-3 pr-4 font-semibold">
                          {formatCurrency(c.totalSpent)}
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                              c.isActive
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {c.isActive ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td className="py-3">
                          <button
                            type="button"
                            onClick={() => handleToggleCustomer(c.id)}
                            className="text-xs font-semibold text-brand-600 hover:underline"
                          >
                            {c.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
