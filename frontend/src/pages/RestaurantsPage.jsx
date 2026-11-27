import { useEffect, useState } from 'react';
import api from '../services/api';
import SearchBar from '../components/SearchBar';
import RestaurantCard from '../components/RestaurantCard';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { useDebounce } from '../hooks/useDebounce';

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [loading, setLoading] = useState(true);
  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    async function loadRestaurants() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (debouncedSearch) params.set('search', debouncedSearch);
        if (cuisine) params.set('cuisine', cuisine);
        const res = await api.get(`/restaurants?${params.toString()}`);
        setRestaurants(res.data.data || []);
      } catch {
        setRestaurants([]);
      } finally {
        setLoading(false);
      }
    }
    loadRestaurants();
  }, [debouncedSearch, cuisine]);

  const cuisines = ['American', 'Italian', 'Japanese', 'Indian', 'Mexican', 'Thai'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">Partner Restaurants</h1>
        <p className="text-sm text-slate-500 mt-1">
          Discover top-rated local kitchens delivering in your area
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search restaurants or cuisines..."
          className="flex-1"
        />
        <select
          value={cuisine}
          onChange={(e) => setCuisine(e.target.value)}
          className="px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">All Cuisines</option>
          {cuisines.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <CardSkeleton count={4} />
      ) : restaurants.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          No restaurants match your search criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {restaurants.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      )}
    </div>
  );
}
