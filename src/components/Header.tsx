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
    <header className="fixed top-0 left-0 right-0 z-[10000] w-full aastha-chrome-top select-none pt-[env(safe-area-inset-top,0px)] pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)]">
      <div className="max-w-lg mx-auto px-2.5 sm:px-3.5 py-2 flex items-center justify-between gap-1.5 sm:gap-2">
        {/* Regal Sacred Sanatan Logo & Brand */}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="shrink-0 w-9 h-9 rounded-[12px] overflow-hidden border border-amber-300/60 bg-gradient-to-tr from-amber-100 to-white shadow-sm">
            <img
              src="/logo.png?v=6"
              alt="Aastha : Puja Jaap"
              width="36"
              height="36"
              decoding="async"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <h1 className="text-[16px] sm:text-[19px] font-extrabold tracking-tight text-white leading-tight truncate">
              {localize('आस्था', 'Aastha')}
            </h1>
            <span className="text-[11px] font-semibold text-amber-200 tracking-wide leading-tight mt-0.5 truncate">
              {localize('पूजा जाप', 'Puja Jaap')}
            </span>
          </div>
        </div>

        {/* Clean 40x40 Touch-Target Action Icons (Ivory/Gold on Temple Maroon) */}
        <div className="flex items-center gap-0.5 sm:gap-1 relative shrink-0">
          {/* Primary Language Switcher */}
          <button
            type="button"
            onClick={() => setShowLangMenu((v) => !v)}
            className="min-w-[40px] min-h-[40px] px-2 rounded-full bg-white/12 hover:bg-white/20 border border-amber-300/35 text-amber-100 transition-colors active:scale-95 flex items-center justify-center gap-1 text-xs font-bold"
            title={localize('भाषा बदलें', 'Change Language')}
            aria-label={localize('भाषा बदलें', 'Change Language')}
          >
            <Globe className="w-[18px] h-[18px] text-amber-200 stroke-[1.9]" />
            <span className="hidden sm:inline uppercase text-[11px] text-white">{preferredLanguage}</span>
          </button>

          {showLangMenu && (
            <>
              <div
                className="fixed inset-0 z-[10001]"
                onClick={() => setShowLangMenu(false)}
              />
              <div
                data-no-translit="true"
                className="absolute right-0 top-12 z-[10002] w-56 max-w-[calc(100vw-1rem)] max-h-80 overflow-y-auto bg-white text-stone-900 rounded-2xl shadow-xl border border-stone-200/90 p-1.5 grid grid-cols-1 gap-0.5"
              >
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
                      className={`w-full min-h-[40px] px-3 py-2 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition-colors ${
                        active
                          ? 'bg-[#8C3412] text-white'
                          : 'hover:bg-stone-100 text-stone-800'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{item.flag}</span>
                        <span>{item.nativeName}</span>
                      </span>
                      <span className={`text-[11px] ${active ? 'text-amber-100' : 'text-stone-500'}`}>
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
              className="min-w-[40px] min-h-[40px] px-2 rounded-full bg-gradient-to-br from-amber-300/25 to-amber-500/20 hover:bg-amber-300/35 border border-amber-300/45 text-amber-100 font-bold text-xs transition-colors active:scale-95 flex items-center justify-center gap-1"
              title={localize('धर्म सेवा, दान व सहयोग', 'Seva & Support')}
              aria-label={localize('सेवा', 'Seva')}
            >
              <span className="text-[15px] leading-none">🪔</span>
              <span className="hidden sm:inline text-[11px] font-bold">{localize('सेवा', 'Seva')}</span>
            </button>
          )}

          {/* Notification Button */}
          {onOpenNotifications && (
            <button
              type="button"
              onClick={onOpenNotifications}
              className="relative min-w-[40px] min-h-[40px] rounded-full bg-white/12 hover:bg-white/20 border border-amber-300/35 text-amber-100 transition-colors active:scale-95 flex items-center justify-center"
              title={lang === 'hi' ? 'सूचनाएं' : 'Notifications'}
              aria-label={lang === 'hi' ? 'सूचनाएं' : 'Notifications'}
            >
              <Bell className="w-[18px] h-[18px] text-amber-200 stroke-[1.9]" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-bold leading-none flex items-center justify-center ring-2 ring-[#C8460C]">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>
          )}

          {/* Profile Button */}
          <button
            type="button"
            onClick={onOpenProfile}
            className="min-w-[40px] min-h-[40px] rounded-full bg-white/12 hover:bg-white/20 border border-amber-300/35 text-amber-100 transition-colors active:scale-95 flex items-center justify-center"
            title={t.profileBtn}
            aria-label={t.profileBtn}
          >
            <User className="w-[18px] h-[18px] text-amber-200 stroke-[1.9]" />
          </button>
        </div>
      </div>
    </header>
  );
};
