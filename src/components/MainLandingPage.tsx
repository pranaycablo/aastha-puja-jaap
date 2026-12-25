import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Share2 } from 'lucide-react';
import { useAppLanguage } from '../contexts/LanguageContext';
import { UserProfile, MantraItem, LanguageCode } from '../types';
import {
  getUserDailySolution,
  UserDailySolution,
  ALL_RASHIS_LIST
} from '../utils/userDailySolutionEngine';
import { getDeityVisualInfo, getWeekdayDeityKey } from '../utils/deityImageHelper';
import {
  getLocalizedDeityName,
  getLocalizedGuidanceDate,
  getLocalizedRashiName,
  getLocalizedLagnaName,
  getLocalizedPlanetName,
  getLocalizedNavataraName,
  getLocalizedNakshatraName,
  getLocalizedColorText,
  getLocalizedTimeRange,
  getLocalizedVerdictSummary,
  getLocalizedForecastSummary,
  getLocalizedHealthSummary,
  getLocalizedWhatToDo,
  getLocalizedWhatToAvoid,
  getLocalizedDishaShool
} from '../utils/dailyGuidanceI18n';
import { shareDivineStatusCard } from '../utils/statusCardShareHelper';
import { AdMobNativeCard } from './AdMobNativeCard';
import { StructuredRashifalCards } from './StructuredRashifalCards';

interface MainLandingPageProps {
  userProfile: UserProfile;
  currentMantra: MantraItem;
  onOpenKundali: () => void;
  onOpenAajKaDin: () => void;
  onOpenChalisa: () => void;
  onOpenAarti: () => void;
  onOpenGranth: () => void;
  onOpenVedUpanishad: () => void;
  onOpenJap: () => void;
  onOpenAnkaGyan: () => void;
  onOpenProfileSetup: () => void;
  onOpenMantraMahakosh?: () => void;
  onOpenMandirDarshan?: () => void;
  onOpenYantraMahakosh?: () => void;
  onOpenRatnaGyan?: () => void;
  onOpenTotke?: () => void;
  onOpenAyurveda?: () => void;
  onOpenYoga?: () => void;
  onOpenHastRekha?: () => void;
  onOpenMudra?: () => void;
  onOpenSeva?: (tab?: 'donation' | 'rating' | 'share' | 'feedback') => void;
  onStartJaapWithMantra?: (name: string, text: string) => void;
  language?: LanguageCode;
}

type DailySolutionTab = 'overview' | 'whatToDo' | 'whatToAvoid' | 'puja' | 'mantra' | 'yantra' | 'palmCode';

