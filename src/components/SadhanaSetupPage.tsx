import React, { useState } from 'react';
import {
  MantraItem,
  UserProfile,
  CountingMode,
  BellSoundType,
  ShankhSoundType,
  MalaBeadVisualType,
  AmbienceSoundType,
  LanguageCode,
  VoiceProfileId
} from '../types';
import { audioEngine, SOUND_STYLES, SOUND_STYLES_EN } from '../utils/audioEngine';
import { ttsEngine, DIVINE_VOICE_PROFILES, calculateMantraRecommendedDuration } from '../utils/ttsEngine';
import { getTranslations } from '../utils/i18n';
import { DEITY_CONFIG, DEITY_CONFIG_EN } from '../data/mantraDatabase';
import { useAppLanguage } from '../contexts/LanguageContext';
import { isPlayStoreChannel } from '../config/buildChannel';
import { APP_LANGUAGES_META } from '../utils/indicScriptEngine';
import { KarMalaMudraGuide } from './KarMalaMudraGuide';
import {
  Sliders,
  Clock,
  Touchpad,
  Volume1,
  Volume2,
  Music,
  Waves,
  Play,
  Check,
  ArrowLeft,
  Sparkles,
  Flame,
  User,
  Mic,
  RotateCcw,
  Copy,
  QrCode,
  Heart,
  Edit3
} from 'lucide-react';

interface SadhanaSetupPageProps {
  visible?: boolean;
  mantra: MantraItem;
  userProfile: UserProfile;
  targetMalas: number;
  onUpdateTargetMalas: (malas: number) => void;
  countingMode: CountingMode;
  onUpdateCountingMode: (mode: CountingMode) => void;
  timerInterval: number;
  onUpdateTimerInterval: (sec: number) => void;
  speechSpeed: number;
  onUpdateSpeechSpeed: (speed: number) => void;
  bellVolume: number;
  shankhVolume: number;
  voiceVolume: number;
  onUpdateVolumes: (bell: number, shankh: number, voice: number) => void;
  isBellEnabled: boolean;
  onToggleBell: (enabled: boolean) => void;
  isShankhEnabled: boolean;
  onToggleShankh: (enabled: boolean) => void;
  selectedBell: BellSoundType;
  selectedShankh: ShankhSoundType;
  onSelectBell: (b: BellSoundType) => void;
  onSelectShankh: (s: ShankhSoundType) => void;
  selectedMalaBead: MalaBeadVisualType;
  onSelectMalaBead: (m: MalaBeadVisualType) => void;
  activeAmbience: AmbienceSoundType;
  onSelectAmbience: (a: AmbienceSoundType) => void;
  isVoiceChantingEnabled: boolean;
  onToggleVoiceChanting: (enabled: boolean) => void;
  selectedVoiceProfile: VoiceProfileId;
  onSelectVoiceProfile: (v: VoiceProfileId) => void;
  onBackToMantraSelect: () => void;
  onProceedToJaap: () => void;
  onOpenProfileSetup?: () => void;
  onOpenWidgetGuide?: () => void;
  language?: LanguageCode;
}

const POPULAR_MALA_TARGETS = [1, 3, 11, 21, 51, 108];
const POPULAR_INTERVALS = [2, 3, 5, 8, 10, 15, 30];

