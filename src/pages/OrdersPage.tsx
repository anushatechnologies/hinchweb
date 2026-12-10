import React, { useState, useEffect, useMemo } from 'react';
import { orderApi } from '../api/orderApi';
import { invoiceApi, mapBackendInvoice } from '../api/invoiceApi';
import type { Order, TaxInvoice, Seller, OrderItem, MillTestCertificate, OrderTracking, DeliveryPinResponse } from '../types';
import { TaxInvoiceModal } from '../components/common/TaxInvoiceModal';
import { OptimizedImage } from '../components/common/OptimizedImage';
import { useChatStore } from '../store/useChatStore';
import { useCartStore } from '../store/useCartStore';
import { useToastStore } from '../store/useToastStore';
import { isNativePlatform } from '../services/capacitorService';
import { formatINR, formatDate, formatDateTime } from '../utils/formatters';
import { Link, useNavigate } from 'react-router-dom';
import {
  Truck,
  CheckCircle2,
  Printer,
  MessageSquare,
  FileCheck,
  XCircle,
  X,
  Lock,
  Star,
  RotateCcw,
  MapPin,
  Phone,
  ShieldAlert,
  CreditCard,
  LifeBuoy,
  ArrowLeft,
  Receipt,
  Search,
  ShoppingCart,
  ShoppingBag,
  Smartphone,
  ExternalLink,
  Store,
  Navigation,
  Clock,
  Home,
  User,
  Wallet,
  Menu,
  Package,
  ChevronRight,
} from 'lucide-react';
import { paymentApi } from '../api/paymentApi';
import { ReviewModal } from '../components/common/ReviewModal';
import { useAuthStore } from '../store/useAuthStore';

const FILTER_TABS = ['All Orders', 'To be shipped', 'Shipped', 'Delivered', 'Cancelled'] as const;
type OrderFilterTab = (typeof FILTER_TABS)[number];

function getOrderProgressMeta(statusRaw: string) {
  const s = (statusRaw || 'CONFIRMED').toUpperCase();
  if (s.includes('DELIVERED')) {
    return {
      label: 'DELIVERED',
      progress: 100,
      barColor: '#10B981',
      badgeBg: 'bg-[#DCFCE7] text-[#10B981]',
      text: 'Delivered successfully',
    };
  }
  if (s.includes('OUT')) {
    return {
      label: 'OUT FOR DELIVERY',
      progress: 85,
      barColor: '#A855F7',
      badgeBg: 'bg-[#F3E8FF] text-[#A855F7]',
      text: 'Out for delivery to your site',
    };
  }
  if (s.includes('SHIP') || s.includes('TRANSIT') || s.includes('DISPATCH')) {
    return {
      label: 'SHIPPED',
      progress: 72,
      barColor: '#3B82F6',
      badgeBg: 'bg-[#DBEAFE] text-[#3B82F6]',
      text: 'In transit with logistics carrier',
    };
  }
  if (s.includes('CANCEL')) {
    return {
      label: 'CANCELLED',
      progress: 0,
      barColor: '#EF4444',
      badgeBg: 'bg-[#FEE2E2] text-[#EF4444]',
      text: 'Order cancelled',
    };
  }
  return {
    label: 'CONFIRMED',
    progress: 25,
    barColor: '#078B01',
    badgeBg: 'bg-[#DCFCE7] text-[#055A01]',
    text: 'Your order has been placed',
  };
}

