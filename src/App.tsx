import { sadhanaHistoryManager } from './utils/sadhanaHistoryManager';
import { isCityInDatabase } from './utils/kundaliEngine';
import React, { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import {
  UserProfile,
  MantraItem,
  LanguageCode,
  AppLanguageId,
  CountingMode,
  BellSoundType,
  ShankhSoundType,
  MalaBeadVisualType,
  AmbienceSoundType,
  VoiceProfileId
} from './types';
import { NetworkGuard } from './components/NetworkGuard';
import { Header } from './components/Header';
import { AdMobNativeCard } from './components/AdMobNativeCard';
import { BottomNavBar, BottomNavTab } from './components/BottomNavBar';
import { TabVisible, dismissTabDialog } from './components/TabLifecycle';
import type { VerificationRedirectTarget } from './components/SankalpOnboarding';
import type { JyotishTabType } from './components/KundaliSamadhanModal';
import type { ScriptureCategory } from './components/SacredGranthReaderModal';
import type { SevaTab } from './components/SevaCommunityModal';
import { IS_RAZORPAY_DEMO_MODE } from './utils/razorpayService';
import { isPlayStoreChannel } from './config/buildChannel';

import { MainLandingPage as Landing } from './components/MainLandingPage';
const RazorpayDemoModal = lazy(() =>
  import('./components/RazorpayDemoModal').then((m) => ({ default: m.RazorpayDemoModal }))
);

const DEFAULT_FALLBACK_MANTRA: MantraItem = {
  id: 'nitya-shiva-panchakshari',
  name: 'शिव पंचाक्षरी महामंत्र',
  text: 'ॐ नमः शिवाय',
  deity: 'shiva',
  deityLabel: 'श्री शिव जी',
  category: 'sadhu',
  categoryLabel: 'साधु, सिद्ध व नाम मंत्र',
  meaning: 'मैं समस्त जगत के आधार कल्याणकारी भगवान शिव को नमन करता हूँ।',
  benefits: 'मानसिक शांति, भय मुक्ति एवं आध्यात्मिक उन्नति।'
};

// The navigation shell recreates handlers on every tab switch. Keep handler
// identities stable while forwarding clicks to the latest committed props.
function memoizeTab<P extends object>(Page: React.ComponentType<P>) {
  const View = React.memo<P & { refreshHour?: number }>(props => React.createElement(Page, props));
  return function CachedTab(props: P & { refreshHour?: number }) {
    const { refreshHour, ...data } = props;
    const latest = useRef(props);
    React.useLayoutEffect(() => { latest.current = props; });
    const [handlers] = useState(() => new Map<string, (...args: unknown[]) => unknown>());
    const forwarded = { ...data } as Record<string, unknown>;
    for (const [name, value] of Object.entries(data)) {
      if (!/^on[A-Z]/.test(name) || typeof value !== 'function') continue;
      if (!handlers.has(name)) handlers.set(name, (...args) => {
        const fn = (latest.current as Record<string, unknown>)[name];
        if (typeof fn === 'function') return fn(...args);
      });
      forwarded[name] = handlers.get(name);
    }
    return <View {...(forwarded as P)} refreshHour={refreshHour} />;
  };
}
const MainLandingPage = memoizeTab(Landing);
const MantraSelectionPage = memoizeTab(lazy(() =>
  import('./components/MantraSelectionPage').then((m) => ({ default: m.MantraSelectionPage }))
));
const MantraGuidePage = lazy(() =>
  import('./components/MantraGuidePage').then((m) => ({ default: m.MantraGuidePage }))
);
const SadhanaSetupPage = memoizeTab(lazy(() =>
  import('./components/SadhanaSetupPage').then((m) => ({ default: m.SadhanaSetupPage }))
));
const FullScreenRewardAdModal = lazy(() =>
  import('./components/FullScreenRewardAdModal').then((m) => ({ default: m.FullScreenRewardAdModal }))
);
const JaapPage = lazy(() =>
  import('./components/JaapPage').then((m) => ({ default: m.JaapPage }))
);
const SankalpOnboarding = lazy(() =>
  import('./components/SankalpOnboarding').then((m) => ({ default: m.SankalpOnboarding }))
);
const NotificationCenterModal = lazy(() =>
  import('./components/NotificationCenterModal').then((m) => ({ default: m.NotificationCenterModal }))
);
const AutoUpdateModal = lazy(() =>
  import('./components/AutoUpdateModal').then((m) => ({ default: m.AutoUpdateModal }))
);
const SiddhiStatsPage = memoizeTab(lazy(() =>
  import('./components/SiddhiStatsPage').then((m) => ({ default: m.SiddhiStatsPage }))
));
const SiddhiCertificateModal = lazy(() =>
  import('./components/SiddhiCertificateModal').then((m) => ({ default: m.SiddhiCertificateModal }))
);

const KundaliSamadhanModal = lazy(() =>
  import('./components/KundaliSamadhanModal').then((m) => ({ default: m.KundaliSamadhanModal }))
);
const AajKaDinModal = lazy(() =>
  import('./components/AajKaDinModal').then((m) => ({ default: m.AajKaDinModal }))
);
const ChalisaSangrahModal = lazy(() =>
  import('./components/ChalisaSangrahModal').then((m) => ({ default: m.ChalisaSangrahModal }))
);
const AartiSangrahModal = lazy(() =>
  import('./components/AartiSangrahModal').then((m) => ({ default: m.AartiSangrahModal }))
);
const GranthSangrahModal = lazy(() =>
  import('./components/GranthSangrahModal').then((m) => ({ default: m.GranthSangrahModal }))
);
const VedUpanishadModal = lazy(() =>
  import('./components/VedUpanishadModal').then((m) => ({ default: m.VedUpanishadModal }))
);
const AnkaGyanModal = lazy(() =>
  import('./components/AnkaGyanModal').then((m) => ({ default: m.AnkaGyanModal }))
);
const SacredGranthReaderModal = lazy(() =>
  import('./components/SacredGranthReaderModal').then((m) => ({ default: m.SacredGranthReaderModal }))
);
const DivineMantraSuggestionModal = lazy(() =>
  import('./components/DivineMantraSuggestionModal').then((m) => ({ default: m.DivineMantraSuggestionModal }))
);
const SevaCommunityModal = lazy(() =>
  import('./components/SevaCommunityModal').then((m) => ({ default: m.SevaCommunityModal }))
);
const MantraMahakoshModal = lazy(() =>
  import('./components/MantraMahakoshModal').then((m) => ({ default: m.MantraMahakoshModal }))
);
const MandirLiveDarshanModal = lazy(() =>
  import('./components/MandirLiveDarshanModal').then((m) => ({ default: m.MandirLiveDarshanModal }))
);
const SacredYantraMahakoshModal = lazy(() =>
  import('./components/SacredYantraMahakoshModal').then((m) => ({ default: m.SacredYantraMahakoshModal }))
);
const KarMalaMudraGuide = lazy(() =>
  import('./components/KarMalaMudraGuide').then((m) => ({ default: m.KarMalaMudraGuide }))
);
const RatnaGyanModal = lazy(() =>
  import('./components/RatnaGyanModal').then((m) => ({ default: m.RatnaGyanModal }))
);
const SanatanTotkeModal = lazy(() =>
  import('./components/SanatanTotkeModal').then((m) => ({ default: m.SanatanTotkeModal }))
);
const AyurvedaModal = lazy(() =>
  import('./components/AyurvedaModal').then((m) => ({ default: m.AyurvedaModal }))
);
const YogaModal = lazy(() =>
  import('./components/YogaModal').then((m) => ({ default: m.YogaModal }))
);
const NaamSamputitMantraModal = lazy(() =>
  import('./components/NaamSamputitMantraModal').then((m) => ({ default: m.NaamSamputitMantraModal }))
);
const WidgetGuideModal = lazy(() =>
  import('./components/WidgetGuideModal').then((m) => ({ default: m.WidgetGuideModal }))
);
const SanskritPronunciationStudioModal = lazy(() =>
  import('./components/SanskritPronunciationStudioModal').then((m) => ({ default: m.SanskritPronunciationStudioModal }))
);
import { updateEngine, UpdateCheckResult } from './utils/updateEngine';
import { calculateMantraRecommendedDuration } from './utils/ttsEngine';
import { scriptureBookmarkManager } from './utils/scriptureBookmarkManager';
import { scrollToTop } from './utils/scrollHelper';
import { LanguageProvider } from './contexts/LanguageContext';
import { getAppLanguageMeta } from './utils/indicScriptEngine';
import { admobService } from './utils/admobService';
import { verifyAppIntegrity } from './utils/securityGuard';
import { getSecureJson, setSecureJson } from './utils/secureStorage';

const DEFAULT_PROFILE: UserProfile = {
  name: '',
  gotra: '',
  kulDevta: '',
  ishtDevta: 'vishnu',
  gender: 'male',
  isProfileSet: false,
  language: 'hi',
  totalMalasCompletedAllTime: 0,
  totalBeadsAllTime: 0,
  dailyStreak: 1
};

function calculateNewStreak(lastJaapDateStr?: string, currentStreak: number = 1): number {
  if (!lastJaapDateStr) return 1;
  try {
    // Compare IST calendar dates consistently with sadhanaHistoryManager
    const toIstMidnightMs = (d: Date) => {
      const ist = new Date(d.getTime() + 5.5 * 60 * 60 * 1000);
      return Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate());
    };
    const nowDate = toIstMidnightMs(new Date());
    const lastDate = toIstMidnightMs(new Date(lastJaapDateStr));
    const diffDays = Math.round((nowDate - lastDate) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return Math.max(1, currentStreak);
    } else if (diffDays === 1) {
      return Math.max(1, currentStreak) + 1;
    } else {
      return 1;
    }
  } catch {
    return 1;
  }
}