export const SadhanaSetupPage: React.FC<SadhanaSetupPageProps> = ({
  visible = true,
  mantra,
  userProfile,
  targetMalas,
  onUpdateTargetMalas,
  countingMode,
  onUpdateCountingMode,
  timerInterval,
  onUpdateTimerInterval,
  speechSpeed,
  onUpdateSpeechSpeed,
  bellVolume,
  shankhVolume,
  voiceVolume,
  onUpdateVolumes,
  isBellEnabled,
  onToggleBell,
  isShankhEnabled,
  onToggleShankh,
  selectedBell,
  selectedShankh,
  onSelectBell,
  onSelectShankh,
  selectedMalaBead,
  onSelectMalaBead,
  activeAmbience,
  onSelectAmbience,
  isVoiceChantingEnabled,
  onToggleVoiceChanting,
  selectedVoiceProfile,
  onSelectVoiceProfile,
  onBackToMantraSelect,
  onProceedToJaap,
  onOpenProfileSetup,
  onOpenWidgetGuide,
  language = 'hi'
}) => {
  const t = getTranslations(language);
  const { preferredLanguage, onSelectLanguage, localize } = useAppLanguage();
  const [restoreStatus, setRestoreStatus] = useState<string>('');
  const [isRestoringPurchases, setIsRestoringPurchases] = useState<boolean>(false);

  const handleRestorePurchases = async () => {
    if (isRestoringPurchases) return;
    setIsRestoringPurchases(true);
    setRestoreStatus('');
    try {
      const { restorePlayPurchases } = await import('../services/payment/playBillingService');
      const result = await restorePlayPurchases();
      if (!result.ok) {
        setRestoreStatus(
          result.error ||
            (language === 'hi'
              ? 'Google Play Billing से अभी संपर्क नहीं हो सका।'
              : 'Could not reach Google Play Billing right now.')
        );
      } else if (result.purchases.length === 0) {
        setRestoreStatus(
          language === 'hi'
            ? 'Google Play पर पुनर्स्थापित करने योग्य कोई खरीद नहीं मिली।'
            : 'No restorable purchases found on Google Play.'
        );
      } else {
        setRestoreStatus(
          language === 'hi'
            ? `Google Play से ${result.purchases.length} खरीद सत्यापित हुईं। रिपोर्ट खोलने के लिए संबंधित विकल्प चुनें।`
            : `Found ${result.purchases.length} verified purchase(s). Select the corresponding report to open it.`
        );
      }
    } catch {
      setRestoreStatus(
        language === 'hi'
          ? 'Google Play Billing से अभी संपर्क नहीं हो सका।'
          : 'Could not reach Google Play Billing right now.'
      );
    } finally {
      setIsRestoringPurchases(false);
    }
  };
  const soundStylesList = language === 'hi' ? SOUND_STYLES : SOUND_STYLES_EN;

  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const [isPlayingTestVoice, setIsPlayingTestVoice] = useState<boolean>(false);
  const [customMalaInput, setCustomMalaInput] = useState<string>('');
  const [voiceGenderFilter, setVoiceGenderFilter] = useState<'all' | 'male' | 'female' | 'child'>('all');
  const [previewingVoiceId, setPreviewingVoiceId] = useState<VoiceProfileId | null>(null);
  const [copiedUpi, setCopiedUpi] = useState<boolean>(false);
  const [selectedDonationAmt, setSelectedDonationAmt] = useState<number>(101);
  const [showMudraModal, setShowMudraModal] = useState<boolean>(false);
  const [largeTextMode, setLargeTextMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('divya_jaap_large_text') === 'true';
    } catch {
      return false;
    }
  });

  const handleToggleLargeText = () => {
    const next = !largeTextMode;
    setLargeTextMode(next);
    try {
      localStorage.setItem('divya_jaap_large_text', next ? 'true' : 'false');
    } catch {}
    document.documentElement.classList.toggle('large-text-mode', next);
  };

  const handleCopyUPI = (upiId: string = 'aasthapoojajap@naviaxis') => {
    try {
      navigator.clipboard.writeText(upiId);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 3000);
    } catch (e) {
      console.warn('Clipboard error:', e);
    }
  };

  const recommendedMantraSeconds = calculateMantraRecommendedDuration(mantra.text, speechSpeed);

  // Stop voice and preview sounds when leaving setup
  React.useEffect(() => {
    if (!visible) {
      setPreviewingId(null);
      setPreviewingVoiceId(null);
      setIsPlayingTestVoice(false);
      setShowMudraModal(false);
      return;
    }
    return () => { ttsEngine.stop(); };
  }, [visible]);

  const bellSounds = soundStylesList.filter((s) => s.type === 'bell');
  const shankhSounds = soundStylesList.filter((s) => s.type === 'shankh');

  const handlePreviewOmVoice = (profileId: VoiceProfileId) => {
    if (previewingVoiceId === profileId) {
      ttsEngine.stop();
      setPreviewingVoiceId(null);
    } else {
      setPreviewingVoiceId(profileId);
      ttsEngine.vocalizeSacredOm(profileId, voiceVolume, () => {
        setPreviewingVoiceId(null);
      });
    }
  };

  const handlePreviewVoiceProfile = (profileId: VoiceProfileId) => {
    if (previewingVoiceId === profileId) {
      ttsEngine.stop();
      setPreviewingVoiceId(null);
    } else {
      setPreviewingVoiceId(profileId);
      const textToSpeak = mantra.text || (language === 'hi' ? 'ॐ नमः शिवाय' : 'Om Namah Shivaya');
      ttsEngine.speakMantra(textToSpeak, {
        volume: voiceVolume,
        rate: speechSpeed,
        voiceProfileId: profileId,
        lang: language,
        onEnd: () => setPreviewingVoiceId(null),
        onError: () => setPreviewingVoiceId(null)
      });
    }
  };

  const handlePreview = (type: 'bell' | 'shankh', id: string) => {
    setPreviewingId(id);
    if (type === 'bell') {
      audioEngine.playTempleBell(id as BellSoundType, bellVolume);
      setTimeout(() => setPreviewingId(null), 1800);
    } else {
      audioEngine.playShankhSound(id as ShankhSoundType, shankhVolume);
      setTimeout(() => setPreviewingId(null), 3200);
    }
  };

  const handleTestVoice = () => {
    if (isPlayingTestVoice) {
      ttsEngine.stop();
      setIsPlayingTestVoice(false);
    } else {
      setIsPlayingTestVoice(true);
      ttsEngine.speakMantra(mantra.text, {
        volume: voiceVolume,
        rate: speechSpeed,
        lang: /[\u0900-\u097f]/.test(mantra.text) ? 'hi' : language,
        onEnd: () => setIsPlayingTestVoice(false),
        onError: () => setIsPlayingTestVoice(false)
      });
    }
  };

  const beadVisualMap: Record<MalaBeadVisualType, { name: string; icon: string }> = {
    rudraksha: { name: t.rudrakshaBead.split('(')[0].trim(), icon: '📿' },
    tulsi: { name: t.tulsiBead.split('(')[0].trim(), icon: '🌿' },
    sphatik: { name: t.sphatikBead.split('(')[0].trim(), icon: '💎' },
    kamalgatta: { name: t.kamalgattaBead.split('(')[0].trim(), icon: '🪷' },
    chandan: { name: t.chandanBead.split('(')[0].trim(), icon: '🪵' }
  };

  return (
    <div
      className="w-full max-w-lg mx-auto flex flex-col select-none animate-fadeIn"
      style={{ paddingBottom: 'calc(6.5rem + var(--admob-banner-height, 0px) + env(safe-area-inset-bottom, 0px))' }}
    >
      {/* Top Header & Back Navigation */}
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={onBackToMantraSelect}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-100/80 text-orange-950 font-bold text-xs hover:bg-orange-200 transition-all border border-orange-200 shadow-xs"
        >
          <ArrowLeft className="w-4 h-4 text-orange-600" />
          <span>{language === 'hi' ? 'मंत्र बदलें' : 'Change Mantra'}</span>
        </button>

        <button
          onClick={onProceedToJaap}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:brightness-105 text-white font-bold text-xs shadow-md transition-all active:scale-95 ring-1 ring-emerald-400"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>{language === 'hi' ? 'जाप आरंभ करें 🔱' : 'Start Jaap 🔱'}</span>
        </button>
      </div>

      <button type="button" onClick={handleTestVoice} aria-pressed={isPlayingTestVoice}
        className="mb-3 w-full min-h-[44px] font-bold rounded-xl bg-orange-100 text-orange-950 text-sm">
        {isPlayingTestVoice ? (language==='hi'?'रोकें':'Stop') : (language==='hi'?'चुना हुआ मंत्र सुनें':'Listen to selected mantra')}
      </button>
      {/* 0. SADHAK PROFILE CARD & SETUP */}
      <div className="bg-gradient-to-r from-amber-100/90 via-orange-100/80 to-amber-100/90 border-2 border-orange-300 rounded-3xl p-3.5 sm:p-4 shadow-sm mb-3.5">
        <div className="flex items-center justify-between border-b border-orange-200 pb-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-orange-600 text-white font-black flex items-center justify-center text-sm shadow-xs">
              🕉️
            </span>
            <div>
              <h3 data-no-translit="true" className="text-sm font-black text-orange-950">
                {userProfile.name && userProfile.name !== 'साधक' && userProfile.name !== 'Devotee' ? userProfile.name : (language === 'hi' ? 'दैनिक प्रोफ़ाइल' : 'Spiritual Profile')}
              </h3>
              <p className="text-xs text-orange-800 font-bold">
                {language === 'hi' ? 'गोत्र:' : 'Gotra:'} {userProfile.gotra || (language === 'hi' ? 'सर्वगोत्र' : 'Any / Unknown')} • {language === 'hi' ? 'इष्ट:' : 'Deity:'} {((language === 'hi' ? DEITY_CONFIG : DEITY_CONFIG_EN)[userProfile.ishtDevta || 'shiva']?.label) || userProfile.ishtDevta || (language === 'hi' ? 'महादेव' : 'Lord Shiva')}
              </p>
            </div>
          </div>

          {onOpenProfileSetup && (
            <button
              onClick={onOpenProfileSetup}
              className="px-3 py-1.5 rounded-xl bg-white border border-orange-300 text-orange-950 font-black text-xs hover:bg-orange-50 active:scale-95 transition-all shadow-2xs flex items-center gap-1"
            >
              <Edit3 className="w-3.5 h-3.5 text-orange-600" />
              <span>{language === 'hi' ? 'संपादित करें' : 'Edit'}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="p-2 rounded-xl bg-white/80 border border-orange-200">
            <span className="text-xs text-gray-500 font-bold block">{language === 'hi' ? 'दैनिक लक्ष्य' : 'Target'}</span>
            <span className="font-black text-orange-950">{targetMalas} {language === 'hi' ? 'माला' : 'Malas'}</span>
          </div>
          <div className="p-2 rounded-xl bg-white/80 border border-orange-200">
            <span className="text-xs text-gray-500 font-bold block">{language === 'hi' ? 'साधना स्तर' : 'Level'}</span>
            <span className="font-black text-orange-950">{userProfile.sadhanaLevel === 'advanced' ? (language === 'hi' ? 'सिद्ध' : 'Advanced') : (language === 'hi' ? 'नित्य' : 'Regular')}</span>
          </div>
          <div className="p-2 rounded-xl bg-white/80 border border-orange-200">
            <span className="text-xs text-gray-500 font-bold block">{language === 'hi' ? 'जन्म तिथि' : 'DOB'}</span>
            <span className="font-black text-orange-950 text-[11px] truncate">{userProfile.dob || (language === 'hi' ? 'दर्ज करें' : 'Add DOB')}</span>
          </div>
        </div>
      </div>

      {/* Primary Language Selector Card */}
      <div className="bg-white/95 border-2 border-amber-200 rounded-3xl p-3.5 shadow-sm mb-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-black text-orange-950 flex items-center gap-1.5">
            <span>🌐</span>
            <span>{localize('ऐप की मुख्य भाषा', 'Primary App Language')}</span>
          </span>
          <span className="text-[11px] font-bold text-amber-800 uppercase">{preferredLanguage}</span>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5" data-no-translit="true">
          {APP_LANGUAGES_META.map((item) => {
            const active = item.id === preferredLanguage;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectLanguage(item.id)}
                className={`px-2 py-1.5 rounded-xl text-[11px] font-bold border transition-all flex items-center justify-center gap-1 cursor-pointer ${
                  active
                    ? 'bg-orange-600 text-white border-orange-700 shadow-xs'
                    : 'bg-amber-50/70 text-orange-950 border-amber-200 hover:bg-amber-100'
                }`}
              >
                <span>{item.flag}</span>
                <span className="truncate">{item.nativeName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Senior Citizen / Large Text Accessibility Toggle */}
      <div className="bg-white/95 border-2 border-amber-200 rounded-3xl p-3.5 shadow-sm mb-3 flex items-center justify-between gap-3">
        <div>
          <h4 className="text-xs sm:text-sm font-black text-orange-950">
            {localize('वरिष्ठ नागरिक / बड़ा अक्षर मोड', 'Senior-Friendly Large Text')}
          </h4>
          <p className="text-[11px] text-amber-800 font-medium">
            {localize('आसान पढ़ने के लिए अक्षर बड़े और स्पष्ट दिखाएं', 'Increase text size across the app for easy reading')}
          </p>
        </div>
        <button
          type="button"
          onClick={handleToggleLargeText}
          className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all shrink-0 border cursor-pointer ${
            largeTextMode
              ? 'bg-orange-600 text-white border-orange-700 shadow-sm'
              : 'bg-amber-50 text-orange-950 border-amber-300'
          }`}
        >
          {largeTextMode ? localize('बड़ा अक्षर: चालू', 'Large: ON') : localize('सामान्य', 'Normal')}
        </button>
      </div>

      {/* Google Play Restore Purchases (Play Store channel compliance) */}
      {isPlayStoreChannel() && (
        <div className="bg-white/95 border-2 border-amber-200 rounded-3xl p-3.5 shadow-sm mb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h4 className="text-xs sm:text-sm font-black text-orange-950">
                {localize('खरीद पुनर्स्थापित करें', 'Restore Purchases')}
              </h4>
              <p className="text-[11px] text-amber-800 font-medium leading-snug">
                {localize(
                  'पहले खरीदी गई PDF रिपोर्ट Google Play खाते से वापस लाएं',
                  'Restore previously bought PDF reports from Google Play'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={handleRestorePurchases}
              disabled={isRestoringPurchases}
              className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-black bg-amber-50 text-orange-950 border border-amber-300 hover:bg-amber-100 active:scale-95 transition-all shrink-0 disabled:opacity-60 cursor-pointer"
            >
              {isRestoringPurchases
                ? localize('जाँच जारी...', 'Checking...')
                : localize('पुनर्स्थापित करें', 'Restore')}
            </button>
          </div>
          {restoreStatus && (
            <p className="text-[11px] font-bold text-orange-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mt-2">
              {restoreStatus}
            </p>
          )}
        </div>
      )}

      {/* Android Home Screen Widget Setting Card */}
      {onOpenWidgetGuide && (
        <button
          type="button"
          onClick={onOpenWidgetGuide}
          className="w-full bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-orange-300 rounded-3xl p-3 shadow-sm mb-3 text-left flex items-center justify-between group active:scale-[0.98] transition-all cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-xl p-2 rounded-xl bg-orange-100 border border-orange-300 shrink-0">
              📱
            </span>
            <div className="min-w-0">
              <h4 className="text-xs sm:text-sm font-black text-orange-950 truncate">
                {language === 'hi' ? 'एंड्रॉइड होम स्क्रीन विजेट' : 'Android Home Screen Widget'}
              </h4>
              <p className="text-xs text-orange-800/80 truncate">
                {language === 'hi' ? 'दैनिक पंचांग, शुभ चौघड़िया व राहुकाल विजेट लगाएं' : 'Pin Live Panchang & Choghadiya Widget'}
              </p>
            </div>
          </div>
          <span className="text-xs font-black text-orange-900 bg-orange-200/90 px-2.5 py-1 rounded-xl border border-orange-300 shrink-0">
            {language === 'hi' ? 'विजेट सेट करें ❯' : 'Setup ❯'}
          </span>
        </button>
      )}

      {/* Sacred Mudra, Asana & Chakra Guide Card */}
      <button
        type="button"
        onClick={() => setShowMudraModal(true)}
        className="w-full bg-gradient-to-r from-purple-50 via-amber-50 to-orange-50 border-2 border-amber-400 rounded-3xl p-3 shadow-sm mb-3 text-left flex items-center justify-between group active:scale-[0.98] transition-all cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-xl p-2 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-stone-950 border border-amber-300 shrink-0">
            🖐️
          </span>
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-black text-amber-950 truncate">
              {language === 'hi' ? 'हस्त मुद्रा, आसन व चक्र जागृति ज्ञान' : 'Mudra, Asana & Chakra Guide'}
            </h4>
            <p className="text-xs text-amber-900/80 truncate">
              {language === 'hi' ? 'करमाला, 8 मुद्राएं, 4 पवित्र आसन व 7 चक्र जागरण चित्र' : '10-finger kar-mala, 8 mudras, 4 asanas, 7 chakras'}
            </p>
          </div>
        </div>
        <span className="text-xs font-black text-amber-950 bg-gradient-to-r from-amber-300 to-yellow-400 px-2.5 py-1 rounded-xl border border-amber-400 shadow-2xs shrink-0">
          {language === 'hi' ? 'देखें ❯' : 'View ❯'}
        </span>
      </button>

      {/* Selected Mantra Banner */}
      <div className="aastha-deferred-card bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 border-2 border-orange-300 rounded-3xl p-4 shadow-sm mb-4 text-center">
        <span className="text-xs font-bold text-orange-800 uppercase tracking-wider block mb-1">
          {language === 'hi' ? 'जाप हेतु निर्धारित सिद्ध मंत्र' : 'Mantra Chosen for Chanting'}
        </span>
        <h3 className="text-base font-bold text-orange-950 mb-1">
          {mantra.name}
        </h3>
        <p className="text-sm sm:text-base font-bold font-sanskrit text-amber-950 leading-relaxed bg-white/80 p-3 rounded-2xl border border-orange-200 shadow-inner">
          {mantra.text}
        </p>
      </div>

      {/* 1. MALA TARGET SECTION */}
      <div className="aastha-deferred-card bg-white border border-orange-200 rounded-2xl p-3.5 shadow-2xs mb-3">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-orange-950 flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-orange-600" />
            <span>{language === 'hi' ? 'माला लक्ष्य:' : 'Mala Target:'}</span>
          </h4>
          <span className="text-xs font-black text-orange-800 bg-orange-100 px-2 py-0.5 rounded-lg">
            {targetMalas} {t.malaLabel} ({targetMalas * 108})
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-2">
          {POPULAR_MALA_TARGETS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onUpdateTargetMalas(m)}
              className={`py-1.5 rounded-xl text-xs font-bold transition-all border ${
                targetMalas === m
                  ? 'bg-orange-600 text-white border-orange-700 shadow-sm ring-1 ring-orange-400'
                  : 'bg-orange-50/60 text-orange-950 border-orange-200 hover:bg-orange-100'
              }`}
            >
              {m} {t.malaLabel}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 pt-1.5 border-t border-orange-100">
          <span className="text-xs text-gray-600 font-semibold shrink-0">
            {language === 'hi' ? 'अन्य संख्या:' : 'Custom:'}
          </span>
          <input
            type="number"
            min="1"
            max="100000"
            placeholder={language === 'hi' ? 'उदा. 5, 25' : 'e.g. 5, 25'}
            value={customMalaInput}
            onChange={(e) => setCustomMalaInput(e.target.value)}
            className="flex-1 px-2.5 py-1 rounded-xl border border-orange-300 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-orange-500"
          />
          <button
            type="button"
            onClick={() => {
              const val = parseInt(customMalaInput, 10);
              if (val > 0) onUpdateTargetMalas(val);
            }}
            className="px-3 py-1 rounded-xl bg-orange-600 text-white font-bold text-xs shadow-2xs hover:bg-orange-700"
          >
            {t.save}
          </button>
        </div>
      </div>

      {/* 2. COUNTING MODE SELECTION */}
      <div className="aastha-deferred-card bg-white border border-orange-200 rounded-2xl p-3.5 shadow-2xs mb-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-orange-950 mb-2 flex items-center gap-1.5">
          <Touchpad className="w-4 h-4 text-orange-600" />
          <span>{language === 'hi' ? 'जाप विधि:' : 'Counting Mode:'}</span>
        </h4>

        <div className="grid grid-cols-2 gap-2 mb-2">
          <button
            type="button"
            onClick={() => onUpdateCountingMode('tap')}
            className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
              countingMode === 'tap'
                ? 'bg-orange-600 text-white border-orange-700 shadow-sm ring-1 ring-orange-400'
                : 'bg-orange-50/60 border-orange-200 text-orange-950 hover:bg-orange-100'
            }`}
          >
            <Touchpad className="w-5 h-5" />
            <span className="text-xs font-black">{language === 'hi' ? 'स्पर्श जप (Tap Mode)' : 'Tap Counting'}</span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateCountingMode('timer')}
            className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
              countingMode === 'timer'
                ? 'bg-orange-600 text-white border-orange-700 shadow-sm ring-1 ring-orange-400'
                : 'bg-orange-50/60 border-orange-200 text-orange-950 hover:bg-orange-100'
            }`}
          >
            <Clock className="w-5 h-5" />
            <span className="text-xs font-black">{language === 'hi' ? 'समय आधारित (Timer Mode)' : 'Timer Counting'}</span>
          </button>
        </div>

        {/* Timer Interval selector if Timer chosen */}
        {countingMode === 'timer' && (
          <div className="pt-2 border-t border-orange-100">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold text-gray-700">
                {language === 'hi' ? 'मंत्र उच्चारण अनुसार समय:' : 'Mantra recitation pace:'}
              </span>
              <button
                type="button"
                onClick={() => onUpdateTimerInterval(recommendedMantraSeconds)}
                className={`px-2.5 py-0.5 rounded-lg text-xs font-black transition-all flex items-center gap-1 ${
                  timerInterval === recommendedMantraSeconds
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-orange-600 text-white hover:brightness-105'
                }`}
                title={language === 'hi' ? 'पूर्ण मंत्र उच्चारण अनुसार ऑटो सेट करें' : 'Auto set to full chant duration'}
              >
                <span>⚡</span>
                <span>{recommendedMantraSeconds}s {language === 'hi' ? '(पूर्ण उच्चारण)' : '(Full Chant)'}</span>
              </button>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {POPULAR_INTERVALS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => onUpdateTimerInterval(sec)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                    timerInterval === sec
                      ? 'bg-orange-600 text-white shadow'
                      : 'bg-orange-100/70 text-orange-950 hover:bg-orange-200'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Mode options ends */}
      </div>

      {/* 3. VOLUMES & SOUND SELECTION */}
      <div className="aastha-deferred-card bg-white border border-orange-200 rounded-2xl p-3.5 shadow-2xs mb-3 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-orange-950 flex items-center gap-1.5">
            <Volume2 className="w-4 h-4 text-orange-600" />
            <span>{language === 'hi' ? 'ध्वनि सेटिंग्स:' : 'Sound Settings:'}</span>
          </h4>
          <button
            type="button"
            onClick={() => {
              const shouldEnable = !isBellEnabled && !isShankhEnabled;
              onToggleBell(shouldEnable);
              onToggleShankh(shouldEnable);
            }}
            className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-all ${
              !isBellEnabled && !isShankhEnabled
                ? 'bg-red-100 text-red-900 border-red-300'
                : 'bg-orange-100 text-orange-950 border-orange-200'
            }`}
          >
            {!isBellEnabled && !isShankhEnabled
              ? (language === 'hi' ? '🔇 सभी मूक' : '🔇 Muted')
              : (language === 'hi' ? 'मूक करें' : 'Mute All')}
          </button>
        </div>

        {/* Bell Slider & Style Selector */}
        <div className="bg-orange-50/70 p-3 rounded-2xl border border-orange-200">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-orange-950 flex items-center gap-1">
              <span>🔔</span>
              <span>{language === 'hi' ? 'मंदिर घंटी:' : 'Temple Bell:'}</span>
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-orange-800">
                {isBellEnabled ? `${Math.round(bellVolume * 100)}%` : (language === 'hi' ? 'मूक' : 'Off')}
              </span>
              <button
                type="button"
                onClick={() => onToggleBell(!isBellEnabled)}
                className={`px-2.5 py-0.5 rounded-lg text-xs font-extrabold transition-all ${
                  isBellEnabled
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-gray-300 text-gray-700'
                }`}
              >
                {isBellEnabled ? (language === 'hi' ? 'चालू' : 'ON') : (language === 'hi' ? 'बंद' : 'OFF')}
              </button>
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={isBellEnabled ? bellVolume : 0}
            disabled={!isBellEnabled}
            onChange={(e) => onUpdateVolumes(parseFloat(e.target.value), shankhVolume, voiceVolume)}
            className="w-full accent-orange-600 h-2 bg-orange-200 rounded-lg cursor-pointer mb-2 disabled:opacity-40"
          />

          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
            {language === 'hi' ? 'घंटी प्रकार:' : 'Bell Type:'}
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {bellSounds.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  onSelectBell(b.id as BellSoundType);
                  handlePreview('bell', b.id);
                }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1 ${
                  selectedBell === b.id
                    ? 'bg-orange-600 text-white shadow-sm ring-1 ring-orange-500'
                    : 'bg-white text-orange-950 border border-orange-200 hover:bg-orange-100'
                }`}
              >
                <span>{b.icon}</span>
                <span>{b?.title ? b.title.split('(')[0].trim() : ''}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Shankh Slider & Style Selector */}
        <div className="bg-amber-50/70 p-3 rounded-2xl border border-amber-200">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-orange-950 flex items-center gap-1">
              <span>🐚</span>
              <span>{language === 'hi' ? 'शंखनाद (108 मनके पूर्ण):' : 'Shankh on 108:'}</span>
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-orange-800">
                {isShankhEnabled ? `${Math.round(shankhVolume * 100)}%` : (language === 'hi' ? 'मूक' : 'Off')}
              </span>
              <button
                type="button"
                onClick={() => onToggleShankh(!isShankhEnabled)}
                className={`px-2.5 py-0.5 rounded-lg text-xs font-extrabold transition-all ${
                  isShankhEnabled
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-gray-300 text-gray-700'
                }`}
              >
                {isShankhEnabled ? (language === 'hi' ? 'चालू' : 'ON') : (language === 'hi' ? 'बंद' : 'OFF')}
              </button>
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={isShankhEnabled ? shankhVolume : 0}
            disabled={!isShankhEnabled}
            onChange={(e) => onUpdateVolumes(bellVolume, parseFloat(e.target.value), voiceVolume)}
            className="w-full accent-orange-600 h-2 bg-amber-200 rounded-lg cursor-pointer mb-2 disabled:opacity-40"
          />

          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
            {language === 'hi' ? 'शंख प्रकार:' : 'Shankh Type:'}
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {shankhSounds.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  onSelectShankh(s.id as ShankhSoundType);
                  handlePreview('shankh', s.id);
                }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1 ${
                  selectedShankh === s.id
                    ? 'bg-orange-600 text-white shadow-sm ring-1 ring-orange-500'
                    : 'bg-white text-orange-950 border border-orange-200 hover:bg-orange-100'
                }`}
              >
                <span>{s.icon}</span>
                <span>{s?.title ? s.title.split('(')[0].trim() : ''}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4. MALA BEAD STYLE & SACRED AMBIENCE */}
      <div className="aastha-deferred-card bg-white border-2 border-orange-200 rounded-3xl p-4 shadow-sm mb-4 space-y-3">
        {/* Rosary Bead Type */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-orange-950 mb-2 flex items-center gap-1.5">
            <span>📿</span>
            <span>{language === 'hi' ? 'पावन माला स्वरूप:' : 'Mala Rosary Type:'}</span>
          </h4>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {(['rudraksha', 'tulsi', 'sphatik', 'kamalgatta', 'chandan'] as MalaBeadVisualType[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onSelectMalaBead(m)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1 ${
                  selectedMalaBead === m
                    ? 'bg-orange-600 text-white shadow-sm ring-2 ring-orange-400'
                    : 'bg-orange-50/60 border border-orange-200 text-orange-950 hover:bg-orange-100'
                }`}
              >
                <span>{beadVisualMap[m].icon}</span>
                <span>{beadVisualMap[m].name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Sacred Ambience */}
        <div className="pt-2 border-t border-orange-100">
          <h4 className="text-xs font-bold uppercase tracking-wider text-orange-950 mb-2 flex items-center gap-1.5">
            <Waves className="w-4 h-4 text-orange-600" />
            <span>{language === 'hi' ? 'अखंड पार्श्व ध्यान वातावरण:' : 'Sacred Ambience:'}</span>
          </h4>
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { id: 'none', label: language === 'hi' ? 'मूक (बंद)' : 'Off', icon: '⏹️' },
              { id: 'omkar', label: language === 'hi' ? 'ॐकार' : 'Om', icon: '🕉️' },
              { id: 'tanpura', label: language === 'hi' ? 'तानपुरा' : 'Tanpura', icon: '🪕' },
              { id: 'ganga', label: language === 'hi' ? 'गंगाजल' : 'Ganga', icon: '🌊' }
            ].map((amb) => (
              <button
                key={amb.id}
                type="button"
                onClick={() => onSelectAmbience(amb.id as AmbienceSoundType)}
                className={`py-2 px-1 rounded-xl text-xs font-bold text-center transition-all ${
                  activeAmbience === amb.id
                    ? 'bg-orange-600 text-white shadow-md ring-1 ring-orange-500'
                    : 'bg-orange-50/60 border border-orange-200 text-orange-950 hover:bg-orange-100'
                }`}
              >
                <div>{amb.icon}</div>
                <div className="text-xs mt-0.5 truncate">{amb.label}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 5. SANSTHA DONATION & SEVA SECTION */}
      <div className="aastha-deferred-card bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100 border-2 border-orange-300 rounded-3xl p-4 shadow-sm mb-4 space-y-3 text-center">
        <div className="flex items-center justify-center gap-2 text-orange-950">
          <Heart className="w-5 h-5 text-red-600 fill-red-600" />
          <h3 className="text-sm font-black tracking-wide">
            {language === 'hi' ? 'संस्था दान एवं धर्मार्थ सेवा' : 'Sanstha Donation & Divine Seva'}
          </h3>
        </div>
        <p className="text-[11px] text-gray-700 font-medium max-w-sm mx-auto leading-relaxed">
          {language === 'hi'
            ? 'आस्था : पूजा जाप • आपके द्वारा दी गई सहयोग राशि सनातन संस्कृति के संरक्षण, वेद पाठशाला, गौ सेवा एवं आश्रम विस्तार में समर्पित की जाती है।'
            : 'Support Sanatan culture, Vedic school, cow care & spiritual ashram services.'}
        </p>

        {/* AUTHENTIC SANSTHA QR CODE (User uploaded verified QR) */}
        <div className="p-3 bg-white border-2 border-orange-300 rounded-2xl shadow-sm inline-block mx-auto">
          <img
            src="/sanstha_donation_qr.jpg"
            alt="Sanstha UPI QR Code"
            className="w-48 h-48 object-contain mx-auto rounded-xl"
          />
          <span className="text-xs font-bold text-gray-500 block mt-1">
            {language === 'hi' ? 'किसी भी UPI ऐप (GPay, PhonePe, Paytm, BHIM) से स्कैन करें' : 'Scan via Any UPI App'}
          </span>
        </div>

        {/* Quick Amount Selector Chips */}
        <div className="flex items-center justify-center gap-1.5 flex-wrap">
          {[51, 101, 251, 501, 1100, 2100].map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => setSelectedDonationAmt(amt)}
              className={`px-3 py-1 rounded-xl text-xs font-black transition-all ${
                selectedDonationAmt === amt
                  ? 'bg-orange-600 text-white shadow-xs ring-1 ring-orange-500'
                  : 'bg-white border border-orange-300 text-orange-950 hover:bg-orange-100'
              }`}
            >
              ₹{amt}
            </button>
          ))}
        </div>

        {!isPlayStoreChannel() ? (
          <>
            {/* UPI ID & COPY */}
            <div className="max-w-xs mx-auto flex items-center justify-between p-2 bg-white/90 border border-orange-300 rounded-xl text-xs font-mono">
              <span className="font-bold text-orange-950 truncate">aasthapoojajap@naviaxis</span>
              <button
                onClick={() => handleCopyUPI('aasthapoojajap@naviaxis')}
                className="px-2.5 py-1 bg-orange-100 rounded-lg border border-orange-300 font-sans font-bold text-xs text-orange-900 hover:bg-orange-200 active:scale-95 flex items-center gap-1"
              >
                {copiedUpi ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>
                  {copiedUpi
                    ? localize('कॉपी हुआ', 'Copied')
                    : localize('कॉपी करें', 'Copy')}
                </span>
              </button>
            </div>

            {/* Direct UPI Intent Link */}
            <div className="pt-1">
              <a
                href={`upi://pay?pa=aasthapoojajap@naviaxis&pn=Aastha%20Pooja%20Jap&am=${selectedDonationAmt}&tn=Sanstha%20Seva%20Dan&cu=INR`}
                className="inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 text-white font-black text-xs shadow-md hover:from-emerald-700 hover:to-green-700 active:scale-95 transition-all"
              >
                <QrCode className="w-4 h-4" />
                <span>{language === 'hi' ? `UPI ऐप से ₹${selectedDonationAmt} दान करें` : `Donate ₹${selectedDonationAmt} via UPI`}</span>
              </a>
            </div>
          </>
        ) : (
          <p className="text-xs font-bold text-orange-900 bg-white/80 rounded-xl p-2.5 border border-orange-200 max-w-xs mx-auto">
            {localize(
              'सहयोग के लिए Google Play पर सुरक्षित विकल्प चुनें।',
              'Use Google Play for secure offerings inside the app.'
            )}
          </p>
        )}
      </div>

      {/* Complete Legal & Spiritual Disclaimer (Liability-Free Assurance) */}
      <div className="aastha-deferred-card bg-amber-50/80 border border-amber-300/80 rounded-2xl p-3.5 shadow-xs mb-3 space-y-1.5 text-left">
        <div className="flex items-center gap-1.5 text-amber-900 font-bold text-xs">
          <span>⚖️</span>
          <span>{language === 'hi' ? 'वैधानिक एवं आध्यात्मिक अस्वीकरण:' : 'Legal & Spiritual Disclaimer:'}</span>
        </div>
        <p className="text-xs text-amber-900/80 leading-relaxed font-normal">
          {language === 'hi'
            ? 'यह ऐप सनातन धर्म, वैदिक ग्रंथों, पौराणिक मंत्रों, पराशरी ज्योतिष एवं चालडियन अंक ज्योतिष के शास्त्रीय सिद्धांतों पर आधारित एक आध्यात्मिक व सांस्कृतिक साधन है। कुण्डली, रत्न, यन्त्र व ज्योतिषीय गणनाएँ केवल श्रद्धा व आत्म-मार्गदर्शन हेतु हैं। यह किसी भी प्रकार की चिकित्सीय, वित्तीय या कानूनी गारंटी अथवा विशेषज्ञ सलाह का विकल्प नहीं है। ऐप विकासकर्ता किसी भी व्यक्तिगत निर्णय या परिणाम के प्रति उत्तरदायी नहीं हैं।'
            : 'This app is a spiritual and cultural platform based on Sanatan Dharma and Vedic astrology. All astrological, numerological, yantra, and gemstone guidance is for faith, educational, and personal enrichment only. It is not a substitute for professional medical, financial, or legal advice.'}
        </p>
      </div>

      {/* Prominent Button to Begin Jaap Chanting */}
      <div className="aastha-deferred-card pt-3 pb-6">
        <button
          onClick={onProceedToJaap}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 via-green-600 to-teal-700 text-white font-black text-base shadow-xl hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2 ring-4 ring-emerald-300"
        >
          <Sparkles className="w-5 h-5 text-amber-300" />
          <span>{language === 'hi' ? 'जाप आरंभ करें 🔱' : 'Begin Jaap Chanting 🔱'}</span>
        </button>
      </div>

      {/* Sacred Hasta Mudra, Asana & Chakra Modal */}
      {showMudraModal && (
        <KarMalaMudraGuide
          isOpen={showMudraModal}
          onClose={() => setShowMudraModal(false)}
          language={language}
          initialTab="mudra"
        />
      )}
    </div>
  );
};
