import { useEffect, useState } from 'react';
import { User, MapPin, Trash2, Plus } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || ''
  });
  const [addresses, setAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    streetAddress: '',
    apartment: '',
    city: '',
    state: '',
    postalCode: '',
    isDefault: true
  });

  const loadAddresses = () => {
    api.get('/users/addresses').then((res) => setAddresses(res.data.data || [])).catch(() => {});
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      await api.put('/users/profile', profile);
      await refreshUser();
      showToast('Profile updated', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile', 'error');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users/addresses', newAddress);
      showToast('Address added', 'success');
      setNewAddress({
        label: 'Home',
        streetAddress: '',
        apartment: '',
        city: '',
        state: '',
        postalCode: '',
        isDefault: false
      });
      loadAddresses();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add address', 'error');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/users/addresses/${id}`);
      showToast('Address deleted', 'info');
      loadAddresses();
    } catch {
      showToast('Failed to delete address', 'error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <h1 className="text-3xl font-extrabold text-slate-900">Account & Delivery Addresses</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Profile Form */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 h-fit">
          <div className="flex items-center gap-2 mb-5">
            <User className="w-5 h-5 text-brand-600" />
            <h2 className="text-lg font-bold text-slate-900">Personal Information</h2>
          </div>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Phone</label>
              <input
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl text-sm"
            >
              Save Profile
            </button>
          </form>
        </div>

        {/* Addresses */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-brand-600" />
              <h2 className="text-lg font-bold text-slate-900">Saved Addresses</h2>
            </div>
            {addresses.length === 0 ? (
              <p className="text-sm text-slate-500">No saved delivery addresses yet.</p>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="p-4 rounded-xl border border-slate-200 flex items-start justify-between gap-3"
                  >
                    <div className="text-sm">
                      <p className="font-bold text-slate-900">
                        {addr.label}{' '}
                        {Boolean(addr.isDefault) && (
                          <span className="ml-1 text-[11px] px-2 py-0.5 rounded-full bg-brand-100 text-brand-700">
                            Default
                          </span>
                        )}
                      </p>
                      <p className="text-slate-600">
                        {addr.streetAddress}
                        {addr.apartment ? `, ${addr.apartment}` : ''}, {addr.city}, {addr.state}{' '}
                        {addr.postalCode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="text-slate-400 hover:text-rose-600"
                      aria-label="Delete address"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4 text-brand-600" /> Add New Address
            </h3>
            <form onSubmit={handleAddAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Label (Home, Work)"
                value={newAddress.label}
                onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Street Address"
                value={newAddress.streetAddress}
                onChange={(e) => setNewAddress({ ...newAddress, streetAddress: e.target.value })}
                className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                placeholder="Apt / Suite"
                value={newAddress.apartment}
                onChange={(e) => setNewAddress({ ...newAddress, apartment: e.target.value })}
                className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                required
                placeholder="City"
                value={newAddress.city}
                onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                required
                placeholder="State"
                value={newAddress.state}
                onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Postal Code"
                value={newAddress.postalCode}
                onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <button
                type="submit"
                className="sm:col-span-2 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-sm"
              >
                Save Address
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
