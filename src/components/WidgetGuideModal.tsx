import React, { useState } from 'react';
import {
  X,
  Smartphone,
  Sparkles,
  CheckCircle2,
  Clock,
  Flame,
  ChevronRight,
  Compass,
  ShieldCheck,
  PlusCircle,
  Check,
  AlertCircle
} from 'lucide-react';
import { UserProfile, LanguageCode } from '../types';
import { getUserDailySolution } from '../utils/userDailySolutionEngine';
import { requestAutoPinWidget } from '../utils/widgetPinHelper';
import confetti from 'canvas-confetti';

interface WidgetGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  language?: LanguageCode;
}

export const WidgetGuideModal: React.FC<WidgetGuideModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  language = 'hi'
}) => {
  const isHi = language === 'hi';
  const dailySolution = getUserDailySolution(userProfile);

  const [isPinning, setIsPinning] = useState<boolean>(false);
  const [pinStatusMessage, setPinStatusMessage] = useState<{ text: string; isSuccess: boolean } | null>(null);

  if (!isOpen) return null;

  const handleAutoSetupWidget = async () => {
    setIsPinning(true);
    setPinStatusMessage(null);
    try {
      const result = await requestAutoPinWidget(isHi);
      setPinStatusMessage({
        text: result.message,
        isSuccess: result.success
      });
      if (result.success) {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 }
        });
      }
    } catch (err: any) {
      setPinStatusMessage({
        text: isHi
          ? 'ऑटो विजेट सेटअप विफल। कृपया नीचे दिए गए 3 चरणों से मैनुअल विजेट जोड़ें।'
          : 'Auto widget setup failed. Please add the widget using the 3 manual steps below.',
        isSuccess: false
      });
    } finally {
      setIsPinning(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true" className="fixed inset-0 z-[100] bg-[#FAF7F2] flex flex-col w-full h-full overflow-hidden select-none animate-fadeIn">
      <div className="bg-[#FAF7F2] w-full max-w-lg mx-auto overflow-hidden flex flex-col flex-1 min-h-0">
        {/* HEADER */}
        <div className="p-4 bg-gradient-to-r from-[#5C0F08] via-[#85180C] to-[#5C0F08] text-white flex items-center justify-between border-b-2 border-amber-400/80 shadow-md shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-yellow-300 via-amber-400 to-yellow-500 text-stone-950 flex items-center justify-center text-xl shadow-[0_0_12px_rgba(245,158,11,0.5)] ring-1.5 ring-yellow-200 shrink-0">
              📱
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-black uppercase px-2 py-0.2 rounded-full bg-amber-400/20 text-amber-200 border border-amber-400/30">
                  {isHi ? 'एंड्रॉइड होम स्क्रीन विजेट' : 'Android Home Screen Widget'}
                </span>
                <span className="text-[11px] text-amber-200 font-bold">
                  {isHi ? 'नित्य दर्शन' : 'Daily View'}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-white leading-tight">
                {isHi ? 'दैनिक पंचांग व चौघड़िया विजेट' : 'Daily Panchang & Choghadiya Widget'}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* MODAL BODY */}
        <div className="p-4 flex-1 min-h-0 overflow-y-auto pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] space-y-4">
          {/* 1. REALISTIC LIVE WIDGET PREVIEW (Phone Mockup) */}
          <div>
            <span className="text-xs font-black uppercase text-amber-900 tracking-wider block mb-1.5">
              👁️ {isHi ? 'होम स्क्रीन विजेट लाइव स्वरूप:' : 'Home Screen Widget Live Preview:'}
            </span>

            {/* Android Home Screen Widget Card */}
            <div className="w-full bg-gradient-to-br from-[#2A0804] via-[#420E07] to-[#1F0503] rounded-3xl p-3.5 border-2 border-yellow-500 shadow-2xl text-white space-y-2.5 relative overflow-hidden ring-4 ring-yellow-500/20">
              {/* Top Row */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-base">🚩</span>
                  <span className="text-xs sm:text-sm font-black text-amber-200 tracking-wide">
                    {isHi ? 'आस्था • दैनिक पंचांग' : 'Aastha • Daily Panchang'}
                  </span>
                </div>
                <span className="text-[11px] font-black bg-yellow-400/20 text-yellow-300 border border-yellow-400/50 px-2 py-0.5 rounded-full">
                  {isHi ? `${dailySolution.weekdayNameHi} • ${dailySolution.rulingPlanetHi.split('(')[0].trim()}` : dailySolution.weekdayNameEn}
                </span>
              </div>

              {/* Middle Row: Muhurat + Rahu Kaal */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                {/* Shubh Muhurat */}
                <div className="bg-yellow-400/15 border border-yellow-400/40 rounded-2xl p-2 space-y-0.5">
                  <span className="text-[10px] font-bold text-yellow-200 block">
                    {isHi ? '🌟 शुभ मुहूर्त:' : '🌟 Auspicious Time:'}
                  </span>
                  <strong className="text-xs font-black text-white block">
                    {dailySolution.luckyTimeHi.split('(')[0].trim()}
                  </strong>
                </div>

                {/* Rahu Kaal */}
                <div className="bg-red-500/20 border border-red-500/40 rounded-2xl p-2 space-y-0.5">
                  <span className="text-[10px] font-bold text-red-200 block">
                    {isHi ? '⚠️ राहुकाल (वर्जित):' : '⚠️ Rahu Kaal:'}
                  </span>
                  <strong className="text-xs font-black text-red-100 block">
                    {dailySolution.rahuKaalHi.split('(')[0].trim()}
                  </strong>
                </div>
              </div>

              {/* Bottom Strip: Deity & Mantra */}
              <div className="flex items-center justify-between pt-1 border-t border-amber-400/20 text-[11px]">
                <div className="flex items-center gap-1 truncate text-amber-100">
                  <span>📿</span>
                  <span data-no-translit="true" className="truncate">
                    {isHi ? `${dailySolution.todaysMantra.titleHi}: ` : ''}<b>{dailySolution.todaysMantra.textHi}</b>
                  </span>
                </div>
                <span className="text-[10px] font-bold text-yellow-400 shrink-0 ml-1">
                  {isHi ? 'जाप ➔' : 'Chant ➔'}
                </span>
              </div>
            </div>
          </div>

          {/* ⚡ 2. AUTO-SETUP BY USER PERMISSION (1-CLICK NATIVE PIN) */}
          <div className="p-3.5 rounded-3xl bg-gradient-to-r from-amber-500/20 via-orange-500/15 to-yellow-500/20 border-2 border-amber-400 shadow-md space-y-2.5 text-center">
            <div className="flex items-center justify-center gap-1.5">
              <Sparkles className="w-4 h-4 text-orange-600 animate-spin" />
              <h3 className="text-xs sm:text-sm font-black text-amber-950 uppercase tracking-wide">
                {isHi ? 'ऑटो विजेट सेटअप (1-क्लिक अनुमति)' : 'Auto Widget Setup (1-Click Pin)'}
              </h3>
            </div>
            <p className="text-xs text-amber-900 leading-snug font-medium">
              {isHi
                ? 'नीचे दिए गए बटन पर टैप करें। सिस्टम की अनुमति पॉपअप में "Add / जोड़ें" दबाते ही विजेट सीधे आपके फोन की होम स्क्रीन पर लग जाएगा।'
                : 'Tap below and confirm the system dialog to automatically add the widget to your Home Screen.'}
            </p>

            <button
              type="button"
              disabled={isPinning}
              onClick={handleAutoSetupWidget}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-500 text-stone-950 font-black text-sm shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 ring-3 ring-amber-400/50 cursor-pointer disabled:opacity-50"
            >
              {isPinning ? (
                <>
                  <div className="w-4 h-4 border-2 border-stone-950 border-t-transparent rounded-full animate-spin" />
                  <span>{isHi ? 'अनुमति का अनुरोध भेजा जा रहा है...' : 'Requesting Permission...'}</span>
                </>
              ) : (
                <>
                  <PlusCircle className="w-5 h-5 text-stone-950" />
                  <span>{isHi ? '⚡ होम स्क्रीन पर विजेट ऑटो-सेट करें' : '⚡ Auto Add Widget to Home Screen'}</span>
                </>
              )}
            </button>

            {/* Status message */}
            {pinStatusMessage && (
              <div
                className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 animate-fadeIn ${
                  pinStatusMessage.isSuccess
                    ? 'bg-emerald-100 text-emerald-950 border-emerald-400'
                    : 'bg-amber-100 text-amber-950 border-amber-300'
                }`}
              >
                {pinStatusMessage.isSuccess ? (
                  <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                )}
                <span>{pinStatusMessage.text}</span>
              </div>
            )}
          </div>

          {/* 3. 3-STEP EASY MANUAL GUIDE FALLBACK */}
          <div className="bg-amber-50/80 border-2 border-amber-200 rounded-2xl p-3.5 space-y-2.5">
            <h4 className="text-xs font-black text-amber-950 uppercase tracking-wider flex items-center gap-1.5">
              <span>📌</span>
              <span>{isHi ? 'वैकल्पिक: फोन से स्वयं विजेट लगाने की विधि' : 'Alternative: Manual Steps'}</span>
            </h4>

            <div className="space-y-1.5 text-xs">
              <div className="flex items-start gap-2.5 p-2 rounded-xl bg-white border border-amber-200 shadow-2xs">
                <span className="w-5 h-5 rounded-full bg-orange-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                  1
                </span>
                <p className="text-stone-800 font-medium">
                  {isHi
                    ? 'अपने फोन की होम स्क्रीन (खाली जगह) पर उंगली 2 सेकंड तक दबाकर रखें (Long Press)।'
                    : 'Long press on any empty space on your phone home screen.'}
                </p>
              </div>

              <div className="flex items-start gap-2.5 p-2 rounded-xl bg-white border border-amber-200 shadow-2xs">
                <span className="w-5 h-5 rounded-full bg-orange-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                  2
                </span>
                <p className="text-stone-800 font-medium">
                  {isHi
                    ? 'नीचे विकल्पों में से "विजेट्स (Widgets)" आइकन पर टैप करें।'
                    : 'Tap on the "Widgets" icon from the bottom menu.'}
                </p>
              </div>

              <div className="flex items-start gap-2.5 p-2 rounded-xl bg-white border border-amber-200 shadow-2xs">
                <span className="w-5 h-5 rounded-full bg-orange-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                  3
                </span>
                <p className="text-stone-800 font-medium">
                  {isHi
                    ? '"आस्था : पूजा जाप" खोजें और विजेट को खींचकर स्क्रीन पर रख लें!'
                    : 'Find "Aastha : Puja Jaap" and place the widget on your screen!'}
                </p>
              </div>
            </div>
          </div>

          {/* Benefits summary */}
          <div className="p-3 bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-amber-500/15 border border-amber-300 rounded-2xl flex items-center gap-3">
            <span className="text-2xl shrink-0">🔔</span>
            <div className="text-xs">
              <strong className="text-amber-950 font-black block">
                {isHi ? 'बिना ऐप खोले तुरंत पंचांग दर्शन' : 'Instant Panchang Glance'}
              </strong>
              <p className="text-stone-700 font-medium mt-0.5">
                {isHi
                  ? 'सुबह उठते ही दिन का शुभ चौघड़िया, राहुकाल और आज का मंत्र आपकी आंखों के सामने रहेगा।'
                  : 'Get live auspicious timings and daily mantra on your phone home screen.'}
              </p>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-3 bg-orange-50 border-t border-orange-200 flex items-center justify-between shrink-0">
          <span className="text-xs text-orange-900 font-bold">
            {isHi ? '100% निःशुल्क एवं सुरक्षित' : '100% Free & Offline'}
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-black text-xs shadow-md hover:brightness-105 active:scale-95 transition-all cursor-pointer"
          >
            {isHi ? 'पूर्ण हुआ ❯' : 'Done ❯'}
          </button>
        </div>
      </div>
    </div>
  );
};
