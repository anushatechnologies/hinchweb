import { apiClient } from '../services/apiClient';

export type NotificationType =
  | 'ORDER_PLACED'
  | 'ORDER_CONFIRMED'
  | 'ORDER_SHIPPED'
  | 'ORDER_DELIVERED'
  | 'ORDER_CANCELLED'
  | 'PAYMENT_FAILED'
  | 'GENERAL'
  | string;

export interface NotificationResponse {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  referenceId?: string | number | null;
  delivered?: boolean;
  deliveredAt?: string | null;
  read: boolean;
  readAt?: string | null;
  createdAt: string;
}

export interface NotificationPage {
  content: NotificationResponse[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  last: boolean;
}

export function normalizeNotification(n: any): NotificationResponse {
  return {
    id: String(n?.id ?? ''),
    title: String(n?.title ?? 'Notification'),
    message: String(n?.message ?? ''),
    type: String(n?.type ?? 'GENERAL'),
    referenceId: n?.referenceId ?? null,
    delivered: Boolean(n?.delivered),
    deliveredAt: n?.deliveredAt ?? null,
    read: Boolean(n?.read ?? n?.isRead),
    readAt: n?.readAt ?? null,
    createdAt: n?.createdAt || new Date().toISOString(),
  };
}

export const notificationApi = {
  async getNotifications(page = 0, size = 20): Promise<NotificationPage> {
    const res = await apiClient.get('/notifications', { params: { page, size } });
    const payload = res.data?.data ?? res.data;

    if (payload && Array.isArray(payload.content)) {
      return {
        content: payload.content.map(normalizeNotification),
        totalElements: Number(payload.totalElements ?? payload.content.length),
        totalPages: Number(payload.totalPages ?? 1),
        number: Number(payload.number ?? page),
        size: Number(payload.size ?? size),
        last: Boolean(payload.last ?? true),
      };
    }

    const list = Array.isArray(payload) ? payload.map(normalizeNotification) : [];
    return {
      content: list,
      totalElements: list.length,
      totalPages: 1,
      number: page,
      size,
      last: true,
    };
  },

  async getUnreadCount(): Promise<number> {
    const res = await apiClient.get('/notifications/unread-count');
    const payload = res.data?.data ?? res.data;
    return Number(payload?.unreadCount ?? 0);
  },

  async markAsRead(id: string): Promise<Partial<NotificationResponse> | null> {
    try {
      const res = await apiClient.put(`/notifications/${id}/read`);
      const payload = res.data?.data ?? res.data;
      return payload ? normalizeNotification(payload) : { read: true, readAt: new Date().toISOString() };
    } catch (err: any) {
      if (err?.response?.status === 404) {
        return null;
      }
      throw err;
    }
  },

  async markAllAsRead(): Promise<number> {
    const res = await apiClient.put('/notifications/read-all');
    const payload = res.data?.data ?? res.data;
    return Number(payload?.updatedCount ?? 0);
  },
};
