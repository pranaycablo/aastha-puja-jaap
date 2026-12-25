import React from 'react';
import { UserProfile, LanguageCode } from '../types';
import { getTodayDivineGuidance, AajKaDinInfo } from '../utils/aajKaDinEngine';
import { ALL_RASHIS_LIST } from '../utils/userDailySolutionEngine';
import {
  getTodayNewspaperRashifal,
  resolveRashiNumFromHindiName
} from '../utils/dailyRashifalEngine';
import {
  getLocalizedGuidanceDate,
  getLocalizedWeekday,
  getLocalizedRashiName,
  getLocalizedLagnaName,
  getLocalizedNavataraName,
  getLocalizedColorText,
  getLocalizedTimeRange,
  getLocalizedDishaShool,
  getLocalizedDishaShoolRemedy,
  getLocalizedHealthSummary,
  getLocalizedCareerSummary,
  getLocalizedForecastSummary,
  getLocalizedCharity,
  getLocalizedMagicPalm,
  getLocalizedWhatToDo,
  getLocalizedWhatToAvoid
} from '../utils/dailyGuidanceI18n';
import { useAppLanguage } from '../contexts/LanguageContext';
import { ttsEngine } from '../utils/ttsEngine';
import { AdMobNativeCard } from './AdMobNativeCard';
import {
  X,
  Sun,
  Sparkles,
  Compass,
  Clock,
  ShieldAlert,
  Volume2,
  VolumeX,
  Play,
  HeartHandshake,
  CheckCircle2,
  Calendar
} from 'lucide-react';

interface AajKaDinModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onStartJaapWithMantra: (mantraName: string, mantraText: string) => void;
  onOpenKundali?: () => void;
  onOpenProfileSetup?: () => void;
  language?: LanguageCode;
}

