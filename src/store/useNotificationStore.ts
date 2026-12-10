import { create } from 'zustand';
import { notificationApi, type NotificationResponse } from '../api/notificationApi';
import { useToastStore } from './useToastStore';

interface NotificationState {
  notifications: NotificationResponse[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  page: number;
  hasMore: boolean;

  wsStatus: 'disconnected' | 'connecting' | 'connected' | 'reconnecting' | 'error';
  subscriptionStatus: 'unsubscribed' | 'subscribed';
  lastConnectedAt: string | null;
  lastNotificationAt: string | null;
  lastRestStatus: string | null;
  lastWsError: string | null;

  setDiagnostics: (patch: Partial<Pick<NotificationState, 'wsStatus' | 'subscriptionStatus' | 'lastConnectedAt' | 'lastNotificationAt' | 'lastRestStatus' | 'lastWsError'>>) => void;
  fetchNotifications: (page?: number, append?: boolean) => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  addIncomingNotification: (notification: NotificationResponse, showToastNotification?: boolean) => void;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  clearNotifications: () => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,
  page: 0,
  hasMore: false,

  wsStatus: 'disconnected',
  subscriptionStatus: 'unsubscribed',
  lastConnectedAt: null,
  lastNotificationAt: null,
  lastRestStatus: null,
  lastWsError: null,

  setDiagnostics: (patch) => set(patch),

  fetchNotifications: async (page = 0, append = false) => {
    set({ isLoading: true, error: null });
    try {
      const res = await notificationApi.getNotifications(page, 20);
      console.info('[NotificationREST] GET /notifications -> 200, count:', res.content.length);
      set((state) => {
        const merged = append ? [...state.notifications, ...res.content] : res.content;
        const deduped = Array.from(new Map(merged.map((n) => [n.id, n])).values());
        return {
          notifications: deduped,
          page: res.number,
          hasMore: !res.last,
          isLoading: false,
          lastRestStatus: 'GET /notifications -> 200',
        };
      });
    } catch (err: any) {
      const status = err?.response?.status || 'ERR';
      console.warn('[NotificationREST] GET /notifications ->', status);
      set({
        isLoading: false,
        error: err?.message || 'Failed to load notifications.',
        lastRestStatus: `GET /notifications -> ${status}`,
      });
    }
  },

  fetchUnreadCount: async () => {
    try {
      const count = await notificationApi.getUnreadCount();
      console.info('[NotificationREST] GET /notifications/unread-count -> 200, unreadCount:', count);
      set({ unreadCount: count, lastRestStatus: `GET /unread-count -> 200 (${count})` });
    } catch (err: any) {
      const status = err?.response?.status || 'ERR';
      console.warn('[NotificationREST] GET /notifications/unread-count ->', status);
      set({ lastRestStatus: `GET /unread-count -> ${status}` });
    }
  },

  addIncomingNotification: (notification, showToastNotification = true) => {
    if (!notification?.id) return;
    console.info('[NotificationWS] Incoming notification id:', notification.id, 'type:', notification.type);
    const exists = get().notifications.some((n) => n.id === notification.id);
    if (exists) return;

    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadCount: notification.read ? state.unreadCount : state.unreadCount + 1,
      lastNotificationAt: new Date().toISOString(),
    }));

    if (showToastNotification && !notification.delivered) {
      useToastStore.getState().showToast('info', notification.message, notification.title);
    }
  },

  markAsRead: async (id: string) => {
    const target = get().notifications.find((n) => n.id === id);
    if (!target || target.read) return;

    const updated = await notificationApi.markAsRead(id);
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id
          ? {
              ...n,
              read: updated?.read ?? true,
              readAt: updated?.readAt ?? new Date().toISOString(),
            }
          : n
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    }));
  },

  markAllAsRead: async () => {
    await notificationApi.markAllAsRead();
    const now = new Date().toISOString();
    set((state) => ({
      notifications: state.notifications.map((n) => ({
        ...n,
        read: true,
        readAt: n.readAt || now,
      })),
      unreadCount: 0,
    }));
  },

  clearNotifications: () => {
    set({
      notifications: [],
      unreadCount: 0,
      isLoading: false,
      error: null,
      page: 0,
      hasMore: false,
    });
  },
}));
