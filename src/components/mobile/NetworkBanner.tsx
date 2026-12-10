import React, { useEffect, useState } from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import { subscribeNetworkStatus } from '../../services/capacitorService';

export const NetworkBanner: React.FC = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    let cleanup: (() => void) | undefined;

    void subscribeNetworkStatus((connected) => {
      setIsOnline(connected);
    }).then((fn) => {
      cleanup = fn;
    });

    const handleNetworkError = (e: Event) => {
      const detail = (e as CustomEvent<{ offline?: boolean }>).detail;
      if (detail?.offline) {
        setIsOnline(false);
      }
    };

    window.addEventListener('hinchmart:network-error', handleNetworkError);

    return () => {
      cleanup?.();
      window.removeEventListener('hinchmart:network-error', handleNetworkError);
    };
  }, []);

  if (isOnline) return null;

  const handleRetry = () => {
    setIsRetrying(true);
    setTimeout(() => {
      setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine : true);
      setIsRetrying(false);
    }, 600);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="safe-area-top bg-rose-700 text-white text-xs px-4 py-2 flex items-center justify-between gap-3 z-50"
    >
      <div className="flex items-center gap-2 min-w-0">
        <WifiOff className="w-4 h-4 shrink-0" />
        <span className="font-semibold truncate">
          No internet connection. Live prices & checkout require connectivity.
        </span>
      </div>
      <button
        type="button"
        onClick={handleRetry}
        className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white font-bold text-[11px] flex items-center gap-1 shrink-0 cursor-pointer"
      >
        <RefreshCw className={`w-3 h-3 ${isRetrying ? 'animate-spin' : ''}`} />
        <span>Retry</span>
      </button>
    </div>
  );
};