export const AajKaDinModal: React.FC<AajKaDinModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onStartJaapWithMantra,
  onOpenKundali,
  onOpenProfileSetup,
  language = 'hi'
}) => {
  const { isEn, preferredLanguage } = useAppLanguage();
  const effectiveIsEn = isEn || (preferredLanguage === 'en' && language === 'en');
  const isHi = !effectiveIsEn;
  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);
  const [isPlayingMantra, setIsPlayingMantra] = React.useState(false);
  const [selectedRashiNum, setSelectedRashiNum] = React.useState<number | undefined>(undefined);
  const [showOtherRashis, setShowOtherRashis] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
      window.scrollTo(0, 0);
    }
  }, [isOpen]);

  const normalizedName = (userProfile.name || '').trim().toLowerCase();
  const hasRealDetails = Boolean(
    userProfile.isProfileSet &&
    normalizedName &&
    normalizedName !== 'साधक' &&
    normalizedName !== 'भक्त' &&
    normalizedName !== 'devotee' &&
    userProfile.dob &&
    userProfile.dob.trim().length > 0
  );

  const guidance: AajKaDinInfo = React.useMemo(() => {
    return getTodayDivineGuidance(userProfile, selectedRashiNum);
  }, [userProfile, selectedRashiNum]);

  const activeRashiNum = React.useMemo(() => {
    if (selectedRashiNum !== undefined) return selectedRashiNum;
    return resolveRashiNumFromHindiName(guidance.userRashiHi);
  }, [selectedRashiNum, guidance.userRashiHi]);

  const newspaperRashifal = React.useMemo(() => {
    return getTodayNewspaperRashifal(activeRashiNum);
  }, [activeRashiNum]);

  const displayDate = getLocalizedGuidanceDate(guidance.dateStr, effectiveIsEn);
  const displayDay = getLocalizedWeekday(guidance.dayNameHi, guidance.dayNameEn, effectiveIsEn);
  const displayRashi = getLocalizedRashiName(guidance.userRashiHi, effectiveIsEn);
  const displayNaamRashi = getLocalizedRashiName(guidance.userNaamRashiHi, effectiveIsEn);
  const displayLagna = getLocalizedLagnaName(guidance.userLagnaHi, effectiveIsEn);
  const displayNavatara = getLocalizedNavataraName(guidance.navataraNameHi, effectiveIsEn);
  const displayColor = getLocalizedColorText(guidance.auspiciousColorNameHi, effectiveIsEn);
  const displayLuckyTime = getLocalizedTimeRange(guidance.luckyTimeHi, effectiveIsEn);
  const displayRahuKaal = getLocalizedTimeRange(guidance.rahuKaalHi, effectiveIsEn);
  const displayDishaShool = getLocalizedDishaShool(guidance.dishaShoolHi, effectiveIsEn);
  const displayDishaRemedy = getLocalizedDishaShoolRemedy(guidance.dishaShoolRemedyHi, effectiveIsEn);
  const displayHealth = getLocalizedHealthSummary(hasRealDetails, displayNavatara, effectiveIsEn, guidance.healthPredictionHi);
  const displayCareer = getLocalizedCareerSummary(hasRealDetails, guidance.luckyNumber, guidance.secondaryLuckyNumber, displayLuckyTime, effectiveIsEn, guidance.careerFinanceHi);
  const displayForecast = getLocalizedForecastSummary(
    hasRealDetails,
    userProfile.name,
    displayRashi,
    displayLagna,
    guidance.moolank,
    guidance.bhagyank,
    newspaperRashifal.scorePercent,
    displayDay,
    displayRahuKaal,
    effectiveIsEn,
    guidance.dailyPredictionHi
  );
  const displayCharity = getLocalizedCharity(hasRealDetails, guidance.todaysCharityHi, guidance.dayNameEn, effectiveIsEn);
  const displayMagicPalm = getLocalizedMagicPalm(guidance.magicPalmHand, guidance.magicPalmProcedure, guidance.magicPalmEffect, effectiveIsEn);
  const displayWhatToDo = getLocalizedWhatToDo(hasRealDetails, displayColor, displayLuckyTime, effectiveIsEn, guidance.whatToDo);
  const displayWhatToAvoid = getLocalizedWhatToAvoid(displayRahuKaal, displayDishaShool, effectiveIsEn, guidance.whatToAvoid);

  React.useEffect(() => {
    if (!isOpen) {
      ttsEngine.stop();
      setIsPlayingMantra(false);
    }
  }, [isOpen]);

  React.useEffect(() => {
    return () => {
      ttsEngine.stop();
    };
  }, []);

  if (!isOpen) return null;

  const handleToggleVoice = () => {
    if (isPlayingMantra) {
      ttsEngine.stop();
      setIsPlayingMantra(false);
    } else {
      setIsPlayingMantra(true);
      ttsEngine.speakMantra(guidance.todaysMantraTextHi, {
        lang: 'hi',
        rate: 0.9,
        onEnd: () => setIsPlayingMantra(false),
        onError: () => setIsPlayingMantra(false)
      });
    }
  };

  const handleStartChanting = () => {
    onClose();
    onStartJaapWithMantra(
      effectiveIsEn ? `Daily Mahamantra (${displayDay})` : `दैनिक महामंत्र (${guidance.dayNameHi})`,
      guidance.todaysMantraTextHi
    );
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="aaj-ka-din-title" className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-xs flex flex-col justify-end sm:justify-center w-full h-full overflow-hidden animate-fadeIn">
      <div className="bg-[#FAF7F2] w-full max-w-2xl mx-auto h-[96%] sm:h-[94%] rounded-t-3xl sm:rounded-3xl flex flex-col shadow-2xl overflow-hidden select-none animate-sheetUp border-t border-amber-300/60">
        {/* Sheet Drag-Handle Pill */}
        <div className="w-full flex justify-center pt-2 pb-1 bg-[#7C2D12] shrink-0 sm:hidden">
          <span className="w-10 h-1 rounded-full bg-amber-200/60" />
        </div>
        {/* HEADER */}
        <div className="p-3 sm:p-4 pt-[max(0.75rem,env(safe-area-inset-top,0px))] bg-gradient-to-r from-[#7C2D12] via-[#9A3412] to-[#7C2D12] text-white flex items-center justify-between shadow-md shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-2xl p-1.5 rounded-xl bg-white/20 shrink-0">🌅</span>
            <div className="min-w-0">
              <h2 id="aaj-ka-din-title" className="text-sm sm:text-base font-black tracking-wide leading-snug">
                {isHi ? 'आज का राशिफल व पंचांग' : "Today's Horoscope & Panchang"}
              </h2>
              <p className="text-[11px] text-amber-100 leading-snug">
                {displayDate} • {displayDay}
              </p>
              {(guidance.sanatanDateHi || guidance.sanatanDateEn) && (
                <p className="text-[10.5px] text-yellow-200 font-bold leading-snug mt-0.5">
                  🪔 {isHi ? guidance.sanatanDateHi : guidance.sanatanDateEn}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isHi ? 'बंद करें' : 'Close'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-white/20 active:scale-95 transition-all text-white shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CONTENT BODY */}
        <div ref={scrollContainerRef} className="p-3 sm:p-4 overflow-y-auto space-y-3.5 flex-1 scrollbar-thin">
          {/* Birth Details Completion Prompt for Skipped Profiles */}
          {!hasRealDetails && onOpenProfileSetup && (
            <div className="bg-gradient-to-r from-[#7C2D12] via-[#9A3412] to-[#7C2D12] text-white rounded-2xl p-3 shadow-md border-2 border-yellow-300 flex items-center justify-between gap-2.5">
              <div className="min-w-0">
                <span className="text-xs font-black uppercase tracking-wider text-yellow-200 block">
                  {isHi ? '🔒 व्यक्तिगत राशिफल व मूलांक' : '🔒 Personalized Prediction'}
                </span>
                <p className="text-xs font-bold leading-tight mt-0.5">
                  {isHi
                    ? 'अपनी जन्म तिथि व नाम दर्ज करें जिससे आपका सटीक मूलांक, भाग्यांक व व्यक्तिगत फलादेश दिखे'
                    : 'Enter your birth date and name to unlock personalized astrology & Birth Number'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenProfileSetup();
                }}
                className="px-3 py-1.5 rounded-xl bg-white text-orange-950 font-black text-xs shrink-0 shadow-md active:scale-95 transition-transform cursor-pointer"
              >
                {isHi ? 'दर्ज करें ❯' : 'Add ❯'}
              </button>
            </div>
          )}

          {/* Devotee Own-Rashi Daily Header Badge */}
          <div className="bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 border border-orange-200 rounded-2xl p-3 flex items-center justify-between gap-2 shadow-2xs">
            <div className="min-w-0">
              <span className="text-[10.5px] font-black text-orange-700 tracking-wider block uppercase">
                {isHi ? '📰 आज का व्यक्तिगत राशिफल' : '📰 Your Daily Horoscope'}
              </span>
              <h3 className="text-sm font-black text-orange-950 flex items-center gap-1.5 flex-wrap mt-0.5">
                <span data-no-translit="true">
                  {hasRealDetails ? userProfile.name : (isHi ? 'आज का राशिफल' : "Today's Rashifal")}
                </span>
                <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-orange-600 text-white shadow-2xs">
                  {isHi ? `${newspaperRashifal.rashiNameHi} राशि` : newspaperRashifal.rashiNameEn}
                </span>
              </h3>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <span className="text-xs font-black text-amber-600 tracking-tight leading-none">
                {'★'.repeat(newspaperRashifal.ratingStars)}
                <span className="text-stone-300">{'★'.repeat(5 - newspaperRashifal.ratingStars)}</span>
              </span>
              <button
                type="button"
                onClick={() => setShowOtherRashis((v) => !v)}
                className="text-[10.5px] font-bold text-orange-800 underline underline-offset-2 cursor-pointer"
              >
                {showOtherRashis
                  ? (isHi ? 'छिपाएँ ▲' : 'Hide ▲')
                  : (isHi ? 'अन्य राशि देखें ▾' : 'Other sign ▾')}
              </button>
            </div>
          </div>

          {/* Optional Collapsed 12-Rashi Switcher (Only visible when user taps "अन्य राशि देखें") */}
          {(showOtherRashis || !hasRealDetails) && (
            <div className="bg-white border border-amber-200 rounded-2xl p-2.5 shadow-2xs space-y-2 animate-fadeIn">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-orange-950">
                  {isHi ? 'अन्य राशि चुनें' : 'Select Another Sign'}
                </span>
                {selectedRashiNum !== undefined && hasRealDetails && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRashiNum(undefined);
                      setShowOtherRashis(false);
                    }}
                    className="text-[11px] font-black text-orange-700 underline cursor-pointer"
                  >
                    {isHi ? 'मेरी राशि पर लौटें' : 'Back to Mine'}
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {ALL_RASHIS_LIST.map((r) => {
                  const active = activeRashiNum === r.num;
                  return (
                    <button
                      key={r.num}
                      type="button"
                      aria-pressed={Boolean(active)}
                      onClick={() => {
                        setSelectedRashiNum(r.num);
                        if (hasRealDetails) setShowOtherRashis(false);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black shrink-0 border transition-all cursor-pointer ${
                        active
                          ? 'bg-orange-600 text-white border-orange-700 shadow-xs'
                          : 'bg-amber-50/70 text-orange-950 border-amber-200 hover:bg-amber-100'
                      }`}
                    >
                      {isHi ? r.nameHi.split(' ')[0] : r.nameEn}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4-BOX NEWSPAPER PANCHANG HIGHLIGHT STRIP: SHUBH RANG, ANK, SAMAY, RAHU KAAL */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-2.5 shadow-2xs min-w-0">
              <span className="text-[10px] font-black text-amber-800 uppercase block leading-tight">
                🎨 {isHi ? 'शुभ रंग' : 'Lucky Color'}
              </span>
              <div className="flex items-start gap-1.5 mt-1 min-w-0">
                <span
                  className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0 mt-0.5"
                  style={{ backgroundColor: guidance.auspiciousColorHex }}
                />
                <span className="font-black text-orange-950 text-[11px] sm:text-xs leading-snug break-words min-w-0">{displayColor}</span>
              </div>
            </div>

            <div className="bg-orange-50 border-2 border-orange-300 rounded-2xl p-2.5 shadow-2xs min-w-0">
              <span className="text-[10px] font-black text-orange-800 uppercase block leading-tight">
                🔢 {isHi ? 'शुभ अंक' : 'Lucky Number'}
              </span>
              <div className="font-black text-orange-950 text-sm mt-1 leading-snug break-words">
                {guidance.luckyNumber} <span className="text-[11px] font-bold text-gray-600">({isHi ? `सहायक: ${guidance.secondaryLuckyNumber}` : `Alt: ${guidance.secondaryLuckyNumber}`})</span>
              </div>
            </div>

            <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-2.5 shadow-2xs min-w-0">
              <span className="text-[10px] font-black text-emerald-800 uppercase block leading-tight">
                ⏰ {isHi ? 'शुभ समय' : 'Auspicious Time'}
              </span>
              <div className="font-black text-emerald-950 text-[11px] sm:text-xs mt-1 leading-snug break-words">
                {displayLuckyTime}
              </div>
            </div>

            <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-2.5 shadow-2xs min-w-0">
              <span className="text-[10px] font-black text-rose-800 uppercase block leading-tight">
                ⚠️ {isHi ? 'राहुकाल' : 'Rahu Kaal'}
              </span>
              <div className="font-black text-rose-950 text-[11px] sm:text-xs mt-1 leading-snug break-words">
                {displayRahuKaal}
              </div>
            </div>
          </div>

          {/* 2. DAILY NEWSPAPER RASHIFAL COLUMN (Concise, Chandra Gochar Based — Not Kundali) */}
          <div className="bg-white border-2 border-orange-200 rounded-2xl p-3.5 shadow-2xs space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="inline-block text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 mb-1">
                  🌙 {isHi ? `चन्द्र गोचर: ${newspaperRashifal.transitLabelHi}` : `Moon Transit: ${newspaperRashifal.transitLabelEn}`}
                </span>
                <h4 className="text-sm font-black text-orange-950 leading-snug">
                  {isHi ? newspaperRashifal.headlineHi : newspaperRashifal.headlineEn}
                </h4>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-black text-[11px] shrink-0">
                {newspaperRashifal.scorePercent}%
              </span>
            </div>

            <p className="text-xs sm:text-sm text-stone-800 leading-relaxed font-medium bg-amber-50/60 p-3 rounded-xl border border-amber-200">
              {isHi ? newspaperRashifal.summaryHi : newspaperRashifal.summaryEn}
            </p>

            {/* Newspaper 2x2 Clear Daily Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px]">
              <div className="bg-sky-50/70 p-2.5 rounded-xl border border-sky-200">
                <strong className="text-sky-950 block font-black mb-0.5">
                  💼 {isHi ? 'करियर व कार्यक्षेत्र' : 'Career & Work'}
                </strong>
                <span className="text-stone-700 leading-snug">
                  {isHi ? newspaperRashifal.careerHi : newspaperRashifal.careerEn}
                </span>
              </div>
              <div className="bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-200">
                <strong className="text-emerald-950 block font-black mb-0.5">
                  💰 {isHi ? 'धन व लाभ' : 'Money & Gains'}
                </strong>
                <span className="text-stone-700 leading-snug">
                  {isHi ? newspaperRashifal.financeHi : newspaperRashifal.financeEn}
                </span>
              </div>
              <div className="bg-rose-50/70 p-2.5 rounded-xl border border-rose-200">
                <strong className="text-rose-950 block font-black mb-0.5">
                  ❤️ {isHi ? 'परिवार व प्रेम' : 'Family & Love'}
                </strong>
                <span className="text-stone-700 leading-snug">
                  {isHi ? newspaperRashifal.familyLoveHi : newspaperRashifal.familyLoveEn}
                </span>
              </div>
              <div className="bg-orange-50/70 p-2.5 rounded-xl border border-orange-200">
                <strong className="text-orange-950 block font-black mb-0.5">
                  🩺 {isHi ? 'स्वास्थ्य व ऊर्जा' : 'Health & Energy'}
                </strong>
                <span className="text-stone-700 leading-snug">
                  {isHi ? newspaperRashifal.healthHi : newspaperRashifal.healthEn}
                </span>
              </div>
            </div>

            {/* One Simple Daily Remedy */}
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-300 rounded-xl p-2.5 text-[11.5px] text-orange-950">
              <strong className="font-black">🙏 {isHi ? 'आज का सरल उपाय: ' : "Today's Simple Remedy: "}</strong>
              <span className="text-stone-800">{isHi ? newspaperRashifal.remedyHi : newspaperRashifal.remedyEn}</span>
            </div>
          </div>

          {/* 2.5 KYA KARE / KYA NA KARE (NEWSPAPER 2-COLUMN DO'S & DON'TS) */}
          {(displayWhatToDo.length > 0 || displayWhatToAvoid.length > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="bg-emerald-50/80 border-2 border-emerald-300 rounded-2xl p-3 space-y-1.5">
                <h4 className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{isHi ? 'आज क्या करें' : 'What To Do Today'}</span>
                </h4>
                <ul className="space-y-1.5 text-[11px] text-emerald-950">
                  {displayWhatToDo.slice(0, 3).map((item, i) => (
                    <li key={i} className="bg-white/80 p-2 rounded-xl border border-emerald-200">
                      <strong className="block">{item.title}</strong>
                      <span className="text-gray-700">{item.description}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-rose-50/80 border-2 border-rose-300 rounded-2xl p-3 space-y-1.5">
                <h4 className="text-xs font-black text-rose-950 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  <span>{isHi ? 'आज क्या न करें' : 'What To Avoid'}</span>
                </h4>
                <ul className="space-y-1.5 text-[11px] text-rose-950">
                  {displayWhatToAvoid.slice(0, 3).map((item, i) => (
                    <li key={i} className="bg-white/80 p-2 rounded-xl border border-rose-200">
                      <strong className="block">{item.title}</strong>
                      <span className="text-gray-700">{item.reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* 3. SHUBH MUHURAT & DISHA SHOOL */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {/* Shubh Muhurat & Rahu Kaal */}
            <div className="bg-white border border-orange-200 p-2.5 rounded-2xl shadow-2xs space-y-1">
              <span className="text-xs font-black uppercase text-orange-900 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-orange-600" />
                <span>{isHi ? 'शुभ मुहूर्त व राहुकाल' : 'Muhurat'}</span>
              </span>
              <div className="text-[11px] space-y-1.5 text-gray-700">
                <p className="flex flex-wrap items-center justify-between gap-1">
                  <strong className="text-emerald-800 shrink-0">✨ {isHi ? 'शुभ मुहूर्त:' : 'Auspicious:'}</strong>
                  <span className="font-black text-emerald-950 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 break-words">{displayLuckyTime}</span>
                </p>
                <p className="flex flex-wrap items-center justify-between gap-1">
                  <strong className="text-rose-800 shrink-0">⚠️ {isHi ? 'राहुकाल:' : 'Rahu Kaal:'}</strong>
                  <span className="font-black text-rose-950 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200 break-words">{displayRahuKaal}</span>
                </p>
              </div>
            </div>

            {/* Disha Shool & Remedy */}
            <div className="bg-white border border-orange-200 p-2.5 rounded-2xl shadow-2xs space-y-1">
              <span className="text-xs font-black uppercase text-orange-900 flex items-center gap-1">
                <Compass className="w-3.5 h-3.5 text-orange-600" />
                <span>{isHi ? 'दिशा शूल व उपाय' : 'Disha Shool'}</span>
              </span>
              <div className="text-[11px] space-y-1 text-gray-700">
                <p>
                  <strong className="text-orange-950">🧭 {isHi ? 'दिशा शूल:' : 'Direction:'}</strong>{' '}
                  {displayDishaShool}
                </p>
                <p>
                  <strong className="text-orange-800">💡 {isHi ? 'उपाय:' : 'Remedy:'}</strong>{' '}
                  {displayDishaRemedy}
                </p>
              </div>
            </div>
          </div>

          {/* 4. TODAY'S CHARITY & DAAN */}
          <div className="bg-gradient-to-r from-amber-100/80 via-orange-50 to-amber-100/80 border border-amber-300 rounded-2xl p-2.5 flex items-center gap-2.5 text-xs text-orange-950">
            <span className="text-2xl shrink-0">🌾</span>
            <div>
              <strong className="text-orange-900 block font-bold text-[11px]">
                {isHi ? 'आज का शुभ दान:' : 'Recommended Charity Today:'}
              </strong>
              <p className="text-[11px] text-gray-700 leading-snug">{displayCharity}</p>
            </div>
          </div>

          {/* MAGIC PALM REMEDY CARD */}
          {hasRealDetails && guidance.magicPalmCode && (
            <div className="bg-gradient-to-r from-rose-50 to-pink-50 border border-rose-300 rounded-2xl p-2.5 text-xs text-rose-950 space-y-1 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="font-black flex items-center gap-1 text-[11px]">
                  <span>✍️</span>
                  <span>{isHi ? 'आज हथेली पर लिखने का शुभ अंक' : 'Lucky Number to Write on Palm'}</span>
                </span>
                <span className="text-[10px] font-bold bg-rose-200 text-rose-900 px-2 py-0.5 rounded-full">
                  {displayMagicPalm.hand}
                </span>
              </div>
              <p className="text-[11px] text-stone-800 leading-snug">
                {displayMagicPalm.procedure}
              </p>
              {displayMagicPalm.effect && (
                <span className="text-[10px] font-bold text-rose-900 block leading-snug">
                  🌟 {isHi ? 'प्रभाव:' : 'Effect:'} {displayMagicPalm.effect}
                </span>
              )}
            </div>
          )}

          {/* INLINE NATIVE ADVANCED AD CARD IN AAJ KA DIN MODAL */}
          <AdMobNativeCard
            language={effectiveIsEn ? 'en' : 'hi'}
            variant="native_advanced"
            slotName="Aaj Ka Din Feed"
            adIndex={1}
          />

          {/* 5. TODAY'S DIVINE MANTRA (उच्चारण व जप) */}
          <div className="bg-gradient-to-b from-orange-100/90 to-amber-50 border-2 border-orange-300 rounded-2xl p-3 shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-orange-950 uppercase tracking-wider flex items-center gap-1">
                <span>🔱</span>
                <span>{isHi ? `आज का सिद्ध मंत्र (${guidance.todaysMantraHi})` : "Today's Sacred Mantra"}</span>
              </span>
            </div>

            <p data-no-translit="true" className="text-sm font-bold font-sanskrit text-amber-950 text-center bg-white/90 p-2.5 rounded-xl border border-orange-200 shadow-inner">
              {guidance.todaysMantraTextHi}
            </p>

            <button
              type="button"
              onClick={handleStartChanting}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-black text-xs shadow hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isHi ? 'इस मंत्र का जाप माला पर आरंभ करें 📿' : 'Start Chanting This Mantra'}</span>
            </button>
          </div>
        </div>

        {/* FOOTER */}
        <div className="px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] bg-orange-50 border-t border-orange-200 flex items-center justify-between gap-2">
          {onOpenKundali ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenKundali();
              }}
              className="px-3 py-2 rounded-xl bg-white border border-orange-300 text-orange-950 font-bold text-xs hover:bg-orange-100 active:scale-95 transition-all"
            >
              {isHi ? '🔮 विस्तृत कुण्डली देखें' : '🔮 Full Kundali'}
            </button>
          ) : <span />}
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-orange-600 text-white font-bold text-xs shadow-xs hover:bg-orange-700 active:scale-95 transition-all"
          >
            {isHi ? 'पूर्ण (बंद करें)' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
