import React from 'react';
import { LanguageCode } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { useAppLanguage } from '../contexts/LanguageContext';

export type BottomNavTab = 'home' | 'jaap' | 'mantra' | 'guide' | 'setup' | 'siddhi' | 'alerts';

interface NavItem {
  id: BottomNavTab;
  label: string;
  sublabel: string;
  badge?: number;
}

interface BottomNavBarProps {
  activeTab: BottomNavTab;
  onTabChange: (tab: BottomNavTab) => void;
  language?: LanguageCode;
  unreadAlertsCount?: number;
}

/* -------------------------------------------------------------
 * 1. SACRED TEMPLE HOME ICON (दिव्य मन्दिर शिखर व तोरण)
 * ------------------------------------------------------------- */
const TempleHomeIcon: React.FC<{ active: boolean }> = ({ active }) => (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    className={`transition-all duration-300 ${
      active
        ? 'scale-110 drop-shadow-[0_0_10px_rgba(255,255,255,0.95)] brightness-125'
        : 'opacity-85 group-hover:opacity-100 group-hover:scale-105'
    }`}
  >
    {/* Flag on Pinnacle */}
    <path
      d="M12 2V4.5M12 2.5L15 4L12 5.5"
      stroke={active ? '#FFFFFF' : '#FDBA74'}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill={active ? '#FFFFFF' : 'none'}
    />
    {/* Kalash Pinnacle */}
    <circle cx="12" cy="5" r="1.2" fill={active ? '#FFFFFF' : '#FDBA74'} />
    {/* Temple Shikhar Dome */}
    <path
      d="M12 6L7 12H17L12 6Z"
      fill={active ? '#FFFFFF' : 'url(#templeGradInactive)'}
      stroke={active ? '#FFFFFF' : '#FDBA74'}
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    {/* Temple Main Sanctum Body */}
    <path
      d="M6 12H18V21.5C18 21.8 17.8 22 17.5 22H6.5C6.2 22 6 21.8 6 21.5V12Z"
      fill={active ? 'rgba(255,255,255,0.22)' : '#450A0A'}
      stroke={active ? '#FFFFFF' : '#FDBA74'}
      strokeWidth="1.5"
    />
    {/* Sanctum Garbhagriha Archway Door */}
    <path
      d="M10 22V16.5C10 15.4 10.9 14.5 12 14.5C13.1 14.5 14 15.4 14 16.5V22"
      fill={active ? '#FFFFFF' : '#FED7AA'}
      stroke={active ? '#FFFFFF' : '#FDBA74'}
      strokeWidth="1.2"
    />
    {/* Pillar accents */}
    <line x1="7.5" y1="13" x2="7.5" y2="21" stroke={active ? '#FFFFFF' : '#FDBA74'} strokeWidth="1" strokeDasharray="1.5 1.5" />
    <line x1="16.5" y1="13" x2="16.5" y2="21" stroke={active ? '#FFFFFF' : '#FDBA74'} strokeWidth="1" strokeDasharray="1.5 1.5" />
    <defs>
      <linearGradient id="templeGradInactive" x1="12" y1="6" x2="12" y2="12" gradientUnits="userSpaceOnUse">
        <stop stopColor="#EA580C" />
        <stop offset="1" stopColor="#9A3412" />
      </linearGradient>
    </defs>
  </svg>
);

/* -------------------------------------------------------------
 * 2. ELEVATED ROSARY MALA JAAP ICON (108 दिव्य मनका माला)
 * ------------------------------------------------------------- */
