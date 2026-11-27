import { useEffect, useState } from 'react';
import api from '../services/api';
import SearchBar from '../components/SearchBar';
import FoodCard from '../components/FoodCard';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { useDebounce } from '../hooks/useDebounce';

export default function MenuPage() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [isVegetarian, setIsVegetarian] = useState(false);
  const [loading, setLoading] = useState(true);
  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    async function loadFoods() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (debouncedSearch) params.set('search', debouncedSearch);
        if (categoryId) params.set('categoryId', categoryId);
        if (maxPrice) params.set('maxPrice', maxPrice);
        if (isVegetarian) params.set('isVegetarian', 'true');
        const res = await api.get(`/foods?${params.toString()}`);
        setFoods(res.data.data || []);
      } catch {
        setFoods([]);
      } finally {
        setLoading(false);
      }
    }
    loadFoods();
  }, [debouncedSearch, categoryId, maxPrice, isVegetarian]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">Food Menu</h1>
        <p className="text-sm text-slate-500 mt-1">
          Search dishes, filter by category or price, and add straight to your cart
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-8 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search burgers, pizza, sushi..."
          className="md:col-span-2"
        />
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-700"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-3">
          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="flex-1 px-3 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-700"
          >
            <option value="">Any Price</option>
            <option value="10">Under $10</option>
            <option value="15">Under $15</option>
            <option value="20">Under $20</option>
          </select>
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={isVegetarian}
              onChange={(e) => setIsVegetarian(e.target.checked)}
              className="rounded text-brand-600 focus:ring-brand-500"
            />
            Veg Only
          </label>
        </div>
      </div>

      {loading ? (
        <CardSkeleton count={8} />
      ) : foods.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          No dishes match your current filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {foods.map((food) => (
            <FoodCard key={food.id} food={food} />
          ))}
        </div>
      )}
    </div>
  );
}
