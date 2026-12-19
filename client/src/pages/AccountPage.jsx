import { useState } from 'react';
import { User, MapPin, Lock, Trash2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AccountPage() {
  const { user, refreshUser, updateUser } = useAuth();

  const [profile, setProfile] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [savingPass, setSavingPass] = useState(false);

  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    isDefault: false,
  });

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      const { data } = await api.patch('/auth/me', profile);
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      setSavingPass(true);
      await api.patch('/auth/password', passwords);
      toast.success('Password changed successfully!');
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not change password.');
    } finally {
      setSavingPass(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/addresses', newAddress);
      await refreshUser();
      setShowAddAddress(false);
      setNewAddress({
        label: 'Home',
        fullName: user?.name || '',
        phone: user?.phone || '',
        street: '',
        city: '',
        state: '',
        postalCode: '',
        isDefault: false,
      });
      toast.success('Address saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save address.');
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      await api.delete(`/auth/addresses/${addressId}`);
      await refreshUser();
      toast.success('Address removed.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove address.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#0F3D2E]">My Account</h1>
        <p className="text-sm text-[#64748B]">{user?.email}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Form */}
        <div className="bg-white rounded-2xl border border-[#DCE6DF] p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0F3D2E] flex items-center gap-2">
            <User className="w-4 h-4 text-[#15803D]" />
            Personal Details
          </h2>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1F2937] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full border border-[#DCE6DF] rounded-lg px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1F2937] mb-1">Phone</label>
              <input
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full border border-[#DCE6DF] rounded-lg px-3.5 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition"
            >
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Password Form */}
        <div className="bg-white rounded-2xl border border-[#DCE6DF] p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0F3D2E] flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#15803D]" />
            Change Password
          </h2>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1F2937] mb-1">Current Password</label>
              <input
                type="password"
                required
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                className="w-full border border-[#DCE6DF] rounded-lg px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1F2937] mb-1">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                className="w-full border border-[#DCE6DF] rounded-lg px-3.5 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={savingPass}
              className="px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#15803D] text-white text-sm font-semibold transition"
            >
              {savingPass ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>

      {/* Saved Addresses */}
      <div className="bg-white rounded-2xl border border-[#DCE6DF] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0F3D2E] flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#15803D]" />
            Saved Delivery Addresses
          </h2>
          <button
            type="button"
            onClick={() => setShowAddAddress((v) => !v)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:underline"
          >
            <Plus className="w-4 h-4" />
            Add New Address
          </button>
        </div>

        {showAddAddress && (
          <form
            onSubmit={handleAddAddress}
            className="bg-[#F4F8F5] border border-[#DCE6DF] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <input
              type="text"
              placeholder="Label (e.g. Home, Office)"
              value={newAddress.label}
              onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
              className="border border-[#DCE6DF] bg-white rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Full Name"
              value={newAddress.fullName}
              onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
              className="border border-[#DCE6DF] bg-white rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="tel"
              required
              placeholder="Phone"
              value={newAddress.phone}
              onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
              className="border border-[#DCE6DF] bg-white rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Street Address"
              value={newAddress.street}
              onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
              className="border border-[#DCE6DF] bg-white rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="City"
              value={newAddress.city}
              onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
              className="border border-[#DCE6DF] bg-white rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="State"
              value={newAddress.state}
              onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
              className="border border-[#DCE6DF] bg-white rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="PIN Code"
              value={newAddress.postalCode}
              onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
              className="border border-[#DCE6DF] bg-white rounded-lg px-3 py-2 text-sm"
            />
            <label className="flex items-center gap-2 text-sm text-[#1F2937]">
              <input
                type="checkbox"
                checked={newAddress.isDefault}
                onChange={(e) => setNewAddress({ ...newAddress, isDefault: e.target.checked })}
              />
              Set as default
            </label>
            <div className="sm:col-span-2 flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#15803D] text-white text-sm font-semibold"
              >
                Save Address
              </button>
              <button
                type="button"
                onClick={() => setShowAddAddress(false)}
                className="px-4 py-2 rounded-lg border border-[#DCE6DF] bg-white text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {(!user?.addresses || user.addresses.length === 0) ? (
          <p className="text-sm text-[#64748B]">No saved addresses yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {user.addresses.map((addr) => (
              <div
                key={addr._id}
                className="border border-[#DCE6DF] rounded-xl p-4 flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold uppercase text-[#0F766E]">
                      {addr.label}
                    </span>
                    {addr.isDefault && (
                      <span className="text-[10px] font-semibold bg-emerald-50 text-[#15803D] px-2 py-0.5 rounded-full">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-[#0F3D2E]">{addr.fullName}</p>
                  <p className="text-xs text-[#64748B]">
                    {addr.street}, {addr.city}, {addr.state} - {addr.postalCode}
                  </p>
                  <p className="text-xs text-[#64748B] mt-0.5">Phone: {addr.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAddress(addr._id)}
                  className="text-[#DC2626] hover:bg-red-50 p-1.5 rounded-lg"
                  aria-label="Delete address"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
