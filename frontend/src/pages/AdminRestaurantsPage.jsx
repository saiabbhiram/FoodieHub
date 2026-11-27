import { useEffect, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import api from '../services/api';
import AdminSidebar from '../components/AdminSidebar';
import { useToast } from '../contexts/ToastContext';

const initialForm = {
  name: '',
  cuisineType: '',
  address: '',
  city: '',
  phone: '',
  email: '',
  imageUrl: '',
  description: '',
  deliveryTimeMins: 30,
  minOrderAmount: 10,
  isActive: true
};

export default function AdminRestaurantsPage() {
  const { showToast } = useToast();
  const [restaurants, setRestaurants] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const loadRestaurants = async () => {
    try {
      const res = await api.get('/restaurants?includeInactive=true');
      setRestaurants(res.data.data || []);
    } catch {
      showToast('Failed to load restaurants', 'error');
    }
  };

  useEffect(() => {
    loadRestaurants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        deliveryTimeMins: Number(form.deliveryTimeMins),
        minOrderAmount: Number(form.minOrderAmount)
      };
      if (editingId) {
        await api.put(`/restaurants/${editingId}`, payload);
        showToast('Restaurant updated', 'success');
      } else {
        await api.post('/restaurants', payload);
        showToast('Restaurant added', 'success');
      }
      setForm(initialForm);
      setEditingId(null);
      loadRestaurants();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save restaurant', 'error');
    }
  };

  const handleEdit = (r) => {
    setEditingId(r.id);
    setForm({
      name: r.name,
      cuisineType: r.cuisineType,
      address: r.address,
      city: r.city,
      phone: r.phone || '',
      email: r.email || '',
      imageUrl: r.imageUrl || '',
      description: r.description || '',
      deliveryTimeMins: r.deliveryTimeMins,
      minOrderAmount: r.minOrderAmount,
      isActive: Boolean(r.isActive)
    });
  };

  const handleDeactivate = async (id) => {
    try {
      await api.delete(`/restaurants/${id}`);
      showToast('Restaurant deactivated', 'info');
      loadRestaurants();
    } catch {
      showToast('Failed to deactivate restaurant', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col lg:flex-row gap-8">
      <AdminSidebar />
      <div className="flex-1 space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Restaurant Management</h1>
          <p className="text-sm text-slate-500">Add new partner restaurants or update existing profiles</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-slate-900">
            {editingId ? 'Edit Restaurant' : 'Add Restaurant'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Restaurant Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Cuisine Type (e.g. Italian)"
              value={form.cuisineType}
              onChange={(e) => setForm({ ...form, cuisineType: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Street Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              required
              placeholder="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              placeholder="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              placeholder="Image URL"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl text-sm"
            >
              {editingId ? 'Update Restaurant' : 'Add Restaurant'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(initialForm);
                }}
                className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase border-b border-slate-100">
              <tr>
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 pr-4">Cuisine</th>
                <th className="py-3 pr-4">City</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {restaurants.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 pr-4 font-semibold text-slate-900">{r.name}</td>
                  <td className="py-3 pr-4 text-slate-600">{r.cuisineType}</td>
                  <td className="py-3 pr-4 text-slate-600">{r.city}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        r.isActive
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {r.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleEdit(r)}
                      className="text-slate-600 hover:text-brand-600"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeactivate(r.id)}
                      className="text-slate-600 hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
