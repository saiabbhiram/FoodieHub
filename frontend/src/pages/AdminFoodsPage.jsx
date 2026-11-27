import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload } from 'lucide-react';
import api from '../services/api';
import AdminSidebar from '../components/AdminSidebar';
import { useToast } from '../contexts/ToastContext';
import { formatCurrency } from '../utils/formatters';

const initialForm = {
  restaurantId: '',
  categoryId: '',
  name: '',
  description: '',
  price: '',
  discountPrice: '',
  imageUrl: '',
  isVegetarian: false,
  isSpicy: false,
  isFeatured: false,
  isAvailable: true
};

export default function AdminFoodsPage() {
  const { showToast } = useToast();
  const [foods, setFoods] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [uploading, setUploading] = useState(false);

  const loadAll = async () => {
    try {
      const [foodRes, restRes, catRes] = await Promise.all([
        api.get('/foods?includeUnavailable=true'),
        api.get('/restaurants?includeInactive=true'),
        api.get('/categories')
      ]);
      setFoods(foodRes.data.data || []);
      setRestaurants(restRes.data.data || []);
      setCategories(catRes.data.data || []);
    } catch {
      showToast('Failed to load food management data', 'error');
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    try {
      const res = await api.post('/foods/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setForm((prev) => ({ ...prev, imageUrl: res.data.data.imageUrl }));
      showToast('Image uploaded', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Image upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        restaurantId: Number(form.restaurantId),
        categoryId: Number(form.categoryId),
        price: Number(form.price),
        discountPrice: form.discountPrice ? Number(form.discountPrice) : null
      };
      if (editingId) {
        await api.put(`/foods/${editingId}`, payload);
        showToast('Food item updated', 'success');
      } else {
        await api.post('/foods', payload);
        showToast('Food item added', 'success');
      }
      setForm(initialForm);
      setEditingId(null);
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save food item', 'error');
    }
  };

  const handleEdit = (food) => {
    setEditingId(food.id);
    setForm({
      restaurantId: food.restaurantId,
      categoryId: food.categoryId,
      name: food.name,
      description: food.description || '',
      price: food.price,
      discountPrice: food.discountPrice || '',
      imageUrl: food.imageUrl || '',
      isVegetarian: Boolean(food.isVegetarian),
      isSpicy: Boolean(food.isSpicy),
      isFeatured: Boolean(food.isFeatured),
      isAvailable: Boolean(food.isAvailable)
    });
  };

  const handleDisable = async (id) => {
    try {
      await api.delete(`/foods/${id}`);
      showToast('Food item disabled', 'info');
      loadAll();
    } catch {
      showToast('Failed to disable food item', 'error');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      await api.post('/categories', { name: newCategoryName.trim() });
      setNewCategoryName('');
      showToast('Category added', 'success');
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add category', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col lg:flex-row gap-8">
      <AdminSidebar />
      <div className="flex-1 space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Food & Category Management</h1>
          <p className="text-sm text-slate-500">Add, edit, upload images, or disable menu items</p>
        </div>

        {/* Quick Category Creation */}
        <form
          onSubmit={handleCreateCategory}
          className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row gap-3 items-center"
        >
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="New category name (e.g. Salads, Tacos)..."
            className="flex-1 w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800"
          >
            <Plus className="w-4 h-4" /> Add Category
          </button>
        </form>

        {/* Add / Edit Food Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-slate-900">
            {editingId ? 'Edit Food Item' : 'Add New Food Item'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select
              required
              value={form.restaurantId}
              onChange={(e) => setForm({ ...form, restaurantId: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            >
              <option value="">Select Restaurant</option>
              {restaurants.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <select
              required
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Dish Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <div className="flex gap-2">
              <input
                type="number"
                step="0.01"
                required
                placeholder="Price ($)"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-1/2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="number"
                step="0.01"
                placeholder="Discount Price"
                value={form.discountPrice}
                onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
                className="w-1/2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="sm:col-span-2 flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Image URL or upload a file →"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-semibold text-slate-700 cursor-pointer">
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading...' : 'Upload Image'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
            <textarea
              rows={2}
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-5 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isVegetarian}
                onChange={(e) => setForm({ ...form, isVegetarian: e.target.checked })}
              />
              Vegetarian
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isSpicy}
                onChange={(e) => setForm({ ...form, isSpicy: e.target.checked })}
              />
              Spicy
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              Featured
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
              />
              Available
            </label>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl text-sm"
            >
              {editingId ? 'Update Food Item' : 'Add Food Item'}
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

        {/* Food List Table */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase border-b border-slate-100">
              <tr>
                <th className="py-3 pr-4">Item</th>
                <th className="py-3 pr-4">Restaurant</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Price</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {foods.map((food) => (
                <tr key={food.id}>
                  <td className="py-3 pr-4 font-semibold text-slate-900">{food.name}</td>
                  <td className="py-3 pr-4 text-slate-600">{food.restaurantName}</td>
                  <td className="py-3 pr-4 text-slate-600">{food.categoryName}</td>
                  <td className="py-3 pr-4 font-semibold">{formatCurrency(food.price)}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        food.isAvailable
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {food.isAvailable ? 'Available' : 'Disabled'}
                    </span>
                  </td>
                  <td className="py-3 flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleEdit(food)}
                      className="text-slate-600 hover:text-brand-600"
                      aria-label="Edit food"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDisable(food.id)}
                      className="text-slate-600 hover:text-rose-600"
                      aria-label="Disable food"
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