const MalaCenterIcon: React.FC<{ active: boolean }> = ({ active }) => (
  <svg
    viewBox="0 0 28 28"
    width="22"
    height="22"
    fill="none"
    className={`transition-all duration-300 ${
      active
        ? 'scale-110 drop-shadow-[0_0_12px_rgba(255,255,255,1)] brightness-125'
        : 'opacity-90 group-hover:scale-105'
    }`}
  >
    {/* Outer Rosary Circle */}
    <circle
      cx="14"
      cy="13"
      r="9.5"
      stroke={active ? '#FFFFFF' : '#FED7AA'}
      strokeWidth="1.8"
      strokeDasharray="2.5 1.5"
    />
    {/* 8 Primary Compass Beads */}
    <circle cx="14" cy="3.5" r="2" fill={active ? '#FFFFFF' : '#FED7AA'} stroke="#781508" strokeWidth="0.8" />
    <circle cx="20.5" cy="6" r="1.6" fill={active ? '#FFFFFF' : '#FDBA74'} />
    <circle cx="23.5" cy="13" r="1.6" fill={active ? '#FFFFFF' : '#FDBA74'} />
    <circle cx="20.5" cy="20" r="1.6" fill={active ? '#FFFFFF' : '#FDBA74'} />
    <circle cx="14" cy="22.5" r="2" fill={active ? '#FFFFFF' : '#FED7AA'} stroke="#781508" strokeWidth="0.8" />
    <circle cx="7.5" cy="20" r="1.6" fill={active ? '#FFFFFF' : '#FDBA74'} />
    <circle cx="4.5" cy="13" r="1.6" fill={active ? '#FFFFFF' : '#FDBA74'} />
    <circle cx="7.5" cy="6" r="1.6" fill={active ? '#FFFFFF' : '#FDBA74'} />

    {/* Sacred Central Meru Bead & Tassel */}
    <path
      d="M12.5 22.5H15.5L14.5 25H13.5L12.5 22.5Z"
      fill={active ? '#FFFFFF' : '#FDBA74'}
    />
    <path
      d="M14 25L11.5 28M14 25L14 28.5M14 25L16.5 28"
      stroke={active ? '#FFFFFF' : '#FDBA74'}
      strokeWidth="1.6"
      strokeLinecap="round"
    />

    {/* Inner Sacred Center Bead */}
    <circle cx="14" cy="13" r="3" fill={active ? '#FFFFFF' : '#9A3412'} />
    <circle cx="14" cy="13" r="1.2" fill={active ? '#9A3412' : '#FFFFFF'} />
  </svg>
);

/* -------------------------------------------------------------
 * 3. SACRED OM & MANTRA CHANTING ICON (दिव्य ॐ एवं मंत्र नाद)
 * ------------------------------------------------------------- */
const MantraOmIcon: React.FC<{ active: boolean }> = ({ active }) => (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    className={`transition-all duration-300 ${
      active
        ? 'scale-110 drop-shadow-[0_0_10px_rgba(255,255,255,0.95)] brightness-125'
        : 'opacity-85 group-hover:opacity-100 group-hover:scale-105'
    }`}
  >
    {/* Sacred Devanagari AUM (ॐ) Glyph Structure */}
    <path
      d="M6 7.5C6 5.5 8 4 10 4C12 4 13.5 5.5 13.5 7.5C13.5 9 12.5 10.5 11 11.5C13 12 14.5 13.5 14.5 16C14.5 18.5 12.5 20.5 9.5 20.5C7 20.5 5 19 4.5 17"
      stroke={active ? '#FFFFFF' : '#FDBA74'}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path
      d="M11 11.5C13.5 11.5 16.5 12.5 18 15C19.5 17.5 19 20 18.5 20.5"
      stroke={active ? '#FFFFFF' : '#FDBA74'}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Chandrabindu (चन्द्रबिन्दु) */}
    <path
      d="M15 5C17.5 5 19.5 6.5 20 7.5"
      stroke={active ? '#FFFFFF' : '#FDBA74'}
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="18" cy="3.5" r="1.3" fill={active ? '#FFFFFF' : '#FDBA74'} />
  </svg>
);

/* -------------------------------------------------------------
 * 4. SACRED SIDDHI KALASH ICON (मंगल कलश एवं सिद्धि अभिलेख)
 * ------------------------------------------------------------- */
