import { Client, type IMessage, type StompSubscription } from '@stomp/stompjs';
import { normalizeNotification, type NotificationResponse } from '../api/notificationApi';
import { useNotificationStore } from '../store/useNotificationStore';

function resolveWebSocketUrl(): string {
  const apiBase =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ||
    (import.meta.env.VITE_API_URL as string | undefined) ||
    '';

  if (apiBase && /^https?:\/\//i.test(apiBase)) {
    const url = new URL(apiBase);
    const wsProtocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${wsProtocol}//${url.host}/ws`;
  }

  if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
    return 'ws://localhost:9000/ws';
  }

  if (typeof window !== 'undefined') {
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${wsProtocol}//${window.location.host}/ws`;
  }

  return 'ws://localhost:9000/ws';
}

class NotificationSocketService {
  private client: Client | null = null;
  private subscription: StompSubscription | null = null;
  private activeToken: string | null = null;

  connect(
    jwtToken: string,
    onNotification: (notification: NotificationResponse) => void,
    onAuthError?: () => void
  ): void {
    if (!jwtToken) return;
    if (this.client?.active && this.activeToken === jwtToken) {
      return;
    }

    this.disconnect();
    this.activeToken = jwtToken;
    console.info('[NotificationWS] Connecting to STOMP WebSocket...');
    useNotificationStore.getState().setDiagnostics({ wsStatus: 'connecting', lastWsError: null });

    const client = new Client({
      brokerURL: resolveWebSocketUrl(),
      connectHeaders: {
        Authorization: `Bearer ${jwtToken}`,
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      onConnect: () => {
        console.info('[NotificationWS] STOMP connected, subscribing to /user/queue/notifications');
        this.subscription?.unsubscribe();
        this.subscription = client.subscribe('/user/queue/notifications', (frame: IMessage) => {
          try {
            const parsed = JSON.parse(frame.body);
            if (!parsed || parsed.id === undefined || parsed.id === null) return;
            onNotification(normalizeNotification(parsed));
          } catch (err) {
            console.warn('[NotificationSocket] Failed to parse notification payload:', err);
          }
        });
        useNotificationStore.getState().setDiagnostics({
          wsStatus: 'connected',
          subscriptionStatus: 'subscribed',
          lastConnectedAt: new Date().toISOString(),
          lastWsError: null,
        });
      },
      onStompError: (frame) => {
        const msg = frame.headers?.message || 'STOMP error';
        console.warn('[NotificationSocket] STOMP error:', msg);
        useNotificationStore.getState().setDiagnostics({
          wsStatus: 'error',
          subscriptionStatus: 'unsubscribed',
          lastWsError: msg,
        });
        if (/401|403|unauthorized|invalid|expired/i.test(msg)) {
          onAuthError?.();
        }
      },
      onWebSocketClose: () => {
        console.info('[NotificationWS] WebSocket closed; reconnect scheduled if active');
        useNotificationStore.getState().setDiagnostics({
          wsStatus: this.client?.active ? 'reconnecting' : 'disconnected',
          subscriptionStatus: 'unsubscribed',
        });
      },
      onWebSocketError: () => {
        useNotificationStore.getState().setDiagnostics({
          wsStatus: 'error',
          lastWsError: 'WebSocket connection error',
        });
      },
    });

    this.client = client;
    client.activate();
  }

  disconnect(): void {
    console.info('[NotificationWS] Disconnecting STOMP WebSocket');
    this.subscription?.unsubscribe();
    this.subscription = null;
    if (this.client) {
      this.client.deactivate();
      this.client = null;
    }
    this.activeToken = null;
    useNotificationStore.getState().setDiagnostics({
      wsStatus: 'disconnected',
      subscriptionStatus: 'unsubscribed',
    });
  }
}

export const notificationSocket = new NotificationSocketService();
