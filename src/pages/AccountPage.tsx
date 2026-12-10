import { formatDateTime } from '../utils/formatters';
import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useToastStore } from '../store/useToastStore';
import { locationApi } from '../api/locationApi';
import { addressApi } from '../api/addressApi';
import { supportApi } from '../api/supportApi';
import {
  getDevicePosition,
} from '../services/capacitorService';
import type {
  SupportTicket,
} from '../types';
import {
  Plus,
  Trash2,
  Check,
  Navigation,
  Loader2,
  MapPin,
  RefreshCw,
  Eye,
  Receipt,
  LifeBuoy,
  ExternalLink,
  Bell,
  ChevronRight,
  User as UserIcon,
  Package,
  LogOut,
  ArrowLeft,
  Pencil,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const AccountPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, addresses, addAddress, deleteAddress, setDefaultAddress, updateUser, isAuthenticated, isInitializing, logout } = useAuthStore();
  const { showToast } = useToastStore();
  const isUserLoggedIn = Boolean(isAuthenticated && (user.id || user.phone || user.email));

  const [mobileView, setMobileView] = useState<'hub' | 'details'>('hub');
  const [signOutModalOpen, setSignOutModalOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<'profile' | 'addresses' | 'kyc' | 'credit' | 'payments' | 'support'>('profile');
  const [isAddingSite, setIsAddingSite] = useState(false);
  const [userTickets, setUserTickets] = useState<SupportTicket[]>([]);
  const [isLoadingTickets, setIsLoadingTickets] = useState(false);

  // Profile Edit Form
  const [isEditingProfile, setIsEditingProfile] = useState(false);
        const [editCompanyName, setEditCompanyName] = useState(user.companyName);

  // Address form
  const [newSiteName, setNewSiteName] = useState('');
  const [newRecipient, setNewRecipient] = useState(user.name);
  const [newPhone, setNewPhone] = useState(user.phone);
  const [newLine1, setNewLine1] = useState('');
  const [newLine2, setNewLine2] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newPincode, setNewPincode] = useState('');
  const [newLandmark, setNewLandmark] = useState('');
  const [hasHeavyAccess, setHasHeavyAccess] = useState(true);
  const [newLat, setNewLat] = useState<number | undefined>();
  const [newLng, setNewLng] = useState<number | undefined>();
  const [isDetectingSiteLoc, setIsDetectingSiteLoc] = useState(false);

  const handleDetectGPS = async () => {
    setIsDetectingSiteLoc(true);
    try {
      const { latitude, longitude } = await getDevicePosition();
      setNewLat(latitude);
      setNewLng(longitude);
      const geo = await locationApi.reverseGeocode(latitude, longitude);
      if (geo) {
        if (geo.addressLine1) setNewLine1(geo.addressLine1);
        if (geo.addressLine2) setNewLine2(geo.addressLine2);
        if (geo.city) setNewCity(geo.city);
        if (geo.state) setNewState(geo.state);
        if (geo.pincode) setNewPincode(geo.pincode);
        if (geo.area) setNewLandmark(`Near ${geo.area}`);
        showToast('success', `GPS coordinates resolved: ${geo.city} (${geo.pincode})`, 'Location Auto-Filled');
      }
    } catch (err: any) {
      showToast('error', err?.message || 'GPS location permission denied', 'Location Error');
    } finally {
      setIsDetectingSiteLoc(false);
    }
  };

  // KYC Upload Form

  // B2B Trade Credit State
                
  useEffect(() => {
  }, [user.id]);

  useEffect(() => {
  }, [activeTab]);

  useEffect(() => {
  }, [activeTab, user?.id]);

  const fetchTickets = async () => {
    setIsLoadingTickets(true);
    try {
      const data = await supportApi.getTickets();
      setUserTickets(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn('Customer tickets notice:', err);
    } finally {
      setIsLoadingTickets(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'support') {
      fetchTickets();
    }
  }, [activeTab]);

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLine1.trim() || !newPincode.trim()) {
      showToast('error', 'Please enter valid address details', 'Incomplete Form');
      return;
    }

    try {
      await addAddress({
        siteName: newSiteName,
        recipientName: newRecipient,
        contactName: newRecipient,
        mobile: newPhone,
        phone: newPhone,
        companyName: user.companyName,
        gstin: user.gstin,
        addressLine1: newLine1,
        addressLine2: newLine2,
        landmark: newLandmark,
        city: newCity,
        state: newState,
        pincode: newPincode,
        latitude: newLat,
        longitude: newLng,
        addressType: 'Site / Project',
        isDefaultDelivery: addresses.length === 0,
        isDefaultBilling: false,
        hasHeavyVehicleAccess: hasHeavyAccess,
      });

      setIsAddingSite(false);
      showToast('success', `Added new site address: ${newCity} (${newPincode})`, 'Address Added');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await deleteAddress(id);
      showToast('info', 'Address removed from your project directory.', 'Address Removed');
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateUser({
        name: editCompanyName,
        fullName: editCompanyName,
        phone: (user.phone || ""),
        email: (user.email || ""),
        companyName: editCompanyName,
      });
      setIsEditingProfile(false);
      showToast('success', 'Company profile updated successfully.', 'Profile Saved');
    } catch (err) {
      console.error(err);
    }
  };

  const openMobileTab = (tab: 'profile' | 'addresses' | 'kyc' | 'credit' | 'payments' | 'support') => {
    if (!isUserLoggedIn) {
      navigate('/login');
      return;
    }
    setActiveTab(tab);
    setMobileView('details');
  };

  const accountMenuItems = [
    {
      title: 'My Orders',
      subtitle: 'Track orders & invoices',
      icon: Package,
      iconBg: 'bg-blue-50 text-blue-600',
      accentColor: '#3B82F6',
      onClick: () => {
        if (!isUserLoggedIn) navigate('/login');
        else navigate('/orders');
      },
    },
    {
      title: 'My Profile',
      subtitle: 'Personal & business details',
      icon: UserIcon,
      iconBg: 'bg-[#ECFDF0] text-[#07852B]',
      accentColor: '#07852B',
      onClick: () => openMobileTab('profile'),
    },
    {
      title: 'My Addresses',
      subtitle: 'Delivery locations',
      icon: MapPin,
      iconBg: 'bg-amber-50 text-amber-600',
      accentColor: '#F59E0B',
      onClick: () => openMobileTab('addresses'),
    },
    {
      title: 'Tax Invoices',
      subtitle: 'GST tax invoices & PDF downloads',
      icon: Receipt,
      iconBg: 'bg-purple-50 text-purple-600',
      accentColor: '#8B5CF6',
      onClick: () => {
        if (!isUserLoggedIn) navigate('/login');
        else navigate('/invoices');
      },
    },
    {
      title: 'Support Tickets',
      subtitle: 'Complaints, delivery & queries',
      icon: LifeBuoy,
      iconBg: 'bg-rose-50 text-rose-600',
      accentColor: '#EF4444',
      onClick: () => navigate('/support'),
    },
  ];
  return (
    <div className="min-h-screen bg-[#F5F7F8]">
      {mobileView === 'hub' && (
        <div className="min-h-screen bg-[#F5F7F8] pb-24">
          <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-30 safe-area-top">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
              <h1 className="text-lg font-black text-[#102C50] tracking-tight">My Account</h1>
              <button
                type="button"
                onClick={() => navigate('/notifications')}
                aria-label="Notifications"
                className="w-9 h-9 rounded-full bg-[#F5F7F8] flex items-center justify-center text-[#102C50] hover:bg-gray-200/70 cursor-pointer"
              >
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </header>

          <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-5">
            {isUserLoggedIn ? (
              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_2px_8px_rgba(16,44,80,0.05)] overflow-hidden relative">
                <button
                  type="button"
                  onClick={() => openMobileTab('profile')}
                  aria-label="Edit Profile"
                  className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-[#64748B] hover:text-[#07852B] flex items-center justify-center cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <div className="p-4 pr-12 flex items-center gap-3.5">
                  <div className="relative shrink-0">
                    <div className="w-14 h-14 rounded-full p-0.5 border-2 border-[#078B01] bg-white">
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-[#078B01] to-[#C4181D] text-white font-black text-lg flex items-center justify-center">
                        {(user.fullName || user.name || user.companyName || 'U').charAt(0).toUpperCase()}
                      </div>
                    </div>
                    <span className="w-5 h-5 rounded-full bg-[#078B01] border-2 border-white text-white flex items-center justify-center absolute -bottom-0.5 -right-0.5">
                      <Check className="w-3 h-3" strokeWidth={3} />
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="font-black text-sm text-[#102C50] truncate">
                      {user.fullName || user.name || user.companyName || 'Buyer Account'}
                    </div>
                    {user.phone && <div className="text-xs text-[#64748B] truncate">{user.phone}</div>}
                    {user.email && <div className="text-xs text-[#64748B] truncate">{user.email}</div>}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openMobileTab('profile')}
                  className="w-full px-4 py-2.5 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-[#078B01] hover:bg-gray-50 cursor-pointer"
                >
                  <span>View Profile</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="w-full bg-white rounded-2xl border border-[#FECACA] p-4 shadow-[0_2px_8px_rgba(16,44,80,0.05)] flex items-center justify-between gap-3 text-left active:scale-[0.99] transition-transform cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-full bg-[#FEE2E2] text-[#078B01] flex items-center justify-center shrink-0">
                    <UserIcon className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-black text-sm text-[#102C50] tracking-tight">LOGIN / SIGNUP</div>
                    <div className="text-xs text-[#64748B] mt-0.5">Sign in or create account to manage orders</div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400 shrink-0" />
              </button>
            )}

            <div className="space-y-2">
              <div className="px-1 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">ACCOUNT</div>
              <div className="bg-white rounded-2xl border border-[#E2E8F0] divide-y divide-gray-100 overflow-hidden shadow-[0_2px_8px_rgba(16,44,80,0.04)]">
                {accountMenuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={item.onClick}
                      className="w-full pr-4 pl-3 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-gray-50 active:bg-gray-100 transition-colors cursor-pointer relative"
                    >
                      <span
                        className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full"
                        style={{ backgroundColor: item.accentColor }}
                      />
                      <div className="flex items-center gap-3 min-w-0 pl-1.5">
                        <div className={`w-9.5 h-9.5 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg}`}>
                          <Icon className="w-4.5 h-4.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#102C50]">{item.title}</div>
                          <div className="text-[11px] text-[#64748B] truncate">{item.subtitle}</div>
                        </div>
                      </div>
                      <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                        <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {isUserLoggedIn && (
              <button
                type="button"
                onClick={() => setSignOutModalOpen(true)}
                className="w-full py-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#EF4444] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            )}

            <div className="pt-2 text-center text-[11px] font-semibold tracking-wider text-gray-400">
              HINCH MART v1.0.80
            </div>
          </div>
        </div>
      )}

      {mobileView === 'details' && (isAuthenticated || isInitializing) && (
        <div className="min-h-screen bg-[#F5F7F8] pb-16">
          <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-30 safe-area-top shadow-2xs">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setMobileView('hub')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#07852B] hover:text-[#066e23] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Account</span>
              </button>
            </div>
          </header>

          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 space-y-6">
            <div className="flex items-center gap-2 sm:gap-3 border-b border-industrial-200 pb-2 text-xs font-bold overflow-x-auto no-scrollbar">
              {[
                { id: 'profile', label: 'My Profile' },
                { id: 'addresses', label: `My Addresses (${addresses.length})` },
                { id: 'support', label: `Support Tickets (${userTickets.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3.5 sm:px-4 py-2 rounded-xl transition-colors shrink-0 cursor-pointer ${
                    activeTab === tab.id ? 'bg-industrial-900 text-white shadow-sm' : 'text-industrial-600 hover:bg-industrial-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'profile' && (
              <div className="bg-white p-6 rounded-3xl border border-industrial-200 shadow-card space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-industrial-100 pb-2">
                  <h3 className="font-bold text-sm text-industrial-950">My Profile</h3>
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(!isEditingProfile)}
                    className="text-xs font-bold text-[#07852B] hover:underline cursor-pointer"
                  >
                    {isEditingProfile ? 'Cancel' : 'Edit Profile'}
                  </button>
                </div>
                {isEditingProfile ? (
                  <form onSubmit={handleUpdateProfile} className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-industrial-600">Full Name</label>
                      <input
                        type="text"
                        value={editCompanyName}
                        onChange={(e) => setEditCompanyName(e.target.value)}
                        className="w-full p-2 bg-industrial-50 border border-industrial-300 rounded-xl"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#07852B] text-white font-bold text-xs cursor-pointer disabled:opacity-60"
                    >
                      Save Changes
                    </button>
                  </form>
                ) : (
                  <div className="space-y-2 text-xs text-industrial-700">
                    <div><span className="font-semibold">Name:</span> {user.fullName || user.name || user.companyName || '—'}</div>
                    <div><span className="font-semibold">Mobile:</span> {user.phone || '—'}</div>
                    {user.email && <div><span className="font-semibold">Email:</span> {user.email}</div>}
                  </div>
                )}
              </div>
            )}

                    {activeTab === 'addresses' && (
                      <div className="space-y-6">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-base text-industrial-950">Project Site Delivery Yards</h3>
                          <button
                            onClick={() => setIsAddingSite(!isAddingSite)}
                            className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-brand-600/20 cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Add New Delivery Site</span>
                          </button>
                        </div>

                        {isAddingSite && (
                          <form onSubmit={handleSaveAddress} className="bg-white p-6 rounded-3xl border border-industrial-200 shadow-card space-y-4 text-xs">
                            <div className="flex items-center justify-between pb-2 border-b border-industrial-100">
                              <h4 className="font-bold text-sm text-industrial-900">Add Project Site Address</h4>
                              <button
                                type="button"
                                onClick={handleDetectGPS}
                                disabled={isDetectingSiteLoc}
                                className="px-3 py-1.5 rounded-xl border border-brand-200 bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                              >
                                {isDetectingSiteLoc ? (
                                  <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-600" />
                                    <span>Resolving GPS...</span>
                                  </>
                                ) : (
                                  <>
                                    <Navigation className="w-3.5 h-3.5 text-brand-600" />
                                    <span>Auto-Fill from GPS</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className="block font-semibold text-industrial-700">Project / Site Name *</label>
                                <input
                                  type="text"
                                  required
                                  value={newSiteName}
                                  onChange={(e) => setNewSiteName(e.target.value)}
                                  className="w-full p-2.5 bg-industrial-50 border border-industrial-300 rounded-xl"
                                />
                              </div>
                              <div>
                                <label className="block font-semibold text-industrial-700">Recipient / Site Engineer Name *</label>
                                <input
                                  type="text"
                                  required
                                  value={newRecipient}
                                  onChange={(e) => setNewRecipient(e.target.value)}
                                  className="w-full p-2.5 bg-industrial-50 border border-industrial-300 rounded-xl"
                                />
                              </div>
                              <div>
                                <label className="block font-semibold text-industrial-700">Site Contact Phone *</label>
                                <input
                                  type="text"
                                  required
                                  value={newPhone}
                                  onChange={(e) => setNewPhone(e.target.value)}
                                  className="w-full p-2.5 bg-industrial-50 border border-industrial-300 rounded-xl"
                                />
                              </div>
                              <div>
                                <label className="block font-semibold text-industrial-700">Landmark</label>
                                <input
                                  type="text"
                                  placeholder="e.g. Near Gate 3 Steel Yard"
                                  value={newLandmark}
                                  onChange={(e) => setNewLandmark(e.target.value)}
                                  className="w-full p-2.5 bg-industrial-50 border border-industrial-300 rounded-xl"
                                />
                              </div>
                              <div>
                                <label className="block font-semibold text-industrial-700">Address Line 1 *</label>
                                <input
                                  type="text"
                                  required
                                  placeholder="Plot / Survey No, Corridor"
                                  value={newLine1}
                                  onChange={(e) => setNewLine1(e.target.value)}
                                  className="w-full p-2.5 bg-industrial-50 border border-industrial-300 rounded-xl"
                                />
                              </div>
                              <div>
                                <label className="block font-semibold text-industrial-700">Address Line 2</label>
                                <input
                                  type="text"
                                  placeholder="Phase / Sector"
                                  value={newLine2}
                                  onChange={(e) => setNewLine2(e.target.value)}
                                  className="w-full p-2.5 bg-industrial-50 border border-industrial-300 rounded-xl"
                                />
                              </div>
                              <div>
                                <label className="block font-semibold text-industrial-700">City *</label>
                                <input
                                  type="text"
                                  required
                                  value={newCity}
                                  onChange={(e) => setNewCity(e.target.value)}
                                  className="w-full p-2.5 bg-industrial-50 border border-industrial-300 rounded-xl"
                                />
                              </div>
                              <div>
                                <label className="block font-semibold text-industrial-700">State *</label>
                                <input
                                  type="text"
                                  required
                                  value={newState}
                                  onChange={(e) => setNewState(e.target.value)}
                                  className="w-full p-2.5 bg-industrial-50 border border-industrial-300 rounded-xl"
                                />
                              </div>
                              <div>
                                <label className="block font-semibold text-industrial-700">Pincode *</label>
                                <input
                                  type="text"
                                  required
                                  maxLength={6}
                                  value={newPincode}
                                  onChange={(e) => setNewPincode(e.target.value)}
                                  className="w-full p-2.5 bg-industrial-50 border border-industrial-300 rounded-xl font-mono"
                                />
                              </div>
                              <div className="md:col-span-2">
                                <label className="flex items-center gap-2 font-semibold text-industrial-800 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={hasHeavyAccess}
                                    onChange={(e) => setHasHeavyAccess(e.target.checked)}
                                    className="rounded border-industrial-300 text-brand-600"
                                  />
                                  <span>Has heavy multi-axle trailer & crane vehicle access</span>
                                </label>
                              </div>
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                              <button
                                type="button"
                                onClick={() => setIsAddingSite(false)}
                                className="px-4 py-2 text-industrial-600 font-bold cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="px-6 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-bold cursor-pointer"
                              >
                                Save Site Address
                              </button>
                            </div>
                          </form>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {addresses.map((addr) => (
                            <div key={addr.id} className="bg-white p-5 rounded-2xl border border-industrial-200 shadow-card space-y-3 text-xs relative">
                              <div className="flex items-start justify-between">
                                <div>
                                  <div className="font-bold text-sm text-industrial-950 flex items-center gap-2">
                                    <span>{addr.siteName || addr.addressLine1}</span>
                                    {addr.hasHeavyVehicleAccess && (
                                      <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.2 rounded-full font-semibold">
                                        Heavy Trailer Access
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-industrial-500 mt-0.5">
                                    Recipient: <strong>{addr.recipientName || addr.contactName}</strong> ({addr.phone || addr.mobile})
                                  </div>
                                </div>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      try {
                                        const detailed = await addressApi.getAddressById(addr.id || addr.addressId || '');
                                        if (detailed) {
                                          showToast('info', `Verified address: ${detailed.city}, ${detailed.pincode}`, 'Address Verified');
                                        }
                                      } catch {
                                        showToast('info', `Site address: ${addr.city}, ${addr.pincode}`, 'Site Address');
                                      }
                                    }}
                                    className="text-industrial-400 hover:text-brand-600 p-1.5 rounded-lg hover:bg-industrial-50 cursor-pointer"
                                    title="Inspect address details"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteAddress(addr.id)}
                                    className="text-rose-500 hover:text-rose-700 p-1.5 rounded-lg hover:bg-rose-50 cursor-pointer"
                                    title="Remove address"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>

                              <div className="text-industrial-700 leading-relaxed">
                                {addr.addressLine1}
                                {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                                {addr.landmark ? ` (Landmark: ${addr.landmark})` : ''}
                                <br />
                                <strong className="text-industrial-900">{addr.city}, {addr.state} � {addr.pincode}</strong>
                              </div>

                              <div className="pt-2.5 border-t border-industrial-100 flex items-center justify-between text-[11px]">
                                {addr.isDefault || addr.isDefaultDelivery ? (
                                  <span className="font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                                    <Check className="w-3 h-3" /> Default Delivery Site
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await setDefaultAddress(addr.id || addr.addressId || '');
                                      showToast('success', `${addr.siteName || 'Address'} marked as default delivery site`, 'Default Updated');
                                    }}
                                    className="text-industrial-500 hover:text-brand-600 font-bold hover:underline cursor-pointer"
                                  >
                                    Set as Default Site
                                  </button>
                                )}
                                {addr.latitude !== undefined && addr.longitude !== undefined && (
                                  <span className="text-industrial-400 font-mono text-[10px] flex items-center gap-1">
                                    <MapPin className="w-3 h-3 text-brand-500 shrink-0" />
                                    <span>{Number(addr.latitude).toFixed(4)}, {Number(addr.longitude).toFixed(4)}</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeTab === 'support' && (
                      <div className="space-y-6 text-xs">
                        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-industrial-200 shadow-card space-y-6">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-industrial-100">
                            <div>
                              <h3 className="text-base sm:text-lg font-black text-industrial-950 flex items-center gap-2">
                                <LifeBuoy className="w-5 h-5 text-brand-600" />
                                <span>Customer Support & Inquiries</span>
                              </h3>
                              <p className="text-xs text-industrial-500 mt-1">
                                Active tickets, delivery escalations, and resolution thread for <strong className="text-industrial-900">{user.companyName || user.fullName || user.name}</strong>.
                              </p>
                            </div>

                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={fetchTickets}
                                disabled={isLoadingTickets}
                                className="px-3.5 py-2 bg-industrial-100 hover:bg-industrial-200 text-industrial-800 rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                              >
                                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingTickets ? 'animate-spin' : ''}`} />
                                <span>Sync</span>
                              </button>

                              <Link
                                to="/support"
                                className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-bold flex items-center gap-1.5 transition-all shadow-md shadow-brand-600/20 cursor-pointer"
                              >
                                <Plus className="w-4 h-4" />
                                <span>Open Help Desk</span>
                              </Link>
                            </div>
                          </div>

                          {/* Tickets Table / List */}
                          {isLoadingTickets ? (
                            <div className="py-16 text-center text-industrial-500 flex flex-col items-center gap-2">
                              <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
                              <span>Loading tickets from help desk...</span>
                            </div>
                          ) : userTickets.length > 0 ? (
                            <div className="overflow-x-auto">
                              <table className="w-full text-left border-collapse">
                                <thead>
                                  <tr className="border-b border-industrial-100 text-[11px] uppercase tracking-wider text-industrial-500">
                                    <th className="py-3 font-bold">Ticket #</th>
                                    <th className="py-3 font-bold">Subject</th>
                                    <th className="py-3 font-bold">Category</th>
                                    <th className="py-3 font-bold">Priority</th>
                                    <th className="py-3 font-bold">Status</th>
                                    <th className="py-3 font-bold">Updated</th>
                                    <th className="py-3 font-bold text-right">Actions</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-industrial-100">
                                  {userTickets.map((t) => (
                                    <tr key={t.ticketId} className="hover:bg-slate-50/70 transition-colors">
                                      <td className="py-3.5 font-mono font-bold text-industrial-900 text-xs">
                                        #{t.ticketNumber}
                                      </td>
                                      <td className="py-3.5 max-w-xs">
                                        <div className="font-bold text-industrial-950 truncate">{t.subject}</div>
                                        {t.orderId && (
                                          <div className="text-[10px] text-brand-600 font-semibold">
                                            Linked Order #{t.orderId}
                                          </div>
                                        )}
                                      </td>
                                      <td className="py-3.5 uppercase font-semibold text-industrial-600 text-[11px]">
                                        {t.category}
                                      </td>
                                      <td className="py-3.5">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${t.priority === 'URGENT' ? 'bg-rose-100 text-rose-800' :
                                          t.priority === 'HIGH' ? 'bg-amber-100 text-amber-800' :
                                            t.priority === 'MEDIUM' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'
                                          }`}>
                                          {t.priority}
                                        </span>
                                      </td>
                                      <td className="py-3.5">
                                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${t.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-800' :
                                          t.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                                            t.status === 'CLOSED' ? 'bg-slate-100 text-slate-700' : 'bg-amber-100 text-amber-800'
                                          }`}>
                                          {t.status}
                                        </span>
                                      </td>
                                      <td className="py-3.5 text-industrial-500 text-[11px]">
                                        {formatDateTime(t.updatedAt || t.createdAt)}
                                      </td>
                                      <td className="py-3.5 text-right">
                                        <Link
                                          to={`/support?ticketId=${t.ticketId}`}
                                          className="inline-flex items-center gap-1 px-3 py-1 bg-industrial-900 hover:bg-industrial-800 text-white rounded-lg font-bold text-[11px] transition-colors"
                                        >
                                          <span>Open Thread</span>
                                          <ExternalLink className="w-3 h-3" />
                                        </Link>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <div className="py-12 px-4 text-center space-y-3 bg-industrial-50/60 rounded-2xl border border-dashed border-industrial-200">
                              <div className="w-12 h-12 rounded-2xl bg-white border border-industrial-200 flex items-center justify-center mx-auto text-industrial-400 shadow-2xs">
                                <LifeBuoy className="w-6 h-6 text-brand-600" />
                              </div>
                              <div>
                                <h4 className="font-bold text-sm text-industrial-900">No Support Tickets Raised Yet</h4>
                                <p className="text-xs text-industrial-500 max-w-md mx-auto mt-1 leading-relaxed">
                                  Have questions about an ongoing consignment, billing, or technical specifications? You can raise a ticket at any time through our Help Desk.
                                </p>
                              </div>
                              <Link
                                to="/support"
                                className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-600 text-white rounded-xl font-bold text-xs shadow-md shadow-brand-600/20"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Raise First Support Ticket</span>
                              </Link>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
        </div>
      )}

              {signOutModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
                  <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#E2E8F0] text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-rose-50 text-[#EF4444] mx-auto flex items-center justify-center">
                      <LogOut className="w-7 h-7" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-lg font-black text-[#0F172A]">Logout</h3>
                      <p className="text-xs text-[#64748B]">Are you sure you want to logout?</p>
                    </div>
                    {(user.companyName || user.fullName || user.name) && (
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-left">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#078B01] to-[#C4181D] text-white font-black text-sm flex items-center justify-center shrink-0">
                          {(user.companyName || user.fullName || user.name || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-[#0F172A] truncate">
                            {user.companyName || user.fullName || user.name}
                          </div>
                          {user.phone && (
                            <div className="text-[11px] text-[#64748B] truncate">{user.phone}</div>
                          )}
                        </div>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setSignOutModalOpen(false)}
                        className="py-2.5 px-4 rounded-xl border border-[#E2E8F0] text-xs font-bold text-[#64748B] hover:bg-gray-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setSignOutModalOpen(false);
                          navigate('/');
                        }}
                        className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#EF4444] to-[#DC2626] text-white text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
    </div>
  );
};
