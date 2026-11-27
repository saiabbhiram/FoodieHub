import { Plus, Star, Flame, Leaf } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { useCart } from '../contexts/CartContext';

export default function FoodCard({ food }) {
  const { addItem } = useCart();
  const effectivePrice = food.discountPrice || food.price;
  const hasDiscount = Boolean(food.discountPrice && Number(food.discountPrice) < Number(food.price));

  return (
    <div className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
      <div className="relative h-44 overflow-hidden bg-slate-100">
        <img
          src={
            food.imageUrl ||
            'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'
          }
          alt={food.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex gap-1.5">
          {Boolean(food.isVegetarian) && (
            <span className="bg-emerald-600/90 text-white text-[11px] font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
              <Leaf className="w-3 h-3" /> Veg
            </span>
          )}
          {Boolean(food.isSpicy) && (
            <span className="bg-rose-600/90 text-white text-[11px] font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
              <Flame className="w-3 h-3" /> Spicy
            </span>
          )}
        </div>
        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
          <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
          <span className="text-xs font-bold text-slate-900">
            {Number(food.rating || 4.5).toFixed(1)}
          </span>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-medium text-brand-600 truncate">{food.restaurantName}</span>
            <span>{food.categoryName}</span>
          </div>
          <h3 className="text-base font-bold text-slate-900 line-clamp-1">{food.name}</h3>
          <p className="text-xs text-slate-600 mt-1 line-clamp-2 min-h-[2rem]">
            {food.description || 'Freshly cooked to order with quality ingredients.'}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-lg font-extrabold text-slate-900">
              {formatCurrency(effectivePrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through ml-1.5">
                {formatCurrency(food.price)}
              </span>
            )}
          </div>
          <button
            type="button"
            disabled={!food.isAvailable}
            onClick={() => addItem(food.id, 1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-brand-600 text-white text-xs font-semibold rounded-xl hover:bg-brand-700 active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
            {food.isAvailable ? 'Add' : 'Unavailable'}
          </button>
        </div>
      </div>
    </div>
  );
}
