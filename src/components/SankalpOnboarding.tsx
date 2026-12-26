import React, { useState } from 'react';
import { UserProfile, LanguageCode, AppLanguageId } from '../types';
import { useAppLanguage } from '../contexts/LanguageContext';
import { APP_LANGUAGES_META } from '../utils/indicScriptEngine';
import {
  User,
  Calendar,
  Clock,
  MapPin,
  Phone,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  X
} from 'lucide-react';

export type VerificationRedirectTarget = 'kundali' | 'ank_gyan' | 'jaap' | 'mantra' | 'aaj_ka_din' | null;

interface SankalpOnboardingProps {
  onSaveProfile: (profile: UserProfile) => void;
  initialProfile?: UserProfile;
  isEditing?: boolean;
  onClose?: () => void;
  redirectReason?: VerificationRedirectTarget;
}

const LANGUAGES = APP_LANGUAGES_META;

export const SankalpOnboarding: React.FC<SankalpOnboardingProps> = ({
  onSaveProfile,
  initialProfile,
  isEditing = false,
  onClose,
  redirectReason = null
}) => {
  // Step 0: Language Selection, Step 1: Name, DOB, Time, Location, Phone
  const [currentStep, setCurrentStep] = useState<number>(isEditing || Boolean(redirectReason) ? 1 : 0);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Language State
  const [selectedLangId, setSelectedLangId] = useState<AppLanguageId>(() => {
    if (initialProfile?.preferredLanguage) return initialProfile.preferredLanguage;
    return initialProfile?.language === 'en' ? 'en' : 'hi';
  });
  const [language, setLanguage] = useState<LanguageCode>(initialProfile?.language || 'hi');

  // Details State
  const [name, setName] = useState(
    initialProfile?.name && initialProfile.name !== 'साधक' && initialProfile.name !== 'Devotee'
      ? initialProfile.name
      : ''
  );
  const [dob, setDob] = useState(
    initialProfile?.dob && initialProfile.dob !== '1995-01-01' ? initialProfile.dob : ''
  );
  const [birthTime, setBirthTime] = useState(
    initialProfile?.birthTime && initialProfile.birthTime !== '06:00' ? initialProfile.birthTime : ''
  );
  const [birthPlace, setBirthPlace] = useState(initialProfile?.birthPlace || initialProfile?.address || '');
  const [showPlaceSuggestions, setShowPlaceSuggestions] = useState(false);
  const [placeSuggestions, setPlaceSuggestions] = useState<string[]>([]);
  const [isSearchingPlace, setIsSearchingPlace] = useState(false);

  React.useEffect(() => {
    const q = birthPlace.trim();
    if (q.length < 2) {
      setPlaceSuggestions([]);
      setIsSearchingPlace(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearchingPlace(true);
      try {
        const res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=10&language=en&format=json`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error('Geocoding failed');
        const data = await res.json();
        const results: string[] = (data.results || []).map((item: any) => {
          const parts = [item.name, item.admin1, item.country].filter(Boolean);
          return parts.join(', ');
        });
        setPlaceSuggestions(Array.from(new Set(results)));
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          setPlaceSuggestions([]);
        }
      } finally {
        setIsSearchingPlace(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [birthPlace]);
  const [phone, setPhone] = useState(initialProfile?.phone || '');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>(
    initialProfile?.gender || 'male'
  );
  const [gotra, setGotra] = useState<string>(initialProfile?.gotra || '');
  const [kulDevta, setKulDevta] = useState<string>(initialProfile?.kulDevta || '');
  const [ishtDevta, setIshtDevta] = useState<any>(initialProfile?.ishtDevta || 'shiva');
  const [fieldErrors, setFieldErrors] = useState<{ name?: boolean; phone?: boolean; dob?: boolean }>({});

  const { onSelectLanguage: applyGlobalLanguage } = useAppLanguage();
  const handleSelectLanguage = (langOpt: (typeof LANGUAGES)[number]) => {
    setSelectedLangId(langOpt.id);
    setLanguage(langOpt.code);
    applyGlobalLanguage(langOpt.id);
  };

  const handleSaveAndContinue = () => {
    setErrorMessage('');
    const errors: { name?: boolean; phone?: boolean; dob?: boolean } = {};

    if (!name.trim()) {
      errors.name = true;
    }

    const cleanPhone = phone.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 10) {
      errors.phone = true;
    }

    if (!dob.trim()) {
      errors.dob = true;
    }

    setFieldErrors(errors);

    if (errors.name || errors.phone || errors.dob) {
      setErrorMessage(
        language === 'hi'
          ? 'कृपया लाल रंग में हाइलाइट किए गए बॉक्स भरें।'
          : 'Please fill highlighted fields in red.'
      );
      return;
    }

    const updatedProfile: UserProfile = {
      name: name.trim(),
      dob: dob.trim(),
      birthTime: birthTime.trim() || '06:00',
      birthPlace: birthPlace.trim(),
      address: birthPlace.trim(),
      phone: phone.trim(),
      gender: gender,
      gotra: gotra.trim(),
      kulDevta: kulDevta.trim(),
      ishtDevta: ishtDevta,
      isProfileSet: true,
      language: language,
      preferredLanguage: selectedLangId,
      totalMalasCompletedAllTime: initialProfile?.totalMalasCompletedAllTime || 0,
      totalBeadsAllTime: initialProfile?.totalBeadsAllTime || 0,
      dailyStreak: initialProfile?.dailyStreak || 0,
      lastJaapDate: initialProfile?.lastJaapDate
    };
    onSaveProfile(updatedProfile);
  };

  const handleSkip = () => {
    const defaultProfile: UserProfile = {
      name: name.trim(),
      dob: dob.trim(),
      birthTime: birthTime.trim(),
      birthPlace: birthPlace.trim(),
      address: birthPlace.trim(),
      phone: phone.trim(),
      gender: gender,
      gotra: gotra.trim(),
      kulDevta: kulDevta.trim(),
      ishtDevta: ishtDevta,
      isProfileSet: Boolean(name.trim()),
      language: language,
      preferredLanguage: selectedLangId,
      totalMalasCompletedAllTime: initialProfile?.totalMalasCompletedAllTime || 0,
      totalBeadsAllTime: initialProfile?.totalBeadsAllTime || 0,
      dailyStreak: initialProfile?.dailyStreak || 0,
      lastJaapDate: initialProfile?.lastJaapDate
    };
    onSaveProfile(defaultProfile);
  };

  // Lock background scroll and support Escape key when editing/closing is allowed
  React.useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isEditing && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isEditing, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-fullscreen-overlay="true"
      aria-label={currentStep === 0 ? (language === 'hi' ? 'भाषा चुनें' : 'Choose Language') : (language === 'hi' ? 'साधक विवरण' : 'Profile Details')}
      className="fixed inset-0 z-[10050] overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 pt-[max(0.75rem,env(safe-area-inset-top,0px))] pb-[max(1.25rem,env(safe-area-inset-bottom,0px))] select-none animate-fadeIn"
    >
      <div className="bg-white w-full max-w-md max-h-[92dvh] rounded-3xl shadow-2xl border border-orange-200 overflow-hidden flex flex-col p-4 sm:p-6">
        {/* ================= PAGE 1: LANGUAGE SELECTION ================= */}
        {currentStep === 0 && (
          <div className="flex flex-col min-h-0 flex-1 overflow-hidden">
            {/* Top Satvik Logo & Header */}
            <div className="text-center mb-2.5 flex flex-col items-center shrink-0">
              <div className="relative mb-1.5">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-3 rounded-full bg-[radial-gradient(circle,rgba(254,240,138,0.9)_0%,rgba(245,158,11,0.45)_45%,transparent_72%)] blur-sm"
                />
                <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl p-[1.5px] bg-gradient-to-tr from-yellow-100 via-amber-400 to-orange-500 shadow-[0_0_22px_rgba(251,191,36,0.8)]">
                  <img
                    src="/logo.png?v=6"
                    alt="Aastha Logo"
                    className="w-full h-full object-contain rounded-[14px]"
                  />
                </div>
              </div>
              <h1 className="text-base sm:text-xl font-black text-gray-900 tracking-tight">
                {language === 'hi' ? 'भाषा चुनें' : 'Choose Language'}
              </h1>
              <p className="text-xs text-amber-800 font-bold mt-0.5">
                {language === 'hi' ? 'आस्था : पूजा जाप' : 'Aastha : Puja Jaap'}
              </p>
            </div>

            {/* Language Options Grid — freely scrollable on all mobile viewports */}
            <div data-no-translit="true" className="grid grid-cols-2 gap-2 flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1 pb-2 scrollbar-thin">
              {LANGUAGES.map((item) => {
                const isSelected = selectedLangId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectLanguage(item)}
                    className={`p-3 rounded-2xl border-2 text-left transition-all flex items-center justify-between active:scale-95 ${
                      isSelected
                        ? 'border-orange-600 bg-orange-50/90 shadow-sm ring-1 ring-orange-500'
                        : 'border-gray-200 bg-white hover:border-orange-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-300 via-amber-100 to-yellow-300 border-2 border-amber-400/90 flex items-center justify-center text-lg shrink-0 shadow-xs font-black drop-shadow-xs">
                        {item.flag}
                      </span>
                      <div className="min-w-0">
                        <span className="font-black text-sm text-gray-900 block truncate">
                          {item.nativeName}
                        </span>
                        <span className="text-[11px] font-semibold text-gray-500 block truncate">
                          {item.englishName}
                        </span>
                      </div>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Bottom Next Button - Always pinned and visible */}
            <div className="pt-3 mt-2 border-t border-gray-100 shrink-0 bg-white">
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.setItem('divya_jaap_language_chosen', 'true');
                  } catch {
                    // ignore
                  }
                  setCurrentStep(1);
                }}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-black text-sm shadow-md hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-1.5"
              >
                <span>{language === 'hi' ? 'आगे बढ़ें' : 'Next'}</span>
                <ChevronRight className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </div>
        )}

        {/* ================= PAGE 2: USER DETAILS + SKIP ================= */}
        {currentStep === 1 && (
          <div className="flex flex-col">
            {/* Top Navigation & Skip Button */}
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-gray-100">
              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep(0)}
                  className="p-1 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-all flex items-center gap-0.5 text-xs font-bold"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{language === 'hi' ? 'भाषा' : 'Language'}</span>
                </button>
              ) : (
                <div />
              )}

              <h2 className="text-base font-black text-gray-900">
                {language === 'hi' ? 'विवरण' : 'Details'}
              </h2>

              {isEditing && onClose ? (
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSkip}
                  className="text-xs font-black text-orange-600 hover:text-orange-700 bg-orange-50 px-3 py-1 rounded-xl active:scale-95 transition-all"
                >
                  {language === 'hi' ? 'छोड़ें' : 'Skip'}
                </button>
              )}
            </div>

            {/* Feature Verification Notice Banner */}
            {redirectReason && (
              <div className="mb-3 p-3 bg-amber-50 border border-amber-300 rounded-2xl flex items-center gap-2.5 shadow-2xs">
                <span className="text-2xl shrink-0">
                  {redirectReason === 'kundali' ? '🪐' : redirectReason === 'ank_gyan' ? '🔢' : redirectReason === 'jaap' ? '🌸' : redirectReason === 'aaj_ka_din' ? '🌅' : '📿'}
                </span>
                <div className="min-w-0">
                  <h3 className="text-xs font-black text-amber-950">
                    {redirectReason === 'kundali' && (language === 'hi' ? 'कुण्डली दर्शन हेतु जन्म विवरण आवश्यक है' : 'Birth details required for Kundali')}
                    {redirectReason === 'ank_gyan' && (language === 'hi' ? 'अंक ज्ञान विश्लेषण हेतु विवरण आवश्यक है' : 'Details required for Anka Gyan')}
                    {redirectReason === 'jaap' && (language === 'hi' ? 'मंत्र जाप संकल्प हेतु आपका विवरण आवश्यक है' : 'Details required for Mantra Jaap')}
                    {redirectReason === 'mantra' && (language === 'hi' ? 'मंत्र चयन व साधना हेतु विवरण आवश्यक है' : 'Details required for Mantra Selection')}
                    {redirectReason === 'aaj_ka_din' && (language === 'hi' ? 'आज का दिन व्यक्तिगत फलादेश हेतु विवरण आवश्यक है' : 'Birth details required for Today\'s Outlook')}
                  </h3>
                  <p className="text-xs text-amber-800 leading-tight mt-0.5">
                    {language === 'hi'
                      ? 'सनातन शास्त्रानुसार वास्तविक जन्म तिथि व नाम से ही पंचांग, शुभ अंक व ग्रह फलादेश सत्य सिद्ध होते हैं।'
                      : 'According to Shastras, genuine personalized astrological outlook requires authentic details.'}
                  </p>
                </div>
              </div>
            )}

            {/* Error Message if Validation Fails */}
            {errorMessage && (
              <div className="mb-3 p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-bold flex items-center gap-2 animate-shake">
                <span>⚠️</span>
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Form Fields */}
            <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1 scrollbar-thin">
              {/* 1. Name */}
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1 block">
                  {language === 'hi' ? 'शुभ नाम' : 'Full Name'}
                </label>
                <div className="relative">
                  <User className={`w-4 h-4 stroke-[2.75] absolute left-3 top-3 ${fieldErrors.name ? 'text-red-500' : 'text-amber-500'}`} />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: false }));
                    }}
                    placeholder={language === 'hi' ? 'आपका नाम दर्ज करें' : 'Enter your name'}
                    className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-sm font-semibold transition-all focus:outline-none ${
                      fieldErrors.name
                        ? 'border-red-500 ring-2 ring-red-400 bg-red-50/70 text-red-950 placeholder-red-400'
                        : 'border-gray-200 text-gray-900 bg-gray-50/50 focus:border-orange-500 focus:ring-1 focus:ring-orange-500'
                    }`}
                  />
                </div>
              </div>

              {/* 2. Mobile Number */}
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1 block">
                  {language === 'hi' ? 'मोबाइल नंबर' : 'Mobile Number'}
                </label>
                <div className="relative">
                  <Phone className={`w-4 h-4 stroke-[2.75] absolute left-3 top-3 ${fieldErrors.phone ? 'text-red-500' : 'text-amber-500'}`} />
                  <input
                    type="tel"
                    maxLength={15}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (fieldErrors.phone) setFieldErrors((prev) => ({ ...prev, phone: false }));
                    }}
                    placeholder={language === 'hi' ? '10 अंकों का मोबाइल नंबर' : '10-digit mobile number'}
                    className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-sm font-semibold transition-all focus:outline-none ${
                      fieldErrors.phone
                        ? 'border-red-500 ring-2 ring-red-400 bg-red-50/70 text-red-950 placeholder-red-400'
                        : 'border-gray-200 text-gray-900 bg-gray-50/50 focus:border-orange-500 focus:ring-1 focus:ring-orange-500'
                    }`}
                  />
                </div>
              </div>

              {/* 3. DOB & Birth Time (Stacked on mobile so Year & AM/PM are 100% visible) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="min-w-0">
                  <label className="text-xs font-bold text-gray-700 mb-1 block">
                    {language === 'hi' ? 'जन्म तिथि (वैकल्पिक नहीं — कुण्डली हेतु)' : 'Date of Birth'}
                  </label>
                  <div className="relative">
                    <Calendar className={`w-4 h-4 stroke-[2.75] absolute left-3 top-3 pointer-events-none ${fieldErrors.dob ? 'text-red-500' : 'text-amber-500'}`} />
                    <input
                      type="date"
                      value={dob}
                      onChange={(e) => {
                        setDob(e.target.value);
                        if (fieldErrors.dob) setFieldErrors((prev) => ({ ...prev, dob: false }));
                      }}
                      className={`w-full min-w-0 pl-9 pr-3 py-2.5 rounded-xl border text-sm font-semibold transition-all focus:outline-none ${
                        fieldErrors.dob
                          ? 'border-red-500 ring-2 ring-red-400 bg-red-50/70 text-red-950'
                          : 'border-gray-300 text-gray-900 bg-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500'
                      }`}
                    />
                  </div>
                </div>

                <div className="min-w-0">
                  <label className="text-xs font-bold text-gray-700 mb-1 block">
                    {language === 'hi' ? 'जन्म समय (AM / PM)' : 'Birth Time (AM / PM)'}
                  </label>
                  <div className="relative">
                    <Clock className="w-4 h-4 text-amber-500 stroke-[2.75] absolute left-3 top-3 pointer-events-none" />
                    <input
                      type="time"
                      value={birthTime}
                      onChange={(e) => setBirthTime(e.target.value)}
                      className="w-full min-w-0 pl-9 pr-3 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-gray-900 bg-white focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                    />
                  </div>
                </div>
              </div>

              {/* 4. Gender (लिंग) */}
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1 block">
                  {language === 'hi' ? 'लिंग:' : 'Gender:'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'male', labelHi: 'पुरुष', labelEn: 'Male', icon: '🚹' },
                    { id: 'female', labelHi: 'स्त्री', labelEn: 'Female', icon: '🚺' },
                    { id: 'other', labelHi: 'अन्य', labelEn: 'Other', icon: '🕉️' }
                  ].map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGender(g.id as any)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        gender === g.id
                          ? 'bg-orange-600 text-white shadow-xs ring-1 ring-orange-500'
                          : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                      }`}
                    >
                      <span>{g.icon}</span>
                      <span>{language === 'hi' ? g.labelHi : g.labelEn}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. Gotra (गोत्र) */}
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1 block">
                  {language === 'hi' ? 'गोत्र:' : 'Gotra:'}
                </label>
                <input
                  type="text"
                  value={gotra}
                  onChange={(e) => setGotra(e.target.value)}
                  placeholder={language === 'hi' ? 'उदा. भारद्वाज, कश्यप, वशिष्ठ या अज्ञात' : 'e.g. Kashyap, Bhardwaj or Unknown'}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-900 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 bg-gray-50/50"
                />
              </div>

              {/* 6. Kul Devta (कुलदेवता / कुलदेवी) */}
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1 block">
                  {language === 'hi' ? 'कुलदेवता / कुलदेवी:' : 'Family Deity:'}
                </label>
                <input
                  type="text"
                  value={kulDevta}
                  onChange={(e) => setKulDevta(e.target.value)}
                  placeholder={language === 'hi' ? 'अपने कुलदेवता अथवा कुलदेवी का नाम' : 'Enter family deity name'}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-900 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 bg-gray-50/50"
                />
              </div>

              {/* 7. Isht Devta (इष्ट देवता / देवी) */}
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1 block">
                  {language === 'hi' ? 'इष्ट देवता / देवी:' : 'Chosen Deity:'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {[
                    { id: 'shiva', nameHi: 'श्री शिव जी', nameEn: 'Lord Shiva', icon: '🔱' },
                    { id: 'hanuman', nameHi: 'श्री हनुमान जी', nameEn: 'Lord Hanuman', icon: '🚩' },
                    { id: 'krishna', nameHi: 'श्री कृष्ण जी', nameEn: 'Lord Krishna', icon: '🦚' },
                    { id: 'ram', nameHi: 'श्री राम जी', nameEn: 'Lord Rama', icon: '🏹' },
                    { id: 'durga_kali', nameHi: 'श्री दुर्गा जी', nameEn: 'Goddess Durga', icon: '🌺' },
                    { id: 'ganesha', nameHi: 'श्री गणेश जी', nameEn: 'Lord Ganesha', icon: '🐘' },
                    { id: 'vishnu', nameHi: 'श्री विष्णु जी', nameEn: 'Lord Vishnu', icon: '🐚' },
                    { id: 'lakshmi_kuber', nameHi: 'श्री महालक्ष्मी जी', nameEn: 'Goddess Mahalakshmi', icon: '🌸' },
                    { id: 'saraswati', nameHi: 'श्री सरस्वती जी', nameEn: 'Goddess Saraswati', icon: '🪕' },
                    { id: 'baglamukhi', nameHi: 'श्री बगलामुखी माता जी', nameEn: 'Goddess Baglamukhi', icon: '⚔️' },
                    { id: 'bhairav', nameHi: 'श्री काल भैरव जी', nameEn: 'Lord Kaal Bhairav', icon: '🕉️' }
                  ].map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setIshtDevta(d.id as any)}
                      className={`p-1.5 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                        ishtDevta === d.id
                          ? 'bg-orange-600 text-white shadow-xs'
                          : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                      }`}
                    >
                      <span>{d.icon}</span>
                      <span className="truncate">{language === 'hi' ? d.nameHi : d.nameEn}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 8. Location (City / Place) */}
              <div className="relative">
                <label className="text-xs font-bold text-gray-700 mb-1 block">
                  {language === 'hi' ? 'जन्म स्थान / शहर' : 'City / Place'}
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-amber-500 stroke-[2.75] absolute left-3 top-3" />
                  <input
                    type="text"
                    value={birthPlace}
                    onFocus={() => setShowPlaceSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowPlaceSuggestions(false), 180)}
                    onChange={(e) => {
                      setBirthPlace(e.target.value);
                      setShowPlaceSuggestions(true);
                    }}
                    placeholder={language === 'hi' ? 'शहर या राज्य चुनें / लिखें' : 'Select or type City / State'}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-900 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 bg-gray-50/50"
                  />
                </div>
                {showPlaceSuggestions && (() => {
                  const defaultCities = [
                    'Varanasi, Uttar Pradesh, India',
                    'Ayodhya, Uttar Pradesh, India',
                    'New Delhi, Delhi, India',
                    'Mumbai, Maharashtra, India',
                    'Jaipur, Rajasthan, India',
                    'Ujjain, Madhya Pradesh, India',
                    'Haridwar, Uttarakhand, India',
                    'Prayagraj, Uttar Pradesh, India',
                    'Kolkata, West Bengal, India',
                    'Bengaluru, Karnataka, India',
                  ];
                  const q = birthPlace.trim();
                  const listToShow = q.length >= 2 ? placeSuggestions : defaultCities;

                  if (!isSearchingPlace && listToShow.length === 0) return null;

                  return (
                    <div className="absolute left-0 right-0 bottom-full mb-1 max-h-44 overflow-y-auto bg-white border border-amber-300 rounded-xl shadow-xl z-50 divide-y divide-amber-100">
                      {isSearchingPlace && (
                        <div className="px-3 py-2 text-xs font-semibold text-amber-700 flex items-center gap-2">
                          <span className="animate-spin inline-block w-3 h-3 border-2 border-amber-500 border-t-transparent rounded-full" />
                          <span>{language === 'hi' ? 'दुनिया भर में शहर खोज रहे हैं...' : 'Searching cities globally...'}</span>
                        </div>
                      )}
                      {listToShow.map((city) => (
                        <button
                          key={city}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setBirthPlace(city);
                            setShowPlaceSuggestions(false);
                          }}
                          className="w-full text-left px-3 py-2 text-xs font-semibold text-gray-800 hover:bg-amber-50 hover:text-orange-900 flex items-center gap-2 transition-colors"
                        >
                          <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <span className="truncate">{city}</span>
                        </button>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 mt-3 border-t border-gray-100 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleSaveAndContinue}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-black text-sm shadow-md hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-1.5"
              >
                <span>{language === 'hi' ? 'आगे बढ़ें' : 'Save & Continue'}</span>
                <ChevronRight className="w-4 h-4 stroke-[3]" />
              </button>

              {!isEditing && (
                <button
                  type="button"
                  onClick={handleSkip}
                  className="w-full py-2 text-center text-xs font-bold text-gray-500 hover:text-gray-800 transition-all"
                >
                  {language === 'hi' ? 'बाद में भरें' : 'Skip for now'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