// Retain scroll and selection state without reconciling hidden tabs on every bead.
// Keep the off-screen DOM inert without invalidating the computed style of every child.
const enableTab = (node: HTMLDivElement | null) => { if (node) node.inert = false; };
const muteInactiveTab = (node: HTMLDivElement | null) => {
  if (node) node.inert = true;
};

const CachedContent = React.memo(
  ({ children }: React.PropsWithChildren<{ visible: boolean; pauseOnHide?: boolean }>) => <>{children}</>,
  (prev, next) => !next.visible && (!next.pauseOnHide || !prev.visible)
);

function TabContent(props: React.ComponentProps<typeof CachedContent>) {
  return (
    <TabVisible.Provider value={props.visible}>
      <Suspense fallback={<div role="progressbar" aria-busy="true" className="mx-4 mt-3 h-44 rounded-2xl bg-orange-100" />}>
        <CachedContent {...props} />
      </Suspense>
    </TabVisible.Provider>
  );
}

function VoiceNotice() {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let timer: number;
    const warn = () => {
      setFailed(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setFailed(false), 4200);
    };
    window.addEventListener('aastha:voice-unavailable',warn);
    return () => { window.clearTimeout(timer); window.removeEventListener('aastha:voice-unavailable',warn); };
  }, []);
  if (!failed) return null;
  return <div role="status" className="fixed left-4 right-4 bottom-24 rounded-xl bg-stone-900 p-3 text-sm text-white pointer-events-none z-[30000]">
    आवाज़ नहीं चल पाई। फोन की Text-to-speech सेटिंग में इस भाषा की ऑफलाइन आवाज़ जाँचें। / Check offline voice data.
  </div>;
}