export const MainLandingPage: React.FC<MainLandingPageProps> = ({
  userProfile,
  onOpenKundali,
  onOpenAajKaDin,
  onOpenChalisa,
  onOpenAarti,
  onOpenGranth,
  onOpenVedUpanishad,
  onOpenJap,
  onOpenAnkaGyan,
  onOpenProfileSetup,
  onOpenMantraMahakosh,
  onOpenMandirDarshan,
  onOpenYantraMahakosh,
  onOpenRatnaGyan,
  onOpenTotke,
  onOpenAyurveda,
  onOpenYoga,
  onOpenHastRekha,
  onOpenMudra,
  onOpenSeva,
  onStartJaapWithMantra,
  language = 'hi'
}) => {
  const { isEn, localize } = useAppLanguage();
  const isHi = !isEn;
  const [activeDailyTab, setActiveDailyTab] = useState<DailySolutionTab>('overview');
  const [selectedRashiNum, setSelectedRashiNum] = useState<number | undefined>(undefined);
  const [rashiBasis, setRashiBasis] = useState<'naam' | 'janma'>('naam');
  const [showAllRashiStrip, setShowAllRashiStrip] = useState(false);
  const [isRashifalExpanded, setIsRashifalExpanded] = useState(false);
  const [rashifalAdKey, setRashifalAdKey] = useState(0);
  const [copiedSuvichar, setCopiedSuvichar] = useState<boolean>(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const normalizedUserName = (userProfile.name || '').trim().toLowerCase();
  const hasCustomUserName = Boolean(
    normalizedUserName &&
    normalizedUserName !== 'साधक' &&
    normalizedUserName !== 'भक्त' &&
    normalizedUserName !== 'devotee'
  );

  const hasUserDetailsForKundali = Boolean(
    userProfile.isProfileSet &&
    hasCustomUserName &&
    userProfile.dob &&
    userProfile.dob.trim().length > 0 &&
    ((userProfile.birthPlace && userProfile.birthPlace.trim().length > 0) ||
     (userProfile.address && userProfile.address.trim().length > 0))
  );

  // Compute hyper-personalized daily solution using primitive astro deps (avoids recompute on bead taps)
  const dailySolution: UserDailySolution = useMemo(() => {
    return getUserDailySolution(userProfile, selectedRashiNum);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    userProfile.name,
    userProfile.dob,
    userProfile.birthTime,
    userProfile.birthPlace,
    userProfile.address,
    userProfile.gender,
    userProfile.language,
    userProfile.ishtDevta,
    userProfile.isProfileSet,
    selectedRashiNum
  ]);

  // Daily Japa Sadhana streak is ONLY shown if user has actively set up or started daily japa
  const isDailyJaapActive = useMemo(() => {
    return Boolean(
      (userProfile.dailyTargetMalas && userProfile.dailyTargetMalas > 0) ||
      (userProfile.totalBeadsAllTime && userProfile.totalBeadsAllTime > 0) ||
      (userProfile.dailyStreak && userProfile.dailyStreak > 0 && userProfile.lastJaapDate)
    );
  }, [userProfile.dailyTargetMalas, userProfile.totalBeadsAllTime, userProfile.dailyStreak, userProfile.lastJaapDate]);

  const isCompletedToday = useMemo(() => {
    if (!userProfile.lastJaapDate) return false;
    const todayStr = (() => {
      try {
        return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
      } catch {
        return new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().split('T')[0];
      }
    })();
    const lastDateStr = userProfile.lastJaapDate.includes('T')
      ? (() => {
          const parsed = new Date(userProfile.lastJaapDate!);
          if (Number.isNaN(parsed.getTime())) return userProfile.lastJaapDate!.split('T')[0];
          try {
            return parsed.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
          } catch {
            return new Date(parsed.getTime() + 5.5 * 3600 * 1000).toISOString().split('T')[0];
          }
        })()
      : userProfile.lastJaapDate;
    const isToday = lastDateStr === todayStr;
    const totalBeads = userProfile.totalBeadsAllTime || 0;
    const totalMalas = userProfile.totalMalasCompletedAllTime || 0;
    return isToday && totalMalas > 0 && totalBeads >= 108;
  }, [userProfile.lastJaapDate, userProfile.totalBeadsAllTime, userProfile.totalMalasCompletedAllTime]);

  const handleStartJaapDirect = (name: string, text: string) => {
    if (onStartJaapWithMantra) {
      onStartJaapWithMantra(name, text);
    } else {
      onOpenJap();
    }
  };

  const todayDeity = useMemo(
    () => getDeityVisualInfo(getWeekdayDeityKey()),
    []
  );

  const suvicharAuthor = hasCustomUserName ? userProfile.name.trim() : (isHi ? 'साधक' : 'Devotee');
  const weekdayLabel = isEn ? dailySolution.weekdayNameEn : dailySolution.weekdayNameHi;
  const displayDeityName = getLocalizedDeityName(todayDeity.id, todayDeity.nameHi, todayDeity.titleEn, isEn);
  const displayDate = getLocalizedGuidanceDate(dailySolution.dateStr, isEn);
  const displayRashi = getLocalizedRashiName(dailySolution.userRashiHi, isEn);
  const displayNaamRashi = getLocalizedRashiName(dailySolution.userNaamRashiHi, isEn);
  const displayLagna = getLocalizedLagnaName(dailySolution.userLagnaHi, isEn);
  const displayRashiLord = getLocalizedPlanetName(dailySolution.userRashiLordHi, isEn);
  const displayNaamRashiLord = getLocalizedPlanetName(dailySolution.userNaamRashiLordHi, isEn);
  const displayNavatara = getLocalizedNavataraName(dailySolution.navataraNameHi, isEn);
  const displayNakshatra = getLocalizedNakshatraName(dailySolution.userNakshatraHi, isEn);
  const displayShortColor = getLocalizedColorText(dailySolution.shortColorName, isEn);
  const displayLuckyTime = getLocalizedTimeRange(dailySolution.luckyTimeHi, isEn);
  const displayRahuKaal = getLocalizedTimeRange(dailySolution.rahuKaalHi, isEn);
  const displayDishaShool = getLocalizedDishaShool(dailySolution.dishaShoolHi, isEn);
  const displayForecast = getLocalizedForecastSummary(
    hasUserDetailsForKundali,
    userProfile.name,
    displayRashi,
    displayLagna,
    dailySolution.moolank,
    dailySolution.bhagyank,
    dailySolution.dayScorePercent,
    weekdayLabel,
    displayRahuKaal,
    isEn,
    dailySolution.forecastSummaryHi
  );
  const displayHealth = getLocalizedHealthSummary(
    hasUserDetailsForKundali,
    displayNavatara,
    isEn,
    dailySolution.healthPeaceSummaryHi
  );
  const displayWhatToDo = getLocalizedWhatToDo(
    hasUserDetailsForKundali,
    displayShortColor,
    displayLuckyTime,
    isEn,
    dailySolution.whatToDo
  );
  const displayWhatToAvoid = getLocalizedWhatToAvoid(
    displayRahuKaal,
    displayDishaShool,
    isEn,
    dailySolution.whatToAvoid
  );
  const displayDayVerdict = getLocalizedVerdictSummary(
    dailySolution.navataraNameHi,
    dailySolution.dayScorePercent,
    isEn,
    dailySolution.dayVerdictHi
  );
  const dedicationLine = isHi
    ? `शुभ ${dailySolution.weekdayNameHi} — आज का दिन ${todayDeity.nameHi} को समर्पित करें`
    : `Happy ${dailySolution.weekdayNameEn} — Dedicate today to ${displayDeityName}`;
  const blessingLine = isHi
    ? 'आपका दिन मंगलमय हो, प्रभु कृपा बनी रहे।'
    : 'May your day be blessed with divine grace.';

  const playStoreUrl = 'https://play.google.com/store/apps/details?id=com.aasthapujajaap.app';
  const luckyShareHi = hasUserDetailsForKundali
    ? `\n🎨 शुभ रंग: ${dailySolution.shortColorName} | 🔢 अंक: ${dailySolution.luckyNumber}`
    : '';
  const luckyShareEn = hasUserDetailsForKundali
    ? `\n🎨 Lucky Color: ${displayShortColor} | 🔢 Lucky #: ${dailySolution.luckyNumber}`
    : '';
  const suvicharText = isHi
    ? `🙏 *${todayDeity.nameHi}*\n${dedicationLine}\n${blessingLine}\n\n"${todayDeity.defaultMantraText}"${luckyShareHi}\n\n— ${suvicharAuthor} 🙏\n📲 आस्था : पूजा जाप ऐप डाउनलोड करें:\n${playStoreUrl}`
    : `🙏 *${displayDeityName}*\n${dedicationLine}\n${blessingLine}\n\n"${todayDeity.defaultMantraText}"${luckyShareEn}\n\n— ${suvicharAuthor} 🙏\n📲 Download Aastha : Puja Jaap:\n${playStoreUrl}`;

  const handleShareSuvicharWhatsApp = async () => {
    await shareDivineStatusCard({
      deityImageSrc: todayDeity.imageSrc,
      deityName: displayDeityName,
      weekdayName: weekdayLabel,
      mantraText: todayDeity.defaultMantraText,
      userName: suvicharAuthor,
      dedicationLine,
      blessingLine,
      appBrandLine: isHi ? 'आस्था : पूजा जाप' : 'Aastha : Puja Jaap',
      appUrl: playStoreUrl,
      shareText: suvicharText
    });
  };

  const handleCopySuvichar = async () => {
    let copied = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(suvicharText);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = suvicharText;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }
    if (copied) {
      setCopiedSuvichar(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedSuvichar(false);
        copyTimerRef.current = null;
      }, 2500);
    }
  };


  const sanatanTiles = [
    {
      id: 'kundali',
      title: localize('कुण्डली', 'Kundali'),
      icon: '🪐',
      iconBg: 'bg-indigo-500/15 text-indigo-600',
      accentBorder: 'hover:border-indigo-300',
      onClick: onOpenKundali
    },
    {
      id: 'hast-rekha',
      title: localize('हस्तरेखा', 'Palmistry'),
      icon: '✋',
      iconBg: 'bg-emerald-500/15 text-emerald-600',
      accentBorder: 'hover:border-emerald-300',
      onClick: onOpenHastRekha || (() => {})
    },
    {
      id: 'ank-sastra',
      title: localize('अंकज्ञान', 'Numerology'),
      icon: '🔢',
      iconBg: 'bg-fuchsia-500/15 text-fuchsia-600',
      accentBorder: 'hover:border-fuchsia-300',
      onClick: onOpenAnkaGyan
    },
    {
      id: 'jaap',
      title: localize('जाप', 'Jaap'),
      icon: '🌸',
      iconBg: 'bg-orange-500/15 text-orange-600',
      accentBorder: 'hover:border-orange-300',
      onClick: onOpenJap
    },
    {
      id: 'chalisa-sangrah',
      title: localize('चालीसा', 'Chalisa'),
      icon: '🚩',
      iconBg: 'bg-red-500/15 text-red-600',
      accentBorder: 'hover:border-red-300',
      onClick: onOpenChalisa
    },
    {
      id: 'granth',
      title: localize('ग्रंथ', 'Scriptures'),
      icon: '📖',
      iconBg: 'bg-purple-500/15 text-purple-600',
      accentBorder: 'hover:border-purple-300',
      onClick: onOpenGranth
    },
    {
      id: 'ved-upanishad',
      title: localize('वेद', 'Vedas'),
      icon: '🕉️',
      iconBg: 'bg-sky-500/15 text-sky-600',
      accentBorder: 'hover:border-sky-300',
      onClick: onOpenVedUpanishad
    },
    {
      id: 'aarti-sangrah',
      title: localize('आरती', 'Aarti'),
      icon: '🪔',
      iconBg: 'bg-amber-500/15 text-amber-600',
      accentBorder: 'hover:border-amber-300',
      onClick: onOpenAarti
    },
    {
      id: 'mantra-mahasagar',
      title: localize('मन्त्र', 'Mantras'),
      icon: '📿',
      iconBg: 'bg-rose-500/15 text-rose-600',
      accentBorder: 'hover:border-rose-300',
      onClick: onOpenMantraMahakosh || (() => {})
    },
    {
      id: 'mandir-darshan',
      title: localize('दर्शन', 'Darshan'),
      icon: '🛕',
      iconBg: 'bg-cyan-500/15 text-cyan-600',
      accentBorder: 'hover:border-cyan-300',
      onClick: onOpenMandirDarshan || (() => {})
    },
    {
      id: 'yantra-mahakosh',
      title: localize('यन्त्र', 'Yantras'),
      icon: '🔯',
      iconBg: 'bg-violet-500/15 text-violet-600',
      accentBorder: 'hover:border-violet-300',
      onClick: onOpenYantraMahakosh || (() => {})
    },
    {
      id: 'ratna-science',
      title: localize('रत्न', 'Gemstones'),
      icon: '💎',
      iconBg: 'bg-slate-500/15 text-slate-700',
      accentBorder: 'hover:border-slate-300',
      onClick: onOpenRatnaGyan || (() => {})
    },
    {
      id: 'ayurveda-remedies',
      title: localize('आयुर्वेद', 'Ayurveda'),
      icon: '🌿',
      iconBg: 'bg-teal-500/15 text-teal-600',
      accentBorder: 'hover:border-teal-300',
      onClick: onOpenAyurveda || (() => {})
    },
    {
      id: 'yoga-pranayama',
      title: localize('योग', 'Yoga'),
      icon: '🧘‍♂️',
      iconBg: 'bg-amber-500/15 text-amber-600',
      accentBorder: 'hover:border-amber-300',
      onClick: onOpenYoga || (() => {})
    },
    {
      id: 'sanatan-totke',
      title: localize('टोटका', 'Remedies'),
      icon: '🔮',
      iconBg: 'bg-pink-500/15 text-pink-600',
      accentBorder: 'hover:border-pink-300',
      onClick: onOpenTotke || (() => {})
    }
  ];

  return (
    <div
      className="w-full max-w-lg mx-auto flex flex-col p-3 sm:p-4 select-none animate-fadeIn space-y-3.5 overflow-x-hidden bg-[#FAF7F2]"
      style={{ paddingBottom: 'calc(7.5rem + var(--admob-banner-height, 0px) + env(safe-area-inset-bottom, 0px))' }}
    >
      {/* 0. APPLE-GRADE HERO GREETING & 1-TAP DAILY 108 JAAP BAR */}
      <div className="aastha-glass-card rounded-3xl px-4 py-3 flex items-center justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[0.6875rem] font-black text-amber-800 uppercase tracking-wider">
              {(() => {
                const h = new Date().getHours();
                if (h < 12) return isHi ? 'सुप्रभात • प्रातः वंदन' : 'Good Morning';
                if (h < 17) return isHi ? 'शुभ मध्याह्न' : 'Good Afternoon';
                if (h < 21) return isHi ? 'शुभ संध्या' : 'Good Evening';
                return isHi ? 'शुभ रात्रि • शांति' : 'Peaceful Night';
              })()}
            </span>
            {isDailyJaapActive && (userProfile.dailyStreak || 0) > 0 && (
              <span className="text-[0.625rem] font-black px-2 py-0.5 rounded-full bg-orange-100 text-orange-900 border border-orange-300">
                🔥 {userProfile.dailyStreak} {isHi ? 'दिन' : 'd'}
              </span>
            )}
          </div>
          <p data-no-translit="true" className="text-sm font-black text-stone-900 truncate mt-0.5">
            {userProfile.name && userProfile.name !== 'साधक' ? userProfile.name : (isHi ? 'नमस्ते, साधक' : 'Namaste, Devotee')}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenJap}
          className="squircle-press min-h-[44px] px-3.5 rounded-2xl bg-gradient-to-r from-[#9A3412] to-[#C2410C] text-white font-black text-xs shadow-sm flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <span>📿</span>
          <span>{isHi ? '108 जाप करें' : '108 Jaap'}</span>
        </button>
      </div>

      {/* 1. TOP SHAREABLE DAILY DIVINE STATUS CARD (CENTERED DEITY IMAGE + DEDICATION + BLESSING + USER NAME) */}
      <div className={`bg-gradient-to-br ${todayDeity.bgGradient} text-white rounded-[24px] p-3.5 sm:p-4 shadow-[0_10px_28px_rgba(0,0,0,0.16)] border border-amber-300/45 relative overflow-hidden`}>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-400 text-stone-950 truncate">
            {isHi ? `शुभ ${dailySolution.weekdayNameHi}` : dailySolution.weekdayNameEn}
          </span>
          <span className="text-[11px] sm:text-xs font-bold text-amber-200 truncate">
            — {suvicharAuthor}
          </span>
        </div>

        {/* Centered Complete Bhagwan Image */}
        <div className="flex flex-col items-center text-center">
          <div className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-2xl overflow-hidden border-2 border-amber-300/90 shadow-lg bg-black/30 flex items-center justify-center">
            <img
              src={todayDeity.imageSrc}
              alt={displayDeityName}
              className="w-full h-full object-contain"
            />
          </div>

          <h2 className="text-base sm:text-lg font-black text-white mt-2.5 leading-snug break-words">
            {todayDeity.icon} {displayDeityName}
          </h2>
          <p className="text-[11px] sm:text-xs font-bold text-amber-100 mt-1 leading-relaxed max-w-sm">
            {dedicationLine}
          </p>
          <p className="text-[11px] sm:text-xs font-semibold text-amber-300 mt-0.5 leading-relaxed">
            {blessingLine}
          </p>
        </div>

        <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-white/15">
          <button
            type="button"
            onClick={handleShareSuvicharWhatsApp}
            className="flex-1 min-h-[40px] py-1.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs shadow-xs active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{localize('स्टेटस शेयर', 'Share Status')}</span>
          </button>
          <button
            type="button"
            onClick={handleCopySuvichar}
            className="min-h-[40px] py-1.5 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs border border-white/20 active:scale-95 transition-all cursor-pointer"
          >
            {copiedSuvichar ? localize('✓ कॉपी', '✓ Copied') : localize('कॉपी', 'Copy')}
          </button>
          <button
            type="button"
            onClick={() => handleStartJaapDirect(displayDeityName, todayDeity.defaultMantraText)}
            className="min-h-[40px] py-1.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs active:scale-95 transition-all cursor-pointer"
          >
            {localize('जपें', 'Chant')}
          </button>
        </div>
      </div>

      {/* 1.2 SACRED SADHANA STREAK (User side se jab jap active ho tabhi dikhega) */}
      {isDailyJaapActive && (
        <div className="flex items-center justify-between gap-2 px-1 animate-fadeIn">
          <div className="w-full flex items-center justify-between px-3.5 py-2 rounded-2xl bg-gradient-to-r from-amber-500/20 via-orange-500/15 to-amber-500/20 border border-amber-400/80 shadow-2xs">
            <div className="flex items-center gap-2">
              <span className="text-base">{isCompletedToday ? '✅' : '🔥'}</span>
              <span className="text-xs font-black text-amber-950">
                {isCompletedToday
                  ? (isHi ? 'आज का साधना जप पूर्ण हुआ' : "Today's Sadhana Done")
                  : (isHi ? 'आज का आपका साधना जप बाकी है' : "Today's Sadhana Pending")}
              </span>
            </div>
            <span className="text-xs font-black text-orange-900 bg-white/80 px-2.5 py-0.5 rounded-full border border-orange-200 shadow-2xs">
              {isHi ? `${userProfile.dailyStreak || 1} दिन स्ट्रीक` : `${userProfile.dailyStreak || 1} Day Streak`}
            </span>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 🌟 2. USER'S PERSONALIZED DAILY SANATAN SOLUTION DASHBOARD */}
      {/* ======================================================== */}
      <div className="bg-gradient-to-br from-[#FFFDF9] via-[#FFF9EE] to-[#FFF3DC] border-2 border-amber-400 rounded-3xl p-3.5 sm:p-4 shadow-md space-y-3 relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-amber-400/20 blur-xl pointer-events-none" />

        {/* Top Header of the Daily Solution */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-amber-200 pb-2.5 relative z-10">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl">🧭</span>
              <h3 className="text-sm sm:text-base font-black text-amber-950">
                {isHi
                  ? (hasUserDetailsForKundali ? <><span data-no-translit="true">{userProfile.name}</span> का आज का राशिफल</> : 'आज का राशिफल')
                  : (hasUserDetailsForKundali ? <><span data-no-translit="true">{userProfile.name}</span>'s Daily Horoscope</> : "Today's Horoscope")}
              </h3>
            </div>
            {(dailySolution.sanatanDateHi || dailySolution.sanatanDateEn) && (
              <p className="text-[11px] font-bold text-orange-800 bg-amber-100/80 border border-amber-300/80 rounded-lg px-2 py-0.5 inline-block mt-1">
                🪔 {isHi ? dailySolution.sanatanDateHi : dailySolution.sanatanDateEn}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-auto flex-wrap">
            {hasUserDetailsForKundali && (
              <button
                type="button"
                onClick={() => setShowAllRashiStrip((v) => !v)}
                className="text-xs font-bold text-orange-900 bg-white border border-amber-300 hover:bg-amber-100 px-2.5 py-0.5 rounded-full transition-all cursor-pointer"
              >
                {isHi ? (showAllRashiStrip ? 'बंद करें ▴' : 'राशि चुनें ▾') : (showAllRashiStrip ? 'Hide ▴' : 'Choose Sign ▾')}
              </button>
            )}
            <button
              type="button"
              onClick={onOpenAajKaDin}
              className="text-xs font-bold text-amber-900 bg-amber-200/80 hover:bg-amber-300 px-2.5 py-0.5 rounded-full border border-amber-300 transition-all cursor-pointer"
            >
              {isHi ? 'पंचांग ➔' : 'Panchang ➔'}
            </button>
          </div>
        </div>

        {/* 1-TAP NAAM RASHI vs JANMA RASHI SWITCHER (DEFAULTS TO NAAM RASHI LIKE NEWSPAPERS) */}
        {(() => {
          const naamRashiEntry = dailySolution.userNaamRashiHi
            ? ALL_RASHIS_LIST.find((r) => dailySolution.userNaamRashiHi?.includes(r.nameHi.split('(')[0].trim()))
            : undefined;
          const janmaRashiEntry = dailySolution.userRashiHi
            ? ALL_RASHIS_LIST.find((r) => dailySolution.userRashiHi?.includes(r.nameHi.split('(')[0].trim()))
            : undefined;
          const activeEntry =
            (selectedRashiNum ? ALL_RASHIS_LIST.find((r) => r.num === selectedRashiNum) : undefined) ||
            (rashiBasis === 'naam' && naamRashiEntry ? naamRashiEntry : janmaRashiEntry) ||
            naamRashiEntry ||
            janmaRashiEntry ||
            ALL_RASHIS_LIST[0];
          const activeDisplayRashi = isHi
            ? `${activeEntry.nameHi} (${activeEntry.nameEn})`
            : activeEntry.nameEn;

          return (
            <>
              {hasUserDetailsForKundali && naamRashiEntry && janmaRashiEntry && naamRashiEntry.num !== janmaRashiEntry.num && !selectedRashiNum && (
                <div className="flex items-center gap-1.5 flex-wrap relative z-10 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setRashiBasis('naam')}
                    className={`px-2.5 py-1 rounded-full font-black border transition-all cursor-pointer ${
                      rashiBasis === 'naam'
                        ? 'bg-orange-700 text-white border-orange-800 shadow-2xs'
                        : 'bg-white text-orange-950 border-amber-300 hover:bg-amber-50'
                    }`}
                  >
                    {isHi ? `नाम राशि: ${naamRashiEntry.nameHi}` : `Name Sign: ${naamRashiEntry.nameEn}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRashiBasis('janma')}
                    className={`px-2.5 py-1 rounded-full font-black border transition-all cursor-pointer ${
                      rashiBasis === 'janma'
                        ? 'bg-orange-700 text-white border-orange-800 shadow-2xs'
                        : 'bg-white text-orange-950 border-amber-300 hover:bg-amber-50'
                    }`}
                  >
                    {isHi ? `जन्म राशि: ${janmaRashiEntry.nameHi}` : `Moon Sign: ${janmaRashiEntry.nameEn}`}
                  </button>
                </div>
              )}

              {/* DIRECTLY VISIBLE NEWSPAPER-STYLE RASHIFAL + TAROT + ANK BHAVISHYAFAL */}
              <StructuredRashifalCards
                hasUserDetails={Boolean(userProfile?.name?.trim()) && hasUserDetailsForKundali}
                onOpenProfileSetup={onOpenProfileSetup}
                userName={userProfile.name}
                displayRashi={activeDisplayRashi}
                rashiNum={activeEntry.num}
                displayDate={displayDate}
                weekdayNameHi={dailySolution.weekdayNameHi}
                weekdayNameEn={dailySolution.weekdayNameEn}
                displayShortColor={displayShortColor}
                luckyNumber={dailySolution.luckyNumber}
                luckyColorHex={dailySolution.luckyColorHex}
                defaultMoolank={dailySolution.moolank || 1}
                dailyActionHi={dailySolution.dailyDaanSevaHi}
              />
            </>
          );
        })()}

        {/* 12 RASHI SELECTOR STRIP — only visible when user clicks 'राशि चुनें' */}
        {hasUserDetailsForKundali && showAllRashiStrip && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none relative z-10">
            {hasUserDetailsForKundali && (
              <button
                type="button"
                onClick={() => {
                  setSelectedRashiNum(undefined);
                  setShowAllRashiStrip(false);
                }}
                className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black transition-all border cursor-pointer ${
                  selectedRashiNum === undefined
                    ? 'bg-orange-700 text-white border-orange-800 shadow-xs'
                    : 'bg-white/90 text-orange-950 border-amber-300 hover:bg-amber-100'
                }`}
              >
                {isHi ? '✨ मेरी राशि' : '✨ My Rashi'}
              </button>
            )}
            {ALL_RASHIS_LIST.map((rashi) => {
              const isSelected = selectedRashiNum === rashi.num;
              return (
                <button
                  key={rashi.num}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedRashiNum(rashi.num)}
                  className={`shrink-0 px-2.5 py-1.5 rounded-full text-[11px] font-bold transition-all border cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white border-orange-700 font-black shadow-xs'
                      : 'bg-white/90 text-amber-950 border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  {isHi ? rashi.nameHi : rashi.nameEn}
                </button>
              );
            })}
          </div>
        )}

        {/* IF USER HAS NOT ENTERED DETAILS YET: FRIENDLY PROMPT */}
        {!hasUserDetailsForKundali && (
          <div className="p-3 bg-amber-100/90 border-2 border-dashed border-amber-400 rounded-2xl text-center space-y-1.5 relative z-10">
            <span className="text-lg">🔒</span>
            <h4 className="text-xs font-black text-amber-950">
              {isHi ? 'दैनिक समाधान अनलॉक करें' : 'Unlock Daily Solution'}
            </h4>
            <p className="text-xs text-amber-900 leading-snug">
              {isHi
                ? 'जन्म विवरण दर्ज कर अपनी राशि व मूलांक अनुसार मार्गदर्शन पाएं।'
                : 'Set birth details to unlock personalized daily guidance.'}
            </p>
            <button
              type="button"
              onClick={onOpenProfileSetup}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-black text-xs shadow-md hover:brightness-105 active:scale-95 transition-all inline-flex items-center gap-1 mt-1 cursor-pointer"
            >
              <span>✏️</span>
              <span>{isHi ? 'विवरण दर्ज करें' : 'Set Profile'}</span>
            </button>
          </div>
        )}

        {/* QUICK METRICS STRIP (NO ICONS, SIMPLE & COMPACT) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center relative z-10">
          {/* 1. Shubh Rang */}
          <div className="bg-white/95 border border-amber-200 rounded-xl py-1.5 px-2 shadow-2xs min-w-0">
            <span className="text-[10px] text-stone-500 font-bold block">{isHi ? 'शुभ रंग' : 'Color'}</span>
            <span className="font-black text-stone-900 text-[11px] sm:text-xs block leading-snug break-words mt-0.5">
              {hasUserDetailsForKundali ? displayShortColor : (isHi ? '🔒 अनलॉक' : '🔒 Unlock')}
            </span>
          </div>

          {/* 2. Bhagya Ank */}
          <div className="bg-white/95 border border-amber-200 rounded-xl py-1.5 px-2 shadow-2xs min-w-0">
            <span className="text-[10px] text-stone-500 font-bold block">{isHi ? 'भाग्य अंक' : 'Lucky #'}</span>
            <span className="font-black text-stone-900 text-[11px] sm:text-xs block leading-snug break-words mt-0.5">
              {hasUserDetailsForKundali ? dailySolution.luckyNumber : (isHi ? '🔒 अनलॉक' : '🔒 Unlock')}
            </span>
          </div>

          {/* 3. Shubh Muhurat */}
          <div className="bg-white/95 border border-emerald-200 rounded-xl py-1.5 px-2 shadow-2xs min-w-0">
            <span className="text-[10px] text-emerald-800 font-bold block">{isHi ? 'शुभ मुहूर्त' : 'Auspicious Time'}</span>
            <span className="font-black text-emerald-950 text-[11px] sm:text-xs block leading-snug break-words mt-0.5">
              {displayLuckyTime}
            </span>
          </div>

          {/* 4. Rahu Kaal */}
          <div className="bg-white/95 border border-rose-200 rounded-xl py-1.5 px-2 shadow-2xs min-w-0">
            <span className="text-[10px] text-rose-800 font-bold block">{isHi ? 'राहुकाल' : 'Rahu Kaal'}</span>
            <span className="font-black text-rose-950 text-[11px] sm:text-xs block leading-snug break-words mt-0.5">
              {displayRahuKaal}
            </span>
          </div>
        </div>

        {isRashifalExpanded && (
          <>
            {/* Preloaded Native Advanced Ad on View More */}
            <div className="relative z-10">
              <AdMobNativeCard key={rashifalAdKey} placement="rashifal_view_more" language={language} />
            </div>

        {/* 7 DEDICATED SOLUTION NAVIGATION PILLS */}
        <div role="tablist" aria-label={isHi ? 'दैनिक समाधान अनुभाग' : 'Daily Solution Sections'} className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none text-xs relative z-10">
          <button
            type="button"
            role="tab"
            aria-selected={activeDailyTab === 'overview'}
            onClick={() => setActiveDailyTab('overview')}
            className={`px-2.5 py-1 rounded-xl font-black shrink-0 transition-all cursor-pointer ${
              activeDailyTab === 'overview'
                ? 'bg-amber-700 text-white shadow-xs'
                : 'bg-white border border-amber-200 text-stone-700'
            }`}
          >
            {isHi ? '🧭 आपका राशिफल' : '🧭 Horoscope'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeDailyTab === 'whatToDo'}
            onClick={() => setActiveDailyTab('whatToDo')}
            className={`px-2.5 py-1 rounded-xl font-black shrink-0 transition-all cursor-pointer ${
              activeDailyTab === 'whatToDo'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-white border border-emerald-200 text-emerald-800'
            }`}
          >
            {isHi ? '✅ क्या करें' : '✅ To Do'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeDailyTab === 'whatToAvoid'}
            onClick={() => setActiveDailyTab('whatToAvoid')}
            className={`px-2.5 py-1 rounded-xl font-black shrink-0 transition-all cursor-pointer ${
              activeDailyTab === 'whatToAvoid'
                ? 'bg-red-700 text-white shadow-xs'
                : 'bg-white border border-red-200 text-red-800'
            }`}
          >
            {isHi ? '🚨 क्या न करें' : '🚨 Avoid'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeDailyTab === 'puja'}
            onClick={() => setActiveDailyTab('puja')}
            className={`px-2.5 py-1 rounded-xl font-black shrink-0 transition-all cursor-pointer ${
              activeDailyTab === 'puja'
                ? 'bg-orange-700 text-white shadow-xs'
                : 'bg-white border border-orange-200 text-orange-800'
            }`}
          >
            {isHi ? '🪔 शुभ पूजा' : '🪔 Puja'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeDailyTab === 'mantra'}
            onClick={() => setActiveDailyTab('mantra')}
            className={`px-2.5 py-1 rounded-xl font-black shrink-0 transition-all cursor-pointer ${
              activeDailyTab === 'mantra'
                ? 'bg-amber-800 text-white shadow-xs'
                : 'bg-white border border-amber-200 text-amber-900'
            }`}
          >
            {isHi ? '📿 दैनिक मंत्र' : '📿 Mantra'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeDailyTab === 'yantra'}
            onClick={() => setActiveDailyTab('yantra')}
            className={`px-2.5 py-1 rounded-xl font-black shrink-0 transition-all cursor-pointer ${
              activeDailyTab === 'yantra'
                ? 'bg-purple-700 text-white shadow-xs'
                : 'bg-white border border-purple-200 text-purple-800'
            }`}
          >
            {isHi ? '🔯 यन्त्र' : '🔯 Yantra'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeDailyTab === 'palmCode'}
            onClick={() => setActiveDailyTab('palmCode')}
            className={`px-2.5 py-1 rounded-xl font-black shrink-0 transition-all cursor-pointer ${
              activeDailyTab === 'palmCode'
                ? 'bg-gradient-to-r from-pink-600 to-rose-600 text-white shadow-xs ring-1 ring-rose-400'
                : 'bg-white border border-pink-200 text-pink-800'
            }`}
          >
            {isHi ? '✍️ हथेली अंक' : '✍️ Palm Code'}
          </button>
        </div>

        {/* TAB 1: OVERVIEW & FORECAST */}
        {activeDailyTab === 'overview' && (
          <div className="bg-white/95 border border-amber-200 rounded-2xl p-3 space-y-2.5 text-xs shadow-2xs animate-fadeIn relative z-10">
            <div className="flex items-center justify-between flex-wrap gap-1">
              <strong className="text-amber-950 font-black text-xs flex items-center gap-1 leading-snug">
                <span>🌟</span>
                <span>{displayDayVerdict}</span>
              </strong>
              {hasUserDetailsForKundali ? (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-orange-100 text-orange-950 border border-orange-300 leading-snug">
                    {isHi ? `जन्म राशि: ${displayRashi} • स्वामी: ${displayRashiLord}` : `Birth Moon Sign: ${displayRashi} • Lord: ${displayRashiLord}`}
                  </span>
                  {displayNaamRashi && (
                    <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-rose-100 text-rose-950 border border-rose-300 leading-snug">
                      {isHi ? `नाम राशि: ${displayNaamRashi} • स्वामी: ${displayNaamRashiLord}` : `Name Sign: ${displayNaamRashi} • Lord: ${displayNaamRashiLord}`}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-xs text-amber-800 font-bold">
                  {isHi ? `${dailySolution.weekdayNameHi} का प्रभाव` : `${dailySolution.weekdayNameEn} Influence`}
                </span>
              )}
            </div>

            {/* Kundali Wearing Guide: Daily Color, Ratna, Yantra, Dhaga, Watch/Belt & Mala */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50/70 border border-amber-200 rounded-xl p-2.5 space-y-2">
              <div className="text-[11px] font-black text-orange-950 flex items-center gap-1.5">
                <span>💎</span>
                <span>{isHi ? 'कुण्डली व आज के दिन अनुसार धारण करें (रत्न, यन्त्र, धागा, घड़ी व माला)' : 'Kundali & Daily Wearing Guide'}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                <div className="bg-white/90 rounded-lg px-2 py-1.5 border border-amber-100">
                  <span className="text-stone-500 font-bold block text-[10px]">🎨 {isHi ? 'आज का शुभ रंग' : 'Daily Color'}</span>
                  <span className="font-black text-amber-950">{isHi ? dailySolution.kundaliWearingGuide.dailyColorHi : (dailySolution.kundaliWearingGuide.dailyColorEn || dailySolution.kundaliWearingGuide.dailyColorHi)}</span>
                </div>
                <div className="bg-white/90 rounded-lg px-2 py-1.5 border border-amber-100">
                  <span className="text-stone-500 font-bold block text-[10px]">💍 {isHi ? 'कुण्डली रत्न' : 'Gemstone'}</span>
                  <span className="font-black text-amber-950">{isHi ? dailySolution.kundaliWearingGuide.ratnaHi : (dailySolution.kundaliWearingGuide.ratnaEn || dailySolution.kundaliWearingGuide.ratnaHi)}</span>
                </div>
                <div className="bg-white/90 rounded-lg px-2 py-1.5 border border-amber-100">
                  <span className="text-stone-500 font-bold block text-[10px]">🔱 {isHi ? 'सिद्ध यन्त्र' : 'Sacred Yantra'}</span>
                  <span className="font-black text-amber-950">{isHi ? dailySolution.kundaliWearingGuide.yantraHi : (dailySolution.kundaliWearingGuide.yantraEn || dailySolution.kundaliWearingGuide.yantraHi)}</span>
                </div>
                <div className="bg-white/90 rounded-lg px-2 py-1.5 border border-amber-100">
                  <span className="text-stone-500 font-bold block text-[10px]">🧵 {isHi ? 'हाथ का धागा' : 'Wrist Thread'}</span>
                  <span className="font-black text-amber-950">{isHi ? dailySolution.kundaliWearingGuide.dhagaHi : (dailySolution.kundaliWearingGuide.dhagaEn || dailySolution.kundaliWearingGuide.dhagaHi)}</span>
                </div>
                <div className="bg-white/90 rounded-lg px-2 py-1.5 border border-amber-100">
                  <span className="text-stone-500 font-bold block text-[10px]">⌚ {isHi ? 'घड़ी व बेल्ट का रंग' : 'Watch & Belt'}</span>
                  <span className="font-black text-amber-950">{isHi ? dailySolution.kundaliWearingGuide.watchBeltHi : (dailySolution.kundaliWearingGuide.watchBeltEn || dailySolution.kundaliWearingGuide.watchBeltHi)}</span>
                </div>
                <div className="bg-white/90 rounded-lg px-2 py-1.5 border border-amber-100">
                  <span className="text-stone-500 font-bold block text-[10px]">📿 {isHi ? 'गले की माला' : 'Neck Mala'}</span>
                  <span className="font-black text-amber-950">{isHi ? dailySolution.kundaliWearingGuide.malaHi : (dailySolution.kundaliWearingGuide.malaEn || dailySolution.kundaliWearingGuide.malaHi)}</span>
                </div>
              </div>
            </div>

            {/* Personalized Kundali & Astro Identity Badges */}
            {hasUserDetailsForKundali && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px] font-bold">
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-1.5 text-center min-w-0">
                  <span className="text-stone-500 block text-[10px] leading-tight">{isHi ? 'जन्म लग्न' : 'Ascendant'}</span>
                  <span className="text-orange-950 font-black block leading-snug break-words mt-0.5">{displayLagna}</span>
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-1.5 text-center min-w-0">
                  <span className="text-stone-600 block text-[10px] leading-tight">{isHi ? 'जन्म नक्षत्र' : 'Nakshatra'}</span>
                  <span className="text-amber-950 font-black block leading-snug break-words mt-0.5">{displayNakshatra}</span>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-1.5 text-center min-w-0">
                  <span className="text-stone-500 block text-[10px] leading-tight">{isHi ? 'नवतारा चक्र' : 'Navatara'}</span>
                  <span className="text-emerald-950 font-black block leading-snug break-words mt-0.5">{displayNavatara || (isHi ? 'शुभ तारा' : 'Auspicious Tara')}</span>
                </div>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-1.5 text-center min-w-0">
                  <span className="text-stone-500 block text-[10px] leading-tight">{isHi ? 'मूलांक व भाग्यांक' : 'Birth & Destiny No.'}</span>
                  <span className="text-purple-950 font-black block leading-snug break-words mt-0.5">
                    {isHi ? `मू ${dailySolution.moolank} • भा ${dailySolution.bhagyank}` : `Birth ${dailySolution.moolank} • Destiny ${dailySolution.bhagyank}`}
                  </span>
                </div>
              </div>
            )}

            {/* StructuredRashifalCards is now displayed directly on the home screen above */}

            {hasUserDetailsForKundali && dailySolution.navataraGuidanceHi && (
              <div className="p-2 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 text-[11px] text-emerald-950 font-medium">
                <strong className="text-emerald-900 block font-bold mb-0.5">
                  🧭 {isHi ? `नवतारा शास्त्रीय संकेत (${dailySolution.navataraMeaningHi}):` : `Navatara Traditional Guidance (${displayNavatara}):`}
                </strong>
                <span>
                  {isHi
                    ? dailySolution.navataraGuidanceHi
                    : 'Use today’s Navatara indication as a gentle focus tool for steady effort and calm choices.'}
                </span>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: WHAT TO DO (सफलता सूत्र) */}
        {activeDailyTab === 'whatToDo' && (
          <div className="bg-emerald-50/80 border border-emerald-300 rounded-2xl p-3 space-y-2 text-xs shadow-2xs animate-fadeIn relative z-10">
            <div className="flex items-center justify-between">
              <strong className="text-emerald-950 font-black text-xs flex items-center gap-1">
                <span>✅</span>
                <span>{isHi ? 'आज क्या करें' : 'What To Do Today'}</span>
              </strong>
              <span className="text-xs font-black px-2 py-0.5 rounded-full bg-emerald-700 text-white">
                {isHi ? 'सफलता सूत्र' : 'Focus Guide'}
              </span>
            </div>
            <div className="space-y-1.5">
              {displayWhatToDo.map((item, idx) => (
                <div key={idx} className="bg-white p-2 rounded-xl border border-emerald-200 flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <strong className="text-emerald-900 block font-bold text-[11px]">{idx + 1}. {item.title}</strong>
                    <p className="text-xs text-stone-600 font-medium">{item.description}</p>
                  </div>
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded-md shrink-0">
                    {item.timing}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: WHAT NOT TO DO (कठोर सावधानियां) */}
        {activeDailyTab === 'whatToAvoid' && (
          <div className="bg-red-50/80 border border-red-300 rounded-2xl p-3 space-y-2 text-xs shadow-2xs animate-fadeIn relative z-10">
            <div className="flex items-center justify-between">
              <strong className="text-red-950 font-black text-xs flex items-center gap-1">
                <span>🚨</span>
                <span>{isHi ? 'आज क्या न करें' : 'What To Avoid'}</span>
              </strong>
              <span className="text-xs font-black px-2 py-0.5 rounded-full bg-red-600 text-white">
                {isHi ? 'वर्जित कार्य' : 'Caution'}
              </span>
            </div>
            <div className="space-y-1.5">
              {displayWhatToAvoid.map((item, idx) => (
                <div key={idx} className="bg-white p-2 rounded-xl border border-red-200 space-y-0.5">
                  <strong className="text-red-900 block font-bold text-[11px]">❌ {idx + 1}. {item.title}</strong>
                  <p className="text-xs text-stone-600 font-medium">⚠️ <strong>{isHi ? 'कारण:' : 'Reason:'}</strong> {item.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: TODAYS PUJA VIDHI */}
        {activeDailyTab === 'puja' && (() => {
          const pujaDeity = getDeityVisualInfo(dailySolution.todaysPuja.deityNameHi);
          return (
            <div className="bg-orange-50/80 border border-orange-300 rounded-2xl p-3 space-y-2 text-xs shadow-2xs animate-fadeIn relative z-10">
              <div className="flex items-center justify-between flex-wrap gap-1">
                <strong className="text-orange-950 font-black text-xs flex items-center gap-1">
                  <span>🪔</span>
                  <span>{localize(`आज का पूजन: ${dailySolution.todaysPuja.deityNameHi}`, `Today's Puja: ${displayDeityName}`)}</span>
                </strong>
                {hasUserDetailsForKundali ? (
                  <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-orange-600 text-white">
                    {localize(`${dailySolution.userRashiHi.split('(')[0].trim()} राशि इष्ट पूजन`, `${displayRashi} Sign Worship`)}
                  </span>
                ) : (
                  <span className="text-xs font-black px-2 py-0.5 rounded-full bg-orange-600 text-white">
                    {localize('नित्य पूजन', 'Daily Puja')}
                  </span>
                )}
              </div>

              {/* Real Deity Darshan & Puja Title */}
              <div className="flex items-center gap-3 bg-white p-2 rounded-xl border border-orange-200">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border-2 border-orange-400 bg-stone-900 shadow-xs shrink-0 flex items-center justify-center">
                  <img
                    src={pujaDeity.imageSrc}
                    alt={dailySolution.todaysPuja.deityNameHi}
                    className="w-full h-full object-cover object-top"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-black text-orange-800 uppercase block tracking-wider">{localize('पावन नित्य आराध्य', 'Sacred Daily Deity')}</span>
                  <h4 className="text-xs sm:text-sm font-black text-orange-950 truncate">
                    {isEn ? displayDeityName : dailySolution.todaysPuja.deityTitleHi}
                  </h4>
                  <p className="text-xs text-stone-600 font-medium">
                    {localize(`${dailySolution.weekdayNameHi} का पावन पूजन एवं दीप आराधना`, `${weekdayLabel} Sacred Worship & Lamp Offering`)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-xs">
                <div className="bg-white p-2 rounded-xl border border-orange-200">
                  <strong className="text-orange-900 block font-bold">🪔 {localize('दीपक नियम:', 'Lamp Offering:')}</strong>
                  <span className="text-stone-700">{isEn ? 'Ghee or sesame oil lamp facing East' : dailySolution.todaysPuja.diyaType}</span>
                </div>
                <div className="bg-white p-2 rounded-xl border border-orange-200">
                  <strong className="text-orange-900 block font-bold">🌺 {localize('प्रिय पुष्प:', 'Flowers:')}</strong>
                  <span className="text-stone-700">{isEn ? 'Fresh seasonal flowers' : dailySolution.todaysPuja.flowerOffering}</span>
                </div>
                <div className="bg-white p-2 rounded-xl border border-orange-200">
                  <strong className="text-orange-900 block font-bold">🍯 {localize('नैवेद्य (भोग):', 'Offering (Bhog):')}</strong>
                  <span className="text-stone-700">{isEn ? 'Fruits, sweets or mishri' : dailySolution.todaysPuja.bhogOffering}</span>
                </div>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-orange-200 text-[11px] text-stone-800 leading-relaxed font-medium">
                <strong className="text-orange-950 block mb-0.5 font-bold">📜 {localize('1 मिनट सरल पूजा विधि:', 'Simple 1-Minute Ritual:')}</strong>
                <p>{isEn ? 'Light a clean lamp, offer flowers and water with devotion, and chant the daily mantra calmly for 1 minute.' : dailySolution.todaysPuja.procedure}</p>
              </div>
            </div>
          );
        })()}

        {/* TAB 5: TODAYS MANTRA JAAP */}
        {activeDailyTab === 'mantra' && (
          <div className="bg-amber-50/90 border border-amber-300 rounded-2xl p-3 space-y-2.5 text-xs shadow-2xs animate-fadeIn relative z-10">
            <div className="flex items-center justify-between flex-wrap gap-1">
              <strong className="text-amber-950 font-black text-xs flex items-center gap-1">
                <span>📿</span>
                <span>{localize(`आज का मंत्र: ${dailySolution.todaysMantra.titleHi}`, `Today's Mantra: ${displayDeityName}`)}</span>
              </strong>
              {hasUserDetailsForKundali ? (
                <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-amber-700 text-white">
                  {localize(`${dailySolution.userRashiHi.split('(')[0].trim()} राशि बीज मंत्र`, `${displayRashi} Beej Mantra`)}
                </span>
              ) : (
                <span className="text-xs font-black px-2 py-0.5 rounded-full bg-amber-700 text-white">
                  {isEn ? '108 / 11 Chants' : dailySolution.todaysMantra.countRecommendation}
                </span>
              )}
            </div>
            <div className="p-3 bg-white border border-amber-300 rounded-xl text-center space-y-1">
              <span className="text-xs text-amber-800 font-bold block uppercase tracking-wider">{localize('सिद्ध दैनिक मंत्र', 'Daily Sacred Mantra')}</span>
              <p
                data-no-translit="true"
                className="text-sm sm:text-base font-black text-amber-950 font-serif leading-snug"
              >
                {dailySolution.todaysMantra.textHi}
              </p>
              <p className="text-xs text-emerald-800 font-bold pt-1">
                🌿 {localize(`लाभ: ${dailySolution.todaysMantra.benefitsHi}`, 'Traditional Benefit: Calm focus, devotion, and inner clarity.')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleStartJaapDirect(dailySolution.todaysMantra.audioJaapName, dailySolution.todaysMantra.audioJaapText)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white font-black text-xs shadow-md hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>📿</span>
              <span>{localize('माला जप आरंभ करें ➔', 'Start Mala Chanting ➔')}</span>
            </button>
          </div>
        )}

        {/* TAB 6: SACRED YANTRA & KAVACH DARSHAN */}
        {activeDailyTab === 'yantra' && (
          <div className="bg-purple-50/80 border border-purple-300 rounded-2xl p-3 space-y-2.5 text-xs shadow-2xs animate-fadeIn relative z-10">
            <div className="flex items-center justify-between flex-wrap gap-1">
              <strong className="text-purple-950 font-black text-xs flex items-center gap-1">
                <span>🔯</span>
                <span>{localize(`आज का यन्त्र: ${dailySolution.todaysYantraKavach.nameHi}`, `Today's Sacred Yantra`)}</span>
              </strong>
              {hasUserDetailsForKundali ? (
                <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-purple-700 text-white">
                  {localize(`${dailySolution.userRashiHi.split('(')[0].trim()} राशि यन्त्र`, `${displayRashi} Sign Yantra`)}
                </span>
              ) : (
                <span className="text-xs font-black px-2 py-0.5 rounded-full bg-purple-700 text-white">
                  {localize('1 मिनट दर्शन', '1 Min Focus')}
                </span>
              )}
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-2.5 rounded-xl border border-purple-200">
              <div className="w-20 h-20 rounded-xl overflow-hidden shadow-xs border-2 border-amber-400 shrink-0 bg-stone-900 flex items-center justify-center p-1">
                <img
                  src={dailySolution.todaysYantraKavach.imagePath}
                  alt={dailySolution.todaysYantraKavach.nameHi}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              <div className="space-y-1 text-left min-w-0">
                <strong className="text-purple-950 font-black text-xs block">
                  👁️ {localize('1 मिनट यन्त्र दर्शन ध्यान:', '1-Minute Yantra Meditation:')}
                </strong>
                <p className="text-xs text-stone-700 leading-relaxed font-medium">
                  {isEn ? 'Gaze calmly at the center (Bindu) of the sacred geometric yantra for 1 minute while breathing steadily.' : dailySolution.todaysYantraKavach.darshanVidhi}
                </p>
                <p className="text-xs text-purple-900 font-bold">
                  ✍️ {localize(`कागज पर निर्माण: ${dailySolution.todaysYantraKavach.paperDrawingVidhi}`, 'Traditional note: Keep cleanly printed or drawn in a quiet prayer space.')}
                </p>
              </div>
            </div>
            {onOpenYantraMahakosh && (
              <button
                type="button"
                onClick={onOpenYantraMahakosh}
                className="w-full py-2 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-950 font-black text-xs border border-purple-300 transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>🔯</span>
                <span>{localize('18 सिद्ध यन्त्र देखें ➔', 'Explore 18 Sacred Yantras ➔')}</span>
              </button>
            )}
          </div>
        )}

        {/* TAB 7: ✍️ MAGIC PALM SWITCH CODE REMEDY (हथेली पर क्या लिखें) */}
        {activeDailyTab === 'palmCode' && (
          <div className="bg-gradient-to-br from-rose-50 via-pink-50 to-amber-50 border-2 border-rose-300 rounded-2xl p-3.5 space-y-2.5 text-xs shadow-2xs animate-fadeIn relative z-10">
            <div className="flex items-center justify-between">
              <strong className="text-rose-950 font-black text-xs flex items-center gap-1.5">
                <span className="text-base">✍️</span>
                <span>{localize('हथेली का शुभ अंक', 'Traditional Palm Focus Code')}</span>
              </strong>
              <span className="text-xs font-black px-2 py-0.5 rounded-full bg-rose-600 text-white">
                {localize('दैनिक संकल्प', 'Daily Practice')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
              <div className="bg-white p-2 rounded-xl border border-rose-200">
                <span className="text-stone-500 font-bold block text-xs">✋ {localize('निर्धारित हाथ:', 'Hand:')}</span>
                <span className="font-black text-stone-900">{isEn ? 'Left palm (non-dominant)' : dailySolution.magicPalmRemedy.targetHand}</span>
              </div>
              <div className="bg-white p-2 rounded-xl border border-rose-200">
                <span className="text-stone-500 font-bold block text-xs">🎨 {localize('निर्धारित पेन का रंग:', 'Pen Color:')}</span>
                <div className="flex items-center gap-1.5 font-black text-rose-950">
                  <span
                    className="w-3 h-3 rounded-full border border-stone-400 shrink-0"
                    style={{ backgroundColor: dailySolution.magicPalmRemedy.penColorHex }}
                  />
                  <span>{isEn ? getLocalizedColorText(dailySolution.magicPalmRemedy.penColor, true) : dailySolution.magicPalmRemedy.penColor}</span>
                </div>
              </div>
              <div className="bg-white p-2 rounded-xl border border-rose-200">
                <span className="text-stone-500 font-bold block text-xs">✨ {localize('क्या लिखना है:', 'Code / Focus:')}</span>
                <span className="font-black text-rose-900 text-xs">{dailySolution.magicPalmRemedy.codeOrWord}</span>
              </div>
            </div>

            <div className="bg-white p-2.5 rounded-xl border border-rose-200 text-[11px] text-stone-800 leading-relaxed font-medium space-y-1">
              <strong className="text-rose-950 block font-bold">📋 {localize('सरल प्रयोग विधि:', 'Simple Practice:')}</strong>
              <p>{isEn ? 'After bathing, note the traditional focus number/word lightly as a mindfulness reminder for the day.' : dailySolution.magicPalmRemedy.procedure}</p>
              <div className="p-1.5 rounded-lg bg-rose-50 text-rose-900 font-bold text-xs">
                🌟 {localize(`प्रभाव: ${dailySolution.magicPalmRemedy.magicalEffect}`, 'Intent: Positive mindset & mindful intention (traditional practice).')}
              </div>
            </div>
          </div>
        )}
          </>
        )}

        {/* VIEW MORE / LESS BUTTON (PRELOADS NATIVE AD ON EVERY CLICK) */}
        <div className="flex justify-center pt-1 relative z-10">
          <button
            type="button"
            onClick={() => {
              if (!isRashifalExpanded) {
                setRashifalAdKey((k) => k + 1);
              }
              setIsRashifalExpanded((prev) => !prev);
            }}
            className="squircle-press w-full min-h-[44px] py-2 rounded-2xl bg-orange-700 hover:bg-orange-800 text-white font-black text-xs shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>{isRashifalExpanded ? (isHi ? 'कम देखें ▲' : 'View Less ▲') : (isHi ? 'और देखें (विस्तृत राशिफल व उपाय) ▼' : 'View More ▼')}</span>
          </button>
        </div>

        {/* BOTTOM QUICK CALL-TO-ACTION FOR COMPLETE KUNDALI */}
        <div className="flex items-center justify-between gap-2 text-xs text-amber-900 pt-1 border-t border-amber-200/80 relative z-10">
          <span className="font-medium text-[11px] min-w-0">
            {hasUserDetailsForKundali
              ? (isHi
                  ? `${userProfile.name}, आज का दान व सेवा संकल्प: ${dailySolution.dailyDaanSevaHi}`
                  : `${userProfile.name}, explore today's personalized guidance & chart.`)
              : (isHi
                  ? 'जन्म कुण्डली व सम्पूर्ण महा-फलादेश देखने हेतु क्लिक करें।'
                  : 'Tap to view your complete birth chart & insights.')}
          </span>
          <button
            type="button"
            onClick={onOpenKundali}
            className="font-black text-amber-800 hover:text-amber-950 shrink-0 ml-2 cursor-pointer flex items-center gap-0.5"
          >
            <span>{localize('कुण्डली देखें', 'View Kundali')}</span>
            <span>➔</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 🔱 COMPACT SMALL TILES GRID (APPLE-GRADE MINIMAL ICONS) */}
      {/* ======================================================== */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-black tracking-wide text-stone-700 uppercase">
            {localize('साधना संग्रह', 'Explore')}
          </span>
          {onOpenMudra && (
            <button
              type="button"
              onClick={onOpenMudra}
              className="min-h-[44px] min-w-[44px] text-xs font-bold text-purple-900 bg-purple-50 hover:bg-purple-100 active:scale-95 px-3.5 py-2 rounded-full border border-purple-200/80 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>🖐️</span>
              <span>{localize('मुद्रा', 'Mudras')}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
          {sanatanTiles.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={p.onClick}
              className={`aastha-glass-card squircle-press min-h-[82px] rounded-3xl p-2.5 ${p.accentBorder} flex flex-col items-center justify-center gap-1.5 cursor-pointer`}
            >
              <span className={`w-10 h-10 rounded-2xl ${p.iconBg} text-lg flex items-center justify-center shadow-2xs`}>
                {p.icon}
              </span>
              <span className="text-[0.6875rem] font-extrabold text-stone-900 truncate w-full text-center">
                {p.title}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 🪔 5. SANATAN SEVA, RATING, SHARE & FEEDBACK HUB */}
      {/* ======================================================== */}
      {onOpenSeva && (
        <div className="p-3.5 rounded-[22px] bg-white/95 border border-stone-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.04)] space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-xs font-black tracking-wide text-stone-700 uppercase flex items-center gap-1.5">
              <span>🪔</span>
              <span>{localize('धर्म सेवा', 'Seva')}</span>
            </h3>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => onOpenSeva('donation')}
              className="p-2.5 rounded-2xl bg-amber-50/70 border border-amber-200/70 hover:bg-amber-50 active:scale-95 transition-all flex flex-col items-center gap-1 cursor-pointer"
            >
              <span className="text-lg">🪔</span>
              <span className="text-[11px] font-bold text-stone-800">{localize('दान', 'Donate')}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenSeva('rating')}
              className="p-2.5 rounded-2xl bg-amber-50/70 border border-amber-200/70 hover:bg-amber-50 active:scale-95 transition-all flex flex-col items-center gap-1 cursor-pointer"
            >
              <span className="text-lg">⭐</span>
              <span className="text-[11px] font-bold text-stone-800">{localize('रेटिंग', 'Rate')}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenSeva('share')}
              className="p-2.5 rounded-2xl bg-amber-50/70 border border-amber-200/70 hover:bg-amber-50 active:scale-95 transition-all flex flex-col items-center gap-1 cursor-pointer"
            >
              <span className="text-lg">📲</span>
              <span className="text-[11px] font-bold text-stone-800">{localize('शेयर', 'Share')}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenSeva('feedback')}
              className="p-2.5 rounded-2xl bg-amber-50/70 border border-amber-200/70 hover:bg-amber-50 active:scale-95 transition-all flex flex-col items-center gap-1 cursor-pointer"
            >
              <span className="text-lg">💌</span>
              <span className="text-[11px] font-bold text-stone-800">{localize('सुझाव', 'Feedback')}</span>
            </button>
          </div>
        </div>
      )}

      {/* 6. BOTTOM NATIVE AD CARD */}
      <AdMobNativeCard
        language={language}
        variant="compact"
        slotName="Landing Page Bottom Feed"
        adIndex={2}
      />
    </div>
  );
};
