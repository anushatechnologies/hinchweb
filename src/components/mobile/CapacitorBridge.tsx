import React, { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  configureNativeChrome,
  exitNativeApp,
  isNativePlatform,
  registerAppLifecycleListeners,
  registerKeyboardListeners,
  registerNativePushNotifications,
} from '../../services/capacitorService';
import { useAuthStore } from '../../store/useAuthStore';
import { useAuthModalStore } from '../../store/useAuthModalStore';
import { useCartStore } from '../../store/useCartStore';
import { useChatStore } from '../../store/useChatStore';
import { useLocationStore } from '../../store/useLocationStore';
import { useRFQModalStore } from '../../store/useRFQModalStore';
import { useToastStore } from '../../store/useToastStore';
import { useVariantModalStore } from '../../store/useVariantModalStore';

export const CapacitorBridge: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const pathnameRef = useRef(location.pathname);
  const lastBackPressRef = useRef(0);

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const initAuth = useAuthStore((s) => s.initAuth);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const { showToast } = useToastStore();

  useEffect(() => {
    pathnameRef.current = location.pathname;
  }, [location.pathname]);

  // Configure StatusBar, SplashScreen, Keyboard, Back Button, Deep Links & Lifecycle
  useEffect(() => {
    if (isNativePlatform()) {
      document.body.classList.add('capacitor-app');
    }

    void configureNativeChrome();

    let cleanupKeyboard: (() => void) | undefined;
    let cleanupLifecycle: (() => void) | undefined;

    void registerKeyboardListeners().then((fn) => {
      cleanupKeyboard = fn;
    });

    void registerAppLifecycleListeners({
      onBackButton: (canGoBack) => {
        // 1. Close top-most open drawer or modal first
        const variantStore = useVariantModalStore.getState();
        if (variantStore.isOpen) {
          variantStore.closeVariantModal();
          return;
        }
        const authModal = useAuthModalStore.getState();
        if (authModal.isOpen) {
          authModal.closeAuthModal();
          return;
        }
        const rfqModal = useRFQModalStore.getState();
        if (rfqModal.isOpen) {
          rfqModal.closeRFQModal();
          return;
        }
        const pincodeModal = useLocationStore.getState();
        if (pincodeModal.isOpenModal) {
          pincodeModal.closePincodeModal();
          return;
        }
        const chatStore = useChatStore.getState();
        if (chatStore.isOpen) {
          chatStore.closeChat();
          return;
        }
        const cartStore = useCartStore.getState();
        if (cartStore.isStoreMismatchOpen) {
          cartStore.closeStoreMismatch();
          return;
        }
        if (cartStore.isOpen) {
          cartStore.closeCart();
          return;
        }

        // 2. Navigate back inside React Router stack when not on Home
        if (canGoBack && pathnameRef.current !== '/') {
          navigate(-1);
          return;
        }

        if (pathnameRef.current !== '/') {
          navigate('/');
          return;
        }

        // 3. Double-tap back to exit app from Home
        const now = Date.now();
        if (now - lastBackPressRef.current < 2000) {
          void exitNativeApp();
        } else {
          lastBackPressRef.current = now;
          showToast('info', 'Press back again to exit HINCH MART', undefined);
        }
      },
      onAppUrlOpen: (pathAndQuery) => {
        navigate(pathAndQuery);
      },
      onAppResume: () => {
        void fetchCart();
        if (useAuthStore.getState().isAuthenticated) {
          void initAuth();
        }
      },
    }).then((fn) => {
      cleanupLifecycle = fn;
    });

    return () => {
      document.body.classList.remove('capacitor-app');
      cleanupKeyboard?.();
      cleanupLifecycle?.();
    };
  }, [fetchCart, initAuth, navigate, showToast]);

  // Register Push Notifications once signed in on native platforms
  useEffect(() => {
    if (!isNativePlatform() || !isAuthenticated) return;

    let cleanupPush: (() => void) | undefined;
    void registerNativePushNotifications({
      onNotificationReceived: (notif) => {
        if (notif.title || notif.body) {
          showToast('info', notif.body || '', notif.title || 'HINCH MART Notification');
        }
      },
      onNotificationAction: (action) => {
        const link = action.notification?.data?.link;
        if (typeof link === 'string' && link.startsWith('/')) {
          navigate(link);
        } else {
          navigate('/orders');
        }
      },
    }).then((fn) => {
      cleanupPush = fn;
    });

    return () => {
      cleanupPush?.();
    };
  }, [isAuthenticated, navigate, showToast]);

  return null;
};

