import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { useNotificationStore } from '../store/useNotificationStore';
import { useAuthStore } from '../store/useAuthStore';
import type { NotificationResponse } from '../api/notificationApi';

function getNotificationMeta(type: string) {
  switch (type) {
    case 'ORDER_PLACED':
      return { icon: Package, color: 'text-[#078B36] bg-emerald-50 border-emerald-200' };
    case 'ORDER_CONFIRMED':
      return { icon: CheckCircle2, color: 'text-[#078B36] bg-emerald-50 border-emerald-200' };
    case 'ORDER_SHIPPED':
      return { icon: Truck, color: 'text-blue-600 bg-blue-50 border-blue-200' };
    case 'ORDER_DELIVERED':
      return { icon: CheckCircle2, color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    case 'ORDER_CANCELLED':
      return { icon: XCircle, color: 'text-red-600 bg-red-50 border-red-200' };
    case 'PAYMENT_FAILED':
      return { icon: AlertTriangle, color: 'text-amber-600 bg-amber-50 border-amber-200' };
    default:
      return { icon: Bell, color: 'text-[#1a2b4a] bg-slate-100 border-slate-200' };
  }
}

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const {
    notifications,
    unreadCount,
    isLoading,
    error,
    page,
    hasMore,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
  } = useNotificationStore();

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications(0, false);
      fetchUnreadCount();
    }
  }, [isAuthenticated, fetchNotifications, fetchUnreadCount]);

  const handleNotificationClick = async (item: NotificationResponse) => {
    if (!item.read) {
      await markAsRead(item.id);
    }

    switch (item.type) {
      case 'ORDER_PLACED':
      case 'ORDER_CONFIRMED':
      case 'ORDER_SHIPPED':
      case 'ORDER_DELIVERED':
      case 'ORDER_CANCELLED':
      case 'PAYMENT_FAILED':
        navigate('/orders');
        break;
      default:
        break;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-4 sm:py-6 px-4 sm:px-6 pb-24 overflow-x-hidden">
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Header Summary Card */}
        <div className="bg-white rounded-[20px] border border-[#E2E8F0] p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 text-[#078B36] flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold text-[#1a2b4a] tracking-tight">
                  Notifications
                </h1>
                {unreadCount > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#078B36] text-white text-[11px] font-bold">
                    {unreadCount} unread
                  </span>
                )}
              </div>
              <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
                Stay updated on your orders, payments and account activity.
              </p>
            </div>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => markAllAsRead()}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#078B36] hover:bg-[#066F24] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-colors"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Mark All as Read</span>
            </button>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-[18px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-red-700">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => fetchNotifications(0, false)}
              className="px-3.5 py-2 rounded-lg bg-red-600 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {isLoading && notifications.length === 0 ? (
          <div className="bg-white rounded-[18px] border border-[#E2E8F0] p-8 text-center text-xs text-[#64748B]">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="bg-white rounded-[20px] border border-[#E2E8F0] p-10 text-center space-y-2.5">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-[#94A3B8] flex items-center justify-center mx-auto">
              <Bell className="w-6 h-6" />
            </div>
            <div className="text-sm font-bold text-[#1a2b4a]">No notifications yet</div>
            <p className="text-xs text-[#64748B] max-w-xs mx-auto leading-relaxed">
              Order confirmations, shipping updates, and alerts will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((item) => {
              const meta = getNotificationMeta(item.type);
              const Icon = meta.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNotificationClick(item)}
                  className={`w-full text-left p-4 rounded-[18px] border transition-all flex items-start gap-3.5 cursor-pointer ${
                    item.read
                      ? 'bg-white border-[#E2E8F0] hover:border-slate-300'
                      : 'bg-emerald-50/50 border-emerald-200 ring-1 ring-emerald-500/10'
                  }`}
                >
                  <div
                    className={`w-[52px] h-[52px] rounded-2xl border flex items-center justify-center shrink-0 ${meta.color}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold text-[#1a2b4a] leading-snug break-words">
                        {item.title}
                      </span>
                      {!item.read && (
                        <span
                          className="w-2.5 h-2.5 rounded-full bg-[#078B36] shrink-0 mt-1"
                          aria-label="Unread"
                        />
                      )}
                    </div>
                    <p className="text-xs text-[#475569] mt-1 leading-relaxed break-words">
                      {item.message}
                    </p>
                    <div className="text-[11px] text-[#94A3B8] mt-2">
                      {new Date(item.createdAt).toLocaleString()}
                    </div>
                  </div>
                </button>
              );
            })}

            {hasMore && (
              <button
                type="button"
                disabled={isLoading}
                onClick={() => fetchNotifications(page + 1, true)}
                className="w-full py-3 rounded-xl border border-[#CBD5E1] bg-white hover:bg-gray-50 text-xs font-bold text-[#1a2b4a] cursor-pointer disabled:opacity-50"
              >
                {isLoading ? 'Loading...' : 'Load More'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
