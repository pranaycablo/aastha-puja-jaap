import React, { useState, useEffect } from 'react';
import { Network } from '@capacitor/network';
import { WifiOff, RefreshCw } from 'lucide-react';
import { useAppLanguage } from '../contexts/LanguageContext';
import {
  checkHybridConnectivity,
  NO_INTERNET_MESSAGE_EN,
  NO_INTERNET_MESSAGE_HI
} from '../utils/startupCoordinator';

interface NetworkGuardProps {
  children: React.ReactNode;
}

export const NetworkGuard: React.FC<NetworkGuardProps> = ({ children }) => {
  const { localize } = useAppLanguage();
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [allowOfflineSession, setAllowOfflineSession] = useState<boolean>(false);
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const verifyRealConnection = async (): Promise<boolean> => {
    const result = await checkHybridConnectivity({
      isDeviceConnected: async () => {
        const status = await Network.getStatus();
        return status.connected;
      }
    });
    return result.connected && result.backendReachable;
  };

  useEffect(() => {
    // 1. Initial check with Capacitor Network API
    Network.getStatus().then((status) => {
      setIsOnline(status.connected);
    }).catch(() => {
      if (typeof navigator !== 'undefined') {
        setIsOnline(navigator.onLine);
      }
    });

    // 2. Native Network Listener
    let listenerHandle: any = null;
    Network.addListener('networkStatusChange', (status) => {
      setIsOnline(status.connected);
      if (status.connected) {
        setErrorMessage(null);
        setAllowOfflineSession(false);
      }
    }).then((h) => {
      listenerHandle = h;
    }).catch((e) => {
      console.warn('Network listener error:', e);
    });

    // 3. Web window fallback listeners
    const handleOnline = () => {
      setIsOnline(true);
      setErrorMessage(null);
      setAllowOfflineSession(false);
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      try {
        if (listenerHandle && typeof listenerHandle.remove === 'function') {
          listenerHandle.remove();
        }
      } catch {}
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleManualCheck = async () => {
    setIsChecking(true);
    setErrorMessage(null);

    const connected = await verifyRealConnection();
    setIsOnline(connected);

    if (!connected) {
      setErrorMessage(localize(NO_INTERNET_MESSAGE_HI, NO_INTERNET_MESSAGE_EN));
    }

    setIsChecking(false);
  };

  // Always render children smoothly; show a clean localized popup when offline without any top banner
  return (
    <>
      {children}

      {!isOnline && !allowOfflineSession && (
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 select-none animate-fadeIn"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm bg-white rounded-3xl border-2 border-amber-300 shadow-2xl p-5 text-center space-y-3 relative">
            <button
              type="button"
              onClick={() => setAllowOfflineSession(true)}
              aria-label={localize('बंद करें', 'Close')}
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center font-black text-sm active:scale-95 transition-all cursor-pointer"
            >
              ✕
            </button>
            <div className="w-12 h-12 mx-auto rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
              <WifiOff className="w-6 h-6" />
            </div>
            <h2 className="text-base font-black text-gray-900">
              {localize('इंटरनेट संपर्क उपलब्ध नहीं है', 'Internet Connection Unavailable')}
            </h2>
            <p className="text-xs text-gray-600 font-medium leading-relaxed">
              {localize(
                'पावन ग्रंथ एवं ऑनलाइन दर्शन हेतु कृपया इंटरनेट से जुड़ें।',
                'Please connect to the internet for sacred texts and live darshan.'
              )}
            </p>

            {errorMessage && (
              <div className="p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                {errorMessage}
              </div>
            )}

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={handleManualCheck}
                disabled={isChecking}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-black text-sm shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${isChecking ? 'animate-spin' : ''}`} />
                <span>
                  {isChecking
                    ? localize('जाँच हो रही है...', 'Checking...')
                    : localize('पुनः प्रयास करें', 'Retry')}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setAllowOfflineSession(true)}
                className="w-full py-2 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs border border-gray-200 active:scale-95 transition-all cursor-pointer"
              >
                {localize('बंद करें', 'Close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
