import React, { useState } from 'react';
import { LanguageCode } from '../types';
import { admobService, hasActiveAdFreePass, grantTemporaryAdFreePass } from '../utils/admobService';

interface AdMobNativeCardProps {
  language?: LanguageCode;
  variant?: 'native_advanced' | 'banner' | 'compact' | 'banner_native';
  slotName?: string;
  placement?: string;
  adIndex?: number;
}

const STRICT_BLOCKED_SLOTS = [
  'jaap',
  'aarti',
  'puja',
  'onboarding',
  'payment',
  'dakshina',
  'garbhagriha'
];

/**
 * 100% Inline / In-Feed AdMob Native Advanced & Inline Adaptive Card.
 * - Matches warm saffron/stone Sanatan aesthetic with clear "Ad / विज्ञापन" badge.
 * - Reserves explicit height (min-h-[100px] inline banner / min-h-[250px] native_advanced) for zero CLS.
 * - Gracefully returns null when offline, ad-free pass is active, or inside sacred zero-ad zones.
 */
export const AdMobNativeCard: React.FC<AdMobNativeCardProps> = ({
  language = 'hi',
  variant = 'compact',
  slotName = '',
  placement = ''
}) => {
  const [adFree, setAdFree] = useState<boolean>(() => hasActiveAdFreePass());
  const [busy, setBusy] = useState(false);

  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const combinedKey = `${slotName} ${placement}`.toLowerCase();
  if (
    isOffline ||
    adFree ||
    STRICT_BLOCKED_SLOTS.some((blocked) => combinedKey.includes(blocked))
  ) {
    return null;
  }

  const isHi = language !== 'en';
  const handleUnlockAdFree = () => {
    if (busy) return;
    setBusy(true);
    admobService.showRewardedAd(
      () => {
        grantTemporaryAdFreePass();
        setAdFree(true);
        setBusy(false);
      },
      {
        requireReward: true,
        onError: () => setBusy(false)
      }
    );
  };

  if (variant === 'compact' || variant === 'banner') {
    return (
      <div
        data-ad-slot={slotName || placement || 'inline_banner'}
        className="w-full min-h-[100px] rounded-2xl bg-amber-50/90 border border-amber-300/80 px-3.5 py-3 flex items-center justify-between gap-3 shadow-2xs"
      >
        <div className="min-w-0 space-y-1">
          <span className="inline-block text-[0.625rem] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-200 text-amber-950">
            {isHi ? 'विज्ञापन • Ad' : 'Ad • Sponsored'}
          </span>
          <p className="text-xs font-black text-stone-900 leading-snug">
            {isHi
              ? '1 छोटा वीडियो देखें — 24 घंटे विज्ञापन मुक्त पठन पाएं'
              : 'Watch 1 short video for 24h ad-free reading'}
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={handleUnlockAdFree}
          aria-label={isHi ? '24 घंटे विज्ञापन मुक्त सक्रिय करें' : 'Activate 24 hour ad-free pass'}
          className="min-h-[44px] min-w-[84px] px-3 rounded-xl bg-amber-800 hover:bg-amber-900 text-white font-black text-xs shrink-0 active:scale-95 transition-all disabled:opacity-60"
        >
          {busy ? '...' : (isHi ? 'अनलॉक' : 'Unlock')}
        </button>
      </div>
    );
  }

  // High-eCPM Native Advanced inline media card (min-h-[250px] prevents CLS)
  return (
    <div
      data-ad-slot={slotName || placement || 'native_advanced'}
      className="w-full min-h-[250px] rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50/70 to-stone-50 border border-amber-300 p-4 flex flex-col justify-between gap-3 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-block text-[0.625rem] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-amber-200 text-amber-950">
          {isHi ? 'विज्ञापन • Ad' : 'Ad • Sponsored'}
        </span>
        <span className="text-[0.6875rem] font-bold text-stone-600">
          {isHi ? 'सात्विक व सुरक्षित' : 'Family-Safe'}
        </span>
      </div>

      <div className="flex-1 rounded-xl bg-white/85 border border-amber-200/80 p-3.5 flex flex-col justify-center space-y-1.5">
        <p className="text-sm font-black text-amber-950 leading-snug">
          {isHi
            ? 'आस्था : पूजा जाप — निःशुल्क ग्रंथ व पंचांग सेवा'
            : 'Aastha : Puja Jaap — Free Scriptures & Daily Panchang'}
        </p>
        <p className="text-xs text-stone-700 leading-relaxed">
          {isHi
            ? 'जप माला और आरती में कभी कोई विज्ञापन नहीं आता। यदि आप सभी 72 ग्रंथों को 24 घंटे बिना विज्ञापन के पढ़ना चाहते हैं, तो एक छोटा स्वैच्छिक वीडियो देखें।'
            : 'Chanting and Aarti stay strictly ad-free. Watch one short optional video to enjoy 24 hours of ad-free reading across all 72 scriptures.'}
        </p>
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={handleUnlockAdFree}
        aria-label={isHi ? 'वीडियो देखकर 24 घंटे विज्ञापन मुक्त पाएं' : 'Watch video for 24h ad-free mode'}
        className="w-full min-h-[44px] px-4 rounded-xl bg-orange-700 hover:bg-orange-800 text-white font-black text-xs shadow-xs active:scale-95 transition-all disabled:opacity-60"
      >
        {busy
          ? (isHi ? 'लोड हो रहा है...' : 'Loading...')
          : (isHi ? '▶ छोटा वीडियो देखें — 24 घंटे विज्ञापन मुक्त' : '▶ Watch Short Video — 24h Ad-Free')}
      </button>
    </div>
  );
};
