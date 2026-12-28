import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Trash2, Heart } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('App Uncaught Error Caught by Boundary:', error, errorInfo);
  }

  private handleTryRecover = () => {
    this.setState({ hasError: false, error: null });
  };

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetCache = () => {
    try {
      // Safely retain all user profile, progress, entitlement, and bookmark keys
      const preserved: Array<[string, string]> = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (
          key &&
          (key.startsWith('divya_jaap_') ||
            key.startsWith('aastha_') ||
            key.startsWith('sanstha_') ||
            key.startsWith('nitya_jaap_'))
        ) {
          const val = localStorage.getItem(key);
          if (val !== null) preserved.push([key, val]);
        }
      }
      localStorage.clear();
      for (const [key, val] of preserved) {
        localStorage.setItem(key, val);
      }
    } catch (e) {
      console.warn('Cache clear error:', e);
    }
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      const isHi = (localStorage.getItem('aastha_preferred_language') || 'hi') !== 'en';
      return (
        <div className="fixed inset-0 z-[999999] flex flex-col items-center justify-center bg-gradient-to-b from-[#1C0F0A] via-[#2D160E] to-[#120603] text-white px-6 pt-[max(1.5rem,env(safe-area-inset-top,0px))] pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] select-none">
          <div className="w-full max-w-md bg-black/60 border-2 border-amber-500/50 rounded-3xl p-6 text-center shadow-2xl backdrop-blur-md">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-amber-300">
              <AlertTriangle className="w-8 h-8 text-amber-400 animate-bounce" />
            </div>

            <div data-no-translit="true" className="text-amber-400 font-serif text-sm font-bold mb-1">
              {isHi ? '॥ ॐ नमः शिवाय ॥' : 'Aastha : Puja Jaap'}
            </div>
            <h2 className="text-xl font-black text-amber-100 mb-2">
              {isHi ? 'अस्थायी त्रुटि हुई' : 'Something Went Wrong'}
            </h2>
            <p className="text-xs text-amber-200/80 mb-5 leading-relaxed">
              {isHi
                ? 'साधना को निर्बाध बनाए रखने हेतु कृपया पुनः प्रयास करें। आपका सहेजा गया जप व प्रोफ़ाइल डेटा सुरक्षित है।'
                : 'Please try again to continue smoothly. Your saved chanting counts and profile data remain safe.'}
            </p>

            <div className="space-y-3">
              <button
                type="button"
                onClick={this.handleTryRecover}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 font-black text-sm shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{isHi ? 'पुनः प्रयास करें' : 'Try Again'}</span>
              </button>

              <button
                type="button"
                onClick={this.handleReload}
                className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-amber-200 text-xs font-bold border border-amber-500/30 flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                <span>{isHi ? 'ऐप पुनः लोड करें' : 'Reload App'}</span>
              </button>

              <button
                type="button"
                onClick={this.handleResetCache}
                className="w-full py-2 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-amber-300/80 text-[11px] font-medium border border-amber-500/20 flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
              >
                <Trash2 className="w-3 h-3 text-amber-400" />
                <span>{isHi ? 'अस्थायी डेटा साफ़ कर पुनः खोलें' : 'Clear Temporary Data & Restart'}</span>
              </button>
            </div>

            <div className="mt-6 flex items-center justify-center gap-1 text-[11px] text-amber-300/60 font-serif">
              <Heart className="w-3 h-3 text-red-400 fill-red-400" />
              <span>{isHi ? 'आस्था : पूजा जाप' : 'Aastha : Puja Jaap'}</span>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
