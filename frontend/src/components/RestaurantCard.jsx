import { Link } from 'react-router-dom';
import { Star, Clock, MapPin } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function RestaurantCard({ restaurant }) {
  return (
    <Link
      to={`/restaurants/${restaurant.id}`}
      className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
    >
      <div className="relative h-48 overflow-hidden bg-slate-100">
        <img
          src={
            restaurant.imageUrl ||
            'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'
          }
          alt={restaurant.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          <span className="text-xs font-bold text-slate-900">
            {Number(restaurant.rating || 4.5).toFixed(1)}
          </span>
        </div>
        <span className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-sm text-white text-xs font-medium px-2.5 py-1 rounded-full">
          {restaurant.cuisineType}
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
            {restaurant.name}
          </h3>
          <p className="text-sm text-slate-600 mt-1 line-clamp-2">
            {restaurant.description || 'Freshly prepared dishes delivered to your door.'}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
            <Clock className="w-3.5 h-3.5 text-brand-500" />
            {restaurant.deliveryTimeMins} mins
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            {restaurant.city}
          </span>
          <span>Min {formatCurrency(restaurant.minOrderAmount)}</span>
        </div>
      </div>
    </Link>
  );
}
