import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowRight, Trash2 } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import CartItem from '../components/CartItem';
import { formatCurrency } from '../utils/formatters';

export default function CartPage() {
  const { cart, updateQuantity, removeItem, clearCart } = useCart();

  if (cart.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-12 shadow-sm">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-5 text-slate-400">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Your cart is empty</h1>
          <p className="text-sm text-slate-500 mt-2 mb-8">
            Looks like you haven&apos;t added any dishes yet. Browse our menu to find your next
            meal!
          </p>
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 text-white font-semibold rounded-xl hover:bg-brand-700"
          >
            Browse Food Menu
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Shopping Cart</h1>
          {cart.restaurantName && (
            <p className="text-sm text-slate-500 mt-1">
              Items from <span className="font-semibold text-slate-800">{cart.restaurantName}</span>
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-600 hover:text-rose-700"
        >
          <Trash2 className="w-4 h-4" /> Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
          {cart.items.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={removeItem}
            />
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 h-fit space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
          <div className="space-y-2.5 text-sm text-slate-600">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-medium text-slate-900">
                {formatCurrency(cart.summary.subtotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Tax (8%)</span>
              <span className="font-medium text-slate-900">
                {formatCurrency(cart.summary.taxAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee</span>
              <span className="font-medium text-slate-900">
                {cart.summary.deliveryFee === 0
                  ? 'FREE'
                  : formatCurrency(cart.summary.deliveryFee)}
              </span>
            </div>
          </div>

          {cart.summary.deliveryFee > 0 && (
            <p className="text-xs text-brand-700 bg-brand-50 p-3 rounded-xl">
              Add {formatCurrency(cart.summary.freeDeliveryThreshold - cart.summary.subtotal)} more
              for free delivery!
            </p>
          )}

          <div className="pt-4 border-t border-slate-200 flex justify-between text-lg font-extrabold text-slate-900">
            <span>Total</span>
            <span>{formatCurrency(cart.summary.totalAmount)}</span>
          </div>

          <Link
            to="/checkout"
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl transition shadow-sm"
          >
            Proceed to Checkout <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
