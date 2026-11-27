import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import CheckoutForm from '../components/CheckoutForm';
import { formatCurrency } from '../utils/formatters';

export default function CheckoutPage() {
  const { cart, fetchCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('custom');
  const [customAddress, setCustomAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get('/users/addresses')
      .then((res) => {
        const list = res.data.data || [];
        setAddresses(list);
        if (list.length > 0) {
          const def = list.find((a) => a.isDefault) || list[0];
          setSelectedAddressId(def.id);
        }
      })
      .catch(() => {});
  }, []);

  if (cart.items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl border border-slate-200 p-10">
          <h1 className="text-xl font-bold text-slate-900">Your cart is empty</h1>
          <p className="text-sm text-slate-500 mt-2 mb-6">
            Add items to your cart before checking out.
          </p>
          <Link
            to="/menu"
            className="px-5 py-2.5 bg-brand-600 text-white font-semibold rounded-xl text-sm"
          >
            Browse Menu
          </Link>
        </div>
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        paymentMethod: 'Cash on Delivery',
        notes
      };
      if (selectedAddressId !== 'custom') {
        payload.addressId = selectedAddressId;
      } else {
        payload.deliveryAddress = customAddress;
      }

      const res = await api.post('/orders', payload);
      await fetchCart();
      showToast('Order placed successfully!', 'success');
      navigate(`/orders/${res.data.data.id}/confirmation`, { state: { order: res.data.data } });
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to place order', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-extrabold text-slate-900 mb-8">Checkout</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <CheckoutForm
            addresses={addresses}
            selectedAddressId={selectedAddressId}
            setSelectedAddressId={setSelectedAddressId}
            customAddress={customAddress}
            setCustomAddress={setCustomAddress}
            notes={notes}
            setNotes={setNotes}
            onSubmit={handlePlaceOrder}
            submitting={submitting}
          />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 h-fit space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Order Items</h2>
          <div className="divide-y divide-slate-100">
            {cart.items.map((item) => (
              <div key={item.id} className="py-2.5 flex justify-between text-sm">
                <span className="text-slate-700">
                  {item.quantity}x {item.name}
                </span>
                <span className="font-semibold text-slate-900">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-200 pt-3 space-y-2 text-sm text-slate-600">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(cart.summary.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax</span>
              <span>{formatCurrency(cart.summary.taxAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery</span>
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
          </div>
        </div>
      </div>
    </div>
  );
}