const SiddhiKalashIcon: React.FC<{ active: boolean }> = ({ active }) => (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    className={`transition-all duration-300 ${
      active
        ? 'scale-110 drop-shadow-[0_0_10px_rgba(255,255,255,0.95)] brightness-125'
        : 'opacity-85 group-hover:opacity-100 group-hover:scale-105'
    }`}
  >
    {/* Coconut (श्रीफल) */}
    <ellipse cx="12" cy="5.5" rx="3.5" ry="3" fill={active ? '#FFFFFF' : '#9A3412'} stroke={active ? '#FFFFFF' : '#FDBA74'} strokeWidth="1.2" />
    {/* Mango Leaves (आम्रपल्लव) */}
    <path d="M12 5L8 7.5L10 9" stroke={active ? '#FFFFFF' : '#22C55E'} strokeWidth="1.5" strokeLinecap="round" fill="none" />
    <path d="M12 5L16 7.5L14 9" stroke={active ? '#FFFFFF' : '#22C55E'} strokeWidth="1.5" strokeLinecap="round" fill="none" />
    {/* Kalash Neck Ring */}
    <path d="M9 9H15" stroke={active ? '#FFFFFF' : '#FED7AA'} strokeWidth="2" strokeLinecap="round" />
    {/* Kalash Pot Body */}
    <path
      d="M9 10C7.5 11.5 6 13.5 6 16.5C6 19.5 8.7 22 12 22C15.3 22 18 19.5 18 16.5C18 13.5 16.5 11.5 15 10H9Z"
      fill={active ? 'rgba(255,255,255,0.25)' : '#581308'}
      stroke={active ? '#FFFFFF' : '#FDBA74'}
      strokeWidth="1.5"
    />
    {/* Sacred Swastik / Tripund Accent on Pot */}
    <path d="M10 16H14M12 14V18" stroke={active ? '#FFFFFF' : '#FED7AA'} strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

/* -------------------------------------------------------------
 * 5. SACRED DIYA & SETTINGS ICON (अखण्ड ज्योति दीपक व साधना विधान)
 * ------------------------------------------------------------- */
const SettingsDiyaIcon: React.FC<{ active: boolean }> = ({ active }) => (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    className={`transition-all duration-300 ${
      active
        ? 'scale-110 drop-shadow-[0_0_10px_rgba(255,255,255,0.95)] brightness-125'
        : 'opacity-85 group-hover:opacity-100 group-hover:scale-105'
    }`}
  >
    {/* Sacred Akhand Flame (अखण्ड ज्योति लौ) */}
    <path
      d="M12 2C12 2 15 5.5 15 8C15 9.7 13.7 11 12 11C10.3 11 9 9.7 9 8C9 5.5 12 2 12 2Z"
      fill={active ? '#FFFFFF' : 'url(#flameGradInactive)'}
      stroke={active ? '#FFFFFF' : '#FDBA74'}
      strokeWidth="1"
    />
    {/* Inner Radiant Core */}
    <ellipse cx="12" cy="8.5" rx="1.5" ry="2" fill={active ? '#9A3412' : '#FFFFFF'} />

    {/* Brass Lamp Base (पीतल का दीया पात्र) */}
    <path
      d="M4 13C4.5 16.5 8 19 12 19C16 19 19.5 16.5 20 13H4Z"
      fill={active ? 'rgba(255,255,255,0.25)' : '#581308'}
      stroke={active ? '#FFFFFF' : '#FDBA74'}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    {/* Diya Pedestal Stand */}
    <path d="M10 19L9 22H15L14 19" stroke={active ? '#FFFFFF' : '#FDBA74'} strokeWidth="1.5" strokeLinejoin="round" />
    <defs>
      <linearGradient id="flameGradInactive" x1="12" y1="2" x2="12" y2="11" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FED7AA" />
        <stop offset="1" stopColor="#EA580C" />
      </linearGradient>
    </defs>
  </svg>
);

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeTab,
  onTabChange,
  language = 'hi'
}) => {
  const { localize } = useAppLanguage();
  const isHindi = language === 'hi';

  const navItems: NavItem[] = [
    {
      id: 'home',
      label: localize('होम', 'Home'),
      sublabel: localize('मुख्य द्वार', 'Sanctum')
    },
    {
      id: 'mantra',
      label: localize('मंत्र', 'Mantras'),
      sublabel: localize('सर्व श्रेणियां', 'Chants')
    },
    {
      id: 'jaap',
      label: localize('जाप', 'Jaap'),
      sublabel: localize('साधना माला', 'Mala Jaap')
    },
    {
      id: 'siddhi',
      label: localize('सिद्धि', 'Records'),
      sublabel: localize('सिद्धि व रिकॉर्ड', 'Siddhi')
    },
    {
      id: 'setup',
      label: localize('विधान', 'Settings'),
      sublabel: localize('प्रोफ़ाइल व सेवा', 'Profile')
    }
  ];

  const handleTabClick = (tabId: BottomNavTab) => {
    audioEngine.triggerVibration(15);
    onTabChange(tabId);
  };

  const renderIcon = (tabId: BottomNavTab, isActive: boolean) => {
    switch (tabId) {
      case 'home':
        return <TempleHomeIcon active={isActive} />;
      case 'mantra':
        return <MantraOmIcon active={isActive} />;
      case 'jaap':
        return <MalaCenterIcon active={isActive} />;
      case 'siddhi':
        return <SiddhiKalashIcon active={isActive} />;
      case 'setup':
        return <SettingsDiyaIcon active={isActive} />;
      default:
        return <TempleHomeIcon active={isActive} />;
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-[60] bg-gradient-to-r from-[#7C2D12] via-[#9A3412] to-[#7C2D12] border-t-2 border-amber-400/90 shadow-[0_-8px_30px_rgba(124,45,18,0.4)] backdrop-blur-xl select-none pb-[env(safe-area-inset-bottom,0px)]">
      <div className="max-w-lg mx-auto flex items-end justify-around px-2 py-0.5">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const isJaapCenter = item.id === 'jaap';

          // SPECIAL ELEVATED 3D FLOATING CENTER BUTTON FOR JAAP
          if (isJaapCenter) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabClick(item.id)}
                className="relative -top-2.5 flex flex-col items-center justify-center transition-all duration-300 active:scale-95 group focus:outline-none z-10"
              >
                {/* 24K Gold Ambient Pulsing Halo Ring */}
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center p-0.5 transition-all duration-300 shadow-xl ${
                    isActive
                      ? 'bg-gradient-to-b from-white via-amber-100 to-white shadow-[0_0_20px_rgba(255,255,255,0.9)] ring-2 ring-white scale-105'
                      : 'bg-gradient-to-b from-amber-400 via-orange-600 to-amber-700 shadow-[0_4px_16px_rgba(0,0,0,0.5)] ring-2 ring-amber-400/50 hover:scale-105'
                  }`}
                >
                  {/* Inner Satvik Sanctum Dome */}
                  <div className="w-full h-full rounded-full bg-gradient-to-b from-[#9A3412] to-[#7C2D12] flex items-center justify-center border border-amber-300/50">
                    <MalaCenterIcon active={isActive} />
                  </div>
                </div>

                {/* Center Title Badge */}
                <span
                  className={`mt-0.5 text-[10px] sm:text-[11px] font-black tracking-wide leading-none transition-all ${
                    isActive
                      ? 'text-white drop-shadow-[0_1px_4px_rgba(255,255,255,0.75)]'
                      : 'text-amber-200 font-bold group-hover:text-amber-100'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          }

          // STANDARD DOCK BUTTONS
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTabClick(item.id)}
              className="flex-1 flex flex-col items-center justify-center py-0.5 px-1 rounded-2xl transition-all duration-200 relative group active:scale-95 focus:outline-none"
            >
              {/* Active White Shrine Beacon Bar & Ambient Glow */}
              {isActive && (
                <>
                  <div className="absolute -top-0.5 w-7 h-1 rounded-full bg-white shadow-[0_0_10px_#FFFFFF]" />
                  <div className="absolute inset-0 bg-gradient-to-b from-white/15 via-black/30 to-black/45 rounded-2xl border border-white/70 shadow-[0_0_12px_rgba(255,255,255,0.3)] -z-10" />
                </>
              )}

              {/* Inactive Hover Capsule */}
              {!isActive && (
                <div className="absolute inset-0 rounded-2xl hover:bg-black/20 transition-all -z-10" />
              )}

              {/* Icon Container */}
              <div className="relative leading-normal mb-0 flex items-center justify-center h-5">
                {renderIcon(item.id, isActive)}
                {item.badge && item.badge > 0 && (
                  <span className="absolute -top-1 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-red-600 text-white text-[9px] font-black leading-none flex items-center justify-center shadow-md ring-1 ring-white">
                    {item.badge}
                  </span>
                )}
              </div>

              {/* Tab Title: Bright White when active */}
              <span
                className={`tracking-wide text-center leading-none py-0.5 transition-all duration-150 ${
                  isActive
                    ? 'text-[11px] sm:text-xs font-black text-white drop-shadow-[0_1px_4px_rgba(255,255,255,0.75)]'
                    : 'text-[10px] sm:text-[11px] font-bold text-amber-200/85 group-hover:text-amber-100'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
