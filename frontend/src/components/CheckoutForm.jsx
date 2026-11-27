import { MapPin, Banknote } from 'lucide-react';

export default function CheckoutForm({
  addresses,
  selectedAddressId,
  setSelectedAddressId,
  customAddress,
  setCustomAddress,
  notes,
  setNotes,
  onSubmit,
  submitting
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Delivery Address */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="w-5 h-5 text-brand-600" />
          <h2 className="text-lg font-bold text-slate-900">Delivery Address</h2>
        </div>

        {addresses.length > 0 && (
          <div className="space-y-3 mb-4">
            {addresses.map((addr) => (
              <label
                key={addr.id}
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition ${
                  selectedAddressId === addr.id
                    ? 'border-brand-500 bg-brand-50/50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="addressId"
                  checked={selectedAddressId === addr.id}
                  onChange={() => setSelectedAddressId(addr.id)}
                  className="mt-1 text-brand-600 focus:ring-brand-500"
                />
                <div className="text-sm">
                  <p className="font-bold text-slate-900">
                    {addr.label}{' '}
                    {Boolean(addr.isDefault) && (
                      <span className="ml-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-brand-100 text-brand-700">
                        Default
                      </span>
                    )}
                  </p>
                  <p className="text-slate-600 mt-0.5">
                    {addr.streetAddress}
                    {addr.apartment ? `, ${addr.apartment}` : ''}, {addr.city}, {addr.state}{' '}
                    {addr.postalCode}
                  </p>
                </div>
              </label>
            ))}

            <label
              className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition ${
                selectedAddressId === 'custom'
                  ? 'border-brand-500 bg-brand-50/50'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <input
                type="radio"
                name="addressId"
                checked={selectedAddressId === 'custom'}
                onChange={() => setSelectedAddressId('custom')}
                className="text-brand-600 focus:ring-brand-500"
              />
              <span className="text-sm font-semibold text-slate-800">
                Deliver to a different address
              </span>
            </label>
          </div>
        )}

        {(addresses.length === 0 || selectedAddressId === 'custom') && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Full Delivery Address
            </label>
            <textarea
              rows={3}
              required
              value={customAddress}
              onChange={(e) => setCustomAddress(e.target.value)}
              placeholder="Street address, apartment/suite, city, state, postal code"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        )}
      </div>

      {/* Payment Method */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Banknote className="w-5 h-5 text-brand-600" />
          <h2 className="text-lg font-bold text-slate-900">Payment Method</h2>
        </div>
        <div className="flex items-center gap-3 p-4 rounded-xl border border-brand-500 bg-brand-50/50">
          <input type="radio" checked readOnly className="text-brand-600" />
          <div>
            <p className="text-sm font-bold text-slate-900">Cash on Delivery (COD)</p>
            <p className="text-xs text-slate-600">
              Pay securely in cash when your order arrives at your doorstep.
            </p>
          </div>
        </div>
      </div>

      {/* Delivery Notes */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <label className="block text-sm font-bold text-slate-900 mb-2">
          Delivery Instructions (Optional)
        </label>
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Gate code, ring doorbell, leave at front porch..."
          className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md transition disabled:opacity-60"
      >
        {submitting ? 'Placing Order...' : 'Place Order (Cash on Delivery)'}
      </button>
    </form>
  );
}
