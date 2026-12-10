import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { useAuthModalStore } from '../store/useAuthModalStore';
import { useLocationStore } from '../store/useLocationStore';
import { useToastStore } from '../store/useToastStore';
import { getDevicePosition } from '../services/capacitorService';
import { orderApi } from '../api/orderApi';
import { paymentApi } from '../api/paymentApi';
import { locationApi } from '../api/locationApi';
import type { PaymentMethod, Address, CheckoutPreview, ServiceType } from '../types';
import { formatINR } from '../utils/formatters';
import confetti from 'canvas-confetti';
import {
  ShieldCheck,
  CheckCircle2,
  Plus,
  Lock,
  AlertCircle,
  MapPin,
  Loader2,
  Banknote,
  ChevronRight,
} from 'lucide-react';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { cart, clearCart } = useCartStore();
  const { openPincodeModal } = useLocationStore();
  const [checkoutStep, setCheckoutStep] = useState<1 | 2>(1);
  const { user, addresses, addAddress, fetchAddresses, isAuthenticated } = useAuthStore();
  const { openAuthModal } = useAuthModalStore();
  const { showToast } = useToastStore();

  const taxableValue = useMemo(() => {
    if (cart.taxableAmount !== undefined && cart.taxableAmount > 0) return cart.taxableAmount;
    if (cart.subtotal !== undefined && cart.subtotal > 0) return cart.subtotal;
    return cart.items.reduce((sum, it) => sum + (it.price || it.unitPrice || 0) * (it.quantity || 1), 0);
  }, [cart]);

  const totalGst = useMemo(() => {
    if (cart.totalGst !== undefined && cart.totalGst > 0) return cart.totalGst;
    if (cart.gstTotal !== undefined && cart.gstTotal > 0) return cart.gstTotal;
    const itemGst = cart.items.reduce((sum, it) => {
      const p = (it.price || it.unitPrice || 0) * (it.quantity || 1);
      return sum + Math.round((p * (it.gstRate || 18)) / 100);
    }, 0);
    if (itemGst > 0) return itemGst;
    return Math.round(taxableValue * 0.18);
  }, [cart, taxableValue]);

  const estimatedFreight = useMemo(() => {
    if (cart.estimatedFreight !== undefined) return cart.estimatedFreight;
    if (cart.deliveryTotal !== undefined) return cart.deliveryTotal;
    if (cart.deliveryCharge !== undefined) return cart.deliveryCharge;
    return 0;
  }, [cart]);

  const grandTotal = useMemo(() => {
    if (cart.grandTotal !== undefined && cart.grandTotal > 0) return cart.grandTotal;
    return taxableValue + totalGst + estimatedFreight;
  }, [cart, taxableValue, totalGst, estimatedFreight]);

  const [deliveryAddressId, setDeliveryAddressId] = useState<string>(
    addresses[0]?.id || ''
  );
  const [billingAddressId, setBillingAddressId] = useState<string>(
    addresses[2]?.id || addresses[0]?.id || ''
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [isProcessing, setIsProcessing] = useState(false);

  // New address modal state
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newAddrType, setNewAddrType] = useState<Address['addressType']>('Site / Project');
  const [newContactName, setNewContactName] = useState(user?.name || '');
  const [newMobile, setNewMobile] = useState(user?.phone || '');
  const [newCompany] = useState(user?.companyName || '');
  const [newGstin] = useState(user?.gstin || '');
  const [newLine1, setNewLine1] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newPincode, setNewPincode] = useState('');
  const [newLatitude, setNewLatitude] = useState<number | undefined>(undefined);
  const [newLongitude, setNewLongitude] = useState<number | undefined>(undefined);
  const [isLocating, setIsLocating] = useState(false);

  const handleUseCurrentLocation = async () => {
    if (isLocating) return;
    setIsLocating(true);
    try {
      console.info('[CheckoutLocation] Requesting device GPS position...');
      const { latitude: lat, longitude: lng } = await getDevicePosition();
      console.info('[CheckoutLocation] GPS coordinates acquired');
      setNewLatitude(lat);
      setNewLongitude(lng);

      let street = '';
      let city = '';
      let state = '';
      let postcode = '';
      let geocoded = false;

      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&addressdetails=1`
        );
        console.info('[CheckoutLocation] Nominatim reverse-geocode status:', res.status);
        if (res.ok) {
          const data = await res.json();
          const addr = data?.address || {};
          street = [addr.house_number, addr.road, addr.neighbourhood || addr.suburb || addr.locality]
            .filter(Boolean)
            .join(', ');
          city = addr.city || addr.town || addr.village || addr.county || '';
          state = addr.state || '';
          const rawPin = String(addr.postcode || '').replace(/\D/g, '');
          postcode = /^\d{6}$/.test(rawPin) ? rawPin : '';
          geocoded = Boolean(street || city || state || postcode);
        }
      } catch (geoErr: any) {
        console.warn('[CheckoutLocation] Nominatim reverse-geocode failed:', geoErr?.message || 'Network error');
      }

      if (street) setNewLine1(street);
      if (city) setNewCity(city);
      if (state) setNewState(state);
      if (postcode) setNewPincode(postcode);

      setIsAddingAddress(true);
      if (geocoded) {
        showToast('success', 'Current location detected successfully.', 'Location Detected');
      } else {
        showToast('info', 'GPS coordinates captured. Please enter address details manually.', 'Location Captured');
      }
    } catch (err: any) {
      console.warn('[CheckoutLocation] GPS error:', err?.message || 'Unknown GPS error');
      showToast(
        'error',
        err?.message || 'Unable to access GPS location. Please enable location permissions.',
        'Location Error'
      );
    } finally {
      setIsLocating(false);
    }
  };

  // Pincode serviceability state
  const [pincodeServiceability, setPincodeServiceability] = useState<{
    serviceable: boolean;
    city: string;
    state: string;
    estimatedDays: number;
    isExpressAvailable: boolean;
  } | null>(null);
  const [isPincodeChecking, setIsPincodeChecking] = useState(false);

  const handlePincodeChange = async (pin: string) => {
    setNewPincode(pin);
    if (pin.replace(/\D/g, '').length === 6) {
      setIsPincodeChecking(true);
      setPincodeServiceability(null);
      try {
        // Try getPincodeDetails → checkLocationServiceability → checkDedicatedServiceability
        const details = await locationApi.getPincodeDetails(pin);
        if (details.city) {
          setNewCity(details.city);
          setNewState(details.state);
          setPincodeServiceability({
            serviceable: details.serviceable,
            city: details.city,
            state: details.state,
            estimatedDays: details.estimatedDays,
            isExpressAvailable: details.isExpressAvailable,
          });
        } else {
          // Fallback: checkLocationServiceability
          const loc = await locationApi.checkLocationServiceability(pin);
          if (loc.city) {
            setNewCity(loc.city);
            setNewState(loc.state);
            setPincodeServiceability({ serviceable: loc.serviceable, city: loc.city, state: loc.state, estimatedDays: loc.estimatedDays, isExpressAvailable: loc.isExpressAvailable });
          } else {
            // Last fallback: checkDedicatedServiceability
            const ded = await locationApi.checkDedicatedServiceability(pin);
            if (ded.city) {
              setNewCity(ded.city);
              setNewState(ded.state);
              setPincodeServiceability({ serviceable: ded.serviceable, city: ded.city, state: ded.state, estimatedDays: ded.estimatedDays, isExpressAvailable: ded.isExpressAvailable });
            }
          }
        }
      } catch (err) {
        console.warn('Pincode lookup error:', err);
      } finally {
        setIsPincodeChecking(false);
      }
    } else {
      setPincodeServiceability(null);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  useEffect(() => {
    if (addresses.length > 0) {
      if (!deliveryAddressId || !addresses.some((a) => a.id === deliveryAddressId)) {
        setDeliveryAddressId(addresses[0].id);
      }
      if (!billingAddressId || !addresses.some((a) => a.id === billingAddressId)) {
        setBillingAddressId(addresses[2]?.id || addresses[0].id);
      }
    }
  }, [addresses, deliveryAddressId, billingAddressId]);

  const [checkoutPreview, setCheckoutPreview] = useState<CheckoutPreview | null>(null);

  // V41 Delivery Engine options
  const [requiresCraneUnloading] = useState(false);
  const [serviceType] = useState<ServiceType>('STANDARD');
  const [, setIsPreviewLoading] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('hinchmart_guest_addresses');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0 && addresses.length === 0) {
          useAuthStore.setState({ addresses: parsed });
          setDeliveryAddressId(parsed[0].id);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const selectedDelivery = addresses.find((a) => a.id === deliveryAddressId) || addresses[0] || null;
  const selectedBilling = addresses.find((a) => a.id === billingAddressId) || addresses[2] || addresses[0] || null;

  // 11.1 Fetch Official Checkout Preview
  useEffect(() => {
    if (cart.items.length === 0) return;
    const addrId =
      selectedDelivery?.addressId ||
      (selectedDelivery?.id && !isNaN(Number(selectedDelivery.id)) ? Number(selectedDelivery.id) : 1);
    if (!addrId) return;

    setIsPreviewLoading(true);
    orderApi
      .previewCheckout({
        addressId: addrId,
        deliverySlot: 'Morning (08:00 - 12:00)',
        requiresCraneUnloading,
        serviceType,
      })
      .then((preview) => {
        if (preview && (preview.grandTotal || preview.subtotal)) {
          setCheckoutPreview(preview);
        }
      })
      .catch((err) => {
        console.warn('Backend previewCheckout notice:', err);
        setCheckoutPreview(null);
      })
      .finally(() => setIsPreviewLoading(false));
  }, [selectedDelivery, requiresCraneUnloading, serviceType, cart.items.length]);

  // Unified breakdown and total calculations for 100% mathematical accuracy
  const displayTaxableValue = useMemo(() => {
    if (checkoutPreview?.subtotal && Math.abs(checkoutPreview.subtotal - taxableValue) < 2) {
      return checkoutPreview.subtotal;
    }
    return taxableValue;
  }, [checkoutPreview, taxableValue]);

  const displayTotalGst = useMemo(() => {
    const previewGst = checkoutPreview?.totalGst ?? checkoutPreview?.gstTotal;
    if (previewGst !== undefined && Math.abs(previewGst - totalGst) < 2) {
      return previewGst;
    }
    return totalGst;
  }, [checkoutPreview, totalGst]);

  const displayFreight = useMemo(() => {
    const previewFreight =
      checkoutPreview?.freight ??
      checkoutPreview?.freightCharge ??
      checkoutPreview?.deliveryTotal ??
      checkoutPreview?.shippingTotal;
    if (previewFreight !== undefined) {
      return previewFreight;
    }
    return estimatedFreight;
  }, [checkoutPreview, estimatedFreight]);

  const displayGrandTotal = useMemo(() => {
    const freightGst = checkoutPreview?.freightGst ?? 0;
    const crane = checkoutPreview?.craneUnloadingCharge ?? 0;
    const calculatedSum = displayTaxableValue + displayTotalGst + displayFreight + freightGst + crane;
    if (checkoutPreview?.grandTotal && checkoutPreview.grandTotal > 0) {
      return checkoutPreview.grandTotal;
    }
    return calculatedSum;
  }, [checkoutPreview, displayTaxableValue, displayTotalGst, displayFreight]);

  if (cart.items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-industrial-900">Your Cart is Empty</h2>
        <p className="text-xs text-industrial-500">Please add materials to your cart before proceeding to checkout.</p>
        <Link
          to="/catalog"
          className="inline-block px-6 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold"
        >
          Explore Catalog
        </Link>
      </div>
    );
  }

  const handleAddNewAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLine1.trim() || !newPincode.trim()) {
      showToast('error', 'Please fill in required address fields', 'Missing Details');
      return;
    }

    try {
      const added = await addAddress({
        contactName: newContactName,
        mobile: newMobile,
        companyName: newCompany,
        gstin: newGstin,
        addressLine1: newLine1,
        city: newCity,
        state: newState,
        pincode: newPincode,
        addressType: newAddrType,
        latitude: newLatitude,
        longitude: newLongitude,
        isDefaultDelivery: true,
        isDefaultBilling: false,
      });

      setDeliveryAddressId(added.id);
      setIsAddingAddress(false);
      showToast('success', `Added new site address: ${newCity} (${newPincode})`, 'Site Address Saved');
    } catch (err: any) {
      const status = err?.statusCode ?? err?.status ?? err?.response?.status;
      if (status === 401 || status === 403) {
        const localAddr: Address = {
          id: `local_${Date.now()}`,
          contactName: newContactName || 'Customer',
          mobile: newMobile || '',
          companyName: newCompany || '',
          gstin: newGstin || '',
          addressLine1: newLine1,
          city: newCity,
          state: newState,
          pincode: newPincode,
          addressType: newAddrType,
          isDefaultDelivery: true,
          isDefaultBilling: false,
        };
        useAuthStore.setState((s) => {
          const next = [localAddr, ...(s.addresses || [])];
          try {
            localStorage.setItem('hinchmart_guest_addresses', JSON.stringify(next));
          } catch {
            // ignore storage errors
          }
          return { addresses: next };
        });
        setDeliveryAddressId(localAddr.id);
        setIsAddingAddress(false);
        showToast('success', `Added delivery address: ${newCity} (${newPincode})`, 'Address Saved');
        return;
      }
      console.error(err);
      showToast('error', err?.message || 'Failed to add address', 'Error');
    }
  };

  const handlePlaceOrder = async () => {
    if (checkoutPreview?.canPlaceOrder === false) {
      showToast(
        'error',
        checkoutPreview.splitOrderGuidance || 'Total load exceeds single-trip vehicle capacity. Please split into smaller orders.',
        'Cannot Place Order'
      );
      return;
    }

    if (!selectedDelivery && addresses.length === 0) {
      setIsAddingAddress(true);
      showToast('error', 'Please add a project site delivery address before placing order.', 'Address Required');
      return;
    }

    if (!isAuthenticated && !localStorage.getItem('hinchmart_auth_token')) {
      showToast('info', 'Please sign in with your mobile OTP or password to authorize and place orders.', 'Sign In Required');
      openAuthModal();
      return;
    }

    setIsProcessing(true);
    try {
      const addressId =
        selectedDelivery?.addressId ||
        (selectedDelivery?.id && !isNaN(Number(selectedDelivery.id)) ? Number(selectedDelivery.id) : 1);

      const newOrder = await orderApi.placeOrder({
        addressId,
        billingAddressId:
          selectedBilling?.addressId ||
          (selectedBilling?.id && !isNaN(Number(selectedBilling.id)) ? Number(selectedBilling.id) : undefined),
        paymentMethod: (paymentMethod || 'COD').toUpperCase(),
        deliverySlot: 'Morning (08:00 - 12:00)',
        deliveryInstructions: 'Deliver to project site with vehicle access.',
        poNumber: `PO-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        requiresCraneUnloading,
        serviceType,
      });

      // Online payment methods (Razorpay, UPI, Card)
      const isOnline = ['RAZORPAY', 'UPI', 'CARD', 'NETBANKING'].includes(String(paymentMethod).toUpperCase());

      if (isOnline && typeof window !== 'undefined' && (window as any).Razorpay) {
        try {
          // 8.1 Call paymentApi.createPaymentOrder (Step 1)
          const paymentOrder = await paymentApi.createPaymentOrder({
            orderId: Number(newOrder.id || (newOrder as any).orderId),
            purpose: 'ORDER_PAYMENT',
          });

          const rzpOptions = {
            key: paymentOrder.keyId || paymentOrder.razorpayKeyId,
            amount: paymentOrder.amountInPaise || Math.round((checkoutPreview?.grandTotal || grandTotal) * 100),
            currency: paymentOrder.currency || 'INR',
            name: 'HINCHMART',
            description: paymentOrder.description || `Order #${newOrder.orderNumber} - Wholesale Industrial Procurement`,
            image: 'https://hinchmart.com/hinchmart-logo.png',
            order_id: paymentOrder.razorpayOrderId || paymentOrder.gatewayOrderId,
            prefill: {
              name: paymentOrder.customerName || user?.name || user?.fullName || 'Enterprise Buyer',
              email: paymentOrder.customerEmail || user?.email || '',
              contact: paymentOrder.customerPhone || user?.phone || '',
            },
            theme: {
              color: '#078B36',
            },
            handler: async (response: any) => {
              try {
                // 8.2 Call paymentApi.verifyPayment (Step 2)
                await paymentApi.verifyPayment({
                  orderId: Number(newOrder.id || paymentOrder.orderId),
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                });
                showToast('success', 'Razorpay online payment verified successfully!', 'Payment Verified');
              } catch (verErr: any) {
                console.warn('Payment verification notice:', verErr);
                showToast('error', verErr?.message || 'Payment signature verification failed.', 'Verification Warning');
              }

              await clearCart();
              confetti({
                particleCount: 120,
                spread: 70,
                origin: { y: 0.6 },
              });
              navigate(`/order-confirmation/${newOrder.id}`);
            },
            modal: {
              ondismiss: () => {
                setIsProcessing(false);
                showToast('info', 'Payment window closed. You can complete settlement from Orders.', 'Payment Pending');
                navigate(`/order-confirmation/${newOrder.id}`);
              },
            },
          };

          const rzp = new (window as any).Razorpay(rzpOptions);
          rzp.open();
          return;
        } catch (gatewayErr: any) {
          console.error('Gateway initiation error:', gatewayErr);
          setIsProcessing(false);
          showToast(
            'error',
            gatewayErr?.message || 'Failed to initialize Razorpay payment gateway. Please try again or select COD.',
            'Payment Gateway Error'
          );
          return;
        }
      }

      if (isOnline) {
        setIsProcessing(false);
        showToast('error', 'Online payment gateway is unavailable. Please refresh or select Cash on Delivery.', 'Gateway Unavailable');
        return;
      }

      // Offline / Bank Transfer / Credit Terms Flow
      await clearCart();

      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 },
      });

      showToast(
        'success',
        `Purchase Order #${newOrder.orderNumber} confirmed with Cash on Delivery (COD)!`,
        'Order Placed Successfully'
      );

      navigate(`/order-confirmation/${newOrder.id}`);
    } catch (err: any) {
      console.error(err);
      setIsProcessing(false);
      const status = err?.statusCode ?? err?.status ?? err?.response?.status;
      if (status === 401 || status === 403) {
        showToast('info', 'Please sign in to place your order.', 'Sign In Required');
        openAuthModal();
        return;
      }
      showToast('error', err?.message || 'Failed to place order. Please try again.', 'Error');
    }
  };

  return (
    <div className="max-w-[1720px] w-full mx-auto px-3 sm:px-8 lg:px-12 py-4 sm:py-8 space-y-5 sm:space-y-8 overflow-x-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Checkout Steps (8 cols) */}
        <div className={checkoutStep === 1 ? 'lg:col-span-12 max-w-3xl mx-auto w-full space-y-6' : 'lg:col-span-8 space-y-6'}>
          {/* Guest / Unauthenticated Notice Banner */}
          {!isAuthenticated && !localStorage.getItem('hinchmart_auth_token') && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold text-sm shrink-0">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-amber-950">Enterprise Account Login Recommended</h4>
                  <p className="text-[11px] text-amber-800">
                    Sign in with your mobile OTP to link your registered GSTIN, auto-save delivery sites, and access wholesale pricing.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={openAuthModal}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl transition-all shrink-0 cursor-pointer shadow-xs"
              >
                Login / Register Now
              </button>
            </div>
          )}

          {/* Mobile-App 2-Step Indicator */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] px-4 py-3 shadow-2xs flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCheckoutStep(1)}
              className="flex items-center gap-2 cursor-pointer"
            >
              <span
                className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center ${checkoutStep === 1 ? 'bg-[#07852B] text-white' : 'bg-[#ECFDF0] text-[#07852B]'
                  }`}
              >
                1
              </span>
              <span className={`text-xs sm:text-sm font-bold ${checkoutStep === 1 ? 'text-[#0F172A]' : 'text-[#64748B]'}`}>
                Delivery Address
              </span>
            </button>
            <div className="flex-1 h-px bg-[#E2E8F0] mx-2" />
            <button
              type="button"
              onClick={() => setCheckoutStep(2)}
              className="flex items-center gap-2 cursor-pointer"
            >
              <span
                className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center ${checkoutStep === 2 ? 'bg-[#07852B] text-white' : 'bg-gray-100 text-[#64748B]'
                  }`}
              >
                2
              </span>
              <span className={`text-xs sm:text-sm font-bold ${checkoutStep === 2 ? 'text-[#0F172A]' : 'text-[#64748B]'}`}>
                Payment
              </span>
            </button>
          </div>

          {/* Step 1: Select Delivery Site */}
          {checkoutStep === 1 && (
            <div className="bg-white rounded-3xl border border-industrial-200 p-4 sm:p-6 shadow-card space-y-4 min-w-0">
              <div className="flex items-center justify-between pb-3 border-b border-industrial-100">
                <h3 className="font-extrabold text-sm text-[#0F172A]">Saved Delivery Addresses</h3>
                <span className="px-2.5 py-0.5 rounded-lg bg-[#ECFDF0] text-[#07852B] text-[11px] font-bold">
                  {addresses.length} Saved
                </span>
              </div>

              {/* Address Selection Grid */}
              {addresses.length === 0 ? (
                <div className="py-8 px-4 text-center space-y-3">
                  <div className="w-16 h-16 rounded-full bg-rose-50 text-[#07852B] flex items-center justify-center mx-auto">
                    <MapPin className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-extrabold text-[#0F172A]">No Saved Addresses</h4>
                    <p className="text-xs text-[#64748B] max-w-xs mx-auto">
                      Add your delivery address for instant logistics dispatch and checkout.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddingAddress(true)}
                    className="px-5 py-2.5 rounded-xl bg-[#07852B] hover:bg-[#066F24] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add First Delivery Address</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {addresses.map((addr) => {
                    const isSelected = deliveryAddressId === addr.id;
                    return (
                      <div
                        key={addr.id}
                        onClick={() => setDeliveryAddressId(addr.id)}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 relative ${isSelected
                          ? 'border-brand-500 bg-brand-50/50 ring-2 ring-brand-500/20'
                          : 'border-industrial-200 hover:border-industrial-300 bg-white'
                          }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded bg-industrial-100 text-industrial-800">
                            {addr.addressType}
                          </span>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-brand-600" />}
                        </div>

                        <div className="font-bold text-xs text-industrial-900">{addr.companyName}</div>
                        <div className="text-xs text-industrial-600 leading-relaxed">
                          {addr.addressLine1}, {addr.city}, {addr.state} - <strong className="font-mono text-industrial-900">{addr.pincode}</strong>
                        </div>
                        <div className="text-[11px] text-industrial-500 pt-1 border-t border-industrial-100 flex items-center justify-between">
                          <span>Attn: {addr.contactName}</span>
                          <span>Ph: {addr.mobile}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Mobile App Action Cards: Pin on Map & Enter Manually */}
              {/* Top Action Buttons (Matching Mobile App) */}
              <div className="space-y-2 pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setIsAddingAddress(true)}
                  className="w-full py-3 px-4 rounded-xl bg-[#07852B] hover:bg-[#066F24] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Delivery Address</span>
                </button>
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={isLocating}
                  className="w-full py-2.5 px-4 rounded-xl border border-[#07852B]/30 bg-emerald-50/60 hover:bg-emerald-50 text-[#07852B] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <MapPin className="w-4 h-4 text-[#07852B]" />
                  <span>{isLocating ? 'Detecting your location...' : 'Use Current Location'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setCheckoutStep(2)}
                className="w-full py-3.5 px-5 rounded-2xl bg-[#07852B] hover:bg-[#066F24] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <span>Proceed to Payment</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Step 2: GSTIN Billing Address for ITC Claim */}
          {checkoutStep === 2 && (
            <div className="bg-white rounded-3xl border border-industrial-200 p-4 sm:p-6 shadow-card space-y-4 min-w-0">
              {/* Mobile App Action Cards: Pin on Map & Enter Manually */}
              {/* Top Action Buttons (Matching Mobile App) */}
              <div className="space-y-2 pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setIsAddingAddress(true)}
                  className="w-full py-3 px-4 rounded-xl bg-[#07852B] hover:bg-[#066F24] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Delivery Address</span>
                </button>
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={isLocating}
                  className="w-full py-2.5 px-4 rounded-xl border border-[#07852B]/30 bg-emerald-50/60 hover:bg-emerald-50 text-[#07852B] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <MapPin className="w-4 h-4 text-[#07852B]" />
                  <span>{isLocating ? 'Detecting your location...' : 'Use Current Location'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Payment Options */}
          {checkoutStep === 2 && (
            <div className="bg-white rounded-3xl border border-industrial-200 p-4 sm:p-6 shadow-card space-y-4 min-w-0">
              <div className="flex items-center gap-3 pb-3 border-b border-industrial-100">
                <div>
                  <h3 className="font-bold text-sm text-industrial-950">Payment Method</h3>
                  <p className="text-[11px] text-industrial-500">
                    Select payment method for material procurement and site delivery
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {/* Option 1: Online Payment (Razorpay) */}
                <div
                  onClick={() => setPaymentMethod('RAZORPAY')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${paymentMethod === 'RAZORPAY'
                    ? 'border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/20'
                    : 'border-industrial-200 hover:border-industrial-300 bg-white'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#1a2b4a] text-white flex items-center justify-center shrink-0 shadow-sm">
                        <Lock className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-industrial-950">
                            Online Payment (UPI / Card / NetBanking)
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-extrabold uppercase">
                            Razorpay
                          </span>
                        </div>
                        <p className="text-[11px] text-industrial-600 mt-0.5">
                          Instant confirmation via UPI, Corporate Card, or NetBanking
                        </p>
                      </div>
                    </div>
                    {paymentMethod === 'RAZORPAY' && <CheckCircle2 className="w-5 h-5 text-brand-600 shrink-0" />}
                  </div>
                </div>

                {/* Option 2: Cash on Delivery (COD) */}
                <div
                  onClick={() => setPaymentMethod('COD')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${paymentMethod === 'COD'
                    ? 'border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/20'
                    : 'border-industrial-200 hover:border-industrial-300 bg-white'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                        <Banknote className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-industrial-950">
                            Cash on Delivery (COD)
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase">
                            Standard
                          </span>
                        </div>
                        <p className="text-[11px] text-industrial-600 mt-0.5">
                          Pay with Cash / UPI upon material delivery & physical inspection at project site
                        </p>
                      </div>
                    </div>
                    {paymentMethod === 'COD' && <CheckCircle2 className="w-5 h-5 text-brand-600 shrink-0" />}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Order Review & Confirmation Box (4 cols) */}
        {checkoutStep === 2 && (
          <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
            <div className="bg-white p-6 rounded-3xl border border-industrial-200 shadow-card space-y-4">
              <h3 className="font-bold text-sm text-industrial-950 pb-2 border-b border-industrial-200">
                Procurement Order Summary
              </h3>

              {/* Line Items Preview */}
              <div className="max-h-48 overflow-y-auto divide-y divide-industrial-100 space-y-2 pr-1">
                {cart.items.map((item) => {
                  const title = item.title || item.product?.title || 'Industrial Material';
                  const unitPrice = item.selectedUnitPrice || item.unitPrice || item.price || 0;
                  return (
                    <div key={item.id || item.productId} className="pt-2 first:pt-0 flex items-center justify-between text-xs">
                      <div className="min-w-0 pr-2">
                        <div className="font-bold text-industrial-900 truncate">{title}</div>
                        <div className="text-[11px] text-industrial-500">
                          {item.quantity} {item.unit || 'Piece'} @ {formatINR(unitPrice)}
                        </div>
                      </div>
                      <span className="font-mono font-bold text-industrial-950 shrink-0">
                        {formatINR(item.totalPrice)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Tax Breakdown */}
              <div className="space-y-2 text-xs pt-3 border-t border-industrial-200">
                <div className="flex justify-between text-industrial-600">
                  <span>Taxable Value:</span>
                  <span className="font-semibold text-industrial-900">
                    {formatINR(displayTaxableValue)}
                  </span>
                </div>
                <div className="flex justify-between text-industrial-600">
                  <span>Total GST (100% ITC Eligible):</span>
                  <span className="font-semibold text-industrial-900">
                    {formatINR(displayTotalGst)}
                  </span>
                </div>
                <div className="flex justify-between text-industrial-600">
                  <span>Site Transit Freight:</span>
                  <span className="font-semibold text-emerald-700">
                    {formatINR(displayFreight)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-industrial-950 pt-2 border-t border-industrial-200">
                  <span>Total Payable:</span>
                  <span className="text-brand-600 font-mono text-xl">
                    {formatINR(displayGrandTotal)}
                  </span>
                </div>
              </div>

              {/* Selected Addresses Snapshot */}
              <div className="p-3 bg-industrial-50 rounded-xl border border-industrial-200/70 text-[11px] space-y-1">
                <div>
                  <strong className="text-industrial-800">Dispatch Site:</strong>{' '}
                  {selectedDelivery ? (
                    <span className="text-industrial-600">
                      {selectedDelivery.city || 'Project Site'} ({selectedDelivery.pincode})
                    </span>
                  ) : (
                    <span className="text-amber-700 font-semibold">No address selected</span>
                  )}
                </div>
                <div>
                  <strong className="text-industrial-800">ITC Claim GSTIN:</strong>{' '}
                  <span className="font-mono text-brand-700 font-bold">
                    {selectedBilling?.gstin || user?.gstin || 'Not Provided / Direct'}
                  </span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={isProcessing || checkoutPreview?.canPlaceOrder === false}
                className="w-full py-4 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white rounded-xl font-bold text-sm shadow-xl shadow-brand-600/25 flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer"
              >
                {isProcessing ? (
                  <>Processing Purchase Order...</>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Authorize & Place Order ({formatINR(displayGrandTotal)})</span>
                  </>
                )}
              </button>

              <div className="text-[10px] text-center text-industrial-400 flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Instant Tax Invoice & Mill Test Certificate Generation</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal: Add Project Site Address */}
      {isAddingAddress && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-industrial-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-w-lg w-full max-h-[92vh] sm:max-h-[90vh] flex flex-col overflow-hidden border border-industrial-200">
            <div className="bg-white border-b border-gray-100 px-5 py-4 flex items-center justify-between shrink-0">
              <h3 className="font-extrabold text-base text-[#0F172A]">Add New Delivery Address</h3>
              <button
                type="button"
                onClick={() => setIsAddingAddress(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddNewAddress} className="p-5 sm:p-6 space-y-4 text-xs overflow-y-auto flex-1">
              {/* Use Current Location */}
              <button
                type="button"
                onClick={openPincodeModal}
                className="w-full p-3 rounded-2xl border border-rose-200 bg-rose-50/40 hover:bg-rose-50 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#07852B] text-white flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-extrabold text-[#0F172A] text-xs">Use Current Location</div>
                    <div className="text-[11px] text-[#64748B] truncate">
                      Auto-detect exact address &amp; PIN code via GPS
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
              </button>

              <div className="space-y-1">
                <label className="font-semibold text-industrial-700">House / Flat / Gate No.</label>
                <input
                  type="text"
                  placeholder="e.g. Plot 102, Gate 4"
                  className="w-full p-2.5 bg-white border border-industrial-300 rounded-xl font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-industrial-700">Full Street Address *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Plot 102, Phase 4, Financial District"
                  value={newLine1}
                  onChange={(e) => setNewLine1(e.target.value)}
                  className="w-full p-2.5 bg-white border border-industrial-300 rounded-xl font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-industrial-700">Area / Locality</label>
                <input
                  type="text"
                  placeholder="e.g. Financial District, Gachibowli"
                  className="w-full p-2.5 bg-white border border-industrial-300 rounded-xl font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-industrial-700">Landmark (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Opposite Peddamma Temple, Near Metro Pillar 12"
                  className="w-full p-2.5 bg-white border border-industrial-300 rounded-xl font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-industrial-700">Save Address As</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Office', value: 'Office / Commercial' },
                    { label: 'Home', value: 'Site / Project' },
                    { label: 'Other', value: 'Warehouse / Factory' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setNewAddrType(opt.value as any)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                        newAddrType === opt.value
                          ? 'bg-[#07852B] text-white border-[#07852B]'
                          : 'bg-white text-[#0F172A] border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-industrial-700">City</label>
                  <input
                    type="text"
                    required
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full p-2.5 bg-industrial-50 border border-industrial-300 rounded-xl font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-industrial-700">State</label>
                  <input
                    type="text"
                    required
                    value={newState}
                    onChange={(e) => setNewState(e.target.value)}
                    className="w-full p-2.5 bg-industrial-50 border border-industrial-300 rounded-xl font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-industrial-700">Pincode</label>
                  <div className="relative">
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={newPincode}
                      onChange={(e) => handlePincodeChange(e.target.value.replace(/\D/g, ''))}
                      className="w-full p-2.5 bg-industrial-50 border border-industrial-300 rounded-xl font-mono font-bold pr-7"
                    />
                    {isPincodeChecking && (
                      <Loader2 size={13} className="absolute right-2 top-1/2 -translate-y-1/2 animate-spin text-brand-500" />
                    )}
                  </div>
                </div>
              </div>

              {/* Pincode Serviceability Result */}
              {pincodeServiceability && (
                <div className={`flex items-center gap-2 p-2.5 rounded-xl text-[11px] font-semibold ${pincodeServiceability.serviceable
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border border-red-200 text-red-800'
                  }`}>
                  <MapPin size={13} />
                  {pincodeServiceability.serviceable ? (
                    <span>✓ Serviceable — {pincodeServiceability.city}, {pincodeServiceability.state} · Est. delivery {pincodeServiceability.estimatedDays} day(s){pincodeServiceability.isExpressAvailable ? ' · Express available' : ''}</span>
                  ) : (
                    <span>✗ Not serviceable to {pincodeServiceability.city}, {pincodeServiceability.state}</span>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-industrial-700">Site Contact Person</label>
                  <input
                    type="text"
                    required
                    value={newContactName}
                    onChange={(e) => setNewContactName(e.target.value)}
                    className="w-full p-2.5 bg-industrial-50 border border-industrial-300 rounded-xl font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-industrial-700">Site Mobile Number</label>
                  <input
                    type="text"
                    required
                    value={newMobile}
                    onChange={(e) => setNewMobile(e.target.value)}
                    className="w-full p-2.5 bg-industrial-50 border border-industrial-300 rounded-xl font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddingAddress(false)}
                  className="py-2.5 px-4 rounded-xl border border-rose-300 text-rose-600 hover:bg-rose-50 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-5 rounded-xl bg-[#07852B] hover:bg-[#066F24] text-white font-bold shadow-sm cursor-pointer"
                >
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