export const App: React.FC = () => {
  // 1. User Profile State
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const parsed = getSecureJson<UserProfile>('divya_jaap_profile');
      if (parsed) {
        if (!parsed.language) parsed.language = 'hi';
        return parsed;
      }
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
    return DEFAULT_PROFILE;
  });

  // 2. Selected Mantras Playlist (Supports Multiple Mantras Chanting & Dynamic Add/Remove)
  const [selectedMantras, setSelectedMantras] = useState<MantraItem[]>(() => {
    try {
      const savedList = localStorage.getItem('divya_jaap_selected_mantras');
      if (savedList) {
        const parsed = JSON.parse(savedList);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      const legacyMantra = localStorage.getItem('divya_jaap_current_mantra');
      if (legacyMantra) return [JSON.parse(legacyMantra)];
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
    return [DEFAULT_FALLBACK_MANTRA];
  });

  const [activeMantraIndex, setActiveMantraIndex] = useState<number>(() => {
    try {
      const saved = parseInt(localStorage.getItem('divya_jaap_active_mantra_idx') || '0', 10);
      return Number.isFinite(saved) && saved >= 0 ? saved : 0;
    } catch {
      return 0;
    }
  });
  const currentMantra = selectedMantras[activeMantraIndex] || selectedMantras[0] || DEFAULT_FALLBACK_MANTRA;

  // 3. Navigation Tab State: 'home' | 'jaap' | 'mantra' | 'setup' | 'siddhi' | 'alerts'
  const [activeTab, setCurrentTab] = useState<BottomNavTab>('home');
  // Prepare one navigation chunk at a time, only while the WebView is idle.
  useEffect(() => {
    if (typeof window.requestIdleCallback !== 'function') return;
    const queue = [
      () => import('./components/MantraSelectionPage'),
      () => import('./components/JaapPage'),
      () => import('./components/SiddhiStatsPage'),
      () => import('./components/SadhanaSetupPage')
    ];
    let idle: number | undefined;
    let cancelled = false;
    const schedule = () => {
      if (cancelled || !queue.length) return;
      idle = window.requestIdleCallback(() => {
        const load = queue.shift();
        if (load) void load().then(schedule, schedule);
      });
    };
    const timer = window.setTimeout(schedule, 3500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (idle !== undefined) window.cancelIdleCallback(idle);
    };
  }, []);
  const [visitedTabs, setVisitedTabs] = useState<Record<string, boolean>>({ home: true });

  // Batch first mount with navigation so a new tab never paints an empty frame.
  const setActiveTab = useCallback((tab: BottomNavTab) => {
    if (tab === 'jaap' || tab === 'mantra' || tab === 'setup' || tab === 'siddhi') {
      setVisitedTabs(prev => prev[tab] ? prev : { ...prev, [tab]: true });
    }
    setCurrentTab(tab);
  }, []);
  const [sessionMalas, setSessionMalas] = useState<number>(() => {
    try {
      const saved = parseInt(localStorage.getItem('divya_jaap_session_malas') || '0', 10);
      return Number.isFinite(saved) && saved >= 0 ? saved : 0;
    } catch {
      return 0;
    }
  });
  const [sessionBeads, setSessionBeads] = useState<number>(() => {
    try {
      const saved = parseInt(localStorage.getItem('divya_jaap_session_beads') || '0', 10);
      return Number.isFinite(saved) && saved >= 0 ? saved : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('divya_jaap_active_mantra_idx', String(activeMantraIndex));
    } catch {}
  }, [activeMantraIndex]);

  // Debounce bead-tap localStorage writes; flush immediately on 108 completion or backgrounding
  useEffect(() => {
    const flushNow = () => {
      try {
        localStorage.setItem('divya_jaap_session_beads', String(sessionBeads));
        localStorage.setItem('divya_jaap_session_malas', String(sessionMalas));
      } catch {}
    };
    if (sessionBeads === 0 || sessionBeads % 108 === 0) {
      flushNow();
      return;
    }
    const timer = window.setTimeout(flushNow, 1500);
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushNow();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', flushNow);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', flushNow);
    };
  }, [sessionBeads, sessionMalas]);
  const [showSiddhiCertModal, setShowSiddhiCertModal] = useState<boolean>(false);

  // 4. Modals State
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    try {
      const langChosen = localStorage.getItem('divya_jaap_language_chosen') === 'true';
      if (langChosen || userProfile.isProfileSet) return false;
    } catch {
      // ignore
    }
    return !userProfile.isProfileSet;
  });
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);
  const [showRewardAd, setShowRewardAd] = useState<boolean>(false);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0);
  const [showKundaliModal, setShowKundaliModal] = useState<boolean>(false);
  const [kundaliInitialTab, setKundaliInitialTab] = useState<JyotishTabType>('kundali');
  const [availableUpdate, setAvailableUpdate] = useState<UpdateCheckResult | null>(null);

  // Landing Page Portals Modals State
  const [showAajKaDinModal, setShowAajKaDinModal] = useState<boolean>(false);
  const [showChalisaModal, setShowChalisaModal] = useState<boolean>(false);
  const [showAartiModal, setShowAartiModal] = useState<boolean>(false);
  const [showGranthModal, setShowGranthModal] = useState<boolean>(false);
  const [showVedUpanishadModal, setShowVedUpanishadModal] = useState<boolean>(false);
  const [showAnkaGyanModal, setShowAnkaGyanModal] = useState<boolean>(false);
  const [postProfileRedirect, setPostProfileRedirect] = useState<VerificationRedirectTarget>(null);
  const [showGranthReader, setShowGranthReader] = useState<boolean>(false);
  const [granthReaderCategory, setGranthReaderCategory] = useState<ScriptureCategory>('gita');
  const [showMantraSuggestionModal, setShowMantraSuggestionModal] = useState<boolean>(false);
  const [showMantraMahakoshModal, setShowMantraMahakoshModal] = useState<boolean>(false);
  const [showMandirDarshanModal, setShowMandirDarshanModal] = useState<boolean>(false);
  const [showYantraMahakoshModal, setShowYantraMahakoshModal] = useState<boolean>(false);
  const [showRatnaGyanModal, setShowRatnaGyanModal] = useState<boolean>(false);
  const [selectedYantraId, setSelectedYantraId] = useState<string | undefined>(undefined);
  const [selectedGemstoneId, setSelectedGemstoneId] = useState<string | undefined>(undefined);
  const [showSevaModal, setShowSevaModal] = useState<boolean>(false);
  const [sevaInitialTab, setSevaInitialTab] = useState<SevaTab>('donation');
  const [showTotkeModal, setShowTotkeModal] = useState<boolean>(false);
  const [showAyurvedaModal, setShowAyurvedaModal] = useState<boolean>(false);
  const [showYogaModal, setShowYogaModal] = useState<boolean>(false);
  const [showNaamMantraModal, setShowNaamMantraModal] = useState<boolean>(false);
  const [showWidgetGuideModal, setShowWidgetGuideModal] = useState<boolean>(false);
  const [showPronunciationModal, setShowPronunciationModal] = useState<boolean>(false);
  const [showMudraModal, setShowMudraModal] = useState<boolean>(false);
  const [pronunciationMantra, setPronunciationMantra] = useState<MantraItem | undefined>(undefined);

  const handleOpenSeva = (tab: SevaTab = 'donation') => {
    setSevaInitialTab(tab);
    setShowSevaModal(true);
  };

  // Ensure every page, tab switch, and modal loads from the very TOP
  useEffect(() => {
    scrollToTop();
  }, [
    activeTab,
    showKundaliModal,
    showMandirDarshanModal,
    showAajKaDinModal,
    showChalisaModal,
    showAartiModal,
    showGranthModal,
    showVedUpanishadModal,
    showAnkaGyanModal,
    showGranthReader,
    showMantraSuggestionModal,
    showMantraMahakoshModal,
    showYantraMahakoshModal,
    showRatnaGyanModal,
    showSevaModal,
    showTotkeModal,
    showAyurvedaModal,
    showYogaModal,
    showMudraModal,
    showNaamMantraModal,
    showWidgetGuideModal,
    showPronunciationModal,
    showNotifications,
    showSiddhiCertModal
  ]);

  // Track if user has explicitly picked a mantra (if false, Jaap starts on Sadhana Selection screen)
  const [hasChosenMantra, setHasChosenMantra] = useState<boolean>(() => {
    try {
      return localStorage.getItem('divya_jaap_has_chosen') === 'true';
    } catch {
      return false;
    }
  });

  // 5. Sadhana Configuration Parameters (Persisted in state)
  const [targetMalas, setTargetMalas] = useState<number>(() => {
    const saved = localStorage.getItem('divya_jaap_target_malas');
    const count = Number(saved);
    return Number.isSafeInteger(count) && count > 0 ? count : 1;
  });
  const changeTargetMalas = useCallback((count: number) => {
    if (!Number.isSafeInteger(count) || count <= 0) return;
    setTargetMalas(count);
    setUserProfile(prev => prev.dailyTargetMalas === count ? prev : { ...prev, dailyTargetMalas: count });
  }, []);
  const [countingMode, setCountingMode] = useState<CountingMode>(() => {
    const saved = localStorage.getItem('divya_jaap_counting_mode');
    return (saved as CountingMode) || 'tap';
  });
  const [speechSpeed, setSpeechSpeed] = useState<number>(() => {
    const s = localStorage.getItem('divya_jaap_speech_speed');
    return s ? parseFloat(s) : 1.0;
  });
  const [timerInterval, setTimerInterval] = useState<number>(() => {
    const saved = localStorage.getItem('divya_jaap_timer_interval');
    if (saved) {
      const parsed = parseInt(saved, 10);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
    const initialSpeed = (() => {
      const s = localStorage.getItem('divya_jaap_speech_speed');
      return s ? parseFloat(s) : 1.0;
    })();
    return calculateMantraRecommendedDuration(currentMantra.text, initialSpeed);
  });
  const [bellVolume, setBellVolume] = useState<number>(() => {
    const s = localStorage.getItem('divya_jaap_bell_volume');
    return s ? parseFloat(s) : 0.8;
  });
  const [shankhVolume, setShankhVolume] = useState<number>(() => {
    const s = localStorage.getItem('divya_jaap_shankh_volume');
    return s ? parseFloat(s) : 0.9;
  });
  const [voiceVolume, setVoiceVolume] = useState<number>(() => {
    const s = localStorage.getItem('divya_jaap_voice_volume');
    return s ? parseFloat(s) : 0.85;
  });
  const [isBellEnabled, setIsBellEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('divya_jaap_bell_enabled');
    return saved !== null ? saved === 'true' : true;
  });
  const [isShankhEnabled, setIsShankhEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('divya_jaap_shankh_enabled');
    return saved !== null ? saved === 'true' : true;
  });
  const [selectedBell, setSelectedBell] = useState<BellSoundType>(() => {
    return (localStorage.getItem('divya_jaap_bell_type') as BellSoundType) || 'kashi_brass';
  });
  const [selectedShankh, setSelectedShankh] = useState<ShankhSoundType>(() => {
    return (localStorage.getItem('divya_jaap_shankh_type') as ShankhSoundType) || 'panchjanya';
  });
  const [selectedMalaBead, setSelectedMalaBead] = useState<MalaBeadVisualType>(() => {
    return (localStorage.getItem('divya_jaap_mala_bead') as MalaBeadVisualType) || 'rudraksha';
  });
  const [activeAmbience, setActiveAmbience] = useState<AmbienceSoundType>(() => {
    return (localStorage.getItem('divya_jaap_ambience') as AmbienceSoundType) || 'none';
  });
  const [isVoiceChantingEnabled, setIsVoiceChantingEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('divya_jaap_voice_enabled');
    return saved !== null ? saved === 'true' : true;
  });
  const [selectedVoiceProfile, setSelectedVoiceProfile] = useState<VoiceProfileId>(() => {
    const saved = localStorage.getItem('divya_jaap_voice_profile');
    return (saved as VoiceProfileId) || 'sadhvi_devi_female';
  });

  // Debounced Sync profile to localStorage
  useEffect(() => {
    const saveProfile = () => {
      try {
        setSecureJson('divya_jaap_profile', userProfile);
      } catch (e) {
        console.warn('Could not save profile:', e);
      }
    };
    const handler = window.setTimeout(saveProfile, 800);
    const onHide = () => {
      if (document.visibilityState === 'hidden') saveProfile();
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', saveProfile);
    return () => {
      window.clearTimeout(handler);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', saveProfile);
    };
  }, [userProfile]);

  // Sync current mantra
  useEffect(() => {
    try {
      localStorage.setItem('divya_jaap_current_mantra', JSON.stringify(currentMantra));
    } catch (e) {
      console.warn('Could not save mantra:', e);
    }
  }, [currentMantra]);

  // Sync target malas
  useEffect(() => {
    try {
      localStorage.setItem('divya_jaap_target_malas', targetMalas.toString());
    } catch (e) {
      console.warn(e);
    }
  }, [targetMalas]);

  // Sync voice settings
  useEffect(() => {
    try {
      localStorage.setItem('divya_jaap_voice_enabled', isVoiceChantingEnabled ? 'true' : 'false');
    } catch (e) {}
  }, [isVoiceChantingEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem('divya_jaap_voice_profile', selectedVoiceProfile);
    } catch (e) {}
  }, [selectedVoiceProfile]);

  useEffect(() => {
    try {
      localStorage.setItem('divya_jaap_bell_enabled', isBellEnabled ? 'true' : 'false');
    } catch (e) {}
  }, [isBellEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem('divya_jaap_shankh_enabled', isShankhEnabled ? 'true' : 'false');
    } catch (e) {}
  }, [isShankhEnabled]);

  useEffect(() => {
    try { localStorage.setItem('divya_jaap_speech_speed', speechSpeed.toString()); } catch (e) {}
  }, [speechSpeed]);

  useEffect(() => {
    try { localStorage.setItem('divya_jaap_bell_volume', bellVolume.toString()); } catch (e) {}
  }, [bellVolume]);

  useEffect(() => {
    try { localStorage.setItem('divya_jaap_shankh_volume', shankhVolume.toString()); } catch (e) {}
  }, [shankhVolume]);

  useEffect(() => {
    try { localStorage.setItem('divya_jaap_voice_volume', voiceVolume.toString()); } catch (e) {}
  }, [voiceVolume]);

  useEffect(() => {
    try { localStorage.setItem('divya_jaap_bell_type', selectedBell); } catch (e) {}
  }, [selectedBell]);

  useEffect(() => {
    try { localStorage.setItem('divya_jaap_shankh_type', selectedShankh); } catch (e) {}
  }, [selectedShankh]);

  useEffect(() => {
    try { localStorage.setItem('divya_jaap_mala_bead', selectedMalaBead); } catch (e) {}
  }, [selectedMalaBead]);

  useEffect(() => {
    try { localStorage.setItem('divya_jaap_ambience', activeAmbience); } catch (e) {}
  }, [activeAmbience]);

  // Auto-Update, Security Guard & AdMob Engine: initialize on app launch
  useEffect(() => {
    verifyAppIntegrity().then((status) => {
      // Only revoke ad-free pass on active tampering/cloning reasons so Play App Signing
      // re-signed builds do not wipe passes before Google's app signing SHA-256 is pinned.
      if (!status.trusted && status.reason && /package|hook|debug|host/i.test(status.reason)) {
        try {
          localStorage.removeItem('divya_jaap_ad_free_pass');
        } catch {}
      }
    });
    try {
      const isLarge = localStorage.getItem('divya_jaap_large_text') === 'true';
      document.documentElement.classList.toggle('large-text-mode', isLarge);
    } catch {}
    admobService.initialize(false);
    const unsubscribeUpdate = updateEngine.onUpdateAvailable((res) => {
      setAvailableUpdate(res);
    });

    const timer = setTimeout(() => {
      updateEngine.checkForUpdates().then((res) => {
        if (res && res.hasUpdate) {
          setAvailableUpdate(res);
        }
      });
    }, 2500);

    return () => {
      clearTimeout(timer);
      if (typeof unsubscribeUpdate === 'function') unsubscribeUpdate();
    };
  }, []);

  // Centralized Banner Policy:
  // Suppress native floating AdMob banner on Onboarding, Profile Edit, Active Jaap,
  // Payment/Seva, and ALL full-screen modals so zero buttons or text are ever obstructed.
  const isBannerSuppressed =
    showOnboarding ||
    isEditingProfile ||
    showRewardAd ||
    showNotifications ||
    showSiddhiCertModal ||
    showKundaliModal ||
    showAajKaDinModal ||
    showChalisaModal ||
    showAartiModal ||
    showGranthModal ||
    showVedUpanishadModal ||
    showAnkaGyanModal ||
    showGranthReader ||
    showMantraSuggestionModal ||
    showMantraMahakoshModal ||
    showMandirDarshanModal ||
    showYantraMahakoshModal ||
    showRatnaGyanModal ||
    showSevaModal ||
    showTotkeModal ||
    showAyurvedaModal ||
    showYogaModal ||
    showNaamMantraModal ||
    showWidgetGuideModal ||
    showPronunciationModal ||
    showMudraModal ||
    activeTab === 'jaap';

  useEffect(() => {
    if (isBannerSuppressed) {
      admobService.hideBottomBanner();
    } else {
      admobService.showBottomBanner('home_bottom');
    }
  }, [isBannerSuppressed]);

  // Initialize notifications on app start (lazy-loaded after first paint)
  useEffect(() => {
    import('./utils/notificationEngine')
      .then(({ notificationEngine }) => {
        setUnreadNotifications(notificationEngine.getUnreadCount());
        if (userProfile.isProfileSet) {
          notificationEngine.scheduleDailyDivineReminders(userProfile);
          notificationEngine.checkAndNotifyMissedJaap(userProfile);
        }
      })
      .catch(() => {});
  }, [userProfile.isProfileSet, userProfile.name, userProfile.ishtDevta, userProfile.language]);

  // Handle Profile Save from Onboarding or Edit
  const handleSaveProfile = (newProfile: UserProfile) => {
    const wasAlreadySet = userProfile.isProfileSet;
    setUserProfile(newProfile);
    setShowOnboarding(false);
    setIsEditingProfile(false);

    // Only auto-select Ishtdevta mantra on initial setup (never overwrite user's active mantra on edit)
    if (!wasAlreadySet) {
      import('./data/mantraDatabase')
        .then(({ PRELOADED_MANTRAS }) => {
          const matchingMantra =
            PRELOADED_MANTRAS.find((m) => m.deity === newProfile.ishtDevta && m.category === 'sadhu') ||
            PRELOADED_MANTRAS.find((m) => m.deity === newProfile.ishtDevta);
          if (matchingMantra) {
            handleSelectMantra(matchingMantra);
          }
        })
        .catch(() => {});
    }

    // Schedule personalized notifications (lazy-loaded)
    import('./utils/notificationEngine')
      .then(({ notificationEngine }) => {
        notificationEngine.scheduleDailyDivineReminders(newProfile);
      })
      .catch(() => {});

    // Handle seamless redirection to the feature user wanted to access
    if (postProfileRedirect) {
      const target = postProfileRedirect;
      setPostProfileRedirect(null);
      if (target === 'kundali') {
        setKundaliInitialTab('kundali');
        setShowKundaliModal(true);
      } else if (target === 'ank_gyan') {
        setShowAnkaGyanModal(true);
      } else if (target === 'jaap') {
        setActiveTab('jaap');
      } else if (target === 'mantra') {
        setActiveTab('mantra');
      } else if (target === 'aaj_ka_din') {
        setShowAajKaDinModal(true);
      }
    }
  };

  const handleToggleLanguage = () => {
    const nextLang: LanguageCode = userProfile.language === 'hi' ? 'en' : 'hi';
    setUserProfile((prev) => ({
      ...prev,
      language: nextLang,
      preferredLanguage: nextLang
    }));
  };

  const handleSelectPreferredLanguage = useCallback((langId: AppLanguageId) => {
    const meta = getAppLanguageMeta(langId);
    setUserProfile((prev) => ({
      ...prev,
      language: meta.code,
      preferredLanguage: meta.id
    }));
  }, []);

  // Update user stats with automatic daily streak calculation & zero bead loss
  const handleUpdateStats = (beadsAdded: number, malasCompleted: number) => {
    setSessionBeads((prev) => prev + beadsAdded);
    setSessionMalas((prev) => prev + malasCompleted);
    setUserProfile((prev) => {
      const nextStreak = calculateNewStreak(prev.lastJaapDate, prev.dailyStreak);
      return {
        ...prev,
        totalBeadsAllTime: prev.totalBeadsAllTime + beadsAdded,
        totalMalasCompletedAllTime: prev.totalMalasCompletedAllTime + malasCompleted,
        dailyStreak: nextStreak,
        lastJaapDate: new Date().toISOString()
      };
    });
  };

  const handleSelectMantra = (mantra: MantraItem) => {
    const existsIndex = selectedMantras.findIndex((m) => m.id === mantra.id);
    const nextList = existsIndex >= 0 ? selectedMantras : [...selectedMantras, mantra];
    const nextIndex = existsIndex >= 0 ? existsIndex : nextList.length - 1;

    setHasChosenMantra(true);
    setSelectedMantras(nextList);
    setActiveMantraIndex(nextIndex);

    const optimalSec = calculateMantraRecommendedDuration(mantra.text, speechSpeed);
    setTimerInterval(optimalSec);

    try {
      localStorage.setItem('divya_jaap_has_chosen', 'true');
      localStorage.setItem('divya_jaap_selected_mantras', JSON.stringify(nextList));
      localStorage.setItem('divya_jaap_current_mantra', JSON.stringify(mantra));
      localStorage.setItem('divya_jaap_timer_interval', optimalSec.toString());
    } catch (e) {}
  };

  const handleRemoveMantra = (mantraId: string) => {
    const nextList = selectedMantras.filter((m) => m.id !== mantraId);
    if (nextList.length === 0) {
      setSelectedMantras([]);
      setHasChosenMantra(false);
      setActiveMantraIndex(0);
      try {
        localStorage.setItem('divya_jaap_selected_mantras', '[]');
        localStorage.setItem('divya_jaap_has_chosen', 'false');
        localStorage.removeItem('divya_jaap_current_mantra');
      } catch (e) {}
      return;
    }
    const safeIndex = Math.min(activeMantraIndex, nextList.length - 1);
    setSelectedMantras(nextList);
    setActiveMantraIndex(safeIndex);
    try {
      localStorage.setItem('divya_jaap_selected_mantras', JSON.stringify(nextList));
      localStorage.setItem('divya_jaap_current_mantra', JSON.stringify(nextList[safeIndex] || nextList[0]));
    } catch (e) {}
  };

  const handleToggleSelectMantra = (mantra: MantraItem) => {
    const exists = selectedMantras.some((m) => m.id === mantra.id);
    if (exists) {
      handleRemoveMantra(mantra.id);
    } else {
      handleSelectMantra(mantra);
    }
  };

  const handleStartJaapFromAajKaDin = (name: string, text: string) => {
    const rawKey = `${name}::${text}`;
    let hash = 0;
    for (let i = 0; i < rawKey.length; i += 1) {
      hash = ((hash << 5) - hash + rawKey.charCodeAt(i)) | 0;
    }
    const stableId = `daily-mantra-${(hash >>> 0).toString(36)}`;
    const customItem: MantraItem = {
      id: stableId,
      name,
      text,
      deity: 'custom',
      deityLabel: 'दैनिक महामंत्र',
      category: 'naam_jaap',
      categoryLabel: 'दैनिक साधना',
      isCustom: true
    };
    handleSelectMantra(customItem);
    handleOpenJaapSafe();
  };

  const handleStartChantingCustomOrLibraryItem = (m: MantraItem) => {
    handleSelectMantra(m);
    handleOpenJaapSafe();
  };

  // Full Screen Reward Ad Trigger (Real Google AdMob Rewarded Interstitial on Android)
  const handleProceedToJaapWithRewardAd = () => {
    if (Capacitor.isNativePlatform()) {
      admobService.showRewardedAd(() => {
        handleOpenJaapSafe();
      });
      return;
    }
    setShowRewardAd(true);
  };

  const handleRewardComplete = () => {
    setShowRewardAd(false);
    handleOpenJaapSafe();
  };

  // Comprehensive Profile Verification Helpers
  const hasBasicUserInformation = Boolean(
    userProfile.isProfileSet &&
    userProfile.name &&
    userProfile.name.trim() !== '' &&
    userProfile.name !== 'साधक' &&
    userProfile.name !== 'Devotee'
  );

  const hasAstrologicalInformation = Boolean(
    hasBasicUserInformation &&
    userProfile.dob &&
    userProfile.dob.trim().length > 0 &&
    isCityInDatabase(userProfile.birthPlace || '')
  );

  const hasAnkaGyanInformation = Boolean(
    hasAstrologicalInformation &&
    userProfile.phone &&
    userProfile.phone.replace(/\D/g, '').length >= 10
  );

  // Safe Action Openers
  const handleOpenKundaliSafe = (initialTab: JyotishTabType = 'kundali') => {
    setKundaliInitialTab(initialTab);
    setShowKundaliModal(true);
  };

  const handleOpenAnkaGyanSafe = () => {
    setShowAnkaGyanModal(true);
  };

  const handleOpenJaapSafe = () => {
    setActiveTab('jaap');
    scrollToTop();
  };

  const handleOpenMantraSafe = () => {
    setActiveTab('mantra');
    scrollToTop();
  };

  const handleOpenAajKaDinSafe = () => {
    setShowAajKaDinModal(true);
  };

  // STEP-BY-STEP HARDWARE ANDROID MOBILE BACK BUTTON HANDLER
  // Back button steps back gracefully one by one:
  // 1. Closes topmost active modal/dialog if open
  // 2. Returns to Home tab if on a sub-tab (jaap, mantra, setup, siddhi)
  // 3. Gracefully minimizes/exits app only if already on Home with no modals open
  const handleHardwareBack = useCallback((): boolean => {
    // Check modals in priority order (topmost first)
    if (showRewardAd) {
      setShowRewardAd(false);
      return true;
    }
    if (showOnboarding || isEditingProfile) {
      setShowOnboarding(false);
      setIsEditingProfile(false);
      setPostProfileRedirect(null);
      return true;
    }
    if (showGranthReader) {
      const win = window as unknown as { __aasthaGranthCloseBookList?: (() => boolean) | null };
      if (typeof win.__aasthaGranthCloseBookList === 'function') {
        win.__aasthaGranthCloseBookList();
        return true;
      }
      setShowGranthReader(false);
      return true;
    }
    if (showMudraModal) {
      setShowMudraModal(false);
      return true;
    }
    if (showYantraMahakoshModal) {
      setShowYantraMahakoshModal(false);
      setSelectedYantraId(undefined);
      return true;
    }
    if (showRatnaGyanModal) {
      setShowRatnaGyanModal(false);
      setSelectedGemstoneId(undefined);
      return true;
    }
    if (showKundaliModal) {
      setShowKundaliModal(false);
      return true;
    }
    if (showAajKaDinModal) {
      setShowAajKaDinModal(false);
      return true;
    }
    if (showChalisaModal) {
      setShowChalisaModal(false);
      return true;
    }
    if (showAartiModal) {
      setShowAartiModal(false);
      return true;
    }
    if (showGranthModal) {
      setShowGranthModal(false);
      return true;
    }
    if (showVedUpanishadModal) {
      setShowVedUpanishadModal(false);
      return true;
    }
    if (showAnkaGyanModal) {
      setShowAnkaGyanModal(false);
      return true;
    }
    if (showMantraSuggestionModal) {
      setShowMantraSuggestionModal(false);
      return true;
    }
    if (showMantraMahakoshModal) {
      setShowMantraMahakoshModal(false);
      return true;
    }
    if (showMandirDarshanModal) {
      setShowMandirDarshanModal(false);
      return true;
    }
    if (showSevaModal) {
      setShowSevaModal(false);
      return true;
    }
    if (showTotkeModal) {
      setShowTotkeModal(false);
      return true;
    }
    if (showAyurvedaModal) {
      setShowAyurvedaModal(false);
      return true;
    }
    if (showYogaModal) {
      setShowYogaModal(false);
      return true;
    }
    if (showNaamMantraModal) {
      setShowNaamMantraModal(false);
      return true;
    }
    if (showWidgetGuideModal) {
      setShowWidgetGuideModal(false);
      return true;
    }
    if (showPronunciationModal) {
      setShowPronunciationModal(false);
      return true;
    }
    if (showNotifications) {
      setShowNotifications(false);
      return true;
    }
    if (showSiddhiCertModal) {
      setShowSiddhiCertModal(false);
      return true;
    }
    if (availableUpdate) {
      if (availableUpdate.isMandatory) {
        return true; // Do not let hardware Back bypass mandatory updates
      }
      setAvailableUpdate(null);
      return true;
    }

    if (dismissTabDialog()) return true;
    // Secondary sub-tab stepping:
    if (activeTab === 'guide') {
      setActiveTab('mantra');
      scrollToTop();
      return true;
    }
    if (activeTab === 'setup') {
      setActiveTab('jaap');
      scrollToTop();
      return true;
    }
    if (activeTab !== 'home') {
      // Step back from Jaap / Mantra / Siddhi back to Home tab!
      setActiveTab('home');
      scrollToTop();
      return true;
    }

    // Already on home with no modals open: return false to allow native exit
    return false;
  }, [
    showRewardAd,
    showOnboarding,
    isEditingProfile,
    showGranthReader,
    showKundaliModal,
    showAajKaDinModal,
    showChalisaModal,
    showAartiModal,
    showGranthModal,
    showVedUpanishadModal,
    showAnkaGyanModal,
    showMantraSuggestionModal,
    showMantraMahakoshModal,
    showMandirDarshanModal,
    showYantraMahakoshModal,
    showRatnaGyanModal,
    showSevaModal,
    showTotkeModal,
    showAyurvedaModal,
    showYogaModal,
    showMudraModal,
    showNaamMantraModal,
    showWidgetGuideModal,
    showPronunciationModal,
    showNotifications,
    showSiddhiCertModal,
    availableUpdate,
    activeTab
  ]);

  const backHandlerRef = useRef(handleHardwareBack);
  useEffect(() => {
    backHandlerRef.current = handleHardwareBack;
  }, [handleHardwareBack]);

  // Hook into Capacitor Native Android Back Button & Webview Popstate
  useEffect(() => {
    let capListenerHandle: any = null;

    const initBackListener = async () => {
      try {
        capListenerHandle = await CapacitorApp.addListener('backButton', () => {
          const handled = backHandlerRef.current ? backHandlerRef.current() : false;
          if (!handled) {
            CapacitorApp.exitApp();
          }
        });
      } catch (e) {
        console.warn('Native backButton listener registration:', e);
      }
    };

    initBackListener();

    // Browser / WebView back button support
    const handlePopState = (e: PopStateEvent) => {
      e.preventDefault();
      const handled = backHandlerRef.current ? backHandlerRef.current() : false;
      if (handled) {
        window.history.pushState(null, '', window.location.pathname);
      }
    };

    // Keyboard 'Escape' key support for testing & desktop back navigation
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const handled = backHandlerRef.current ? backHandlerRef.current() : false;
        if (handled) {
          e.preventDefault();
        }
      }
    };

    window.history.pushState(null, '', window.location.pathname);
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      if (capListenerHandle && typeof capListenerHandle.remove === 'function') {
        capListenerHandle.remove();
      }
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const closeAllOverlays = useCallback(() => {
    setShowKundaliModal(false);
    setShowAajKaDinModal(false);
    setShowChalisaModal(false);
    setShowAartiModal(false);
    setShowGranthModal(false);
    setShowGranthReader(false);
    setShowVedUpanishadModal(false);
    setShowAnkaGyanModal(false);
    setShowMantraSuggestionModal(false);
    setShowMantraMahakoshModal(false);
    setShowMandirDarshanModal(false);
    setShowYantraMahakoshModal(false);
    setShowRatnaGyanModal(false);
    setShowSevaModal(false);
    setShowTotkeModal(false);
    setShowAyurvedaModal(false);
    setShowYogaModal(false);
    setShowNaamMantraModal(false);
    setShowWidgetGuideModal(false);
    setShowPronunciationModal(false);
    setShowNotifications(false);
    setShowSiddhiCertModal(false);
    setShowMudraModal(false);
    setIsEditingProfile(false);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('aastha:close-overlays'));
    }
  }, []);

  const handleTabChange = useCallback((tab: BottomNavTab) => {
    if (tab === 'alerts') {
      setShowNotifications(true);
      return;
    }
    closeAllOverlays();
    if (tab === activeTab) scrollToTop();
    else setActiveTab(tab);
  }, [activeTab, closeAllOverlays, setActiveTab]);

  const handleUpdateCountingMode = (mode: CountingMode) => {
    setCountingMode(mode);
    try {
      localStorage.setItem('divya_jaap_counting_mode', mode);
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  };

  const handleUpdateTimerInterval = (sec: number) => {
    const validSec = Math.max(1, Math.min(120, sec));
    setTimerInterval(validSec);
    try {
      localStorage.setItem('divya_jaap_timer_interval', validSec.toString());
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  };

  const handleVolumeChange = (bell: number, shankh: number, voice: number) => {
    setBellVolume(bell);
    setShankhVolume(shankh);
    setVoiceVolume(voice);
  };

  return (
    <LanguageProvider
      language={userProfile.language}
      preferredLanguage={userProfile.preferredLanguage}
      onSelectLanguage={handleSelectPreferredLanguage}
    >
      <NetworkGuard>
      <div className="min-h-[100dvh] aastha-canvas-bg flex flex-col justify-between text-[#2A120A] select-none pt-[calc(var(--aastha-header-h)+env(safe-area-inset-top,0px))] pb-[calc(var(--aastha-bottombar-h)+env(safe-area-inset-bottom,0px))]">
        {/* Divine Header with Daily Streak, Language Toggle, Profile */}
        <Header
          userProfile={userProfile}
          onOpenProfile={() => setIsEditingProfile(true)}
          onOpenSeva={() => handleOpenSeva('donation')}
          onOpenMantraLibrary={handleOpenMantraSafe}
          onToggleLanguage={handleToggleLanguage}
          onOpenNotifications={() => {
            setShowNotifications(true);
            setUnreadNotifications(0);
          }}
          unreadNotificationsCount={unreadNotifications}
          onOpenKundali={() => handleOpenKundaliSafe('kundali')}
          onOpenHastRekha={() => {
            setKundaliInitialTab('hastrekha');
            setShowKundaliModal(true);
          }}
          onOpenAnkaJyotish={() => handleOpenKundaliSafe('ankajyotish')}
          onOpenSamadhan={() => {
            setKundaliInitialTab('samadhan');
            setShowKundaliModal(true);
          }}
        />

        <VoiceNotice />
        {/* Dynamic Multi-Page Content (Lazy-loaded per active tab) */}
        <main className="flex-1 flex flex-col justify-start">
          <Suspense
            fallback={
              <div className="w-full max-w-lg mx-auto px-4 pt-3 space-y-3" aria-busy="true">
                <div className="h-44 rounded-[20px] bg-stone-200/60 animate-pulse" />
                <div className="grid grid-cols-2 gap-3">
                  <div className="h-24 rounded-[18px] bg-stone-200/50 animate-pulse" />
                  <div className="h-24 rounded-[18px] bg-stone-200/50 animate-pulse" />
                  <div className="h-24 rounded-[18px] bg-stone-200/50 animate-pulse" />
                  <div className="h-24 rounded-[18px] bg-stone-200/50 animate-pulse" />
                </div>
              </div>
            }
          >
          {/* TAB 0: Master Landing Page (Home Hub) */}
          {visitedTabs.home && (
            <div ref={activeTab === 'home' ? enableTab : muteInactiveTab} className={activeTab === 'home' ? 'w-full' : 'aastha-inactive-tab'} aria-hidden={activeTab !== 'home'}>
              <TabContent visible={activeTab === 'home'}>
              <MainLandingPage
                refreshHour={new Date().getHours() + 24 * new Date().getDate()}
                userProfile={userProfile}
                currentMantra={currentMantra}
                onOpenKundali={() => handleOpenKundaliSafe('kundali')}
                onOpenAajKaDin={handleOpenAajKaDinSafe}
                onOpenChalisa={() => setShowChalisaModal(true)}
                onOpenAarti={() => setShowAartiModal(true)}
                onOpenGranth={() => {
                  const lastBm = scriptureBookmarkManager.getLastReadBookmark();
                  if (lastBm) {
                    setGranthReaderCategory(lastBm.categoryKey as any);
                  } else {
                    setGranthReaderCategory('gita');
                  }
                  setShowGranthReader(true);
                }}
                onOpenVedUpanishad={() => {
                  setGranthReaderCategory('ved');
                  setShowGranthReader(true);
                }}
                onOpenJap={handleOpenJaapSafe}
                onOpenAnkaGyan={handleOpenAnkaGyanSafe}
                onOpenNaamMantra={() => setShowNaamMantraModal(true)}
                onOpenMantraMahakosh={() => setShowMantraMahakoshModal(true)}
                onOpenMandirDarshan={() => setShowMandirDarshanModal(true)}
                onOpenYantraMahakosh={() => setShowYantraMahakoshModal(true)}
                onOpenRatnaGyan={() => setShowRatnaGyanModal(true)}
                onOpenTotke={() => setShowTotkeModal(true)}
                onOpenAyurveda={() => setShowAyurvedaModal(true)}
                onOpenYoga={() => setShowYogaModal(true)}
                onOpenHastRekha={() => handleOpenKundaliSafe('hastrekha')}
                onOpenMudra={() => setShowMudraModal(true)}
                onOpenSeva={handleOpenSeva}
                onStartJaapWithMantra={handleStartJaapFromAajKaDin}
                onOpenProfileSetup={() => {
                  setIsEditingProfile(true);
                  setShowOnboarding(true);
                }}
                language={userProfile.language}
              />
            </TabContent>
            </div>
          )}
          {/* TAB 1: Sacred 108-Bead Jaap Sanctuary (lazy-mounted on first visit) */}
          {visitedTabs.jaap && (
          <div ref={activeTab === 'jaap' ? enableTab : muteInactiveTab} className={activeTab === 'jaap' ? 'w-full' : 'aastha-inactive-tab'} aria-hidden={activeTab !== 'jaap'}>
              <TabContent visible={activeTab === 'jaap'} pauseOnHide>
            <JaapPage
              visible={activeTab === 'jaap'}
              onUpdateTargetMalas={changeTargetMalas}
              mantra={currentMantra}
              userProfile={userProfile}
              targetMalas={targetMalas}
              countingMode={countingMode}
              onUpdateCountingMode={handleUpdateCountingMode}
              timerInterval={timerInterval}
              onUpdateTimerInterval={handleUpdateTimerInterval}
              speechSpeed={speechSpeed}
              bellVolume={bellVolume}
              shankhVolume={shankhVolume}
              voiceVolume={voiceVolume}
              isBellEnabled={isBellEnabled}
              onToggleBell={setIsBellEnabled}
              isShankhEnabled={isShankhEnabled}
              onToggleShankh={setIsShankhEnabled}
              selectedBell={selectedBell}
              selectedShankh={selectedShankh}
              selectedMalaBead={selectedMalaBead}
              activeAmbience={activeAmbience}
              isVoiceChantingEnabled={isVoiceChantingEnabled}
              onToggleVoiceChanting={setIsVoiceChantingEnabled}
              selectedVoiceProfile={selectedVoiceProfile}
              onSelectVoiceProfile={setSelectedVoiceProfile}
              onBackToSetup={() => setActiveTab('setup')}
              onNavigateToTab={setActiveTab}
              selectedMantras={selectedMantras}
              onSelectMantra={handleSelectMantra}
              onRemoveMantra={handleRemoveMantra}
              onUpdateStats={handleUpdateStats}
              onResetSession={() => {
                setSessionBeads(0);
                setSessionMalas(0);
              }}
              language={userProfile.language}
              onOpenKundali={() => {
                setKundaliInitialTab('kundali');
                setShowKundaliModal(true);
              }}
              onOpenHastRekha={() => {
                setKundaliInitialTab('hastrekha');
                setShowKundaliModal(true);
              }}
              onOpenAnkaJyotish={() => {
                setKundaliInitialTab('ankajyotish');
                setShowKundaliModal(true);
              }}
              onOpenSamadhan={() => {
                setKundaliInitialTab('samadhan');
                setShowKundaliModal(true);
              }}
              onOpenChalisa={() => setShowChalisaModal(true)}
              onOpenGranth={(cat) => {
                if (cat) setGranthReaderCategory(cat as any);
                setShowGranthReader(true);
              }}
              onOpenPronunciationStudio={(m) => {
                setPronunciationMantra(m || currentMantra);
                setShowPronunciationModal(true);
              }}
              hasChosenMantra={hasChosenMantra}
              onSetHasChosenMantra={(chosen) => {
                setHasChosenMantra(chosen);
                try {
                  localStorage.setItem('divya_jaap_has_chosen', chosen ? 'true' : 'false');
                } catch (e) {}
              }}
            />
          </TabContent>
            </div>
          )}

          {/* TAB 2: 50+ Vedic Mantras & Custom Mantra Granth */}
          {visitedTabs.mantra && (
            <div ref={activeTab === 'mantra' ? enableTab : muteInactiveTab} className={activeTab === 'mantra' ? 'w-full' : 'aastha-inactive-tab'} aria-hidden={activeTab !== 'mantra'}>
              <TabContent visible={activeTab === 'mantra'}>
              <MantraSelectionPage
                currentMantra={currentMantra}
                selectedMantras={selectedMantras}
                onSelectMantra={handleSelectMantra}
                onRemoveMantra={handleRemoveMantra}
                onToggleSelectMantra={handleToggleSelectMantra}
                onProceedToGuide={() => setActiveTab('guide')}
                onProceedToSetup={() => setActiveTab('setup')}
                onProceedToJaap={handleProceedToJaapWithRewardAd}
                onOpenMahakosh={() => setShowMantraMahakoshModal(true)}
                onOpenNaamMantra={() => setShowNaamMantraModal(true)}
                onOpenPronunciationStudio={() => {
                  setPronunciationMantra(currentMantra);
                  setShowPronunciationModal(true);
                }}
                userIshtDevta={userProfile.ishtDevta}
                language={userProfile.language}
              />
              <div className="max-w-xl mx-auto px-4 pb-32 pt-2">
                <AdMobNativeCard
                  language={userProfile.language}
                  variant="native_advanced"
                  slotName="Mantra Selection Page"
                />
              </div>
            </TabContent>
            </div>
          )}

          {/* TAB 3: Mantra Information, Asan Vidhi, Samay, Niyam & Siddhi Margdarshan */}
          {activeTab === 'guide' && (
            <div className="w-full" aria-hidden="false">
              <MantraGuidePage
                mantra={currentMantra}
                userProfile={userProfile}
                onProceedToSetup={() => setActiveTab('setup')}
                onProceedToJaap={handleProceedToJaapWithRewardAd}
                onBackToMantraSelect={() => setActiveTab('mantra')}
                onOpenPronunciationStudio={() => {
                  setPronunciationMantra(currentMantra);
                  setShowPronunciationModal(true);
                }}
                language={userProfile.language}
              />
              <div className="max-w-xl mx-auto px-4 pb-32 pt-2">
                <AdMobNativeCard
                  language={userProfile.language}
                  variant="banner"
                  slotName="Mantra Guide Page"
                />
              </div>
            </div>
          )}

          {/* TAB 4: Sadhana Setup (10 Divine Voices, Bells, Shankh, Beads) */}
          {visitedTabs.setup && (
            <div ref={activeTab === 'setup' ? enableTab : muteInactiveTab} className={activeTab === 'setup' ? 'w-full' : 'aastha-inactive-tab'} aria-hidden={activeTab !== 'setup'}>
              <TabContent visible={activeTab === 'setup'}>
                <SadhanaSetupPage
                  mantra={currentMantra}
                  userProfile={userProfile}
                  targetMalas={targetMalas}
                  onUpdateTargetMalas={changeTargetMalas}
                  countingMode={countingMode}
                  onUpdateCountingMode={handleUpdateCountingMode}
                  timerInterval={timerInterval}
                  onUpdateTimerInterval={handleUpdateTimerInterval}
                  speechSpeed={speechSpeed}
                  onUpdateSpeechSpeed={setSpeechSpeed}
                  bellVolume={bellVolume}
                  shankhVolume={shankhVolume}
                  voiceVolume={voiceVolume}
                  onUpdateVolumes={handleVolumeChange}
                  isBellEnabled={isBellEnabled}
                  onToggleBell={setIsBellEnabled}
                  isShankhEnabled={isShankhEnabled}
                  onToggleShankh={setIsShankhEnabled}
                  selectedBell={selectedBell}
                  selectedShankh={selectedShankh}
                  onSelectBell={setSelectedBell}
                  onSelectShankh={setSelectedShankh}
                  selectedMalaBead={selectedMalaBead}
                  onSelectMalaBead={setSelectedMalaBead}
                  activeAmbience={activeAmbience}
                  onSelectAmbience={setActiveAmbience}
                  isVoiceChantingEnabled={isVoiceChantingEnabled}
                  onToggleVoiceChanting={setIsVoiceChantingEnabled}
                  selectedVoiceProfile={selectedVoiceProfile}
                  onSelectVoiceProfile={setSelectedVoiceProfile}
                  onBackToMantraSelect={() => setActiveTab('guide')}
                  onProceedToJaap={handleProceedToJaapWithRewardAd}
                  onOpenProfileSetup={() => {
                    setIsEditingProfile(true);
                    setShowOnboarding(true);
                  }}
                  onOpenWidgetGuide={() => setShowWidgetGuideModal(true)}
                  language={userProfile.language}
                />
                <div className="max-w-xl mx-auto px-4 pb-32 pt-2">
                  <AdMobNativeCard
                    language={userProfile.language}
                    variant="banner"
                    slotName="Sadhana Setup Page"
                  />
                </div>
              </TabContent>
            </div>
          )}

          {/* TAB 4: Siddhi Stats, Streaks & Progress Certificate */}
          {visitedTabs.siddhi && (
            <div ref={activeTab === 'siddhi' ? enableTab : muteInactiveTab} className={activeTab === 'siddhi' ? 'w-full' : 'aastha-inactive-tab'} aria-hidden={activeTab !== 'siddhi'}>
              <TabContent visible={activeTab === 'siddhi'}>
                <SiddhiStatsPage
                  userProfile={userProfile}
                  currentMantra={currentMantra}
                  completedMalasInSession={sessionMalas}
                  totalSessionBeads={sessionBeads}
                  certificateMalas={activeTab === 'siddhi' ? sadhanaHistoryManager.getTodayMantraMalas(currentMantra.id) : 0}
                  onOpenCertificate={() => setShowSiddhiCertModal(true)}
                  onGoToJaap={handleOpenJaapSafe}
                  language={userProfile.language}
                />
                <div className="max-w-xl mx-auto px-4 pb-32 pt-2">
                  <AdMobNativeCard
                    language={userProfile.language}
                    variant="native_advanced"
                    slotName="Siddhi Stats Page"
                  />
                </div>
              </TabContent>
            </div>
          )}
          </Suspense>
        </main>

        {/* Fixed 5-Tab Royal Spiritual Bottom Navigation Bar (hidden during onboarding) */}
        {!showOnboarding && !isEditingProfile && (
          <BottomNavBar
            activeTab={activeTab}
            onTabChange={handleTabChange}
            language={userProfile.language}
            unreadAlertsCount={unreadNotifications}
          />
        )}

        {/* Lazy-loaded Modals & Portals */}
        <Suspense fallback={null}>
        {/* Intermediate Gate: Full Screen Rewarded Ad */}
        {showRewardAd && (
          <FullScreenRewardAdModal
            language={userProfile.language}
            onRewardComplete={handleRewardComplete}
          />
        )}

        {/* Personalized Divine Notification Center Modal */}
        {showNotifications && (
          <NotificationCenterModal
            userProfile={userProfile}
            language={userProfile.language}
            onClose={() => setShowNotifications(false)}
            onStartJaapFromNotification={(suggestedMantra) => {
              setShowNotifications(false);
              if (suggestedMantra) {
                handleSelectMantra(suggestedMantra);
                setHasChosenMantra(true);
                try {
                  localStorage.setItem('divya_jaap_has_chosen', 'true');
                } catch (e) {}
              }
              handleProceedToJaapWithRewardAd();
            }}
            onOpenAajKaDin={() => {
              setShowNotifications(false);
              handleOpenAajKaDinSafe();
            }}
            onOpenChalisa={() => {
              setShowNotifications(false);
              setShowChalisaModal(true);
            }}
          />
        )}

        {/* Personalized Mantra Suggestion Popup */}
        {showMantraSuggestionModal && (
          <DivineMantraSuggestionModal
            isOpen={showMantraSuggestionModal}
            onClose={() => setShowMantraSuggestionModal(false)}
            userProfile={userProfile}
            language={userProfile.language}
            onSelectMantraAndStartJaap={(m) => {
              handleSelectMantra(m);
              setHasChosenMantra(true);
              try {
                localStorage.setItem('divya_jaap_has_chosen', 'true');
              } catch (e) {}
              setActiveTab('jaap');
            }}
            onOpenChalisa={() => setShowChalisaModal(true)}
            onOpenGranth={(cat) => {
              if (cat) setGranthReaderCategory(cat as any);
              setShowGranthReader(true);
            }}
          />
        )}

        {/* Siddhi Certificate Modal */}
        {showSiddhiCertModal && (
          <SiddhiCertificateModal
            userProfile={userProfile}
            mantra={currentMantra}
            completedMalas={sadhanaHistoryManager.getTodayMantraMalas(currentMantra.id)}
            onClose={() => setShowSiddhiCertModal(false)}
          />
        )}

        {/* In-App Auto Update Modal when device is online */}
        {availableUpdate && (
          <AutoUpdateModal
            manifest={availableUpdate.manifest}
            isMandatory={availableUpdate.isMandatory}
            language={userProfile.language}
            onClose={() => setAvailableUpdate(null)}
          />
        )}

        {/* Real Offline Kundali & Samasya Samadhan Modal */}
        {showKundaliModal && (
          <KundaliSamadhanModal
            isOpen={showKundaliModal}
            onClose={() => setShowKundaliModal(false)}
            userProfile={userProfile}
            initialTab={kundaliInitialTab}
            language={userProfile.language}
            onSelectMantraAndStartJaap={(m) => {
              handleSelectMantra(m);
              setActiveTab('jaap');
            }}
            onEditProfile={() => {
              setIsEditingProfile(true);
              setShowOnboarding(true);
            }}
            onUpdateProfile={handleSaveProfile}
            onOpenAllYantras={() => setShowYantraMahakoshModal(true)}
            onOpenAllRatnas={() => setShowRatnaGyanModal(true)}
          />
        )}

        {/* 1. आज का दिन (Aaj Ka Din) Modal */}
        {showAajKaDinModal && (
          <AajKaDinModal
            isOpen={showAajKaDinModal}
            onClose={() => setShowAajKaDinModal(false)}
            userProfile={userProfile}
            onStartJaapWithMantra={handleStartJaapFromAajKaDin}
            onOpenKundali={() => {
              setShowAajKaDinModal(false);
              handleOpenKundaliSafe('kundali');
            }}
            onOpenProfileSetup={() => {
              setShowAajKaDinModal(false);
              setPostProfileRedirect('aaj_ka_din');
              setIsEditingProfile(true);
              setShowOnboarding(true);
            }}
            language={userProfile.language}
          />
        )}

        {/* 2. चालीसा संग्रह (Chalisa Sangrah) Modal */}
        {showChalisaModal && (
          <ChalisaSangrahModal
            isOpen={showChalisaModal}
            onClose={() => setShowChalisaModal(false)}
            onSelectChalisaAndChant={handleStartChantingCustomOrLibraryItem}
            language={userProfile.language}
          />
        )}

        {/* 3. आरती संग्रह (Aarti Sangrah) Modal */}
        {showAartiModal && (
          <AartiSangrahModal
            isOpen={showAartiModal}
            onClose={() => setShowAartiModal(false)}
            onSelectAartiAndChant={handleStartChantingCustomOrLibraryItem}
            language={userProfile.language}
          />
        )}

        {/* 4. ग्रन्थ संग्रह (Granth Sangrah - Gita, Sundarkand, Ramayan, Stotras) Modal */}
        {showGranthModal && (
          <GranthSangrahModal
            isOpen={showGranthModal}
            onClose={() => setShowGranthModal(false)}
            onSelectGranthAndChant={handleStartChantingCustomOrLibraryItem}
            onOpenGrandScriptureReader={() => setShowGranthReader(true)}
            language={userProfile.language}
          />
        )}

        {/* 5. वेद / उपनिषद (Ved / Upanishad) Modal */}
        {showVedUpanishadModal && (
          <VedUpanishadModal
            isOpen={showVedUpanishadModal}
            onClose={() => setShowVedUpanishadModal(false)}
            onSelectVedAndChant={handleStartChantingCustomOrLibraryItem}
            language={userProfile.language}
          />
        )}

        {/* 6. अंक ज्ञान (Anka Gyan) Modal */}
        {showAnkaGyanModal && (
          <AnkaGyanModal
            isOpen={showAnkaGyanModal}
            onClose={() => setShowAnkaGyanModal(false)}
            userProfile={userProfile}
            language={userProfile.language}
            onOpenProfileSetup={() => {
              setShowAnkaGyanModal(false);
              setPostProfileRedirect('ank_gyan');
              setIsEditingProfile(true);
              setShowOnboarding(true);
            }}
          />
        )}

        {/* 7. सम्पूर्ण पावन ग्रन्थ पाठक (Full-Page Book Reader for Gita, Ramayan, Ved, Upanishad) */}
        {showGranthReader && (
          <SacredGranthReaderModal
            isOpen={showGranthReader}
            onClose={() => setShowGranthReader(false)}
            initialCategory={granthReaderCategory}
            onSelectMantraAndChant={handleStartChantingCustomOrLibraryItem}
            language={userProfile.language}
          />
        )}

        {/* 8. धर्म सेवा, दान व समुदाय (Donation, Play Store Rating, WhatsApp Share, User Feedback) */}
        {showSevaModal && (
          <SevaCommunityModal
            isOpen={showSevaModal}
            onClose={() => setShowSevaModal(false)}
            initialTab={sevaInitialTab}
            language={userProfile.language}
          />
        )}

        {/* 9. सम्पूर्ण सनातन व शाबर मंत्र महाकोश (९ श्रेणियां, पूजा विधि, लाभ व चेतावनी) */}
        {showMantraMahakoshModal && (
          <MantraMahakoshModal
            isOpen={showMantraMahakoshModal}
            onClose={() => setShowMantraMahakoshModal(false)}
            onSelectMantraAndChant={handleStartChantingCustomOrLibraryItem}
            language={userProfile.language}
          />
        )}

        {/* 10. चार धाम, द्वादश ज्योतिर्लिंग व महातीर्थ 24x7 लाइव दर्शन */}
        {showMandirDarshanModal && (
          <MandirLiveDarshanModal
            isOpen={showMandirDarshanModal}
            onClose={() => setShowMandirDarshanModal(false)}
            onSelectMantraAndChant={handleStartChantingCustomOrLibraryItem}
            language={userProfile.language}
          />
        )}

        {/* 11. सम्पूर्ण सिद्ध यन्त्र महाकोश (१८ यन्त्र व दैनिक कागज विधि) */}
        {showYantraMahakoshModal && (
          <SacredYantraMahakoshModal
            isOpen={showYantraMahakoshModal}
            onClose={() => {
              setShowYantraMahakoshModal(false);
              setSelectedYantraId(undefined);
            }}
            language={userProfile.language}
            initialYantraId={selectedYantraId}
          />
        )}

        {/* 11B. हस्त मुद्रा एवं करमाला मार्गदर्शिका */}
        {showMudraModal && (
          <KarMalaMudraGuide
            isOpen={showMudraModal}
            onClose={() => setShowMudraModal(false)}
            language={userProfile.language}
            initialTab="mudra"
          />
        )}

        {/* 12. प्रामाणिक रत्न विज्ञान एवं असली-नकली पहचान */}
        {showRatnaGyanModal && (
          <RatnaGyanModal
            isOpen={showRatnaGyanModal}
            onClose={() => {
              setShowRatnaGyanModal(false);
              setSelectedGemstoneId(undefined);
            }}
            language={userProfile.language}
            initialGemstoneId={selectedGemstoneId}
          />
        )}

        {/* 13. सनातन अचूक टोटके व सात्विक उपाय */}
        {showTotkeModal && (
          <SanatanTotkeModal
            onClose={() => setShowTotkeModal(false)}
            isHi={userProfile.language === 'hi'}
          />
        )}

        {/* 14. आयुर्वेद व घरेलू उपचार (lazy-mounted only when open) */}
        {showAyurvedaModal && (
          <AyurvedaModal
            isOpen={showAyurvedaModal}
            onClose={() => setShowAyurvedaModal(false)}
            language={userProfile.language || 'hi'}
          />
        )}

        {/* 15. योग, आसन व प्राणायाम (lazy-mounted only when open) */}
        {showYogaModal && (
          <YogaModal
            isOpen={showYogaModal}
            onClose={() => setShowYogaModal(false)}
            language={userProfile.language || 'hi'}
          />
        )}

        {/* 14. नाम-सहित संपुटित सिद्ध जप महामंत्र */}
        {showNaamMantraModal && (
          <NaamSamputitMantraModal
            userProfile={userProfile}
            onClose={() => setShowNaamMantraModal(false)}
            onStartJaapWithMantra={(customMantra) => {
              handleSelectMantra(customMantra);
              setHasChosenMantra(true);
              try {
                localStorage.setItem('divya_jaap_has_chosen', 'true');
              } catch (e) {}
              setActiveTab('jaap');
            }}
            isHi={userProfile.language === 'hi'}
          />
        )}

        {/* 15. एंड्रॉइड होम स्क्रीन विजेट गाइड एवं लाइव प्रिव्यू */}
        {showWidgetGuideModal && (
          <WidgetGuideModal
            isOpen={showWidgetGuideModal}
            onClose={() => setShowWidgetGuideModal(false)}
            userProfile={userProfile}
            language={userProfile.language}
          />
        )}

        {/* 16. AI संस्कृत श्लोक एवं मंत्र उच्चारण परीक्षक स्टूडियो */}
        {showPronunciationModal && (
          <SanskritPronunciationStudioModal
            isOpen={showPronunciationModal}
            onClose={() => {
              setShowPronunciationModal(false);
              setPronunciationMantra(undefined);
            }}
            userProfile={userProfile}
            initialMantra={pronunciationMantra || currentMantra}
            language={userProfile.language}
          />
        )}

        {/* First Time Opening / Edit Profile Sankalp with Feature Verification */}
        {(showOnboarding || isEditingProfile) && (
          <SankalpOnboarding
            onSaveProfile={handleSaveProfile}
            initialProfile={userProfile}
            isEditing={isEditingProfile}
            onClose={() => {
              setIsEditingProfile(false);
              setShowOnboarding(false);
              setPostProfileRedirect(null);
            }}
            redirectReason={postProfileRedirect}
          />
        )}
        {!isPlayStoreChannel() && IS_RAZORPAY_DEMO_MODE && <RazorpayDemoModal />}
        </Suspense>
      </div>
      </NetworkGuard>
    </LanguageProvider>
  );
};
