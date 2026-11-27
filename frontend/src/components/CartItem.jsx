import { Minus, Plus, Trash2 } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function CartItem({ item, onUpdateQuantity, onRemove }) {
  return (
    <div className="flex items-center gap-4 py-4 border-b border-slate-100 last:border-b-0">
      <img
        src={
          item.imageUrl ||
          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80'
        }
        alt={item.name}
        className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
      />
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-bold text-slate-900 truncate">{item.name}</h4>
        <p className="text-xs text-slate-500">{formatCurrency(item.unitPrice)} each</p>
        <div className="flex items-center gap-2 mt-2">
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
            className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100"
            aria-label="Decrease quantity"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="text-sm font-semibold w-6 text-center">{item.quantity}</span>
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
            className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100"
            aria-label="Increase quantity"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm font-bold text-slate-900">
          {formatCurrency(Number(item.unitPrice) * Number(item.quantity))}
        </p>
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          className="mt-2 text-xs text-rose-500 hover:text-rose-700 inline-flex items-center gap-1"
          aria-label="Remove item"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Remove
        </button>
      </div>
    </div>
  );
}
