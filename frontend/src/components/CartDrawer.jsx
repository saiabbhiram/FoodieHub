import { Link } from 'react-router-dom';
import { X, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { formatCurrency } from '../utils/formatters';
import CartItem from './CartItem';

export default function CartDrawer() {
  const { cart, drawerOpen, setDrawerOpen, updateQuantity, removeItem } = useCart();

  if (!drawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={() => setDrawerOpen(false)}
      />
      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 animate-fade-in">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-brand-600" />
            <h2 className="text-lg font-bold text-slate-900">Your Cart ({cart.itemCount})</h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Close cart drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6">
          {cart.items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-4">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Your cart is empty</h3>
              <p className="text-sm text-slate-500 mt-1 mb-6 max-w-xs">
                Add delicious dishes from our restaurants to get started.
              </p>
              <Link
                to="/menu"
                onClick={() => setDrawerOpen(false)}
                className="px-5 py-2.5 bg-brand-600 text-white text-sm font-semibold rounded-xl hover:bg-brand-700"
              >
                Explore Menu
              </Link>
            </div>
          ) : (
            <div>
              {cart.restaurantName && (
                <div className="py-3 border-b border-slate-100 text-xs text-slate-500">
                  Ordering from{' '}
                  <span className="font-semibold text-slate-800">{cart.restaurantName}</span>
                </div>
              )}
              {cart.items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeItem}
                />
              ))}
            </div>
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="border-t border-slate-200 p-6 bg-slate-50 space-y-3">
            <div className="flex justify-between text-sm text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(cart.summary.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-600">
              <span>Estimated Tax</span>
              <span>{formatCurrency(cart.summary.taxAmount)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-600">
              <span>Delivery Fee</span>
              <span>
                {cart.summary.deliveryFee === 0
                  ? 'FREE'
                  : formatCurrency(cart.summary.deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-200">
              <span>Total</span>
              <span>{formatCurrency(cart.summary.totalAmount)}</span>
            </div>
            <div className="pt-2 flex gap-3">
              <Link
                to="/cart"
                onClick={() => setDrawerOpen(false)}
                className="flex-1 text-center py-3 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-white"
              >
                View Cart
              </Link>
              <Link
                to="/checkout"
                onClick={() => setDrawerOpen(false)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700"
              >
                Checkout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
