import React, { useState } from 'react';
import { UserProfile, LanguageCode } from '../types';
import { getTranslations } from '../utils/i18n';
import { useAppLanguage } from '../contexts/LanguageContext';
import { APP_LANGUAGES_META } from '../utils/indicScriptEngine';
import { Bell, User, Globe } from 'lucide-react';

interface HeaderProps {
  userProfile: UserProfile;
  onOpenProfile: () => void;
  onOpenSeva?: () => void;
  onOpenMantraLibrary?: () => void;
  onToggleLanguage?: () => void;
  onOpenNotifications?: () => void;
  unreadNotificationsCount?: number;
  onOpenKundali?: () => void;
  onOpenHastRekha?: () => void;
  onOpenAnkaJyotish?: () => void;
  onOpenSamadhan?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  userProfile,
  onOpenProfile,
  onOpenSeva,
  onOpenNotifications,
  unreadNotificationsCount = 0
}) => {
  const lang: LanguageCode = userProfile.language || 'hi';
  const t = getTranslations(lang);
  const { preferredLanguage, meta, localize, onSelectLanguage } = useAppLanguage();
  const [showLangMenu, setShowLangMenu] = useState(false);

  return (
    <header className="w-full bg-gradient-to-r from-[#7C2D12] via-[#9A3412] to-[#7C2D12] border-b-2 border-amber-400/90 shadow-[0_4px_20px_rgba(124,45,18,0.3)] text-white sticky top-0 z-40 select-none pt-[env(safe-area-inset-top,0px)]">
      <div className="max-w-xl mx-auto px-2.5 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-2">
        {/* High Contrast Ultra-Recognizable Sanatan Logo & Branding */}
        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 overflow-hidden">
          {/* Pro 3D Satvik Logo Emblem with 24K Gold Bezel */}
          <div className="relative shrink-0 transition-transform active:scale-95">
            <img
              src="/logo.png?v=5"
              alt="Aastha : Puja Jaap"
              className="w-9 h-9 sm:w-11 sm:h-11 object-contain rounded-2xl drop-shadow-[0_4px_14px_rgba(0,0,0,0.5)] filter contrast-105"
            />
          </div>
          <div className="flex flex-col justify-center min-w-0 overflow-hidden">
            <div className="flex items-center gap-1 sm:gap-1.5 leading-normal min-w-0">
              <h1 className="text-base sm:text-2xl font-black tracking-wide text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] leading-tight truncate">
                {localize('आस्था', 'Aastha')}
              </h1>
              <span className="px-1.5 py-0.5 rounded-full bg-gradient-to-r from-yellow-300 via-amber-400 to-amber-500 text-stone-950 font-black text-[9px] sm:text-xs tracking-wider shadow-sm border border-yellow-200 uppercase shrink-0 leading-tight whitespace-nowrap">
                {localize('पूजा जाप', 'Puja Jaap')}
              </span>
            </div>
          </div>
        </div>

        {/* High Contrast Language, Notification, Seva & Profile Buttons */}
        <div className="flex items-center gap-1 sm:gap-2 relative shrink-0">
          {/* Primary Language Switcher */}
          <button
            type="button"
            onClick={() => setShowLangMenu((v) => !v)}
            className="px-2 py-2 rounded-2xl bg-black/25 hover:bg-black/40 border border-amber-300/60 text-amber-100 transition-all active:scale-95 shadow-sm flex items-center gap-1 text-[11px] font-black"
            title={localize('भाषा बदलें', 'Change Language')}
            aria-label="Change Language"
          >
            <Globe className="w-4 h-4 text-amber-300" />
            <span className="hidden xs:inline uppercase">{preferredLanguage}</span>
          </button>

          {showLangMenu && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowLangMenu(false)}
              />
              <div className="absolute right-0 top-12 z-50 w-56 max-h-80 overflow-y-auto bg-white text-gray-900 rounded-2xl shadow-2xl border-2 border-amber-400 p-1.5 grid grid-cols-1 gap-1">
                {APP_LANGUAGES_META.map((item) => {
                  const active = item.id === preferredLanguage;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectLanguage(item.id);
                        setShowLangMenu(false);
                      }}
                      className={`w-full px-3 py-2 rounded-xl text-left text-xs font-bold flex items-center justify-between transition-colors ${
                        active
                          ? 'bg-orange-600 text-white'
                          : 'hover:bg-amber-50 text-gray-800'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{item.flag}</span>
                        <span>{item.nativeName}</span>
                      </span>
                      <span className={`text-[10px] ${active ? 'text-amber-200' : 'text-gray-400'}`}>
                        {item.englishName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Seva / Donation / Rating Button */}
          {onOpenSeva && (
            <button
              type="button"
              onClick={onOpenSeva}
              className="p-2 sm:p-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-stone-950 font-black text-xs transition-all active:scale-95 shadow-md border border-yellow-200 flex items-center gap-1"
              title={localize('धर्म सेवा, दान व सहयोग', 'Seva & Support')}
              aria-label="Seva"
            >
              <span className="text-sm">🪔</span>
              <span className="hidden sm:inline text-[11px] font-black">{localize('सेवा', 'Seva')}</span>
            </button>
          )}

          {/* Notification Button */}
          {onOpenNotifications && (
            <button
              type="button"
              onClick={onOpenNotifications}
              className="relative p-2.5 rounded-2xl bg-black/25 hover:bg-black/40 border-1.5 border-amber-300/60 text-amber-100 transition-all active:scale-95 shadow-sm hover:border-amber-300"
              title={lang === 'hi' ? 'सूचनाएं' : 'Notifications'}
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5 text-amber-300 stroke-[2.4]" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-black leading-none flex items-center justify-center shadow-md ring-2 ring-white">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>
          )}

          {/* Profile Button */}
          <button
            type="button"
            onClick={onOpenProfile}
            className="p-2.5 rounded-2xl bg-black/25 hover:bg-black/40 border-1.5 border-amber-300/60 text-amber-100 transition-all active:scale-95 shadow-sm hover:border-amber-300 flex items-center justify-center"
            title={t.profileBtn}
            aria-label="Profile"
          >
            <User className="w-5 h-5 text-amber-300 stroke-[2.4]" />
          </button>
        </div>
      </div>
    </header>
  );
};
