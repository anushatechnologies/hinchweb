import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { Keyboard } from '@capacitor/keyboard';
import { Network, type ConnectionStatus } from '@capacitor/network';
import { Preferences } from '@capacitor/preferences';
import { PushNotifications, type Token, type PushNotificationSchema, type ActionPerformed } from '@capacitor/push-notifications';
import { Share } from '@capacitor/share';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

const PUSH_TOKEN_PREF_KEY = 'hinchmart_push_token';

export function isNativePlatform(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function getPlatform(): 'web' | 'android' | 'ios' {
  try {
    const p = Capacitor.getPlatform();
    if (p === 'android' || p === 'ios') return p;
  } catch {
    // ignore
  }
  return 'web';
}

export async function prefGet(key: string): Promise<string | null> {
  if (!isNativePlatform()) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  try {
    const { value } = await Preferences.get({ key });
    return value;
  } catch {
    return null;
  }
}

export async function prefSet(key: string, value: string): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    await Preferences.set({ key, value });
  } catch {
    // ignore storage failures
  }
}

export async function prefRemove(key: string): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    await Preferences.remove({ key });
  } catch {
    // ignore storage failures
  }
}

/**
 * Configure native status bar and smoothly dismiss splash screen after app mount.
 */
export async function configureNativeChrome(): Promise<void> {
  if (!isNativePlatform()) return;

  try {
    await StatusBar.setStyle({ style: Style.Light });
    if (getPlatform() === 'android') {
      await StatusBar.setBackgroundColor({ color: '#1a2b4a' });
      await StatusBar.setOverlaysWebView({ overlay: false });
    }
  } catch (err) {
    console.warn('[Capacitor] StatusBar configuration notice:', err);
  }

  try {
    await SplashScreen.hide({ fadeOutDuration: 250 });
  } catch (err) {
    console.warn('[Capacitor] SplashScreen hide notice:', err);
  }
}

/**
 * Watch keyboard show/hide events on mobile to prevent sticky bottom controls
 * or modals from obscuring focused form fields.
 */
export async function registerKeyboardListeners(): Promise<() => void> {
  if (!isNativePlatform()) return () => {};

  const handles: PluginListenerHandle[] = [];
  try {
    handles.push(
      await Keyboard.addListener('keyboardWillShow', () => {
        document.body.classList.add('capacitor-keyboard-open');
        const active = document.activeElement as HTMLElement | null;
        if (active && typeof active.scrollIntoView === 'function') {
          setTimeout(() => {
            active.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 120);
        }
      })
    );
    handles.push(
      await Keyboard.addListener('keyboardWillHide', () => {
        document.body.classList.remove('capacitor-keyboard-open');
      })
    );
  } catch (err) {
    console.warn('[Capacitor] Keyboard listener notice:', err);
  }

  return () => {
    document.body.classList.remove('capacitor-keyboard-open');
    handles.forEach((h) => h.remove().catch(() => {}));
  };
}

/**
 * Subscribe to connectivity changes across Capacitor Network plugin & browser events.
 */
export async function subscribeNetworkStatus(
  onStatusChange: (connected: boolean, connectionType?: string) => void
): Promise<() => void> {
  let handle: PluginListenerHandle | null = null;

  try {
    if (isNativePlatform()) {
      const status = await Network.getStatus();
      onStatusChange(status.connected, status.connectionType);
      handle = await Network.addListener('networkStatusChange', (next: ConnectionStatus) => {
        onStatusChange(next.connected, next.connectionType);
      });
    } else if (typeof window !== 'undefined') {
      onStatusChange(navigator.onLine, 'browser');
    }
  } catch {
    if (typeof navigator !== 'undefined') {
      onStatusChange(navigator.onLine, 'unknown');
    }
  }

  const handleOnline = () => onStatusChange(true);
  const handleOffline = () => onStatusChange(false, 'none');

  if (typeof window !== 'undefined') {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
  }

  return () => {
    handle?.remove().catch(() => {});
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    }
  };
}

/**
 * Register Android hardware back button, deep links, and foreground resume handlers.
 */
export async function registerAppLifecycleListeners(handlers: {
  onBackButton: (canGoBack: boolean) => void;
  onAppUrlOpen: (pathAndQuery: string) => void;
  onAppResume?: () => void;
}): Promise<() => void> {
  if (!isNativePlatform()) return () => {};

  const handles: PluginListenerHandle[] = [];

  try {
    handles.push(
      await App.addListener('backButton', ({ canGoBack }) => {
        handlers.onBackButton(canGoBack);
      })
    );

    handles.push(
      await App.addListener('appUrlOpen', ({ url }) => {
        if (!url) return;
        try {
          const parsed = new URL(url);
          const target = `${parsed.pathname || '/'}${parsed.search || ''}${parsed.hash || ''}`;
          handlers.onAppUrlOpen(target);
        } catch {
          if (url.startsWith('/')) {
            handlers.onAppUrlOpen(url);
          }
        }
      })
    );

    if (handlers.onAppResume) {
      handles.push(
        await App.addListener('appStateChange', ({ isActive }) => {
          if (isActive) {
            handlers.onAppResume?.();
          }
        })
      );
    }
  } catch (err) {
    console.warn('[Capacitor] App lifecycle listener notice:', err);
  }

  return () => {
    handles.forEach((h) => h.remove().catch(() => {}));
  };
}