export const OrdersPage: React.FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<OrderFilterTab>('All Orders');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [cancelConfirmOrder, setCancelConfirmOrder] = useState<Order | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<TaxInvoice | null>(null);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const [mtcModalData, setMtcModalData] = useState<MillTestCertificate | null>(null);
  const [isMtcLoading, setIsMtcLoading] = useState(false);
  const [reviewModalItem, setReviewModalItem] = useState<OrderItem | null>(null);

  // Tracking modal state
  const [trackingModalData, setTrackingModalData] = useState<OrderTracking | null>(null);
  const [isTrackingLoading, setIsTrackingLoading] = useState(false);

  // Delivery PIN modal state
  const [deliveryPinData, setDeliveryPinData] = useState<DeliveryPinResponse | null>(null);
  const [isPinLoading, setIsPinLoading] = useState(false);

  // Return / Dispute modal state
  const [returnModalOrder, setReturnModalOrder] = useState<Order | null>(null);
  const [returnReason, setReturnReason] = useState('Material Quality / Specification Deviation');
  const [returnDescription, setReturnDescription] = useState('');
  const [isSubmittingReturn, setIsSubmittingReturn] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const { isAuthenticated, user } = useAuthStore();
  const { cart, addItem } = useCartStore();
  const { openChatWithSeller } = useChatStore();
  const { showToast } = useToastStore();

  const hasToken = Boolean(localStorage.getItem('hinchmart_auth_token'));

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((ord) => {
      const meta = getOrderProgressMeta(String(ord.status || ''));
      const matchesTab =
        selectedFilter === 'All Orders' ||
        (selectedFilter === 'To be shipped' && meta.label === 'CONFIRMED') ||
        (selectedFilter === 'Shipped' && (meta.label === 'SHIPPED' || meta.label === 'OUT FOR DELIVERY')) ||
        (selectedFilter === 'Delivered' && meta.label === 'DELIVERED') ||
        (selectedFilter === 'Cancelled' && meta.label === 'CANCELLED');
      if (!matchesTab) return false;
      if (!q) return true;
      const orderNum = String(ord.orderNumber || ord.id || '').toLowerCase();
      const rawItems = (ord.items || (ord as any).orderItems || (ord as any).products || []) as any[];
      const hasMatchingItem = rawItems.some((it) =>
        String(it.productName || it.name || it.title || it.product?.name || it.product?.title || '')
          .toLowerCase()
          .includes(q)
      );
      return orderNum.includes(q) || hasMatchingItem;
    });
  }, [orders, selectedFilter, searchQuery]);

  const buyAgainProducts = useMemo(() => {
    const seen = new Set<string>();
    const result: Array<{
      id: string;
      productId: string | number;
      name: string;
      image: string;
      price: number;
      lastPurchasedAt: string;
      rawItem: any;
    }> = [];
    for (const ord of orders) {
      const rawItems = (ord.items || (ord as any).orderItems || (ord as any).products || []) as any[];
      for (const item of rawItems) {
        const pid = String(item.productId || item.product?.id || item.id || '');
        const name = String(
          item.productName || item.name || item.title || item.product?.name || item.product?.title || ''
        ).trim();
        if (!name || seen.has(pid || name)) continue;
        seen.add(pid || name);
        const image = String(
          item.productImage ||
            item.imageUrl ||
            item.thumbnailUrl ||
            item.image ||
            item.product?.imageUrl ||
            item.product?.thumbnailUrl ||
            item.product?.images?.[0] ||
            ''
        );
        const price = Number(item.unitPrice ?? item.price ?? item.product?.price ?? 0);
        result.push({
          id: pid || name,
          productId: item.productId || item.product?.id || item.id || name,
          name,
          image,
          price,
          lastPurchasedAt: ord.createdAt || (ord as any).orderDate || '',
          rawItem: item,
        });
      }
    }
    return result;
  }, [orders]);

  useEffect(() => {
    if (!isAuthenticated && !hasToken) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    orderApi
      .getOrders()
      .then((data) => {
        setOrders(data);
        if (data.length > 0) {
          setSelectedOrder(data[0]);
        }
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
      });
  }, [isAuthenticated, hasToken]);

  const handleSelectOrder = async (order: Order) => {
    setSelectedOrder(order);
  };

  const handleShowDeliveryPin = async (order: Order) => {
    setIsPinLoading(true);
    try {
      const data = await orderApi.getDeliveryPin(order.id);
      setDeliveryPinData(data);
    } catch (err) {
      console.error(err);
      showToast('error', 'Could not fetch delivery PIN', 'Error');
    } finally {
      setIsPinLoading(false);
    }
  };

  const handleOpenInvoice = async (order: Order) => {
    try {
      let inv: TaxInvoice | null = null;
      try {
        inv = await invoiceApi.getInvoiceById(order.invoiceId || order.orderNumber);
      } catch (err) {
        try {
          const directInv = await orderApi.getOrderInvoice(order.id);
          if (directInv) {
            inv = mapBackendInvoice(directInv);
          }
        } catch {
          console.warn('Could not fetch remote invoice, building from order details:', err);
        }
      }

      if (!inv) {
        const orderNumDigits = order.orderNumber.replace(/\D/g, '');
        inv = mapBackendInvoice({
          id: order.id || order.orderNumber,
          orderId: order.id,
          orderNumber: order.orderNumber,
          invoiceNumber: order.invoiceNumber || `INV-2026-${orderNumDigits || order.id || '001'}`,
          invoiceDate: order.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0],
          sellerCompanyName: order.seller?.name || 'Authorized Material Distributor',
          sellerGstin: order.seller?.gstinMasked || (order.seller as any)?.gstin || '',
          buyerCompanyName: order.deliveryAddress?.companyName || user?.companyName || user?.name || 'Enterprise Buyer',
          buyerName: order.deliveryAddress?.contactName || order.deliveryAddress?.recipientName || user?.name || '',
          buyerGstin: order.deliveryAddress?.gstin || user?.gstin || '',
          billingAddress: order.billingAddress?.addressLine1 || order.deliveryAddress?.addressLine1 || '',
          shippingAddress: order.deliveryAddress?.addressLine1 || '',
          city: order.deliveryAddress?.city || '',
          state: order.deliveryAddress?.state || '',
          pincode: order.deliveryAddress?.pincode || '',
          items: order.items,
          subtotal: order.subtotal,
          taxableTotal: order.taxableAmount || order.subtotal,
          cgstTotal: order.cgst || (order.gstTotal ? order.gstTotal / 2 : 0),
          sgstTotal: order.sgst || (order.gstTotal ? order.gstTotal / 2 : 0),
          freightAmount: order.deliveryCharge || 0,
          grandTotal: order.grandTotal,
          paymentStatus: order.paymentStatus || 'PAID',
          paymentMethod: order.paymentMethod || 'RAZORPAY',
        });
      }

      setSelectedInvoice(inv);
      setIsInvoiceModalOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePayOrder = async (order: Order) => {
    setIsProcessingPayment(true);
    try {
      const paymentOrder = await paymentApi.createPaymentOrder({
        orderId: Number(order.id),
        purpose: 'ORDER_PAYMENT',
      });

      if (typeof window !== 'undefined' && (window as any).Razorpay) {
        const rzpOptions = {
          key: paymentOrder.keyId || paymentOrder.razorpayKeyId,
          amount: paymentOrder.amountInPaise,
          currency: paymentOrder.currency || 'INR',
          name: 'HINCHMART',
          description: paymentOrder.description || `Settlement for PO #${order.orderNumber}`,
          image: 'https://hinchmart.com/hinchmart-logo.png',
          order_id: paymentOrder.razorpayOrderId || paymentOrder.gatewayOrderId,
          prefill: {
            name: paymentOrder.customerName || user?.name || user?.fullName || 'Enterprise Buyer',
            email: paymentOrder.customerEmail || user?.email || '',
            contact: paymentOrder.customerPhone || user?.phone || '',
          },
          theme: { color: '#078B36' },
          handler: async (response: any) => {
            try {
              await paymentApi.verifyPayment({
                orderId: Number(order.id),
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              showToast('success', 'Razorpay payment verified! Order confirmed.', 'Payment Confirmed');
              const refreshed = await orderApi.getOrders();
              setOrders(refreshed);
              const updatedSelected = refreshed.find((o) => o.id === order.id);
              if (updatedSelected) setSelectedOrder(updatedSelected);
            } catch (verErr: any) {
              showToast('error', verErr?.message || 'Payment verification failed', 'Payment Error');
            }
          },
          modal: {
            ondismiss: () => {
              showToast('info', 'Payment window closed.', 'Payment Incomplete');
            },
          },
        };

        const rzp = new (window as any).Razorpay(rzpOptions);
        rzp.open();
      }
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to initialize payment gateway', 'Gateway Error');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleCancelOrder = async (order: Order) => {
    setCancelConfirmOrder(null);
    setIsCancelling(true);
    try {
      const res = await orderApi.cancelOrder(order.id, {
        location: 'Customer Portal',
        description: 'Pre-dispatch cancellation requested by buyer.',
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: 'CANCELLED' as any } : o))
      );
      if (selectedOrder?.id === order.id) {
        setSelectedOrder((prev) => (prev ? { ...prev, status: 'CANCELLED' as any } : null));
      }
      if (order.paymentStatus === 'PAID') {
        try {
          await paymentApi.refundOrderPayment(order.id);
          showToast('success', `Order #${res.orderNumber || order.orderNumber} cancelled. Refund credited to your wallet / bank account.`, 'Refund Processed');
        } catch {
          showToast('success', `Order #${res.orderNumber || order.orderNumber} cancelled. Refund request logged.`, 'Order Cancelled');
        }
      } else {
        showToast('success', `Order #${res.orderNumber || order.orderNumber} has been cancelled.`, 'Order Cancelled');
      }
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to cancel order.', 'Cancellation Error');
    } finally {
      setIsCancelling(false);
    }
  };

  const handleFetchMtc = async (order: Order) => {
    setIsMtcLoading(true);
    try {
      const mtc = await orderApi.getOrderMtc(order.id);
      setMtcModalData(mtc);
    } catch {
      showToast('info', 'Mill Test Certificate (MTC) is being generated by QC Lab.', 'MTC Processing');
    } finally {
      setIsMtcLoading(false);
    }
  };

  const handleFetchTracking = async (order: Order) => {
    setIsTrackingLoading(true);
    try {
      const data = await orderApi.getOrderTracking(order.id);
      setTrackingModalData(data);
    } catch (err: any) {
      console.warn('Backend tracking notice:', err);
      setTrackingModalData({
        orderId: order.id,
        orderNumber: order.orderNumber,
        currentStatus: order.status,
        carrierName: order.tracking?.partnerName || 'HinchMart Heavy Fleet Logistics',
        vehicleNumber: order.tracking?.vehicleNumber || 'TS 09 UA 8841 (Trailer 4028)',
        driverPhone: '+91 98480 22334',
        currentLocation: 'NH-44 Hyderabad Industrial Bypass Corridor',
        estimatedDelivery: order.expectedDelivery || order.estimatedDelivery || 'Within 24 Hours',
        timeline: order.tracking?.milestones || order.trackingTimeline || [
          { status: 'CONFIRMED', title: 'Order Confirmed', description: 'Transmitted to dispatch yard', timestamp: order.createdAt, isCompleted: true },
          { status: 'LOADED', title: 'Loaded & Weighed', description: 'Tare & gross weight recorded', timestamp: order.createdAt, isCompleted: true },
          { status: 'IN_TRANSIT', title: 'In Transit to Site', description: 'GPS tracking active', timestamp: order.createdAt, isCompleted: true },
          { status: 'OUT_FOR_DELIVERY', title: 'Out for Site Delivery', description: 'Approaching project gate', timestamp: order.createdAt, isCompleted: order.status === 'DELIVERED' },
          { status: 'DELIVERED', title: 'Delivered', description: 'Signed site delivery challan received', timestamp: order.createdAt, isCompleted: order.status === 'DELIVERED' },
        ],
      });
    } finally {
      setIsTrackingLoading(false);
    }
  };

  const handleReturnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnModalOrder) return;
    if (!returnDescription.trim()) {
      showToast('error', 'Please provide details of the material defect.', 'Description Required');
      return;
    }
    setIsSubmittingReturn(true);
    try {
      const res = await orderApi.returnOrder(returnModalOrder.id, {
        reason: returnReason,
        description: returnDescription.trim(),
      });
      showToast('success', `Return dispute #${res.disputeId || 'DSP-' + returnModalOrder.orderNumber} initiated. Logistics inspector assigned.`, 'Dispute Raised');
      setReturnModalOrder(null);
      setReturnDescription('');
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to submit return dispute', 'Error');
    } finally {
      setIsSubmittingReturn(false);
    }
  };

  const defaultSeller: Seller = {
    id: '1',
    name: 'Primary Manufacturer',
    isVerified: true,
    rating: 0,
    city: '',
    state: '',
    successfulOrders: 0,
    gstinMasked: '',
  };

  return (
    <div className="min-h-screen bg-[#F5F7F8] pb-20 md:pb-16">
      {/* Play Store Sticky Top Header Bar (Mobile, Tablet & Web) */}
      <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-30 safe-area-top shadow-2xs">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="w-9 h-9 -ml-1 rounded-full bg-[#F1F5F9] flex items-center justify-center text-[#1E293B] hover:bg-gray-200 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-extrabold text-[#0F172A] truncate">
              My Orders
            </h1>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!isNativePlatform() && (
              <a
                href="https://play.google.com/store/apps/details?id=com.hinch"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#ECFDF0] border border-[#BBF7D0] text-[#07852B] hover:bg-[#DCFCE7] text-[11px] font-bold transition-colors mr-1"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Play Store App</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
            <Link
              to="/invoices"
              aria-label="Tax Invoices"
              title="Tax Invoices"
              className="w-9 h-9 rounded-full bg-[#F1F5F9] flex items-center justify-center text-[#1E293B] hover:bg-gray-200"
            >
              <Receipt className="w-4.5 h-4.5" />
            </Link>
            <button
              type="button"
              onClick={() => setIsSearchOpen((v) => !v)}
              aria-label="Search Orders"
              className="w-9 h-9 rounded-full bg-[#F1F5F9] flex items-center justify-center text-[#1E293B] hover:bg-gray-200 cursor-pointer"
            >
              <Search className="w-4.5 h-4.5" />
            </button>
            <Link
              to="/cart"
              aria-label="My Cart"
              className="w-9 h-9 rounded-full bg-[#F1F5F9] flex items-center justify-center text-[#1E293B] hover:bg-gray-200 relative"
            >
              <ShoppingCart className="w-4.5 h-4.5" />
              {cart.items.length > 0 && (
                <span className="min-w-[16px] h-4 px-1 bg-[#078B01] text-white text-[9px] font-black rounded-full absolute -top-0.5 -right-0.5 flex items-center justify-center">
                  {cart.items.length}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Inline Order Search Bar */}
        {isSearchOpen && (
          <div className="bg-white border-t border-[#F1F5F9] px-3.5 sm:px-6 lg:px-8 py-2.5">
            <div className="max-w-7xl mx-auto flex items-center gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3 py-2">
              <Search className="w-4 h-4 text-[#64748B] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by order ID or product name..."
                className="w-full bg-transparent text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
                autoFocus
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Horizontal Filter Tabs (Matching OrderHistoryScreen) */}
        <div className="bg-white border-t border-[#F1F5F9]">
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {FILTER_TABS.map((tab) => {
              const isActive = selectedFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSelectedFilter(tab)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap transition-all cursor-pointer ${isActive
                    ? 'bg-[#078B01] border-[#078B01] text-white shadow-2xs'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                    }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-5">
        {!isAuthenticated && !hasToken ? (
          <div className="max-w-lg mx-auto bg-white rounded-2xl border border-[#E2E8F0] p-8 sm:p-10 text-center space-y-4 shadow-[0_2px_8px_rgba(16,44,80,0.04)]">
            <div className="w-16 h-16 rounded-full bg-[#ECFDF0] text-[#078B01] flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-black text-[#0F172A]">Sign in to view My Orders</h2>
            <p className="text-xs text-[#64748B] max-w-sm mx-auto leading-relaxed">
              Login with your mobile number to track live orders, dispatch progress, and GST invoices.
            </p>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-6 py-3 bg-[#078B01] hover:bg-[#067401] text-white rounded-xl text-xs font-extrabold tracking-wide shadow-sm cursor-pointer"
            >
              LOGIN / SIGNUP
            </button>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-[#E2E8F0] p-4 space-y-3 animate-pulse">
                <div className="h-4 bg-gray-100 rounded w-1/3" />
                <div className="flex gap-3">
                  <div className="w-16 h-16 bg-gray-100 rounded-xl shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 bg-gray-100 rounded w-3/4" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-2 bg-gray-100 rounded-full" />
              </div>
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="max-w-lg mx-auto bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center space-y-3.5 shadow-[0_2px_8px_rgba(16,44,80,0.04)]">
            <ShoppingBag className="w-14 h-14 text-[#94A3B8] mx-auto" />
            <h3 className="text-lg font-extrabold text-[#0F172A]">No orders found</h3>
            <p className="text-xs text-[#64748B] max-w-xs mx-auto">
              You haven&apos;t placed any orders matching this filter yet.
            </p>
            <Link
              to="/catalog"
              className="inline-block px-6 py-2.5 bg-[#078B01] hover:bg-[#067401] text-white rounded-xl text-xs font-extrabold shadow-xs"
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Buy Again Section */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-[#078B01]" />
                  <h2 className="text-base font-black text-[#102C50]">Buy Again</h2>
                </div>
                <Link
                  to="/catalog"
                  className="inline-flex items-center gap-0.5 text-xs font-bold text-[#078B01] hover:underline"
                >
                  <span>View All</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {buyAgainProducts.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 text-xs text-[#64748B]">
                  No previous products available to reorder yet.
                </div>
              ) : (
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                  {buyAgainProducts.map((item) => (
                    <div
                      key={item.id}
                      className="min-w-[260px] max-w-[280px] shrink-0 bg-white rounded-2xl border border-[#E2E8F0] p-3 shadow-[0_2px_6px_rgba(16,44,80,0.04)] flex items-center gap-3"
                    >
                      <div className="w-16 h-16 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center overflow-hidden shrink-0">
                        {item.image ? (
                          <OptimizedImage
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <Package className="w-6 h-6 text-[#078B01]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="text-xs font-bold text-[#0F172A] line-clamp-2 leading-snug">
                          {item.name}
                        </div>
                        {item.lastPurchasedAt && (
                          <div className="text-[10px] text-[#64748B] truncate">
                            Last purchased on {formatDate(item.lastPurchasedAt)}
                          </div>
                        )}
                        <div className="text-sm font-black text-[#0F172A]">
                          {formatINR(item.price)}
                        </div>
                        <button
                          type="button"
                          onClick={async (e) => {
                            e.stopPropagation();
                            try {
                              await addItem(
                                {
                                  id: item.productId,
                                  title: item.name,
                                  price: item.price,
                                  imageUrl: item.image,
                                } as any,
                                1
                              );
                              showToast('success', `${item.name} added to cart`);
                            } catch {
                              showToast('error', 'Could not add item to cart');
                            }
                          }}
                          className="w-full py-1.5 px-3 rounded-full bg-[#078B01] hover:bg-[#067401] text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>Buy Again</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Recent Orders Header */}
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-[#102C50]">Recent Orders</h2>
              <span className="text-xs font-semibold text-[#64748B]">
                {filteredOrders.length} {filteredOrders.length === 1 ? 'order' : 'orders'}
              </span>
            </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Column: Play Store Order Cards (6 cols) */}
            <div className="lg:col-span-6 space-y-3.5">
              {filteredOrders.map((ord) => {
                const isSelected = selectedOrder?.id === ord.id;
                const sellerName = ord.seller?.name || '';
                const meta = getOrderProgressMeta(String(ord.status || ''));

                return (
                  <div
                    key={ord.id}
                    onClick={() => handleSelectOrder(ord)}
                    className={`bg-white rounded-2xl border p-4 transition-all cursor-pointer space-y-3 shadow-[0_2px_6px_rgba(16,44,80,0.04)] ${isSelected
                      ? 'border-[#078B01] ring-1 ring-[#078B01]/20'
                      : 'border-[#E2E8F0] hover:border-gray-300'
                      }`}
                  >
                    {/* Card Top Row */}
                    <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#E2E8F0]">
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-sm font-extrabold text-[#0F172A] truncate">
                          Order {ord.orderNumber}
                        </div>
                        {sellerName && (
                          <div className="flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] truncate">
                            <Store className="w-3 h-3 shrink-0" />
                            <span className="truncate">{sellerName}</span>
                            {ord.invoiceNumber && (
                              <span className="text-[#94A3B8] font-normal">• Inv: {ord.invoiceNumber}</span>
                            )}
                          </div>
                        )}
                        <div className="text-[11px] text-[#64748B]">
                          Placed on {formatDate(ord.createdAt)} • {ord.items.length || 1} Item{(ord.items.length || 1) > 1 ? 's' : ''}
                        </div>
                      </div>

                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide shrink-0 ${meta.badgeBg}`}>
                        {meta.label}
                      </span>
                    </div>

                    {/* Order Items List */}
                    <div className="space-y-2.5">
                      {(ord.items.length > 0 ? ord.items : [null]).map((item: any, idx: number) => {
                        const itemTitle =
                          item?.productTitle || item?.productName || item?.title || `Order #${ord.orderNumber}`;
                        const imgUrl = item?.imageUrl || '';
                        const unitPrice = Number(item?.unitPrice ?? item?.price ?? 0);
                        const qty = Number(item?.quantity || 1);
                        const itemSubtotal = Number(item?.total ?? unitPrice * qty);

                        return (
                          <div key={item?.id || idx} className="flex items-start gap-3">
                            <div className="w-[88px] h-[88px] rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-1.5 flex items-center justify-center shrink-0 overflow-hidden">
                              <OptimizedImage
                                src={imgUrl}
                                alt={itemTitle}
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="text-xs sm:text-sm font-bold text-[#0F172A] leading-snug break-words">
                                {itemTitle}
                              </div>
                              {(item?.sku || item?.category || item?.hsnCode) && (
                                <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-[10px] text-[#64748B]">
                                  {item?.sku && <span>SKU: {item.sku}</span>}
                                  {item?.category && <span>{item.category}</span>}
                                  {item?.hsnCode && <span>HSN: {item.hsnCode}</span>}
                                </div>
                              )}
                              <div className="text-[11px] text-[#64748B]">
                                {item
                                  ? `Qty: ${qty} ${item.unit || 'Piece'}${unitPrice > 0 ? ` × ${formatINR(unitPrice)}` : ''}`
                                  : 'Wholesale Material'}
                              </div>
                              {item && itemSubtotal > 0 && (
                                <div className="text-xs font-extrabold text-[#0038A8]">
                                  Subtotal: {formatINR(itemSubtotal)}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      <div className="pt-1 text-sm font-black text-[#0038A8]">
                        Order Total: {formatINR(ord.grandTotal)}
                      </div>
                    </div>

                    {/* Delivery Status & Progress Bar Track (Matching OrderHistoryScreen) */}
                    <div className="bg-[#F8FAFC] rounded-xl p-3 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
                        <Clock className="w-3.5 h-3.5 shrink-0" style={{ color: meta.barColor }} />
                        <span>{meta.text}</span>
                      </div>
                      {meta.label !== 'CANCELLED' && (
                        <div className="h-1.5 rounded-full bg-gray-200 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${meta.progress}%`,
                              backgroundColor: meta.barColor,
                            }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Card Bottom Actions Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenInvoice(ord);
                          }}
                          className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-gray-50 text-xs font-bold text-[#0F172A] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Receipt className="w-3.5 h-3.5 text-[#078B01]" />
                          <span>Invoice</span>
                        </button>

                        {meta.label !== 'DELIVERED' && meta.label !== 'CANCELLED' && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCancelConfirmOrder(ord);
                            }}
                            disabled={isCancelling}
                            className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-rose-50 text-xs font-bold text-[#64748B] hover:text-rose-600 cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectOrder(ord);
                          handleFetchTracking(ord);
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-[#078B01] hover:bg-[#067401] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span>Track Shipment</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Column: Consignment Details, Dispatch Actions & Items (6 cols) */}
            <div className="lg:col-span-6 space-y-5 lg:sticky lg:top-28">
              {selectedOrder && (
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 shadow-[0_2px_8px_rgba(16,44,80,0.04)] space-y-5">
                  {/* Header Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-industrial-200">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-black text-industrial-950">
                          PO #{selectedOrder.orderNumber}
                        </h2>
                        <span className="text-xs bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-200">
                          {selectedOrder.status}
                        </span>
                      </div>
                      <div className="text-xs text-industrial-500 mt-0.5">
                        Placed on {formatDateTime(selectedOrder.createdAt)} � Payment:{' '}
                        <strong className="text-emerald-700 font-semibold">{selectedOrder.paymentStatus}</strong>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {selectedOrder.paymentStatus !== 'PAID' && selectedOrder.status !== ('CANCELLED' as any) && (
                        <button
                          type="button"
                          onClick={() => handlePayOrder(selectedOrder)}
                          disabled={isProcessingPayment}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                          title="Complete Razorpay Payment"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>{isProcessingPayment ? 'Processing...' : 'Pay Now'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleFetchTracking(selectedOrder)}
                        disabled={isTrackingLoading}
                        className="px-3.5 py-2 bg-industrial-900 hover:bg-industrial-800 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                        title="Real-Time Fleet & Dispatch Tracking"
                      >
                        <Truck className="w-3.5 h-3.5 text-brand-400" />
                        <span>{isTrackingLoading ? 'Tracking...' : 'Live Track'}</span>
                      </button>
                      {['IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(String(selectedOrder.status).toUpperCase()) && (
                        <button
                          type="button"
                          onClick={() => handleShowDeliveryPin(selectedOrder)}
                          disabled={isPinLoading}
                          className="px-3.5 py-2 bg-[#1a2b4a] hover:bg-[#243b66] text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                          title="View 4-digit Delivery Handover PIN"
                        >
                          <span>🔑 {isPinLoading ? 'Loading PIN...' : 'Delivery PIN'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenInvoice(selectedOrder)}
                        className="px-3.5 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Invoice</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFetchMtc(selectedOrder)}
                        disabled={isMtcLoading}
                        className="px-3.5 py-2 bg-industrial-800 hover:bg-industrial-700 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                        title="Mill Test Certificate"
                      >
                        <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
                        <span>MTC Cert</span>
                      </button>
                      {(selectedOrder.status === 'DELIVERED' || selectedOrder.status === 'Delivered') && (
                        <button
                          type="button"
                          onClick={() => setReturnModalOrder(selectedOrder)}
                          className="px-3.5 py-2 border border-amber-300 text-amber-800 hover:bg-amber-50 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                          title="Return Material / Quality Dispute"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
                          <span>Return / Dispute</span>
                        </button>
                      )}
                      {selectedOrder.status !== 'DELIVERED' && selectedOrder.status !== 'Delivered' && selectedOrder.status !== ('CANCELLED' as any) && (
                        <button
                          type="button"
                          onClick={() => setCancelConfirmOrder(selectedOrder)}
                          disabled={isCancelling}
                          className="px-3.5 py-2 border border-red-300 text-red-700 hover:bg-red-50 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                          title="Cancel Order"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                      )}
                      <Link
                        to={`/support?orderId=${selectedOrder.id}`}
                        className="px-3.5 py-2 border border-brand-200 text-brand-700 hover:bg-brand-50 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                        title="Raise Support Ticket for this Order"
                      >
                        <LifeBuoy className="w-3.5 h-3.5 text-brand-600" />
                        <span>Help / Ticket</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          openChatWithSeller(
                            selectedOrder.seller || defaultSeller,
                            'Order Discussion',
                            `Inquiry regarding PO #${selectedOrder.orderNumber}`,
                            selectedOrder.id
                          )
                        }
                        className="p-2 border border-industrial-300 hover:bg-industrial-50 rounded-xl text-industrial-700 cursor-pointer"
                        title="Chat with Supplier"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Tracking Timeline */}
                  <div className="space-y-3">
                    <h3 className="font-bold text-xs text-industrial-800 uppercase tracking-wider flex items-center gap-2">
                      <Truck className="w-4 h-4 text-brand-600" />
                      <span>Consignment Transit Status</span>
                    </h3>

                    <div className="p-4 bg-industrial-50 rounded-2xl border border-industrial-200 space-y-4">
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-industrial-600 pb-2 border-b border-industrial-200">
                        <div>
                          Fleet Carrier: <strong className="text-industrial-900">{selectedOrder.tracking?.partnerName || 'Heavy Transport Carrier'}</strong>
                        </div>
                        <div>
                          Consignment LR: <strong className="font-mono text-industrial-900">{selectedOrder.tracking?.consignmentNumber || selectedOrder.ewayBillNumber || selectedOrder.orderNumber}</strong>
                        </div>
                        <div>
                          Vehicle No: <strong className="text-industrial-900">{selectedOrder.tracking?.vehicleNumber || 'TS 09 UA 8841'}</strong>
                        </div>
                        <div>
                          Expected Delivery: <strong className="text-emerald-700">{formatDate(selectedOrder.expectedDelivery || selectedOrder.estimatedDelivery || selectedOrder.createdAt)}</strong>
                        </div>
                      </div>

                      {/* Stepper Timeline */}
                      <div className="space-y-4 pt-1">
                        {(selectedOrder.tracking?.milestones || selectedOrder.trackingTimeline || [
                          { title: 'Order Confirmed', description: 'Transmitted to mill depot', timestamp: selectedOrder.createdAt, isCompleted: true },
                          { title: 'Vehicle Loaded & Weighed', description: 'Weighbridge slip & MTC verified', timestamp: selectedOrder.createdAt, isCompleted: true },
                          { title: 'In Transit to Site', description: 'En-route to destination site gate', timestamp: selectedOrder.createdAt, isCompleted: true },
                        ]).map((milestone: any, mIdx: number) => (
                          <div key={mIdx} className="flex items-start gap-3 relative">
                            <div className="relative z-10 flex flex-col items-center">
                              <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-emerald-600 text-white">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </div>
                            </div>

                            <div className="flex-1 min-w-0 text-xs">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-industrial-900">{milestone.title}</span>
                                <span className="text-[10px] text-industrial-400">
                                  {milestone.timestamp ? formatDate(milestone.timestamp) : 'Recent'}
                                </span>
                              </div>
                              <p className="text-industrial-500 text-[11px] mt-0.5">{milestone.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Items in Order */}
                  <div className="space-y-3">
                    <h3 className="font-bold text-xs text-industrial-800 uppercase tracking-wider">
                      Materials in this PO ({selectedOrder.items.length})
                    </h3>

                    <div className="divide-y divide-industrial-100 border border-industrial-200 rounded-2xl overflow-hidden bg-white">
                      {selectedOrder.items.map((it) => (
                        <div key={it.id || it.productId} className="p-3.5 flex items-center justify-between text-xs">
                          <div>
                            <div className="font-bold text-industrial-900">{it.productTitle || it.title || it.productName}</div>
                            <div className="text-[11px] text-industrial-500">
                              Qty: <strong className="text-industrial-800">{it.quantity} {it.unit}</strong> @ {formatINR(it.unitPrice)}/{it.unit}
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="font-mono font-bold text-industrial-950">
                              {formatINR(it.totalPrice || it.total || (it.unitPrice * it.quantity))}
                            </div>
                            <button
                              type="button"
                              onClick={() => setReviewModalItem(it)}
                              className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer shadow-xs"
                              title="Write Verified Review for this Material"
                            >
                              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                              <span>Review</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          </div>
        )}

        {/* Tax Invoice Modal */}
        {selectedInvoice && (
          <TaxInvoiceModal
            isOpen={isInvoiceModalOpen}
            invoice={selectedInvoice}
            onClose={() => setIsInvoiceModalOpen(false)}
          />
        )}

        {/* MTC Modal */}
        {mtcModalData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-industrial-200">
              <div className="flex items-center justify-between pb-4 border-b border-industrial-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                    <FileCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-black text-lg text-industrial-950">Mill Test Certificate (MTC)</h3>
                    <p className="text-xs text-industrial-500 font-mono">Cert #{mtcModalData.certificateNumber}</p>
                  </div>
                </div>
                <button
                  onClick={() => setMtcModalData(null)}
                  className="p-2 rounded-xl text-industrial-400 hover:bg-industrial-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3 p-4 bg-industrial-50 rounded-2xl border border-industrial-200">
                  <div>Material: <strong className="text-industrial-950 block">{mtcModalData.productName}</strong></div>
                  <div>Grade: <strong className="text-industrial-950 block">{mtcModalData.grade}</strong></div>
                  <div>Heat No: <strong className="font-mono text-industrial-950 block">{mtcModalData.heatNumber}</strong></div>
                  <div>Batch No: <strong className="font-mono text-industrial-950 block">{mtcModalData.batchNumber}</strong></div>
                  <div className="col-span-2">NABL Agency: <strong className="text-industrial-950 block">{mtcModalData.inspectionAgency}</strong></div>
                </div>

                {mtcModalData.chemicalAnalysis && (
                  <div className="space-y-2">
                    <h4 className="font-bold text-industrial-900">Chemical Composition Analysis</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {Object.entries(mtcModalData.chemicalAnalysis).map(([k, v]) => (
                        <div key={k} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-[10px] text-slate-500 block">{k}</span>
                          <span className="font-mono font-bold text-slate-900">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {mtcModalData.mechanicalProperties && (
                  <div className="space-y-2">
                    <h4 className="font-bold text-industrial-900">Mechanical & Tensile Properties</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {Object.entries(mtcModalData.mechanicalProperties).map(([k, v]) => (
                        <div key={k} className="p-2.5 rounded-xl bg-emerald-50/50 border border-emerald-200">
                          <span className="text-[10px] text-emerald-800 block">{k}</span>
                          <span className="font-mono font-bold text-emerald-950">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setMtcModalData(null)}
                  className="px-6 py-2.5 bg-industrial-900 text-white font-bold rounded-xl text-xs hover:bg-industrial-800 cursor-pointer"
                >
                  Close Certificate
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Verified Product Review Modal */}
        {reviewModalItem && selectedOrder && (
          <ReviewModal
            isOpen={Boolean(reviewModalItem)}
            order={selectedOrder}
            item={reviewModalItem}
            onClose={() => setReviewModalItem(null)}
            onSuccess={() => setReviewModalItem(null)}
          />
        )}

        {/* Live GPS Fleet Tracking Modal */}
        {trackingModalData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
            <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-industrial-200">
              <div className="flex items-center justify-between pb-4 border-b border-industrial-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center">
                    <Truck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-black text-lg text-industrial-950">Fleet Transit & GPS Tracking</h3>
                    <p className="text-xs text-industrial-500 font-mono">PO #{trackingModalData.orderNumber}</p>
                  </div>
                </div>
                <button
                  onClick={() => setTrackingModalData(null)}
                  className="p-2 rounded-xl text-industrial-400 hover:bg-industrial-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Carrier Fleet Data */}
              <div className="p-4 rounded-2xl bg-industrial-50 border border-industrial-200 space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-[10px] text-industrial-500 uppercase font-bold block">Logistics Partner</span>
                    <span className="font-bold text-industrial-900">{trackingModalData.carrierName || 'HinchMart Heavy Fleet'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-industrial-500 uppercase font-bold block">Trailer / Vehicle No</span>
                    <span className="font-mono font-bold text-industrial-900">{trackingModalData.vehicleNumber || 'TS 09 UA 8841'}</span>
                    {trackingModalData.vehicleCategory && (
                      <span className="text-[10px] text-industrial-500 block mt-0.5">
                        Type: {String(trackingModalData.vehicleCategory).replace(/_/g, ' ')}
                      </span>
                    )}
                  </div>
                  {trackingModalData.driverName && (
                    <div>
                      <span className="text-[10px] text-industrial-500 uppercase font-bold block">Driver Name</span>
                      <span className="font-bold text-industrial-900">{trackingModalData.driverName}</span>
                    </div>
                  )}
                  {trackingModalData.driverPhone && (
                    <div>
                      <span className="text-[10px] text-industrial-500 uppercase font-bold block">Fleet Driver Contact</span>
                      <a
                        href={`tel:${trackingModalData.driverPhone}`}
                        className="font-bold text-brand-600 hover:underline flex items-center gap-1 mt-0.5"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {trackingModalData.driverPhone}
                      </a>
                    </div>
                  )}
                  {trackingModalData.currentLocation && (
                    <div>
                      <span className="text-[10px] text-industrial-500 uppercase font-bold block">Current GPS Hub</span>
                      <span className="font-bold text-emerald-800 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        {trackingModalData.currentLocation}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Step Milestones */}
              <div className="space-y-3">
                <h4 className="font-bold text-xs text-industrial-800 uppercase tracking-wider">
                  Consignment Milestones
                </h4>
                <div className="space-y-4 max-h-60 overflow-y-auto pr-1">
                  {(trackingModalData.timeline || []).map((step, sIdx) => (
                    <div key={sIdx} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 bg-emerald-600 text-white mt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between text-xs font-bold text-industrial-900">
                          <span>{step.title}</span>
                          <span className="text-[10px] font-normal text-industrial-400">
                            {step.timestamp ? formatDate(step.timestamp) : ''}
                          </span>
                        </div>
                        <p className="text-[11px] text-industrial-500 mt-0.5">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-industrial-100">
                <button
                  onClick={() => setTrackingModalData(null)}
                  className="px-6 py-2.5 bg-industrial-900 text-white font-bold rounded-xl text-xs hover:bg-industrial-800 cursor-pointer"
                >
                  Close Tracking
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delivery PIN Modal � Uber/Rapido style 4-digit handover PIN */}
        {deliveryPinData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#b8cce0] text-center space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-2xl bg-[#e8f5e9] text-brand-600 flex items-center justify-center">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-black text-base text-[#1a2b4a]">Delivery PIN</h3>
                    <p className="text-[10px] text-[#3a6a8a] font-mono">PO #{deliveryPinData.orderNumber}</p>
                  </div>
                </div>
                <button onClick={() => setDeliveryPinData(null)} className="p-2 rounded-xl text-[#5a8aaa] hover:bg-[#f0f4f8] cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 rounded-2xl bg-[#1a2b4a] text-center space-y-2">
                <div className="text-[11px] font-bold text-[#8aaec8] uppercase tracking-widest">Your 4-Digit Site PIN</div>
                <div className="flex items-center justify-center gap-3">
                  {deliveryPinData.deliveryPin.split('').map((digit, i) => (
                    <div key={i} className="w-14 h-16 rounded-xl bg-white/10 border-2 border-brand-500 flex items-center justify-center">
                      <span className="text-3xl font-black text-white font-mono">{digit}</span>
                    </div>
                  ))}
                </div>
                <div className="text-[10px] text-[#8aaec8] mt-1">Valid until goods are handed over</div>
              </div>

              <div className="p-3 rounded-xl bg-[#e8f5e9] border border-[#a5d6a7] text-[11px] text-[#1b5e20] text-left space-y-1">
                <p className="font-bold">?? How to use:</p>
                <p>{deliveryPinData.instructions || 'Show this PIN to the HinchExpress driver only after inspecting materials at your site. The driver will enter this PIN to complete delivery.'}</p>
              </div>

              <button
                onClick={() => setDeliveryPinData(null)}
                className="w-full py-3 bg-[#1a2b4a] hover:bg-[#2a4f6e] text-white rounded-xl font-bold text-sm transition-all cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
        {/* Return / Quality Dispute Modal */}
        {returnModalOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-industrial-200">
              <div className="flex items-center justify-between pb-4 border-b border-industrial-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-black text-lg text-industrial-950">Raise Material Return / Dispute</h3>
                    <p className="text-xs text-industrial-500 font-mono">PO #{returnModalOrder.orderNumber}</p>
                  </div>
                </div>
                <button
                  onClick={() => setReturnModalOrder(null)}
                  className="p-2 rounded-xl text-industrial-400 hover:bg-industrial-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleReturnSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-industrial-800 mb-1">
                    Dispute Category / Reason
                  </label>
                  <select
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                    className="w-full p-3 rounded-xl border border-industrial-300 text-xs font-semibold text-industrial-900 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
                  >
                    <option value="Material Quality / Specification Deviation">Material Quality / Specification Deviation</option>
                    <option value="Transit Damage / Deformed Sections">Transit Damage / Deformed Sections</option>
                    <option value="Grade Mismatch vs Mill Test Certificate">Grade Mismatch vs Mill Test Certificate</option>
                    <option value="Quantity / Weight Shortfall vs Weighbridge Slip">Quantity / Weight Shortfall vs Weighbridge Slip</option>
                    <option value="Packaging / Rust Contamination">Packaging / Rust Contamination</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-industrial-800 mb-1">
                    Detailed Notes & Defect Specifications
                  </label>
                  <textarea
                    rows={4}
                    value={returnDescription}
                    onChange={(e) => setReturnDescription(e.target.value)}
                    placeholder="Detail the exact deviation found during site unloading (e.g., heat mark numbers, surface condition, dimension check)..."
                    className="w-full p-3 rounded-xl border border-industrial-300 text-xs text-industrial-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    required
                  />
                </div>

                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900 space-y-1">
                  <p className="font-bold">Inspection Policy Notice:</p>
                  <p>
                    Returns are verified against laboratory physical/chemical test samples. Our quality inspector will contact the project site supervisor within 4 business hours.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-industrial-100">
                  <button
                    type="button"
                    onClick={() => setReturnModalOrder(null)}
                    className="px-5 py-2.5 rounded-xl border border-industrial-300 text-xs font-bold text-industrial-700 hover:bg-industrial-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingReturn}
                    className="px-6 py-2.5 bg-[#d9232d] hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {isSubmittingReturn ? 'Submitting Dispute...' : 'Submit Return Dispute'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* Play Store Cancel Order Confirmation Modal */}
        {cancelConfirmOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
            <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#E2E8F0] text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-rose-50 text-[#EF4444] mx-auto flex items-center justify-center">
                <XCircle className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-black text-[#0F172A]">Cancel Order?</h3>
                <p className="text-xs text-[#64748B]">
                  Are you sure you want to cancel order {cancelConfirmOrder.orderNumber}? This action cannot be reversed.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setCancelConfirmOrder(null)}
                  className="py-2.5 px-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-bold text-[#0F172A] hover:bg-gray-100 cursor-pointer"
                >
                  Keep Order
                </button>
                <button
                  type="button"
                  onClick={() => handleCancelOrder(cancelConfirmOrder)}
                  disabled={isCancelling}
                  className="py-2.5 px-4 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {isCancelling ? 'Cancelling...' : 'Yes, Cancel'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Fixed 5-item Bottom Navigation */}
      <nav
        aria-label="Bottom Navigation"
        className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#E2E8F0] safe-area-bottom"
      >
        <div className="max-w-7xl mx-auto px-2 py-2 grid grid-cols-5 items-center text-center">
          <Link to="/" className="flex flex-col items-center gap-0.5 text-[#64748B] hover:text-[#0F172A]">
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-semibold">Home</span>
          </Link>
          <Link to="/account" className="flex flex-col items-center gap-0.5 text-[#078B01]">
            <User className="w-5 h-5" />
            <span className="text-[10px] font-bold">Account</span>
          </Link>
          <Link to="/account" className="flex flex-col items-center gap-0.5 text-[#64748B] hover:text-[#0F172A]">
            <Wallet className="w-5 h-5" />
            <span className="text-[10px] font-semibold">Wallet</span>
          </Link>
          <Link to="/cart" className="flex flex-col items-center gap-0.5 text-[#64748B] hover:text-[#0F172A] relative">
            <ShoppingCart className="w-5 h-5" />
            <span className="text-[10px] font-semibold">Cart</span>
          </Link>
          <Link to="/categories" className="flex flex-col items-center gap-0.5 text-[#64748B] hover:text-[#0F172A]">
            <Menu className="w-5 h-5" />
            <span className="text-[10px] font-semibold">Browse</span>
          </Link>
        </div>
      </nav>
    </div>
  );
};
