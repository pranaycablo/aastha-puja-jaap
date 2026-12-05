import React, { useState, useMemo } from 'react';
import { UserProfile, MantraItem, LanguageCode } from '../types';
import {
  getUserDailySolution,
  UserDailySolution,
  ALL_RASHIS_LIST
} from '../utils/userDailySolutionEngine';
import { getDeityVisualInfo } from '../utils/deityImageHelper';
import { audioEngine } from '../utils/audioEngine';
import { AdMobNativeCard } from './AdMobNativeCard';
import { DeityDarshanHeroCard } from './DeityDarshanHeroCard';
import { KarMalaMudraGuide } from './KarMalaMudraGuide';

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
  onOpenMantraSuggestion?: () => void;
  onOpenMantraMahakosh?: () => void;
  onOpenMandirDarshan?: () => void;
  onOpenYantraMahakosh?: () => void;
  onOpenRatnaGyan?: () => void;
  onOpenTotke?: () => void;
  onOpenAyurveda?: () => void;
  onOpenYoga?: () => void;
  onOpenNaamMantra?: () => void;
  onOpenHastRekha?: () => void;
  onOpenWidgetGuide?: () => void;
  onOpenPronunciationStudio?: () => void;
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
  onOpenMantraSuggestion,
  onOpenMantraMahakosh,
  onOpenMandirDarshan,
  onOpenYantraMahakosh,
  onOpenRatnaGyan,
  onOpenTotke,
  onOpenAyurveda,
  onOpenYoga,
  onOpenNaamMantra,
  onOpenHastRekha,
  onOpenWidgetGuide,
  onOpenPronunciationStudio,
  onOpenSeva,
  onStartJaapWithMantra,
  language = 'hi'
}) => {
  const isHi = language === 'hi';
  const [activeDailyTab, setActiveDailyTab] = useState<DailySolutionTab>('overview');
  const [selectedRashiNum, setSelectedRashiNum] = useState<number | undefined>(undefined);
  const [isRashifalExpanded, setIsRashifalExpanded] = useState(false);
  const [rashifalAdKey, setRashifalAdKey] = useState(0);
  const [showMudraModal, setShowMudraModal] = useState<boolean>(false);

  const hasCustomUserName = Boolean(
    userProfile.name &&
    userProfile.name.trim() !== '' &&
    userProfile.name !== 'साधक' &&
    userProfile.name !== 'भक्त' &&
    userProfile.name !== 'Devotee'
  );

  const hasUserDetailsForKundali = Boolean(
    userProfile.isProfileSet &&
    hasCustomUserName &&
    userProfile.dob &&
    userProfile.dob.trim().length > 0 &&
    ((userProfile.birthPlace && userProfile.birthPlace.trim().length > 0) ||
     (userProfile.address && userProfile.address.trim().length > 0))
  );

  // Compute hyper-personalized daily solution for this user
  const dailySolution: UserDailySolution = useMemo(() => {
    return getUserDailySolution(userProfile, selectedRashiNum);
  }, [userProfile, selectedRashiNum]);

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
    const todayStr = new Date().toISOString().split('T')[0];
    return userProfile.lastJaapDate.split('T')[0] === todayStr;
  }, [userProfile.lastJaapDate]);

  const handleStartJaapDirect = (name: string, text: string) => {
    if (onStartJaapWithMantra) {
      onStartJaapWithMantra(name, text);
    } else {
      onOpenJap();
    }
  };


  const sanatanTiles = [
    {
      id: 'kundali',
      title: isHi ? 'वैदिक कुण्डली' : 'Vedic Kundali',
      subtitle: isHi ? 'लग्न चक्र, नवग्रह व दशा फल' : 'Birth Chart & Planetary Dasha',
      badge: isHi ? 'कुण्डली' : 'Kundali',
      icon: '🪐',
      gradient: 'from-[#1E1B4B] via-[#312E81] to-[#1E1B4B]',
      border: 'border-indigo-400/80',
      textAccent: 'text-indigo-200',
      badgeBg: 'bg-indigo-400 text-stone-950',
      onClick: onOpenKundali
    },
    {
      id: 'granth',
      title: isHi ? 'धर्मग्रंथ' : 'Holy Scriptures',
      subtitle: isHi ? 'गीता, रामायण व पुराण' : 'Gita, Ramayan & Purana',
      badge: isHi ? 'ग्रंथ' : 'Granth',
      icon: '📖',
      gradient: 'from-[#3B0764] via-[#581C87] to-[#3B0764]',
      border: 'border-purple-400/80',
      textAccent: 'text-purple-200',
      badgeBg: 'bg-purple-400 text-stone-950',
      onClick: onOpenGranth
    },
    {
      id: 'ved-upanishad',
      title: isHi ? 'वेद व उपनिषद' : 'Ved & Upanishad',
      subtitle: isHi ? '४ वेद व १०८ उपनिषद' : '4 Vedas & 108 Upanishads',
      badge: isHi ? 'वेद' : 'Vedas',
      icon: '🕉️',
      gradient: 'from-[#0C4A6E] via-[#075985] to-[#0C4A6E]',
      border: 'border-sky-400/80',
      textAccent: 'text-sky-200',
      badgeBg: 'bg-sky-400 text-stone-950',
      onClick: onOpenVedUpanishad
    },
    {
      id: 'hast-rekha',
      title: isHi ? 'हस्तरेखा स्कैन' : 'Palmistry Scan',
      subtitle: isHi ? 'हथेली की रेखाएं व फलादेश' : 'Palm Reading & Report',
      badge: isHi ? 'हस्तरेखा' : 'Palmistry',
      icon: '✋',
      gradient: 'from-[#064E3B] via-[#047857] to-[#064E3B]',
      border: 'border-emerald-400/80',
      textAccent: 'text-emerald-200',
      badgeBg: 'bg-emerald-400 text-stone-950',
      onClick: onOpenHastRekha || (() => {})
    },
    {
      id: 'ank-sastra',
      title: isHi ? 'अंक शास्त्र' : 'Numerology',
      subtitle: isHi ? 'मूलांक, भाग्यांक व नामांक' : 'Life Path & Lucky Numbers',
      badge: isHi ? 'अंक' : 'Numbers',
      icon: '🔢',
      gradient: 'from-[#701A75] via-[#A21CAF] to-[#701A75]',
      border: 'border-fuchsia-400/80',
      textAccent: 'text-fuchsia-200',
      badgeBg: 'bg-fuchsia-400 text-stone-950',
      onClick: onOpenAnkaGyan
    },
    {
      id: 'yantra-mahakosh',
      title: isHi ? 'यन्त्र महाकोश' : 'Sacred Yantras',
      subtitle: isHi ? '३१ सिद्ध यन्त्र व विधि' : '31 Sacred Geometries & Puja',
      badge: isHi ? 'यन्त्र' : 'Yantra',
      icon: '🔯',
      gradient: 'from-[#312E81] via-[#4338CA] to-[#312E81]',
      border: 'border-violet-400/80',
      textAccent: 'text-violet-200',
      badgeBg: 'bg-violet-400 text-stone-950',
      onClick: onOpenYantraMahakosh || (() => {})
    },
    {
      id: 'mantra-mahasagar',
      title: isHi ? 'मन्त्र महासागर' : 'Mantra Mahasagar',
      subtitle: isHi ? '९ महा-श्रेणियां व सिद्धि' : '9 Grand Categories of Mantras',
      badge: isHi ? 'मन्त्र' : 'Mantra',
      icon: '📿',
      gradient: 'from-[#500804] via-[#85160A] to-[#500804]',
      border: 'border-yellow-400/80',
      textAccent: 'text-yellow-200',
      badgeBg: 'bg-yellow-400 text-stone-950',
      onClick: onOpenMantraMahakosh || (() => {})
    },
    {
      id: 'sanatan-totke',
      title: isHi ? 'सनातन उपाय व टोटके' : 'Vedic Remedies & Totke',
      subtitle: isHi ? 'नजर दोष, व्यापार व गृह बाधा शांति' : 'Protection, Business & Peace Remedies',
      badge: isHi ? 'अचूक उपाय' : 'Remedies',
      icon: '🔮',
      gradient: 'from-[#4C0519] via-[#831843] to-[#4C0519]',
      border: 'border-pink-400/80',
      textAccent: 'text-pink-200',
      badgeBg: 'bg-pink-400 text-stone-950',
      onClick: onOpenTotke || (() => {})
    },
    {
      id: 'ayurveda-remedies',
      title: isHi ? 'आयुर्वेद व घरेलू उपाय' : 'Ayurveda Remedies',
      subtitle: isHi ? '100+ रोगों के आयुर्वेदिक उपाय' : '100+ Natural Remedies',
      badge: isHi ? 'आयुर्वेद' : 'Ayurveda',
      icon: '🌿',
      gradient: 'from-[#064E3B] via-[#047857] to-[#064E3B]',
      border: 'border-emerald-400/80',
      textAccent: 'text-emerald-200',
      badgeBg: 'bg-emerald-400 text-stone-950',
      onClick: onOpenAyurveda || (() => {})
    },
    {
      id: 'yoga-pranayama',
      title: isHi ? 'योग व प्राणायाम' : 'Yoga & Pranayama',
      subtitle: isHi ? '50+ आसन, विधि व चित्र' : '50+ Asanas & Guide',
      badge: isHi ? 'योगाभ्यास' : 'Yoga',
      icon: '🧘‍♂️',
      gradient: 'from-[#7C2D12] via-[#C2410C] to-[#9A3412]',
      border: 'border-amber-400/80',
      textAccent: 'text-amber-200',
      badgeBg: 'bg-amber-400 text-stone-950',
      onClick: onOpenYoga || (() => {})
    },
    {
      id: 'ratna-science',
      title: isHi ? 'रत्न विज्ञान' : 'Gemstone Science',
      subtitle: isHi ? '९ नवग्रह रत्न व पहचान विधि' : '9 Gemstones & Real Test',
      badge: isHi ? 'रत्न' : 'Gems',
      icon: '💎',
      gradient: 'from-[#0F172A] via-[#1E293B] to-[#0F172A]',
      border: 'border-slate-400/80',
      textAccent: 'text-slate-200',
      badgeBg: 'bg-slate-300 text-stone-950',
      onClick: onOpenRatnaGyan || (() => {})
    },
    {
      id: 'aarti-sangrah',
      title: isHi ? 'आरती संग्रह' : 'Aarti Sangrah',
      subtitle: isHi ? 'देवी-देवताओं की पावन आरती' : 'Devotional Aartis',
      badge: isHi ? 'आरती' : 'Aarti',
      icon: '🪔',
      gradient: 'from-[#78350F] via-[#B45309] to-[#78350F]',
      border: 'border-amber-400/80',
      textAccent: 'text-amber-200',
      badgeBg: 'bg-amber-400 text-stone-950',
      onClick: onOpenAarti
    },
    {
      id: 'chalisa-sangrah',
      title: isHi ? 'चालीसा संग्रह' : 'Chalisa Sangrah',
      subtitle: isHi ? 'समस्त चालीसा व स्तोत्र पाठ' : 'Sacred 40 Verses',
      badge: isHi ? 'चालीसा' : 'Chalisa',
      icon: '🚩',
      gradient: 'from-[#7C1A0E] via-[#A82B14] to-[#7C1A0E]',
      border: 'border-orange-400/80',
      textAccent: 'text-orange-200',
      badgeBg: 'bg-orange-400 text-stone-950',
      onClick: onOpenChalisa
    },
    {
      id: 'naam-mantra',
      title: isHi ? 'नाम संपुटित मंत्र' : 'Name Samputit Mantra',
      subtitle: isHi ? 'आपके नाम सहित सिद्ध महामंत्र' : 'Personalized Chants',
      badge: isHi ? 'नाम सिद्धि' : 'Name Jaap',
      icon: '✨',
      gradient: 'from-[#581C87] via-[#7E22CE] to-[#581C87]',
      border: 'border-fuchsia-400/80',
      textAccent: 'text-fuchsia-200',
      badgeBg: 'bg-fuchsia-400 text-stone-950',
      onClick: onOpenNaamMantra || (() => {})
    }
  ];

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col p-3 sm:p-4 pb-28 select-none animate-fadeIn space-y-3.5 overflow-x-hidden">
      
      {/* 1. TOP DEVOTEE GREETING & AUSPICIOUS DAY BANNER */}
      <div className="flex items-center justify-between px-1 pt-1">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-black text-amber-950 drop-shadow-2xs leading-snug">
            {hasCustomUserName ? userProfile.name : (isHi ? 'साधक' : 'Seeker')}
          </h2>
        </div>
        <span className="text-xs font-black bg-gradient-to-r from-amber-200 to-yellow-300 text-amber-950 px-3 py-1 rounded-full border border-amber-400 shadow-xs shrink-0 flex items-center gap-1">
          <span>🪔</span>
          <span>{dailySolution.weekdayNameHi}</span>
        </span>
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

      {/* 1.5 DIVINE DEITY DARSHAN HERO CARD (भगवान का पावन दिव्य विग्रह व दर्शन) */}
      <DeityDarshanHeroCard
        userProfile={userProfile}
        language={language}
        onStartJaap={handleStartJaapDirect}
        onOpenAarti={onOpenAarti}
        onOpenChalisa={onOpenChalisa}
      />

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
                  ? (hasUserDetailsForKundali ? `${userProfile.name} का आज का व्यक्तिगत राशिफल` : 'आज का व्यक्तिगत दैनिक राशिफल')
                  : (hasUserDetailsForKundali ? `${userProfile.name}'s Daily Horoscope` : "Today's Daily Horoscope")}
              </h3>
            </div>
            <p className="text-xs text-amber-900 font-bold mt-0.5 flex items-center gap-1.5 flex-wrap">
              <span>{dailySolution.dateStr}</span>
              {hasUserDetailsForKundali && (
                <>
                  <span>•</span>
                  <span className="px-2 py-0.5 rounded-full bg-orange-100 text-orange-950 border border-orange-300 font-black">
                    {selectedRashiNum !== undefined ? 'चयनित राशि:' : 'जन्म राशि:'} {dailySolution.userRashiHi}
                  </span>
                  {dailySolution.userNaamRashiHi && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-950 border border-rose-300 font-black">
                      नाम राशि: {dailySolution.userNaamRashiHi}
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 border border-amber-300 font-bold">
                    {dailySolution.userLagnaHi}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-950 border border-purple-300 font-bold">
                    मूलांक {dailySolution.moolank} • भाग्यांक {dailySolution.bhagyank}
                  </span>
                </>
              )}
            </p>
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-gradient-to-r from-emerald-600 to-green-600 text-white shadow-2xs">
              {dailySolution.dayScorePercent}% शुभ प्रभाव
            </span>
            <button
              type="button"
              onClick={onOpenAajKaDin}
              className="text-xs font-bold text-amber-900 bg-amber-200/80 hover:bg-amber-300 px-2 py-0.5 rounded-full border border-amber-300 transition-all cursor-pointer"
            >
              पूर्ण पंचांग ➔
            </button>
          </div>
        </div>

        {/* 12 RASHI SELECTOR STRIP (मेष से मीन) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none relative z-10">
          {hasUserDetailsForKundali && (
            <button
              type="button"
              onClick={() => setSelectedRashiNum(undefined)}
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
                onClick={() => setSelectedRashiNum(rashi.num)}
                className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all border cursor-pointer ${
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
          <div className="bg-white/95 border border-amber-200 rounded-xl py-1.5 px-2 shadow-2xs">
            <span className="text-[10px] text-stone-500 font-bold block">{isHi ? 'शुभ रंग' : 'Color'}</span>
            <span className="font-black text-stone-900 text-xs block truncate mt-0.5">
              {hasUserDetailsForKundali ? dailySolution.shortColorName : '🔒 अनलॉक'}
            </span>
          </div>

          {/* 2. Bhagya Ank */}
          <div className="bg-white/95 border border-amber-200 rounded-xl py-1.5 px-2 shadow-2xs">
            <span className="text-[10px] text-stone-500 font-bold block">{isHi ? 'भाग्य अंक' : 'Lucky #'}</span>
            <span className="font-black text-stone-900 text-xs block truncate mt-0.5">
              {hasUserDetailsForKundali ? dailySolution.luckyNumber : '🔒 अनलॉक'}
            </span>
          </div>

          {/* 3. Shubh Muhurat */}
          <div className="bg-white/95 border border-emerald-200 rounded-xl py-1.5 px-2 shadow-2xs">
            <span className="text-[10px] text-emerald-800 font-bold block">{isHi ? 'शुभ मुहूर्त' : 'Best Time'}</span>
            <span className="font-black text-emerald-950 text-xs block mt-0.5">
              {dailySolution.luckyTimeHi}
            </span>
          </div>

          {/* 4. Rahu Kaal */}
          <div className="bg-white/95 border border-rose-200 rounded-xl py-1.5 px-2 shadow-2xs">
            <span className="text-[10px] text-rose-800 font-bold block">{isHi ? 'राहुकाल' : 'Rahu Kaal'}</span>
            <span className="font-black text-rose-950 text-xs block mt-0.5">
              {dailySolution.rahuKaalHi}
            </span>
          </div>
        </div>

        {isRashifalExpanded && (
          <>
            {/* Preloaded Native Advanced Ad on View More */}
            <div className="relative z-10">
              <AdMobNativeCard key={rashifalAdKey} placement="rashifal_view_more" />
            </div>

        {/* 7 DEDICATED SOLUTION NAVIGATION PILLS */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none text-xs relative z-10">
          <button
            type="button"
            onClick={() => setActiveDailyTab('overview')}
            className={`px-2.5 py-1 rounded-xl font-black shrink-0 transition-all cursor-pointer ${
              activeDailyTab === 'overview'
                ? 'bg-amber-700 text-white shadow-xs'
                : 'bg-white border border-amber-200 text-stone-700'
            }`}
          >
            🧭 आपका राशिफल
          </button>
          <button
            type="button"
            onClick={() => setActiveDailyTab('whatToDo')}
            className={`px-2.5 py-1 rounded-xl font-black shrink-0 transition-all cursor-pointer ${
              activeDailyTab === 'whatToDo'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-white border border-emerald-200 text-emerald-800'
            }`}
          >
            ✅ क्या करें
          </button>
          <button
            type="button"
            onClick={() => setActiveDailyTab('whatToAvoid')}
            className={`px-2.5 py-1 rounded-xl font-black shrink-0 transition-all cursor-pointer ${
              activeDailyTab === 'whatToAvoid'
                ? 'bg-red-700 text-white shadow-xs'
                : 'bg-white border border-red-200 text-red-800'
            }`}
          >
            🚨 क्या न करें
          </button>
          <button
            type="button"
            onClick={() => setActiveDailyTab('puja')}
            className={`px-2.5 py-1 rounded-xl font-black shrink-0 transition-all cursor-pointer ${
              activeDailyTab === 'puja'
                ? 'bg-orange-700 text-white shadow-xs'
                : 'bg-white border border-orange-200 text-orange-800'
            }`}
          >
            🪔 शुभ पूजा
          </button>
          <button
            type="button"
            onClick={() => setActiveDailyTab('mantra')}
            className={`px-2.5 py-1 rounded-xl font-black shrink-0 transition-all cursor-pointer ${
              activeDailyTab === 'mantra'
                ? 'bg-amber-800 text-white shadow-xs'
                : 'bg-white border border-amber-200 text-amber-900'
            }`}
          >
            📿 दैनिक मंत्र
          </button>
          <button
            type="button"
            onClick={() => setActiveDailyTab('yantra')}
            className={`px-2.5 py-1 rounded-xl font-black shrink-0 transition-all cursor-pointer ${
              activeDailyTab === 'yantra'
                ? 'bg-purple-700 text-white shadow-xs'
                : 'bg-white border border-purple-200 text-purple-800'
            }`}
          >
            🔯 यन्त्र
          </button>
          <button
            type="button"
            onClick={() => setActiveDailyTab('palmCode')}
            className={`px-2.5 py-1 rounded-xl font-black shrink-0 transition-all cursor-pointer ${
              activeDailyTab === 'palmCode'
                ? 'bg-gradient-to-r from-pink-600 to-rose-600 text-white shadow-xs ring-1 ring-rose-400'
                : 'bg-white border border-pink-200 text-pink-800'
            }`}
          >
            ✍️ भाग्य अंक
          </button>
        </div>

        {/* TAB 1: OVERVIEW & FORECAST */}
        {activeDailyTab === 'overview' && (
          <div className="bg-white/95 border border-amber-200 rounded-2xl p-3 space-y-2.5 text-xs shadow-2xs animate-fadeIn relative z-10">
            <div className="flex items-center justify-between flex-wrap gap-1">
              <strong className="text-amber-950 font-black text-xs flex items-center gap-1">
                <span>🌟</span>
                <span>{dailySolution.dayVerdictHi}</span>
              </strong>
              {hasUserDetailsForKundali ? (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-orange-100 text-orange-950 border border-orange-300">
                    जन्म राशि: {dailySolution.userRashiHi} • स्वामी: {dailySolution.userRashiLordHi}
                  </span>
                  {dailySolution.userNaamRashiHi && (
                    <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-rose-100 text-rose-950 border border-rose-300">
                      नाम राशि: {dailySolution.userNaamRashiHi} • स्वामी: {dailySolution.userNaamRashiLordHi}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-xs text-amber-800 font-bold">
                  {dailySolution.weekdayNameHi} का प्रभाव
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
                  <span className="font-black text-amber-950">{dailySolution.kundaliWearingGuide.dailyColorHi}</span>
                </div>
                <div className="bg-white/90 rounded-lg px-2 py-1.5 border border-amber-100">
                  <span className="text-stone-500 font-bold block text-[10px]">💍 {isHi ? 'कुण्डली रत्न' : 'Gemstone (Ratna)'}</span>
                  <span className="font-black text-amber-950">{dailySolution.kundaliWearingGuide.ratnaHi}</span>
                </div>
                <div className="bg-white/90 rounded-lg px-2 py-1.5 border border-amber-100">
                  <span className="text-stone-500 font-bold block text-[10px]">🔱 {isHi ? 'सिद्ध यन्त्र' : 'Sacred Yantra'}</span>
                  <span className="font-black text-amber-950">{dailySolution.kundaliWearingGuide.yantraHi}</span>
                </div>
                <div className="bg-white/90 rounded-lg px-2 py-1.5 border border-amber-100">
                  <span className="text-stone-500 font-bold block text-[10px]">🧵 {isHi ? 'हाथ का धागा' : 'Wrist Thread'}</span>
                  <span className="font-black text-amber-950">{dailySolution.kundaliWearingGuide.dhagaHi}</span>
                </div>
                <div className="bg-white/90 rounded-lg px-2 py-1.5 border border-amber-100">
                  <span className="text-stone-500 font-bold block text-[10px]">⌚ {isHi ? 'घड़ी व बेल्ट का रंग' : 'Watch & Belt'}</span>
                  <span className="font-black text-amber-950">{dailySolution.kundaliWearingGuide.watchBeltHi}</span>
                </div>
                <div className="bg-white/90 rounded-lg px-2 py-1.5 border border-amber-100">
                  <span className="text-stone-500 font-bold block text-[10px]">📿 {isHi ? 'गले की माला' : 'Neck Mala'}</span>
                  <span className="font-black text-amber-950">{dailySolution.kundaliWearingGuide.malaHi}</span>
                </div>
              </div>
            </div>

            {/* Personalized Kundali & Astro Identity Badges */}
            {hasUserDetailsForKundali && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 text-[11px] font-bold">
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-1.5 text-center">
                  <span className="text-stone-500 block text-[10px]">जन्म लग्न</span>
                  <span className="text-orange-950 font-black">{dailySolution.userLagnaHi}</span>
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-1.5 text-center">
                  <span className="text-stone-500 block text-[10px]">जन्म नक्षत्र</span>
                  <span className="text-amber-950 font-black truncate block">{dailySolution.userNakshatraHi}</span>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-1.5 text-center">
                  <span className="text-stone-500 block text-[10px]">नवतारा चक्र</span>
                  <span className="text-emerald-950 font-black truncate block">{dailySolution.navataraNameHi || 'शुभ तारा'}</span>
                </div>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-1.5 text-center">
                  <span className="text-stone-500 block text-[10px]">मूलांक व भाग्यांक</span>
                  <span className="text-purple-950 font-black">मू {dailySolution.moolank} • भा {dailySolution.bhagyank}</span>
                </div>
              </div>
            )}

            <p className="text-stone-700 font-medium leading-relaxed bg-amber-50/60 p-2.5 rounded-xl border border-amber-100">
              {dailySolution.forecastSummaryHi}
            </p>

            {hasUserDetailsForKundali && dailySolution.navataraGuidanceHi && (
              <div className="p-2 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 text-[11px] text-emerald-950 font-medium">
                <strong className="text-emerald-900 block font-bold mb-0.5">🧭 नवतारा शास्त्रीय संकेत ({dailySolution.navataraMeaningHi}):</strong>
                <span>{dailySolution.navataraGuidanceHi}</span>
              </div>
            )}

            <div className="pt-0.5">
              <div className="p-2.5 rounded-xl bg-blue-50/80 border border-blue-200">
                <strong className="text-blue-900 block font-bold text-xs mb-0.5">🧘 स्वास्थ्य व मन की शांति:</strong>
                <span className="text-stone-700 font-medium text-xs leading-relaxed">{dailySolution.healthPeaceSummaryHi}</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: WHAT TO DO (सफलता सूत्र) */}
        {activeDailyTab === 'whatToDo' && (
          <div className="bg-emerald-50/80 border border-emerald-300 rounded-2xl p-3 space-y-2 text-xs shadow-2xs animate-fadeIn relative z-10">
            <div className="flex items-center justify-between">
              <strong className="text-emerald-950 font-black text-xs flex items-center gap-1">
                <span>✅</span>
                <span>आज क्या करें</span>
              </strong>
              <span className="text-xs font-black px-2 py-0.5 rounded-full bg-emerald-700 text-white">
                सफलता सूत्र
              </span>
            </div>
            <div className="space-y-1.5">
              {dailySolution.whatToDo.map((item, idx) => (
                <div key={idx} className="bg-white p-2 rounded-xl border border-emerald-200 flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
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
                <span>आज क्या न करें</span>
              </strong>
              <span className="text-xs font-black px-2 py-0.5 rounded-full bg-red-600 text-white">
                वर्जित कार्य
              </span>
            </div>
            <div className="space-y-1.5">
              {dailySolution.whatToAvoid.map((item, idx) => (
                <div key={idx} className="bg-white p-2 rounded-xl border border-red-200 space-y-0.5">
                  <strong className="text-red-900 block font-bold text-[11px]">❌ {idx + 1}. {item.title}</strong>
                  <p className="text-xs text-stone-600 font-medium">⚠️ <strong>कारण:</strong> {item.reason}</p>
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
                  <span>आज का पूजन: {dailySolution.todaysPuja.deityNameHi}</span>
                </strong>
                {hasUserDetailsForKundali ? (
                  <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-orange-600 text-white">
                    {dailySolution.userRashiHi.split('(')[0].trim()} राशि इष्ट पूजन
                  </span>
                ) : (
                  <span className="text-xs font-black px-2 py-0.5 rounded-full bg-orange-600 text-white">
                    नित्य पूजन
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
                  <span className="text-xs font-black text-orange-800 uppercase block tracking-wider">पावन नित्य आराध्य</span>
                  <h4 className="text-xs sm:text-sm font-black text-orange-950 truncate">
                    {dailySolution.todaysPuja.deityTitleHi}
                  </h4>
                  <p className="text-xs text-stone-600 font-medium">
                    {dailySolution.weekdayNameHi} का पावन पूजन एवं दीप आराधना
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-xs">
                <div className="bg-white p-2 rounded-xl border border-orange-200">
                  <strong className="text-orange-900 block font-bold">🪔 दीपक नियम:</strong>
                  <span className="text-stone-700">{dailySolution.todaysPuja.diyaType}</span>
                </div>
                <div className="bg-white p-2 rounded-xl border border-orange-200">
                  <strong className="text-orange-900 block font-bold">🌺 प्रिय पुष्प:</strong>
                  <span className="text-stone-700">{dailySolution.todaysPuja.flowerOffering}</span>
                </div>
                <div className="bg-white p-2 rounded-xl border border-orange-200">
                  <strong className="text-orange-900 block font-bold">🍯 नैवेद्य (भोग):</strong>
                  <span className="text-stone-700">{dailySolution.todaysPuja.bhogOffering}</span>
                </div>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-orange-200 text-[11px] text-stone-800 leading-relaxed font-medium">
                <strong className="text-orange-950 block mb-0.5 font-bold">📜 1 मिनट सरल पूजा विधि:</strong>
                <p>{dailySolution.todaysPuja.procedure}</p>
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
                <span>आज का मंत्र: {dailySolution.todaysMantra.titleHi}</span>
              </strong>
              {hasUserDetailsForKundali ? (
                <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-amber-700 text-white">
                  {dailySolution.userRashiHi.split('(')[0].trim()} राशि बीज मंत्र
                </span>
              ) : (
                <span className="text-xs font-black px-2 py-0.5 rounded-full bg-amber-700 text-white">
                  {dailySolution.todaysMantra.countRecommendation}
                </span>
              )}
            </div>
            <div className="p-3 bg-white border border-amber-300 rounded-xl text-center space-y-1">
              <span className="text-xs text-amber-800 font-bold block uppercase tracking-wider">सिद्ध दैनिक मंत्र</span>
              <p className="text-sm sm:text-base font-black text-amber-950 font-serif leading-snug">
                {dailySolution.todaysMantra.textHi}
              </p>
              <p className="text-xs text-emerald-800 font-bold pt-1">
                🌿 लाभ: {dailySolution.todaysMantra.benefitsHi}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleStartJaapDirect(dailySolution.todaysMantra.audioJaapName, dailySolution.todaysMantra.audioJaapText)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white font-black text-xs shadow-md hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>📿</span>
              <span>माला जप आरंभ करें ➔</span>
            </button>
          </div>
        )}

        {/* TAB 6: SACRED YANTRA & KAVACH DARSHAN */}
        {activeDailyTab === 'yantra' && (
          <div className="bg-purple-50/80 border border-purple-300 rounded-2xl p-3 space-y-2.5 text-xs shadow-2xs animate-fadeIn relative z-10">
            <div className="flex items-center justify-between flex-wrap gap-1">
              <strong className="text-purple-950 font-black text-xs flex items-center gap-1">
                <span>🔯</span>
                <span>आज का यन्त्र: {dailySolution.todaysYantraKavach.nameHi}</span>
              </strong>
              {hasUserDetailsForKundali ? (
                <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-purple-700 text-white">
                  {dailySolution.userRashiHi.split('(')[0].trim()} राशि यन्त्र
                </span>
              ) : (
                <span className="text-xs font-black px-2 py-0.5 rounded-full bg-purple-700 text-white">
                  1 मिनट दर्शन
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
                  👁️ 1 मिनट यन्त्र दर्शन ध्यान:
                </strong>
                <p className="text-xs text-stone-700 leading-relaxed font-medium">
                  {dailySolution.todaysYantraKavach.darshanVidhi}
                </p>
                <p className="text-xs text-purple-900 font-bold">
                  ✍️ कागज पर निर्माण: {dailySolution.todaysYantraKavach.paperDrawingVidhi}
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
                <span>31 सिद्ध यन्त्र देखें ➔</span>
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
                <span>हस्त अंक व स्विच कोड</span>
              </strong>
              <span className="text-xs font-black px-2 py-0.5 rounded-full bg-rose-600 text-white">
                चमत्कारी आकर्षण
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
              <div className="bg-white p-2 rounded-xl border border-rose-200">
                <span className="text-stone-500 font-bold block text-xs">✋ निर्धारित हाथ:</span>
                <span className="font-black text-stone-900">{dailySolution.magicPalmRemedy.targetHand}</span>
              </div>
              <div className="bg-white p-2 rounded-xl border border-rose-200">
                <span className="text-stone-500 font-bold block text-xs">🎨 निर्धारित पेन का रंग:</span>
                <div className="flex items-center gap-1.5 font-black text-rose-950">
                  <span
                    className="w-3 h-3 rounded-full border border-stone-400 shrink-0"
                    style={{ backgroundColor: dailySolution.magicPalmRemedy.penColorHex }}
                  />
                  <span>{dailySolution.magicPalmRemedy.penColor}</span>
                </div>
              </div>
              <div className="bg-white p-2 rounded-xl border border-rose-200">
                <span className="text-stone-500 font-bold block text-xs">✨ क्या लिखना है:</span>
                <span className="font-black text-rose-900 text-xs">{dailySolution.magicPalmRemedy.codeOrWord}</span>
              </div>
            </div>

            <div className="bg-white p-2.5 rounded-xl border border-rose-200 text-[11px] text-stone-800 leading-relaxed font-medium space-y-1">
              <strong className="text-rose-950 block font-bold">📋 सरल प्रयोग विधि:</strong>
              <p>{dailySolution.magicPalmRemedy.procedure}</p>
              <div className="p-1.5 rounded-lg bg-rose-50 text-rose-900 font-bold text-xs">
                🌟 चमत्कारी प्रभाव: {dailySolution.magicPalmRemedy.magicalEffect}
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
            className="w-full py-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-black text-xs shadow-sm hover:brightness-105 active:scale-98 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>{isRashifalExpanded ? (isHi ? 'कम देखें ▲' : 'View Less ▲') : (isHi ? 'और देखें (विस्तृत राशिफल व उपाय) ▼' : 'View More ▼')}</span>
          </button>
        </div>

        {/* BOTTOM QUICK CALL-TO-ACTION FOR COMPLETE KUNDALI */}
        <div className="flex items-center justify-between gap-2 text-xs text-amber-900 pt-1 border-t border-amber-200/80 relative z-10">
          <span className="font-medium text-[11px] min-w-0">
            {hasUserDetailsForKundali
              ? `${userProfile.name}, आज का दान व सेवा संकल्प: ${dailySolution.dailyDaanSevaHi}`
              : 'जन्म कुण्डली व सम्पूर्ण महा-फलादेश देखने हेतु क्लिक करें।'}
          </span>
          <button
            type="button"
            onClick={onOpenKundali}
            className="font-black text-amber-800 hover:text-amber-950 shrink-0 ml-2 cursor-pointer flex items-center gap-0.5"
          >
            <span>कुण्डली देखें</span>
            <span>➔</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 🛕 3. GRAND HERO PORTALS: CHAR DHAM LIVE DARSHAN & 108 MALA */}
      {/* ======================================================== */}
      <div className="space-y-2.5 pt-1">
        {/* Char Dham & 24x7 Live Mandir Darshan with Real Wallpaper Imagery */}
        <button
          type="button"
          onClick={onOpenMandirDarshan}
          className="w-full bg-gradient-to-r from-[#0C2444] via-[#1E3A8A] to-[#0C2444] text-white border-2 border-cyan-400 p-2.5 sm:p-3 rounded-2xl shadow-xl flex items-center justify-between ring-1 ring-cyan-400/40 active:scale-[0.98] transition-all cursor-pointer group relative overflow-hidden"
        >
          <div className="flex items-center gap-3 min-w-0 relative z-10">
            <div
              className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-cyan-300/80 shadow-md shrink-0 bg-stone-900 flex items-center justify-center"
              style={{ width: '56px', height: '56px', minWidth: '56px', maxWidth: '56px' }}
            >
              <img
                src="/images/wallpapers/kedarnath_dham_hd.jpg"
                alt="Char Dham Live Mandir Darshan"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
            <div className="text-left min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black uppercase px-2 py-0.2 rounded-full bg-cyan-400 text-stone-950 shadow-xs">
                  {isHi ? 'तीर्थ दर्शन' : 'Darshan'}
                </span>
              </div>
              <span className="text-xs sm:text-sm font-black text-white tracking-wide block truncate mt-0.5">
                {isHi ? 'चार धाम, १२ ज्योतिर्लिंग व शक्तिपीठ' : 'Char Dham & 12 Jyotirlingas'}
              </span>
              <span className="text-xs font-bold text-cyan-200/90 truncate block">
                {isHi ? 'लाइव मन्दिर व गर्भगृह विग्रह दर्शन' : 'Live Mandir & Vigraha Darshan'}
              </span>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-300 via-teal-300 to-cyan-400 text-stone-950 font-black text-xs shadow-md group-hover:translate-x-1 transition-transform shrink-0 relative z-10">
            {isHi ? 'दर्शन करें ❯' : 'Darshan ❯'}
          </span>
        </button>

        {/* 108 Mala Jaap Sanctuary */}
        <button
          type="button"
          onClick={onOpenJap}
          className="w-full bg-gradient-to-r from-[#7A160A] via-[#B83814] to-[#7A160A] text-white border-2 border-amber-400 p-3 sm:p-3.5 rounded-3xl shadow-xl flex items-center justify-between ring-2 ring-amber-400/40 active:scale-[0.98] transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-12 h-12 rounded-2xl bg-white/20 border border-white/30 text-2xl flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform shrink-0">
              🌸
            </span>
            <div className="text-left min-w-0">
              <span className="text-sm sm:text-base font-black text-white tracking-wide block truncate">
                {isHi ? '१०८ मनका माला जाप' : '108 Mala Jaap'}
              </span>
              <span className="text-[11px] font-bold text-amber-200/90 truncate block">
                {isHi ? 'डिजिटल माला काउंटर व मंत्र साधना' : 'Bead Counter & Chanting'}
              </span>
            </div>
          </div>
          <span className="px-3.5 py-1.5 rounded-2xl bg-gradient-to-r from-yellow-300 via-amber-400 to-amber-500 text-stone-950 font-black text-xs shadow-md group-hover:translate-x-1 transition-transform shrink-0">
            {isHi ? 'जाप करें ❯' : 'Chant Now ❯'}
          </span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* ======================================================== */}
      
      {/* ======================================================== */}
      {/* 🔱 ALL SANATAN FEATURE TILES (RESTORED CLEAN 2-COL GRID) */}
      {/* ======================================================== */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-black uppercase tracking-wider text-amber-950 flex items-center gap-1">
            <span>🔱</span>
            <span>{isHi ? 'सनातन ज्ञान व साधना संग्रह' : 'Sacred Portals'}</span>
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowMudraModal(true)}
              className="text-[11px] font-black text-purple-950 bg-gradient-to-r from-purple-100 to-amber-100 hover:brightness-105 active:scale-95 px-2.5 py-0.5 rounded-full border border-purple-300 shadow-2xs flex items-center gap-1 cursor-pointer"
            >
              <span>🖐️</span>
              <span>{isHi ? 'मुद्रा व चक्र ज्ञान' : 'Mudras & Chakras'}</span>
            </button>
            <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-300">
              {sanatanTiles.length} अनुभाग
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {sanatanTiles.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={p.onClick}
              className={`bg-gradient-to-br ${p.gradient} text-white rounded-3xl p-3 sm:p-3.5 shadow-md hover:shadow-xl active:scale-[0.97] transition-all text-left border-2 ${p.border} flex flex-col justify-between group cursor-pointer min-h-[118px]`}
            >
              <div className="flex items-center justify-between w-full mb-1.5">
                <span className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 text-xl flex items-center justify-center shadow-2xs group-hover:scale-110 transition-transform">
                  {p.icon}
                </span>
                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${p.badgeBg} shadow-xs whitespace-nowrap leading-normal`}>
                  {p.badge}
                </span>
              </div>
              <div>
                <h4 className={`text-xs sm:text-sm font-black ${p.textAccent} line-clamp-1 leading-snug py-0.5`}>
                  {p.title}
                </h4>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 🪔 5. SANATAN SEVA, RATING, SHARE & FEEDBACK HUB */}
      {/* ======================================================== */}
      {onOpenSeva && (
        <div className="p-3.5 sm:p-4 rounded-3xl bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-amber-600/15 border-2 border-amber-300 shadow-sm space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">🪔</span>
              <div>
                <h3 className="text-xs sm:text-sm font-black text-amber-950">
                  {isHi ? 'धर्म सेवा एवं सहयोग' : 'Sanatan Seva & Community'}
                </h3>
                <p className="text-xs text-amber-900/80">
                  {isHi ? 'दान, 5-स्टार रेटिंग, शेयर व सुझाव' : 'Donation, Rating, Share & Feedback'}
                </p>
              </div>
            </div>
            <span className="text-xs font-black text-amber-900 bg-amber-200/90 px-2 py-0.5 rounded-full border border-amber-300">
              पुण्य कर्म
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => onOpenSeva('donation')}
              className="p-2 rounded-2xl bg-white border border-amber-300 hover:bg-amber-50 active:scale-95 transition-all flex flex-col items-center gap-1 shadow-2xs cursor-pointer"
            >
              <span className="text-xl">🪔</span>
              <span className="text-xs font-black text-orange-950">दान</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenSeva('rating')}
              className="p-2 rounded-2xl bg-white border border-amber-300 hover:bg-amber-50 active:scale-95 transition-all flex flex-col items-center gap-1 shadow-2xs cursor-pointer"
            >
              <span className="text-xl">⭐</span>
              <span className="text-xs font-black text-orange-950">रेटिंग</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenSeva('share')}
              className="p-2 rounded-2xl bg-white border border-amber-300 hover:bg-amber-50 active:scale-95 transition-all flex flex-col items-center gap-1 shadow-2xs cursor-pointer"
            >
              <span className="text-xl">📲</span>
              <span className="text-xs font-black text-orange-950">शेयर</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenSeva('feedback')}
              className="p-2 rounded-2xl bg-white border border-amber-300 hover:bg-amber-50 active:scale-95 transition-all flex flex-col items-center gap-1 shadow-2xs cursor-pointer"
            >
              <span className="text-xl">💌</span>
              <span className="text-xs font-black text-orange-950">सुझाव</span>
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

      {/* 7. HASTA MUDRA, ASANA & CHAKRA MODAL */}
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