export async function exitNativeApp(): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    await App.exitApp();
  } catch {
    // ignore
  }
}

/**
 * Cross-platform GPS lookup using Capacitor Geolocation on native devices
 * and standard navigator.geolocation on browsers.
 */
export async function getDevicePosition(): Promise<{ latitude: number; longitude: number }> {
  if (isNativePlatform()) {
    const perm = await Geolocation.checkPermissions();
    if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') {
      const requested = await Geolocation.requestPermissions();
      if (requested.location !== 'granted' && requested.coarseLocation !== 'granted') {
        throw new Error('Location permission denied. Enable GPS access in App Settings.');
      }
    }

    const pos = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 12000,
    });
    return {
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
    };
  }

  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    throw new Error('Geolocation is not supported by your browser');
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (err) => {
        reject(new Error(err?.message || 'Unable to access GPS location'));
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}

/**
 * Capture or pick a document/photo via Capacitor Camera and return a standard File
 * compatible with existing FormData uploadApi.uploadFile().
 */
export async function captureDocumentFile(filePrefix = 'kyc_document'): Promise<File | null> {
  if (!isNativePlatform()) return null;

  const perm = await Camera.checkPermissions();
  if (perm.camera !== 'granted' && perm.photos !== 'granted') {
    await Camera.requestPermissions({ permissions: ['camera', 'photos'] });
  }

  const photo = await Camera.getPhoto({
    quality: 85,
    allowEditing: false,
    resultType: CameraResultType.DataUrl,
    source: CameraSource.Prompt,
  });

  if (!photo.dataUrl) return null;

  const response = await fetch(photo.dataUrl);
  const blob = await response.blob();
  const ext = photo.format || 'jpeg';
  const mime = blob.type || `image/${ext}`;
  return new File([blob], `${filePrefix}_${Date.now()}.${ext}`, { type: mime });
}

/**
 * Native Share sheet on Android/iOS with Web Share API / clipboard fallback.
 */
export async function shareContent(options: {
  title: string;
  text: string;
  url: string;
}): Promise<'shared' | 'copied' | 'cancelled'> {
  if (isNativePlatform()) {
    try {
      await Share.share({
        title: options.title,
        text: options.text,
        url: options.url,
        dialogTitle: options.title,
      });
      return 'shared';
    } catch (err: any) {
      if (String(err?.message || '').toLowerCase().includes('cancel')) {
        return 'cancelled';
      }
    }
  }

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share(options);
      return 'shared';
    } catch {
      return 'cancelled';
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    await navigator.clipboard.writeText(options.url);
    return 'copied';
  }

  return 'cancelled';
}

export async function openExternalBrowser(url: string): Promise<void> {
  if (isNativePlatform()) {
    try {
      await Browser.open({ url });
      return;
    } catch {
      // fallback below
    }
  }
  if (typeof window !== 'undefined') {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

/**
 * Initialize native push notification listeners cleanly when authenticated.
 * Wrapped safely so apps without FCM google-services.json yet will not crash.
 */
export async function registerNativePushNotifications(callbacks?: {
  onToken?: (token: string) => void;
  onNotificationReceived?: (notification: PushNotificationSchema) => void;
  onNotificationAction?: (action: ActionPerformed) => void;
}): Promise<() => void> {
  if (!isNativePlatform()) return () => {};

  const handles: PluginListenerHandle[] = [];

  try {
    let permStatus = await PushNotifications.checkPermissions();
    if (permStatus.receive === 'prompt') {
      permStatus = await PushNotifications.requestPermissions();
    }
    if (permStatus.receive !== 'granted') {
      return () => {};
    }

    handles.push(
      await PushNotifications.addListener('registration', (token: Token) => {
        if (token?.value) {
          void prefSet(PUSH_TOKEN_PREF_KEY, token.value);
          callbacks?.onToken?.(token.value);
        }
      })
    );

    handles.push(
      await PushNotifications.addListener('registrationError', (err) => {
        console.warn('[Capacitor Push] Registration notice:', err);
      })
    );

    handles.push(
      await PushNotifications.addListener(
        'pushNotificationReceived',
        (notification: PushNotificationSchema) => {
          callbacks?.onNotificationReceived?.(notification);
        }
      )
    );

    handles.push(
      await PushNotifications.addListener(
        'pushNotificationActionPerformed',
        (action: ActionPerformed) => {
          callbacks?.onNotificationAction?.(action);
        }
      )
    );

    await PushNotifications.register();
  } catch (err) {
    console.warn('[Capacitor Push] Initialization skipped:', err);
  }

  return () => {
    handles.forEach((h) => h.remove().catch(() => {}));
  };
}

