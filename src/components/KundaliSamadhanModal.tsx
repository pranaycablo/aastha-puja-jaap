import { OFFLINE_CITY_DATABASE } from '../data/offlineCityDatabase';
import { isCityInDatabase } from '../utils/kundaliEngine';
import { parseValidatedBirthDate, parseValidatedBirthTime } from '../utils/birthInputValidator';
﻿import React, { useState, useMemo } from 'react';
import { UserProfile, MantraItem, LanguageCode } from '../types';
import { generateOfflineKundali, KundaliAnalysis } from '../utils/kundaliEngine';
import { getNaamRashiFromName } from '../utils/naamRashiEngine';
import { analyzeMobileNumber } from '../utils/ankaJyotishEngine';
import {
  SAMASYA_SAMADHAN_ITEMS,
  SAMASYA_SAMADHAN_CATEGORIES,
  SamasyaSamadhanItem
} from '../data/samasyaSamadhanData';
import { PRELOADED_MANTRAS } from '../data/mantraDatabase';
import { HastRekhaSection } from './HastRekhaSection';
import { AnkaJyotishSection } from './AnkaJyotishSection';
import { VastuCompassModal } from './VastuCompassModal';
import { generateAndDownloadVedicReport } from '../utils/vedicReportPdfEngine';
import { isPlayStoreChannel } from '../config/buildChannel';
import { LocalQrCode } from './LocalQrCode';
import {
  initiateRazorpayPayment,
  hasVerifiedEntitlementToken,
  verifyEntitlementWithServer,
  RazorpayProductId
} from '../utils/razorpayService';
import { getSecureJson, setSecureJson } from '../utils/secureStorage';
import {
  getYantrasForKundali,
  SacredYantraItem
} from '../data/yantraMahakoshData';
import {
  getRecommendedGemstoneForKundali
} from '../data/ratnaScienceData';
import {
  calculateAvakahadaDetails,
  calculateSadeSatiTimeline,
  getLifeGuidanceNarrative,
  AvakahadaChakraResult,
  SadeSatiPhaseItem,
  LifeGuidanceResult
} from '../utils/reportNarrativeHelper';
import {
  X,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Search,
  Play,
  Clock,
  Compass,
  Heart,
  Flame,
  CheckCircle2,
  Calendar,
  MapPin,
  Edit3,
  Download,
  Lock,
  Unlock,
  FileText,
  QrCode,
  Copy,
  Check,
  Loader2,
  FileCheck,
  ShieldAlert,
  ExternalLink
} from 'lucide-react';

export type JyotishTabType = 'kundali' | 'hastrekha' | 'ankajyotish' | 'samadhan';

export interface KundaliReportTier {
  id: string;
  price: number;
  expectedPages: number;
  labelHi: string;
  labelEn: string;
  badgeHi: string;
  icon: string;
  descHi: string;
  highlightHi: string;
}

const KUNDALI_REPORT_TIERS: KundaliReportTier[] = [
  {
    id: 'tier1_free',
    price: 0,
    expectedPages: 2,
    labelHi: 'निःशुल्क बेसिक कुण्डली एवं ग्रह स्थिति (फ्री संस्करण)',
    labelEn: 'Basic Kundali & Planetary Positions (Free Version)',
    badgeHi: 'निःशुल्क • संक्षिप्त',
    icon: '🪐',
    descHi: 'लग्न कुण्डली चक्र, नवग्रह स्थिति तालिका, राशि, नक्षत्र, शुभ रंग, अंक, रत्न व इष्ट देव की वैदिक गणना।',
    highlightHi: '100% निःशुल्क • तुरंत डाउनलोड'
  },
  {
    id: 'tier2_51pages',
    price: 19,
    expectedPages: 51,
    labelHi: 'सम्पूर्ण वैदिक महा-कुण्डली एवं भविष्य संहिता',
    labelEn: 'Complete Vedic Kundali & Future Shastra',
    badgeHi: '₹19 • सम्पूर्ण कुण्डली',
    icon: '📜',
    descHi: 'सम्पूर्ण महाग्रंथ—अवकहड़ा चक्र, 12 भावों का गहन फलादेश, 9 ग्रह विश्लेषण, 120 वर्षीय विंशोत्तरी दशा व साढ़े साती, अंकशास्त्र, वास्तु शास्त्र, क्या करें-क्या न करें, व भविष्य रोडमैप।',
    highlightHi: '₹19 में सम्पूर्ण • सर्वाधिक लोकप्रिय'
  },
  {
    id: 'tier3_54pages',
    price: 97,
    expectedPages: 54,
    labelHi: 'सम्पूर्ण जीवन दिव्य अमृत संहिता (अल्ट्रा-प्रीमियम महा-रिपोर्ट)',
    labelEn: 'Ultra-Premium Divine Amrit Samhita',
    badgeHi: '₹97 • VIP अमृत संहिता',
    icon: '👑',
    descHi: 'सम्पूर्ण महाग्रंथ—सम्पूर्ण फलादेश के साथ षोडशवर्ग (D1-D60), अष्टकवर्ग, केपी सब-लॉर्ड्स, आगामी 5 वर्षों का मासिक रोडमैप व विस्तृत 16-दिशा वास्तु ब्लूप्रिंट।',
    highlightHi: 'अल्ट्रा प्रीमियम • सम्पूर्ण'
  }
];

interface KundaliSamadhanModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onSelectMantraAndStartJaap: (mantra: MantraItem) => void;
  onEditProfile: () => void;
  onUpdateProfile?: (profile: UserProfile) => void;
  language?: LanguageCode;
  initialTab?: JyotishTabType;
  onOpenAllYantras?: () => void;
  onOpenAllRatnas?: () => void;
}

export const KundaliSamadhanModal: React.FC<KundaliSamadhanModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onSelectMantraAndStartJaap,
  onEditProfile,
  onUpdateProfile,
  language = 'hi',
  initialTab = 'kundali',
  onOpenAllYantras,
  onOpenAllRatnas
}) => {
  const isHi = language === 'hi';
  const [activeTab, setActiveTab] = useState<JyotishTabType>(initialTab);

  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab, isOpen]);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);

  // Quick Inline Birth Details State for Immediate Free Kundali View
  const [quickName, setQuickName] = useState<string>(userProfile.name || '');
  const [quickDob, setQuickDob] = useState<string>(userProfile.dob || '');
  const [quickTime, setQuickTime] = useState<string>(userProfile.birthTime || '');
  const [quickPlace, setQuickPlace] = useState<string>(userProfile.birthPlace || '');
  const [quickGotra, setQuickGotra] = useState<string>(userProfile.gotra || '');
  const [quickErrors, setQuickErrors] = useState<{ name?: boolean; dob?: boolean; place?: boolean }>({});
  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);

  // Always scroll to top when modal opens or active tab changes
  React.useEffect(() => {
    if (isOpen) {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
      window.scrollTo(0, 0);
    }
  }, [isOpen, activeTab]);

  React.useEffect(() => {
    if (userProfile.dob) setQuickDob(userProfile.dob);
    if (userProfile.name) setQuickName(userProfile.name);
    setQuickTime(userProfile.birthTime || '');
    setQuickPlace(userProfile.birthPlace || '');
    if (userProfile.gotra) setQuickGotra(userProfile.gotra);
  }, [userProfile]);

  const handleQuickSubmitBirthDetails = () => {
    const isNameInvalid = !quickName.trim() || quickName.trim() === 'साधक' || quickName.trim() === 'भक्त' || quickName.trim() === 'Devotee';
    const isDobInvalid = !parseValidatedBirthDate(quickDob);
    const isPlaceInvalid = !isCityInDatabase(quickPlace);

    if (!parseValidatedBirthTime(quickTime).known) {
      notifyUser(isHi ? 'लग्न के लिए जन्म समय आवश्यक है। अज्ञात हो तो अनुमान न लगाएँ।' : 'Enter a confirmed birth time for the ascendant. Do not guess.');
      return;
    }
    if (isNameInvalid || isDobInvalid || isPlaceInvalid) {
      setQuickErrors({
        name: isNameInvalid,
        dob: isDobInvalid,
        place: isPlaceInvalid
      });
      return;
    }
    setQuickErrors({});

    const updated: UserProfile = {
      ...userProfile,
      name: quickName.trim(),
      dob: quickDob.trim(),
      birthTime: quickTime.trim(),
      birthPlace: quickPlace.trim(),
      gotra: quickGotra.trim() || userProfile.gotra || '',
      isProfileSet: true
    };
    try {
      localStorage.setItem('divya_jaap_profile', JSON.stringify(updated));
    } catch (e) {
      console.warn('[KundaliSamadhanModal] Failed to persist profile to localStorage:', e);
    }
    onUpdateProfile?.(updated);
  };

  // Unlocked Tiers State (persisted in SecureStorage, Tier 1 Free always unlocked)
  const [unlockedTiers, setUnlockedTiers] = useState<Record<string, boolean>>(() => {
    const saved = getSecureJson<Record<string, boolean>>('divya_jaap_unlocked_tiers');
    return saved ? { tier1_free: true, ...saved } : { tier1_free: true };
  });
  const [isPayingRazorpay, setIsPayingRazorpay] = useState(false);
  const [razorpayError, setRazorpayError] = useState<string | null>(null);

  // Phone input for report
  const [phoneForReport, setPhoneForReport] = useState<string>(userProfile.phone || '');

  // Payment modal state
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [pendingTier, setPendingTier] = useState<KundaliReportTier | null>(null);
  const [copiedUpi, setCopiedUpi] = useState<boolean>(false);

  // PDF Generation State
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const [activeGeneratingTier, setActiveGeneratingTier] = useState<KundaliReportTier | null>(null);
  const [pdfProgressPercent, setPdfProgressPercent] = useState<number>(0);
  const [pdfProgressStatus, setPdfProgressStatus] = useState<string>('');
  const [downloadSuccessModal, setDownloadSuccessModal] = useState<boolean>(false);

  // Generate Real Offline Kundali - strictly requires real user birth date, name, and birth place
  const kundali = useMemo<KundaliAnalysis | null>(() => {
    const hasName = Boolean(
      userProfile.name &&
      userProfile.name.trim().length > 0 &&
      userProfile.name !== 'साधक' &&
      userProfile.name !== 'भक्त' &&
      userProfile.name !== 'Devotee'
    );
    const hasDob = Boolean(userProfile.dob && userProfile.dob.trim().length > 0);
    const hasLocation = isCityInDatabase(userProfile.birthPlace || '');

    // STRICT SHASTRA RULE: If Name, DOB, or Birth Location is missing, Kundali MUST NOT be created!
    if (!hasName || !hasDob || !hasLocation || !parseValidatedBirthTime(userProfile.birthTime).known) {
      return null;
    }

    try {
      return generateOfflineKundali(
        userProfile.name.trim(),
        (userProfile.dob || '').trim(),
        userProfile.birthTime || '',
        (userProfile.birthPlace || '').trim()
      );
    } catch {
      return null;
    }
  }, [userProfile.name, userProfile.dob, userProfile.birthTime, userProfile.birthPlace, userProfile.address]);

  // Specific tailored Yantras matching Kundali Lagna, Moon Sign & Doshas
  const recommendedYantras = useMemo<SacredYantraItem[]>(() => {
    if (!kundali || !kundali.doshAnalysis) return [];
    const doshas: string[] = [];
    // Strictly push doshas ONLY when actually present (never match "मांगलिक दोष मुक्त" or "साढ़ेसाती मुक्त")
    if (kundali.doshAnalysis.isManglik) {
      doshas.push('मांगलिक दोष');
    }
    if (kundali.doshAnalysis.hasKaalSarp) {
      doshas.push('कालसर्प योग');
    }
    if (
      kundali.doshAnalysis.sadeSatiStatus &&
      !kundali.doshAnalysis.sadeSatiStatus.includes('मुक्त') &&
      (kundali.doshAnalysis.sadeSatiStatus.includes('साढ़ेसाती') || kundali.doshAnalysis.sadeSatiStatus.includes('ढैय्या'))
    ) {
      doshas.push('शनि साढ़ेसाती');
    }
    if (kundali.doshAnalysis.hasGuruChandal) doshas.push('गुरु चांडाल');
    if (kundali.doshAnalysis.hasPitraDosh) doshas.push('पितृ दोष');
    return getYantrasForKundali(
      kundali.lagnaSign,
      kundali.moonSign,
      doshas,
      kundali.vimshottariDasha.currentMahadasha
    );
  }, [kundali]);

  // Specific tailored Gemstone (Bhagya Ratna) recommendation
  const gemstoneRecommendation = useMemo<any | null>(() => {
    if (!kundali || !kundali.doshAnalysis) return null;
    const doshas: string[] = [];
    if (kundali.doshAnalysis.isManglik) {
      doshas.push('मांगलिक');
    }
    return getRecommendedGemstoneForKundali(kundali.lagnaSign, kundali.moonSign, doshas);
  }, [kundali]);

  // Escape key closes modal cleanly for accessibility
  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // Avakahada Chakra details (Paya, Varna, Yoni, Gana, Nadi, etc.)
  const avakahada = useMemo<AvakahadaChakraResult | null>(() => {
    if (!kundali || !userProfile.dob) return null;
    return calculateAvakahadaDetails(kundali, userProfile.dob);
  }, [kundali, userProfile.dob]);

  // Shani Sade Sati 3-cycle timeline spanning ~90 years
  const sadeSatiTimeline = useMemo<SadeSatiPhaseItem[]>(() => {
    if (!kundali || !userProfile.dob) return [];
    return calculateSadeSatiTimeline(kundali.moonSign, userProfile.dob);
  }, [kundali, userProfile.dob]);

  // Deep life status, mistakes to avoid, decision matrix & future roadmap
  const lifeNarrative = useMemo<LifeGuidanceResult | null>(() => {
    if (!kundali) return null;
    return getLifeGuidanceNarrative(kundali, userProfile.name || 'साधक');
  }, [kundali, userProfile.name]);

  const [activeLifeSection, setActiveLifeSection] = useState<'all' | 'mistakes' | 'decisions' | 'status' | 'roadmap' | 'timelines'>('all');

  // Filter Samasya Samadhan Items
  const filteredSamadhanList = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return SAMASYA_SAMADHAN_ITEMS.filter((item) => {
      const matchCat = selectedCategory === 'all' || item.category === selectedCategory;
      const matchSearch =
        !q ||
        item.problemTitle.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q) ||
        item.shastriyaSamadhan.toLowerCase().includes(q) ||
        item.expectedBenefits.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  const [showVastuModal, setShowVastuModal] = useState(false);
  const [uiNotice, setUiNotice] = useState<string>('');
  const notifyUser = (msg: string) => {
    setUiNotice(msg);
    setTimeout(() => setUiNotice(''), 4000);
  };

  if (!isOpen) return null;

  const handleStartJaapFromSamadhan = (mantraId: string) => {
    try {
      const found = PRELOADED_MANTRAS.find((m) => m.id === mantraId) || PRELOADED_MANTRAS[0];
      if (onSelectMantraAndStartJaap) {
        onSelectMantraAndStartJaap(found);
      }
      onClose?.();
    } catch (err) {
      console.warn('handleStartJaapFromSamadhan error:', err);
      onClose?.();
    }
  };

  const validateKundaliInputsForPdf = (): boolean => {
    const trimmedName = (userProfile.name || '').trim();
    const hasName =
      trimmedName.length > 0 &&
      trimmedName !== 'साधक' &&
      trimmedName !== 'भक्त' &&
      trimmedName !== 'Devotee';
    const hasDob = Boolean(userProfile.dob && userProfile.dob.trim().length > 0);
    const hasLocation = isCityInDatabase(userProfile.birthPlace || '');
    const hasTime = parseValidatedBirthTime(userProfile.birthTime).known;

    if (!hasName || !hasDob || !hasLocation || !hasTime) {
      const missingHi: string[] = [];
      const missingEn: string[] = [];
      if (!hasName) { missingHi.push('नाम'); missingEn.push('Name'); }
      if (!hasDob) { missingHi.push('जन्म तिथि'); missingEn.push('Date of Birth'); }
      if (!hasTime) { missingHi.push('जन्म समय'); missingEn.push('Birth Time'); }
      if (!hasLocation) { missingHi.push('जन्म स्थान'); missingEn.push('Birth Place'); }

      notifyUser(
        isHi
          ? `⚠️ वास्तविक कुण्डली रिपोर्ट के लिए कृपया पहले ये विवरण भरें: ${missingHi.join(', ')}।`
          : `⚠️ Please complete these details first for an accurate Kundali report: ${missingEn.join(', ')}.`
      );
      setActiveTab('kundali');
      setTimeout(() => {
        onEditProfile?.();
      }, 250);
      return false;
    }
    return true;
  };

  const handleSelectReportTier = async (tier: KundaliReportTier) => {
    if (!validateKundaliInputsForPdf()) return;

    if (tier.price === 0) {
      startPdfGeneration(tier);
      return;
    }

    const productId = `kundali_${tier.price}` as RazorpayProductId;
    if (unlockedTiers[tier.id] && (isPlayStoreChannel() || (await verifyEntitlementWithServer(productId)))) {
      startPdfGeneration(tier);
      return;
    }

    setPendingTier(tier);
    setShowPaymentModal(true);
  };

  const handleRazorpayUnlock = async (tier: KundaliReportTier) => {
    if (isPayingRazorpay) return;
    setRazorpayError(null);
    setIsPayingRazorpay(true);
    if (isPlayStoreChannel()) {
      const { resolvePdfPlaySkuByPrice } = await import('../config/playBillingConfig');
      const playSku = resolvePdfPlaySkuByPrice(tier.price);
      const { initiatePlayBillingPurchase } = await import('../services/payment/playBillingService');
      const pbRes = await initiatePlayBillingPurchase(playSku, isHi);
      setIsPayingRazorpay(false);
      if (!pbRes.success) {
        if (!pbRes.cancelled) setRazorpayError(pbRes.error || (isHi ? 'भुगतान पूरा नहीं हो सका।' : 'Payment failed'));
        return;
      }
      handleConfirmUnlock(tier);
      return;
    }
    const productId = `kundali_${tier.price}` as RazorpayProductId;
    const res = await initiateRazorpayPayment({
      productId,
      description: `${tier.labelHi} (₹${tier.price})`,
      prefill: {
        name: userProfile.name,
        contact: userProfile.phone
      },
      isHi
    });
    setIsPayingRazorpay(false);
    if (!res.success) {
      if (!res.cancelled) setRazorpayError(res.error || 'Payment failed');
      return;
    }
    handleConfirmUnlock(tier);
  };

  const handleConfirmUnlock = (tier: KundaliReportTier) => {
    const nextState = { ...unlockedTiers, [tier.id]: true };
    setUnlockedTiers(nextState);
    setSecureJson('divya_jaap_unlocked_tiers', nextState);
    setShowPaymentModal(false);
    startPdfGeneration(tier);
  };

  const startPdfGeneration = async (tier: KundaliReportTier) => {
    if (!validateKundaliInputsForPdf()) return;
    setActiveGeneratingTier(tier);
    setIsGeneratingPdf(true);
    setPdfProgressPercent(5);
    setPdfProgressStatus(isHi ? 'वैदिक लग्न कुण्डली व नवग्रह स्थिति संकलन...' : 'Initializing Kundali calculations...');

    try {
      await generateAndDownloadVedicReport({
        tier: tier.id,
        price: tier.price,
        expectedPages: tier.expectedPages,
        userProfile: {
          ...userProfile,
          phone: phoneForReport || userProfile.phone || 'XXXXXXXXXX'
        },
        phoneInput: phoneForReport || userProfile.phone || '',
        language,
        onProgress: (percent, statusText) => {
          setPdfProgressPercent(percent);
          setPdfProgressStatus(statusText);
        }
      });

      setTimeout(() => {
        setIsGeneratingPdf(false);
        setDownloadSuccessModal(true);
      }, 700);
    } catch (err) {
      console.error('PDF generation error:', err);
      setIsGeneratingPdf(false);
      notifyUser(isHi ? 'पीडीएफ बनाने में त्रुटि हुई, कृपया पुनः प्रयास करें।' : 'Error generating PDF, please retry.');
    }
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

  return (
    <div
      role="dialog"
      aria-modal="true" className="fixed inset-0 z-50 bg-[#FFFDF9] flex flex-col w-full h-full pb-[env(safe-area-inset-bottom,0px)] overflow-hidden animate-fadeIn">
      <div className="bg-[#FFFDF9] w-full h-full flex flex-col shadow-2xl overflow-hidden select-none">
        {/* HEADER */}
        <div className="p-3 sm:p-4 pt-[max(0.75rem,env(safe-area-inset-top,0px))] bg-gradient-to-r from-orange-700 via-amber-600 to-orange-700 text-white flex items-center justify-between gap-2 shadow-md shrink-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="text-xl sm:text-2xl shrink-0">🪐</span>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm sm:text-base font-black tracking-wide truncate">
                {isHi ? 'कुण्डली व समाधान' : 'Kundali & Remedies'}
              </h2>
              <span className="block text-[11px] sm:text-xs text-amber-100 font-semibold truncate">
                {isHi ? 'कुण्डली • हस्त ज्ञान • अंकशास्त्र' : 'Chart • Palmistry • Numerology'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowVastuModal(true)}
              className="px-2.5 py-1.5 rounded-xl bg-amber-400 text-orange-950 font-black text-xs shadow-xs hover:bg-amber-300 active:scale-95 transition-all flex items-center gap-1"
            >
              <span>🧭</span>
              <span>{isHi ? 'वास्तु' : 'Vastu'}</span>
            </button>
            <button
              aria-label={isHi ? 'बंद करें' : 'Close'}
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all active:scale-90"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {uiNotice && (
          <div className="mx-3 mt-2 p-2.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold flex items-center justify-between gap-2 shrink-0">
            <span>{uiNotice}</span>
            <button type="button" onClick={() => setUiNotice('')} className="font-black px-1">✕</button>
          </div>
        )}

        {/* 4 MAIN TABS: KUNDALI, HAST REKHA, ANKA JYOTISH, SAMADHAN */}
        <div className="grid grid-cols-4 bg-orange-100/80 p-1 border-b border-orange-200 text-[11px] sm:text-xs font-black text-center gap-1 shrink-0">
          <button
            onClick={() => setActiveTab('kundali')}
            className={`py-1.5 sm:py-2 px-1 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 transition-all ${
              activeTab === 'kundali'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-md'
                : 'text-orange-950 hover:bg-white/50'
            }`}
          >
            <span className="text-sm leading-none">🪐</span>
            <span className="leading-tight whitespace-nowrap">{isHi ? 'कुण्डली' : 'Kundali'}</span>
          </button>

          <button
            onClick={() => setActiveTab('hastrekha')}
            className={`py-1.5 sm:py-2 px-1 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 transition-all ${
              activeTab === 'hastrekha'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-md'
                : 'text-orange-950 hover:bg-white/50'
            }`}
          >
            <span className="text-sm leading-none">✋</span>
            <span className="leading-tight whitespace-nowrap">{isHi ? 'हस्त ज्ञान' : 'Palmistry'}</span>
          </button>

          <button
            onClick={() => setActiveTab('ankajyotish')}
            className={`py-1.5 sm:py-2 px-1 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 transition-all ${
              activeTab === 'ankajyotish'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-md'
                : 'text-orange-950 hover:bg-white/50'
            }`}
          >
            <span className="text-sm leading-none">🔢</span>
            <span className="leading-tight whitespace-nowrap">{isHi ? 'अंक ज्योतिष' : 'Numbers'}</span>
          </button>

          <button
            onClick={() => setActiveTab('samadhan')}
            className={`py-1.5 sm:py-2 px-1 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 transition-all ${
              activeTab === 'samadhan'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-md'
                : 'text-orange-950 hover:bg-white/50'
            }`}
          >
            <span className="text-sm leading-none">❓</span>
            <span className="leading-tight whitespace-nowrap">{isHi ? 'समाधान' : 'Solutions'}</span>
          </button>
        </div>

        {/* SCROLLABLE BODY */}
        <div ref={scrollContainerRef} className="p-3 sm:p-4 overflow-y-auto space-y-3.5 flex-1 scrollbar-thin">
          {/* ======================================================== */}
          {/* TAB 1: REAL OFFLINE KUNDALI, REPORT HUB & GRAHA REMEDIES */}
          {/* ======================================================== */}
          {activeTab === 'kundali' && (
            <div className="space-y-3 animate-fadeIn">
              {!kundali ? (
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-orange-300 rounded-3xl p-5 text-center space-y-3.5 shadow-sm my-2">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-3xl flex items-center justify-center mx-auto shadow-inner">
                    🪐
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-black uppercase tracking-wider bg-orange-600 text-white px-2.5 py-0.5 rounded-full inline-block">
                      100% निःशुल्क बेसिक कुण्डली
                    </span>
                    <h3 className="text-base sm:text-lg font-black text-orange-950">
                      {isHi ? 'जन्म विवरण दर्ज करें' : 'Enter Birth Details'}
                    </h3>
                    <p className="text-xs text-stone-600 leading-relaxed max-w-sm mx-auto">
                      {isHi
                        ? 'नाम, जन्म तिथि, सही समय और शहर दर्ज करें। समय अज्ञात हो तो अनुमान न लगाएँ।'
                        : 'Enter your name, date, confirmed birth time and city. Do not guess the time.'}
                    </p>
                  </div>

                  {/* Inline Quick Form for Immediate Free Kundali */}
                  <div className="bg-white/95 border border-orange-200 rounded-2xl p-3.5 space-y-2.5 text-left max-w-sm mx-auto shadow-2xs">
                    <div>
                      <label className="text-[11px] font-bold text-orange-950 block mb-0.5">
                        {isHi ? 'आपका शुभ नाम' : 'Full Name'}
                      </label>
                      <input
                        type="text"
                        value={quickName}
                        onChange={(e) => {
                          setQuickName(e.target.value);
                          if (quickErrors.name) setQuickErrors(prev => ({ ...prev, name: false }));
                        }}
                        placeholder={isHi ? 'उदा. राहुल शर्मा' : 'e.g. Rahul Sharma'}
                        className={`w-full px-3 py-2 text-xs rounded-xl border transition-all ${
                          quickErrors.name
                            ? 'border-red-500 ring-2 ring-red-400 bg-red-50/70 text-red-950 placeholder-red-400'
                            : 'border-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white'
                        }`}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] font-bold text-orange-950 block mb-0.5">
                          {isHi ? 'जन्म तिथि' : 'Birth Date'}
                        </label>
                        <input
                          type="date"
                          value={quickDob}
                          onChange={(e) => {
                            setQuickDob(e.target.value);
                            if (quickErrors.dob) setQuickErrors(prev => ({ ...prev, dob: false }));
                          }}
                          className={`w-full px-2.5 py-1.5 text-xs rounded-xl border transition-all ${
                            quickErrors.dob
                              ? 'border-red-500 ring-2 ring-red-400 bg-red-50/70 text-red-950'
                              : 'border-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white'
                          }`}
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-orange-950 block mb-0.5">
                          {isHi ? 'जन्म समय' : 'Birth Time'}
                        </label>
                        <input
                          type="time"
                          value={quickTime}
                          onChange={(e) => setQuickTime(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] font-bold text-orange-950 block mb-0.5">
                          {isHi ? 'जन्म स्थान' : 'Birth Place'}
                        </label>
                        <input
                          type="text"
                          list="quick-city-list" value={quickPlace}
                          onChange={(e) => {
                            setQuickPlace(e.target.value);
                            if (quickErrors.place) setQuickErrors(prev => ({ ...prev, place: false }));
                          }}
                          placeholder={isHi ? 'उदा. वाराणसी' : 'e.g. Varanasi'}
                          className={`w-full px-2.5 py-1.5 text-xs rounded-xl border transition-all ${
                            quickErrors.place
                              ? 'border-red-500 ring-2 ring-red-400 bg-red-50/70 text-red-950 placeholder-red-400'
                              : 'border-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white'
                          }`}
                        />
                        <datalist id="quick-city-list">{OFFLINE_CITY_DATABASE.map(c => <option key={c.id} value={isHi ? c.nameHi : c.nameEn}>{c.nameEn}</option>)}</datalist>
                        {quickErrors.place && <p role="alert">{isHi ? 'सूची से जन्म शहर चुनें।' : 'Choose a supported birth city.'}</p>}
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-orange-950 block mb-0.5">
                          {isHi ? 'गोत्र' : 'Gotra'}
                        </label>
                        <input
                          type="text"
                          value={quickGotra}
                          onChange={(e) => setQuickGotra(e.target.value)}
                          placeholder={isHi ? 'उदा. भारद्वाज' : 'e.g. Kashyap'}
                          className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleQuickSubmitBirthDetails}
                      className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 text-white font-black text-xs shadow-md hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-1.5 mt-1"
                    >
                      <span>✨</span>
                      <span>{isHi ? 'तुरंत निःशुल्क बेसिक कुण्डली देखें' : 'View Free Basic Kundali Now'}</span>
                    </button>
                  </div>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onEditProfile();
                      }}
                      className="text-xs text-orange-800 hover:underline font-bold"
                    >
                      {isHi ? 'विस्तृत प्रोफाइल सेटअप खोलें ➔' : 'Open Detailed Profile Setup ➔'}
                    </button>
                  </div>
                </div>
              ) : (
                <>
              {/* Devotee Info Card with Edit Option */}
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-orange-200 rounded-2xl p-3 flex items-center justify-between shadow-xs">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-base font-black text-orange-950">{kundali.name}</span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-orange-600 text-white">
                      {kundali.lagnaSign}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-gray-700 font-medium">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-orange-600" />
                      <span>{userProfile.dob || (isHi ? 'जन्म तिथि दर्ज नहीं' : 'DOB not set')}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-orange-600" />
                      <span>{userProfile.birthTime || (isHi ? 'समय दर्ज नहीं' : 'Time not set')}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-orange-600" />
                      <span>{userProfile.birthPlace || (isHi ? 'स्थान दर्ज नहीं' : 'Place not set')}</span>
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onClose();
                    onEditProfile();
                  }}
                  className="px-2.5 py-1.5 rounded-xl border border-orange-300 bg-white text-orange-950 font-bold text-[11px] hover:bg-orange-50 active:scale-95 transition-all flex items-center gap-1 shrink-0 shadow-xs"
                >
                  <Edit3 className="w-3 h-3 text-orange-600" />
                  <span>{isHi ? 'बदलें' : 'Edit'}</span>
                </button>
              </div>

              {/* Shastric Information Integrity Note */}
              <div className="bg-amber-50/90 border border-amber-300 rounded-xl p-2.5 text-xs text-amber-950 font-medium flex items-center gap-1.5 shadow-2xs">
                <span>📜</span>
                <span>
                  {isHi
                    ? 'प्राप्त जानकारी के आधार पर आपकी यह रिपोर्ट निर्मित की गई है। अन्य / अतिरिक्त जानकारी देने पर रिपोर्ट में कुछ सूक्ष्म परिवर्तन आ सकते हैं।'
                    : 'This report is prepared based on the information provided. Providing further details may refine the astrological calculations.'}
                </span>
              </div>

              {/* 🌟 100% FREE BASIC KUNDALI HERO STRIP */}
              <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 text-white rounded-2xl p-3 shadow-sm flex items-center justify-between gap-2 border border-emerald-500/50">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-2xl shrink-0 p-1 rounded-xl bg-white/10">🪐</span>
                  <div className="min-w-0">
                    <span className="text-xs font-black uppercase tracking-wider bg-emerald-300 text-stone-950 px-2 py-0.5 rounded-full inline-block">
                      {isHi ? '100% निःशुल्क बेसिक कुण्डली' : '100% Free Basic Kundali'}
                    </span>
                    <h3 className="text-xs sm:text-sm font-black text-amber-100 truncate">
                      {isHi ? 'लग्न चक्र, ग्रह स्थिति व संक्षिप्त फलादेश' : 'Lagna Chart, Planets & Free Summary'}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectReportTier(KUNDALI_REPORT_TIERS[0])}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-400 hover:brightness-105 active:scale-95 text-stone-950 font-black text-xs shadow-xs shrink-0 flex items-center gap-1 border border-amber-500"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isHi ? 'फ्री PDF' : 'Free PDF'}</span>
                </button>
              </div>

              {/* RASHI & NAKSHATRA HIGHLIGHT PILLS (Including Naam Rashi & Janma Chandra Rashi) */}
              {(() => {
                const naamRashi = getNaamRashiFromName(userProfile.name);
                return (
                  <div className="space-y-1.5">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center">
                      {naamRashi && (
                        <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-2 shadow-xs">
                          <span className="text-[10px] font-black text-amber-800 uppercase block">
                            {isHi ? 'प्रचलित नाम राशि' : 'Naam Rashi'}
                          </span>
                          <span className="text-xs font-black text-orange-950 block">
                            {naamRashi.rashiShortHi}
                          </span>
                          <span className="text-[11px] text-amber-800 font-bold">
                            {isHi ? `स्वामी: ${naamRashi.lordHi}` : naamRashi.rashiEn}
                          </span>
                        </div>
                      )}

                      <div className="bg-white border border-orange-200 rounded-2xl p-2 shadow-xs">
                        <span className="text-[10px] font-bold text-gray-500 uppercase block">
                          {isHi ? 'जन्म (चन्द्र) राशि' : 'Moon Sign (DOB)'}
                        </span>
                        <span className="text-xs font-black text-orange-950 block">{kundali.moonSign.split('(')[0]}</span>
                        <span className="text-[11px] text-orange-700 font-bold">{isHi ? `स्वामी: ${kundali.moonSignLord}` : kundali.moonSignLord}</span>
                      </div>

                      <div className="bg-white border border-orange-200 rounded-2xl p-2 shadow-xs">
                        <span className="text-[10px] font-bold text-gray-500 uppercase block">{isHi ? 'लग्न' : 'Ascendant'}</span>
                        <span className="text-xs font-black text-orange-950 block">{kundali.lagnaSign.split('(')[0]}</span>
                        <span className="text-[11px] text-orange-700 font-bold">{isHi ? `स्वामी: ${kundali.lagnaLord}` : kundali.lagnaLord}</span>
                      </div>

                      <div className="bg-white border border-orange-200 rounded-2xl p-2 shadow-xs">
                        <span className="text-[10px] font-bold text-gray-500 uppercase block">{isHi ? 'नक्षत्र' : 'Nakshatra'}</span>
                        <span className="text-xs font-black text-orange-950 block">{kundali.nakshatra}</span>
                        <span className="text-[11px] text-orange-700 font-bold">{isHi ? `चरण: ${kundali.charan}` : `Padas: ${kundali.charan}`}</span>
                      </div>
                    </div>
                    {naamRashi && (
                      <p className="text-[11px] text-orange-900/85 bg-orange-50/80 border border-orange-200 rounded-xl px-2.5 py-1 text-center font-medium">
                        {isHi
                          ? `नोट: "${userProfile.name}" नाम से आपकी प्रचलित नाम राशि "${naamRashi.rashiShortHi}" है, तथा जन्म तिथि/समय के आधार पर चन्द्र राशि "${kundali.moonSign.split('(')[0].trim()}" है।`
                          : `Note: Your Naam Rashi for "${userProfile.name}" is ${naamRashi.rashiEn}, while your birth Moon Sign (DOB/Time) is ${kundali.moonSign}.`}
                      </p>
                    )}
                  </div>
                );
              })()}

              {/* ======================================================== */}
              {/* DEDICATED VEDIC KUNDALI & ANKASHASTRA PDF REPORT HUB */}
              {/* ======================================================== */}
              <div className="bg-gradient-to-br from-amber-500/10 via-orange-500/15 to-amber-500/10 border-2 border-orange-300 rounded-3xl p-3.5 shadow-md space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">📜</span>
                    <div>
                      <h3 className="text-xs sm:text-sm font-black text-orange-950">
                        {isHi ? 'सम्पूर्ण कुण्डली व वेद-शास्त्र फलादेश रिपोर्ट (PDF)' : 'Complete Vedic Kundali Report (PDF)'}
                      </h3>
                      <p className="text-xs text-orange-800 font-bold">
                        {isHi
                          ? '100% प्रामाणिक, विस्तृत कुण्डली रिपोर्ट तुरंत प्राप्त करें'
                          : 'Comprehensive Shastric PDF Report'}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-black px-2 py-0.5 rounded-full bg-emerald-600 text-white shadow-xs">
                    {(userProfile.preferredLanguage || (isHi ? 'HI' : 'EN')).toUpperCase()}
                  </span>
                </div>

                {/* 5 TIERS DISPLAY CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {KUNDALI_REPORT_TIERS.map((tier) => {
                    const isUnlocked =
                      tier.price === 0 ||
                      (Boolean(unlockedTiers[tier.id]) &&
                        hasVerifiedEntitlementToken(`kundali_${tier.price}`));
                    return (
                      <div
                        key={tier.id}
                        className={`rounded-2xl border-2 p-2.5 flex flex-col justify-between transition-all ${
                          tier.price === 0
                            ? 'bg-gradient-to-br from-emerald-50 via-teal-50 to-green-100/70 border-emerald-400 shadow-sm ring-1 ring-emerald-300 sm:col-span-2'
                            : tier.price === 91
                            ? 'bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100/70 border-orange-400 shadow-sm ring-1 ring-orange-300'
                            : 'bg-white border-orange-200 hover:border-orange-300 shadow-xs'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className={`text-xs font-black px-2 py-0.5 rounded-full text-white ${
                              tier.price === 0 ? 'bg-emerald-600' : 'bg-orange-600'
                            }`}>
                              {tier.badgeHi}
                            </span>
                            <span className={`text-xs font-bold ${
                              tier.price === 0 ? 'text-emerald-800' : 'text-amber-800'
                            }`}>
                              {tier.highlightHi}
                            </span>
                          </div>

                          <h4 className="text-xs font-black text-orange-950 leading-snug pt-0.5">
                            {tier.icon} {tier.labelHi}
                          </h4>

                          <p className="text-xs text-gray-600 leading-tight">
                            {tier.descHi}
                          </p>
                        </div>

                        <div className="pt-2 mt-1 border-t border-orange-100 flex items-center justify-between gap-2">
                          <div className="text-xs font-black text-orange-950">
                            {tier.price === 0 ? (isHi ? '100% निःशुल्क' : '100% Free') : `₹${tier.price}`}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleSelectReportTier(tier)}
                            className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1 shadow-xs active:scale-95 ${
                              isUnlocked
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                : 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white'
                            }`}
                          >
                            {isUnlocked ? (
                              <>
                                <Download className="w-3.5 h-3.5" />
                                <span>{tier.price === 0 ? (isHi ? 'निःशुल्क डाउनलोड' : 'Free Download') : (isHi ? 'डाउनलोड PDF' : 'Download')}</span>
                              </>
                            ) : (
                              <>
                                <Lock className="w-3 h-3 text-amber-200" />
                                <span>{isHi ? `अनलॉक ₹${tier.price}` : `Unlock ₹${tier.price}`}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ======================================================== */}
              {/* NORTH INDIAN DIAMOND KUNDALI CHART (पारंपरिक लग्न चक्र) */}
              {/* ======================================================== */}
              <div className="bg-gradient-to-b from-[#FFFDF9] via-[#FFF9EE] to-[#FFF3DC] border-2 border-amber-300 rounded-3xl p-3 shadow-md flex flex-col items-center">
                <div className="flex items-center justify-between w-full mb-1.5 px-1">
                  <span className="text-xs font-black text-orange-950 flex items-center gap-1">
                    <span>🕉️</span>
                    <span>{isHi ? 'वैदिक लग्न कुण्डली चक्र (North Indian Chart)' : 'Vedic Lagna Kundali'}</span>
                  </span>
                  <span className="text-xs font-black px-2 py-0.5 rounded-full bg-orange-600 text-white">
                    {kundali.lagnaSign.split('(')[0]} लग्न
                  </span>
                </div>

                {/* SVG DIAMOND CHART */}
                <div className="w-full max-w-[280px] h-[280px] relative select-none">
                  <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-sm" xmlns="http://www.w3.org/2000/svg">
                    {/* Outer Square */}
                    <rect x="5" y="5" width="290" height="290" fill="#FFFDF8" stroke="#D97706" strokeWidth="2.5" />
                    {/* Diagonals */}
                    <line x1="5" y1="5" x2="295" y2="295" stroke="#D97706" strokeWidth="2" />
                    <line x1="295" y1="5" x2="5" y2="295" stroke="#D97706" strokeWidth="2" />
                    {/* Inner Diamond */}
                    <polygon points="150,5 295,150 150,295 5,150" fill="none" stroke="#D97706" strokeWidth="2.5" />

                    {/* House Numbers (1 to 12) & Sign Numbers */}
                    {/* 1st House (Top Center Diamond) */}
                    <text x="150" y="85" fontSize="11" fontWeight="900" fill="#B45309" textAnchor="middle">
                      {kundali.houses[0]?.signNumber}
                    </text>
                    <text x="150" y="105" fontSize="10.5" fontWeight="900" fill="#EA580C" textAnchor="middle">
                      {kundali.houses[0]?.planets.join(' ') || '•'}
                    </text>

                    {/* 2nd House (Top Left Triangle) */}
                    <text x="80" y="45" fontSize="10" fontWeight="900" fill="#B45309" textAnchor="middle">
                      {kundali.houses[1]?.signNumber}
                    </text>
                    <text x="80" y="65" fontSize="10" fontWeight="900" fill="#EA580C" textAnchor="middle">
                      {kundali.houses[1]?.planets.join(' ') || '•'}
                    </text>

                    {/* 3rd House (Far Left Triangle Top) */}
                    <text x="45" y="80" fontSize="10" fontWeight="900" fill="#B45309" textAnchor="middle">
                      {kundali.houses[2]?.signNumber}
                    </text>
                    <text x="45" y="100" fontSize="10" fontWeight="900" fill="#EA580C" textAnchor="middle">
                      {kundali.houses[2]?.planets.join(' ') || '•'}
                    </text>

                    {/* 4th House (Left Diamond Center) */}
                    <text x="85" y="150" fontSize="11" fontWeight="900" fill="#B45309" textAnchor="middle">
                      {kundali.houses[3]?.signNumber}
                    </text>
                    <text x="85" y="170" fontSize="10.5" fontWeight="900" fill="#EA580C" textAnchor="middle">
                      {kundali.houses[3]?.planets.join(' ') || '•'}
                    </text>

                    {/* 5th House (Far Left Triangle Bottom) */}
                    <text x="45" y="220" fontSize="10" fontWeight="900" fill="#B45309" textAnchor="middle">
                      {kundali.houses[4]?.signNumber}
                    </text>
                    <text x="45" y="240" fontSize="10" fontWeight="900" fill="#EA580C" textAnchor="middle">
                      {kundali.houses[4]?.planets.join(' ') || '•'}
                    </text>

                    {/* 6th House (Bottom Left Triangle) */}
                    <text x="80" y="255" fontSize="10" fontWeight="900" fill="#B45309" textAnchor="middle">
                      {kundali.houses[5]?.signNumber}
                    </text>
                    <text x="80" y="275" fontSize="10" fontWeight="900" fill="#EA580C" textAnchor="middle">
                      {kundali.houses[5]?.planets.join(' ') || '•'}
                    </text>

                    {/* 7th House (Bottom Center Diamond) */}
                    <text x="150" y="215" fontSize="11" fontWeight="900" fill="#B45309" textAnchor="middle">
                      {kundali.houses[6]?.signNumber}
                    </text>
                    <text x="150" y="235" fontSize="10.5" fontWeight="900" fill="#EA580C" textAnchor="middle">
                      {kundali.houses[6]?.planets.join(' ') || '•'}
                    </text>

                    {/* 8th House (Bottom Right Triangle) */}
                    <text x="220" y="255" fontSize="10" fontWeight="900" fill="#B45309" textAnchor="middle">
                      {kundali.houses[7]?.signNumber}
                    </text>
                    <text x="220" y="275" fontSize="10" fontWeight="900" fill="#EA580C" textAnchor="middle">
                      {kundali.houses[7]?.planets.join(' ') || '•'}
                    </text>

                    {/* 9th House (Far Right Triangle Bottom) */}
                    <text x="255" y="220" fontSize="10" fontWeight="900" fill="#B45309" textAnchor="middle">
                      {kundali.houses[8]?.signNumber}
                    </text>
                    <text x="255" y="240" fontSize="10" fontWeight="900" fill="#EA580C" textAnchor="middle">
                      {kundali.houses[8]?.planets.join(' ') || '•'}
                    </text>

                    {/* 10th House (Right Diamond Center) */}
                    <text x="215" y="150" fontSize="11" fontWeight="900" fill="#B45309" textAnchor="middle">
                      {kundali.houses[9]?.signNumber}
                    </text>
                    <text x="215" y="170" fontSize="10.5" fontWeight="900" fill="#EA580C" textAnchor="middle">
                      {kundali.houses[9]?.planets.join(' ') || '•'}
                    </text>

                    {/* 11th House (Far Right Triangle Top) */}
                    <text x="255" y="80" fontSize="10" fontWeight="900" fill="#B45309" textAnchor="middle">
                      {kundali.houses[10]?.signNumber}
                    </text>
                    <text x="255" y="100" fontSize="10" fontWeight="900" fill="#EA580C" textAnchor="middle">
                      {kundali.houses[10]?.planets.join(' ') || '•'}
                    </text>

                    {/* 12th House (Top Right Triangle) */}
                    <text x="220" y="45" fontSize="10" fontWeight="900" fill="#B45309" textAnchor="middle">
                      {kundali.houses[11]?.signNumber}
                    </text>
                    <text x="220" y="65" fontSize="10" fontWeight="900" fill="#EA580C" textAnchor="middle">
                      {kundali.houses[11]?.planets.join(' ') || '•'}
                    </text>
                  </svg>
                </div>

                <div className="flex items-center justify-center gap-2 mt-2 text-xs text-gray-600 flex-wrap">
                  <span className="flex items-center gap-1 font-bold text-orange-950">
                    <span className="w-2 h-2 rounded-full bg-amber-600" />
                    <span>अंक = राशि संख्या (1 = मेष, 12 = मीन)</span>
                  </span>
                  <span className="flex items-center gap-1 font-bold text-orange-950">
                    <span className="w-2 h-2 rounded-full bg-orange-600" />
                    <span>सू=सूर्य, चं=चन्द्र, मं=मंगल, बु=बुध, गु=गुरु, शु=शुक्र, श=शनि, रा=राहु, के=केतु</span>
                  </span>
                </div>
              </div>

              {/* DOSH ANALYSIS BADGES */}
              <div className="bg-white border-2 border-orange-200 rounded-2xl p-3 shadow-xs space-y-2">
                <span className="text-xs font-black text-orange-950 block">
                  🔍 {isHi ? 'ग्रह दोष विश्लेषण (Dosh Analysis):' : 'Planetary Dosh Status:'}
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-xs">
                  <div className="p-2 rounded-xl border bg-orange-50/50 border-orange-200">
                    <span className="text-xs font-bold text-gray-500 block">मांगलिक स्थिति</span>
                    <span className="font-black text-orange-950 text-[11px]">{kundali.doshAnalysis.manglikSeverity}</span>
                  </div>

                  <div className="p-2 rounded-xl border bg-amber-50/50 border-amber-200">
                    <span className="text-xs font-bold text-gray-500 block">कालसर्प योग</span>
                    <span className="font-black text-amber-950 text-[11px]">{kundali.doshAnalysis.kaalSarpType}</span>
                  </div>

                  <div className="p-2 rounded-xl border bg-purple-50/50 border-purple-200">
                    <span className="text-xs font-bold text-gray-500 block">शनि साढ़ेसाती / ढैय्या</span>
                    <span className="font-black text-purple-950 text-[11px]">{kundali.doshAnalysis.sadeSatiStatus}</span>
                  </div>
                </div>
              </div>

              {/* ======================================================== */}
              {/* 🌟 USER LIFE GUIDANCE & ASTROSAGE-STYLE TIMELINES HUB */}
              {/* ======================================================== */}
              {lifeNarrative && (
                <div className="bg-gradient-to-br from-stone-50 via-amber-50/40 to-stone-50 border-2 border-amber-300 rounded-3xl p-3.5 shadow-sm space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200/80 pb-2.5">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xl">🧭</span>
                        <h3 className="text-xs sm:text-sm font-black text-amber-950">
                          {isHi ? 'जीवन मार्गदर्शन, निर्णय नीति व दशा समय चक्र' : 'Life Guidance, Decisions & Timeline'}
                        </h3>
                      </div>
                      <p className="text-xs text-amber-800 font-bold mt-0.5">
                        {isHi ? 'वर्तमान स्थिति, क्या गलती न करें, कहाँ सोचें व बेहतर भविष्य का रोडमैप' : 'What to avoid, where to decide carefully & better future roadmap'}
                      </p>
                    </div>

                    {/* Filter Pills */}
                    <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none text-xs">
                      <button
                        type="button"
                        onClick={() => setActiveLifeSection('all')}
                        className={`px-2 py-0.5 rounded-full font-black shrink-0 transition-all ${
                          activeLifeSection === 'all'
                            ? 'bg-amber-700 text-white shadow-xs'
                            : 'bg-white border border-amber-200 text-stone-700'
                        }`}
                      >
                        सभी
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveLifeSection('mistakes')}
                        className={`px-2 py-0.5 rounded-full font-black shrink-0 transition-all ${
                          activeLifeSection === 'mistakes'
                            ? 'bg-red-700 text-white shadow-xs'
                            : 'bg-white border border-red-200 text-red-800'
                        }`}
                      >
                        🚨 क्या गलती न करें
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveLifeSection('decisions')}
                        className={`px-2 py-0.5 rounded-full font-black shrink-0 transition-all ${
                          activeLifeSection === 'decisions'
                            ? 'bg-blue-700 text-white shadow-xs'
                            : 'bg-white border border-blue-200 text-blue-800'
                        }`}
                      >
                        ⚖️ फैसले कहाँ सोचें
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveLifeSection('status')}
                        className={`px-2 py-0.5 rounded-full font-black shrink-0 transition-all ${
                          activeLifeSection === 'status'
                            ? 'bg-amber-700 text-white shadow-xs'
                            : 'bg-white border border-amber-200 text-amber-900'
                        }`}
                      >
                        🧭 वर्तमान स्थिति
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveLifeSection('roadmap')}
                        className={`px-2 py-0.5 rounded-full font-black shrink-0 transition-all ${
                          activeLifeSection === 'roadmap'
                            ? 'bg-emerald-700 text-white shadow-xs'
                            : 'bg-white border border-emerald-200 text-emerald-800'
                        }`}
                      >
                        🌟 भविष्य रोडमैप
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveLifeSection('timelines')}
                        className={`px-2 py-0.5 rounded-full font-black shrink-0 transition-all ${
                          activeLifeSection === 'timelines'
                            ? 'bg-purple-700 text-white shadow-xs'
                            : 'bg-white border border-purple-200 text-purple-800'
                        }`}
                      >
                        ⏳ दशा व साढ़ेसाती
                      </button>
                    </div>
                  </div>

                  {/* 1. PAST, PRESENT & FUTURE TIMELINE + PERSONAL MANTRA-YANTRA-TANTRA */}
                  {(activeLifeSection === 'all' || activeLifeSection === 'status') && (
                    <div className="space-y-2.5">
                      {/* PAST (भूतकाल) */}
                      <div className="bg-stone-50 border border-stone-200 rounded-2xl p-3 shadow-2xs space-y-1.5">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <strong className="text-xs font-black text-stone-900 flex items-center gap-1">
                            <span>🕰️</span>
                            <span>{lifeNarrative.pastLifeSummary.heading}</span>
                          </strong>
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-stone-200 text-stone-800">
                            भूतकाल (Past)
                          </span>
                        </div>
                        <p className="text-xs text-stone-700 leading-relaxed font-medium">
                          {lifeNarrative.pastLifeSummary.summary}
                        </p>
                        <p className="text-[11px] text-amber-900 bg-amber-50/80 border border-amber-200 rounded-xl p-2 font-medium">
                          <strong>अतीत की सीख:</strong> {lifeNarrative.pastLifeSummary.lessonsLearned}
                        </p>
                      </div>

                      {/* PRESENT (वर्तमानकाल) */}
                      <div className="bg-white border-2 border-emerald-300 rounded-2xl p-3 shadow-2xs space-y-2">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <strong className="text-xs font-black text-amber-950 flex items-center gap-1">
                            <span>🧭</span>
                            <span>{lifeNarrative.currentLifeStatus.heading}</span>
                          </strong>
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                            वर्तमान (सक्रिय)
                          </span>
                        </div>
                        <p className="text-xs text-stone-700 leading-relaxed font-medium bg-amber-50/50 p-2.5 rounded-xl border border-amber-200/60">
                          {lifeNarrative.currentLifeStatus.summary}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div className="p-2 rounded-xl bg-blue-50/70 border border-blue-200">
                            <strong className="text-blue-900 block font-bold text-[11px] mb-0.5">🧠 मानसिक व शारीरिक स्थिति:</strong>
                            <span className="text-stone-700 font-medium text-[11px]">{lifeNarrative.currentLifeStatus.mentalPhysicalState}</span>
                          </div>
                          <div className="p-2 rounded-xl bg-amber-50/70 border border-amber-200">
                            <strong className="text-amber-900 block font-bold text-[11px] mb-0.5">💼 वित्तीय व करियर दिशा:</strong>
                            <span className="text-stone-700 font-medium text-[11px]">{lifeNarrative.currentLifeStatus.financialCareerTrend}</span>
                          </div>
                        </div>
                      </div>

                      {/* FUTURE (भविष्यकाल व सुधार उपाय) */}
                      <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-orange-300 rounded-2xl p-3 shadow-2xs space-y-2">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <strong className="text-xs font-black text-orange-950 flex items-center gap-1">
                            <span>🌅</span>
                            <span>{lifeNarrative.futureLifeSummary.heading}</span>
                          </strong>
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-orange-600 text-white">
                            आने वाला समय
                          </span>
                        </div>
                        <p className="text-xs text-stone-800 leading-relaxed font-medium">
                          {lifeNarrative.futureLifeSummary.summary}
                        </p>
                        <div className="bg-white/90 border border-orange-200 rounded-xl p-2.5 space-y-1">
                          <strong className="text-[11px] font-black text-orange-950 block">
                            ✨ आने वाला समय और बेहतर बनाने हेतु आपके विशेष नियम:
                          </strong>
                          {lifeNarrative.futureLifeSummary.howToImproveFuture.map((tip, i) => (
                            <p key={i} className="text-[11px] text-stone-700 font-medium leading-snug">
                              • {tip}
                            </p>
                          ))}
                        </div>
                      </div>

                      {/* PERSONALIZED MANTRA, YANTRA, SATVIK TANTRA & VASTU */}
                      <div className="bg-purple-50/70 border-2 border-purple-300 rounded-2xl p-3 shadow-2xs space-y-2">
                        <strong className="text-xs font-black text-purple-950 flex items-center gap-1">
                          <span>🔱</span>
                          <span>आपके लिए विशेष मंत्र • यंत्र • सात्विक तंत्र व वास्तु</span>
                        </strong>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                          <div className="bg-white border border-purple-200 rounded-xl p-2">
                            <strong className="text-purple-900 block">📿 व्यक्तिगत सिद्ध मंत्र:</strong>
                            <span className="text-stone-800 font-bold block mt-0.5">{lifeNarrative.tantraMantraYantra.personalMantra}</span>
                            <span className="text-stone-600 block mt-0.5">{lifeNarrative.tantraMantraYantra.mantraVidhi}</span>
                          </div>
                          <div className="bg-white border border-purple-200 rounded-xl p-2">
                            <strong className="text-purple-900 block">☸️ व्यक्तिगत यंत्र:</strong>
                            <span className="text-stone-800 font-bold block mt-0.5">{lifeNarrative.tantraMantraYantra.personalYantra}</span>
                            <span className="text-stone-600 block mt-0.5">{lifeNarrative.tantraMantraYantra.yantraVidhi}</span>
                          </div>
                          <div className="bg-white border border-purple-200 rounded-xl p-2">
                            <strong className="text-purple-900 block">🪔 सात्विक वैदिक तंत्र/दान:</strong>
                            <span className="text-stone-700 block mt-0.5">{lifeNarrative.tantraMantraYantra.satvikTantra}</span>
                          </div>
                          <div className="bg-white border border-purple-200 rounded-xl p-2">
                            <strong className="text-purple-900 block">🏛️ व्यक्तिगत वास्तु सुधार:</strong>
                            <span className="text-stone-700 block mt-0.5">{lifeNarrative.tantraMantraYantra.vastuTip}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 2. CONSTRUCTIVE BALANCE & AWARENESS GUIDANCE */}
                  {(activeLifeSection === 'all' || activeLifeSection === 'mistakes') && (
                    <div className="bg-amber-50/80 border-2 border-amber-300 rounded-2xl p-3 shadow-2xs space-y-2.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <strong className="text-xs font-black text-amber-950 flex items-center gap-1">
                          <span>🛡️</span>
                          <span>संतुलन व सजगता सूत्र (आपके ग्रहों अनुसार)</span>
                        </strong>
                        <span className="text-xs font-black px-2 py-0.5 rounded-full bg-amber-600 text-white">
                          सकारात्मक दिशा
                        </span>
                      </div>
                      <div className="space-y-2">
                        {lifeNarrative.mistakesToAvoid.map((m, idx) => (
                          <div key={idx} className="bg-white border border-amber-200 rounded-xl p-2.5 text-xs space-y-1">
                            <div className="flex items-start justify-between gap-1">
                              <strong className="text-amber-950 font-black text-[11.5px]">
                                {idx + 1}. 🌿 {m.title}
                              </strong>
                            </div>
                            <p className="text-[11px] text-stone-600">
                              <strong className="text-stone-800">कारण:</strong> {m.reason}
                            </p>
                            <div className="bg-red-50 p-1.5 rounded-lg text-xs text-red-950 font-bold">
                              🛡️ सुरक्षा नियम: {m.precaution}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3. STRATEGIC DECISION POINTS */}
                  {(activeLifeSection === 'all' || activeLifeSection === 'decisions') && (
                    <div className="bg-blue-50/70 border-2 border-blue-300 rounded-2xl p-3 shadow-2xs space-y-2.5">
                      <div className="flex items-center justify-between">
                        <strong className="text-xs font-black text-blue-950 flex items-center gap-1">
                          <span>⚖️</span>
                          <span>कहाँ सोच-समझ कर फैसला लें (Strategic Decision Points)</span>
                        </strong>
                        <span className="text-xs font-black px-2 py-0.5 rounded-full bg-blue-600 text-white">
                          निर्णय नीति
                        </span>
                      </div>
                      <div className="space-y-2">
                        {lifeNarrative.decisionGuidance.map((d, idx) => (
                          <div key={idx} className="bg-white border border-blue-200 rounded-xl p-2.5 text-xs space-y-1.5">
                            <strong className="text-blue-900 font-black block text-[11.5px]">
                              {idx + 1}. 🧭 {d.category}
                            </strong>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                              <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-950 border border-emerald-200 font-medium">
                                <strong className="block text-emerald-900">✅ कब निर्णय लें:</strong>
                                {d.whenToDecide}
                              </div>
                              <div className="p-1.5 rounded-lg bg-red-50 text-red-950 border border-red-200 font-medium">
                                <strong className="block text-red-900">❌ क्या न करें:</strong>
                                {d.whatToAvoid}
                              </div>
                            </div>
                            <p className="text-xs text-stone-600">
                              <strong className="text-stone-800">शास्त्र सम्मत नियम:</strong> {d.shastricRule}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 4. BETTER FUTURE ROADMAP */}
                  {(activeLifeSection === 'all' || activeLifeSection === 'roadmap') && (
                    <div className="bg-emerald-50/70 border-2 border-emerald-300 rounded-2xl p-3 shadow-2xs space-y-2.5">
                      <div className="flex items-center justify-between">
                        <strong className="text-xs font-black text-emerald-950 flex items-center gap-1">
                          <span>🌟</span>
                          <span>भविष्य को उज्ज्वल व सफल बनाने का रोडमैप (Action Plan)</span>
                        </strong>
                        <span className="text-xs font-black px-2 py-0.5 rounded-full bg-emerald-700 text-white">
                          उन्नति सूत्र
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div className="bg-white p-2.5 rounded-xl border border-emerald-200 space-y-1">
                          <strong className="text-emerald-900 block font-bold text-[11px]">🌅 नित्य आध्यात्मिक नियम:</strong>
                          <p className="text-xs text-stone-700 leading-relaxed font-medium">{lifeNarrative.betterFutureRoadmap.dailySpiritualRule}</p>
                        </div>
                        <div className="bg-white p-2.5 rounded-xl border border-emerald-200 space-y-1">
                          <strong className="text-emerald-900 block font-bold text-[11px]">🌿 सात्विक जीवन रहस्य:</strong>
                          <p className="text-xs text-stone-700 leading-relaxed font-medium">{lifeNarrative.betterFutureRoadmap.lifestyleSecret}</p>
                        </div>
                        <div className="bg-white p-2.5 rounded-xl border border-emerald-200 space-y-1">
                          <strong className="text-emerald-900 block font-bold text-[11px]">💰 धन संचय व दान मंत्र:</strong>
                          <p className="text-xs text-stone-700 leading-relaxed font-medium">{lifeNarrative.betterFutureRoadmap.financialMantra}</p>
                        </div>
                        <div className="bg-white p-2.5 rounded-xl border border-emerald-200 space-y-1">
                          <strong className="text-emerald-900 block font-bold text-[11px]">🤝 वाणी व सामाजिक व्यवहार:</strong>
                          <p className="text-xs text-stone-700 leading-relaxed font-medium">{lifeNarrative.betterFutureRoadmap.socialConduct}</p>
                        </div>
                      </div>
                      <div className="bg-white p-2.5 rounded-xl border border-emerald-200 text-xs space-y-1">
                        <strong className="text-emerald-950 block font-bold text-[11px]">✨ 4 चमत्कारी दैनिक आदतें:</strong>
                        <ul className="list-disc pl-4 text-xs text-stone-700 space-y-0.5 font-medium">
                          {lifeNarrative.betterFutureRoadmap.auspiciousHabits.map((h, idx) => (
                            <li key={idx}>{h}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* 5. VIMSHOTTARI DASHA & SADE SATI TIMELINES (ASTROSAGE TABLES) */}
                  {(activeLifeSection === 'all' || activeLifeSection === 'timelines') && (
                    <div className="space-y-3">
                      {/* Year-by-Year Kundali Forecast (प्लान के अनुसार वार्षिक भविष्यफल व उपाय) */}
                      {(() => {
                        const currentYear = new Date().getFullYear();
                        const dobParts = userProfile.dob ? userProfile.dob.trim().split(/[-/]/) : [];
                        const birthYear = dobParts.length === 3
                          ? parseInt(dobParts[0].length === 4 ? dobParts[0] : dobParts[2], 10)
                          : NaN;
                        const userAge = !isNaN(birthYear) && birthYear > 1900 && birthYear <= currentYear ? currentYear - birthYear : 25;
                        const lifeRemainingYears = Math.max(1, 80 - userAge);

                        const has197Plus =
                          Boolean(unlockedTiers['tier4_61pages']) &&
                          hasVerifiedEntitlementToken('kundali_197');
                        const has97 =
                          Boolean(unlockedTiers['tier3_54pages']) &&
                          hasVerifiedEntitlementToken('kundali_97');
                        const has19 =
                          Boolean(unlockedTiers['tier2_51pages']) &&
                          hasVerifiedEntitlementToken('kundali_19');

                        const forecastYearsCount = has197Plus
                          ? lifeRemainingYears
                          : has97
                            ? 10
                            : has19
                              ? 5
                              : 1;

                        const yearsList = Array.from({ length: forecastYearsCount }, (_, i) => currentYear + i);
                        const planLabel = has197Plus
                          ? `₹197+ प्लान: 80 वर्ष की आयु तक (${lifeRemainingYears} वर्ष)`
                          : has97
                            ? '₹97 प्लान: आगामी 10 वर्ष'
                            : has19
                              ? '₹19 प्लान: आगामी 5 वर्ष'
                              : `फ्री प्लान: केवल ${currentYear} (1 वर्ष)`;

                        return (
                          <div className="bg-gradient-to-br from-orange-50 via-amber-50/80 to-yellow-50 border-2 border-orange-300 rounded-2xl p-3 shadow-2xs space-y-2.5">
                            <div className="flex items-center justify-between flex-wrap gap-1">
                              <strong className="text-xs sm:text-sm font-black text-orange-950 flex items-center gap-1.5">
                                <span>📅</span>
                                <span>आने वाले हर साल का भविष्यफल व सकारात्मक उपाय ({yearsList[0]}{yearsList.length > 1 ? `–${yearsList[yearsList.length - 1]}` : ''})</span>
                              </strong>
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-orange-200/80 text-orange-950">
                                {planLabel}
                              </span>
                            </div>
                            {!has197Plus && (
                              <p className="text-[10px] font-bold text-amber-900 bg-amber-100/80 px-2.5 py-1 rounded-lg border border-amber-200">
                                💡 फ्री में केवल इस वर्ष ({currentYear}) का दिखेगा • ₹19 में 5 वर्ष • ₹97 में सम्पूर्ण 10–80 वर्ष का भविष्यफल अनलॉक होता है।
                              </p>
                            )}
                            <div className="space-y-2 max-h-96 overflow-y-auto pr-0.5">
                              {yearsList.map((yr) => {
                                const yrDasha = kundali.vimshottariDasha.dashaTimeline.find(
                                  (d) => yr >= d.startYear && yr <= d.endYear
                                );
                                const dashaLordForYr = yrDasha?.planetHi || kundali.vimshottariDasha.currentMahadasha;
                                const DASHA_YEAR_MAP: Record<string, { life: string; puja: string; mantra: string; savdhani: string; badge: string }> = {
                                  'सूर्य': { life: `${dashaLordForYr} महादशा के प्रभाव से पद-प्रतिष्ठा, प्रशासनिक कार्य व आत्मविश्वास में वृद्धि होगी।`, puja: 'प्रातः तांबे के लोटे से सूर्य को जल अर्पित करें।', mantra: 'ॐ घृणि सूर्याय नमः (108 बार)', savdhani: 'अहंकार और पिता/वरिष्ठों से मतभेद से बचें।', badge: 'तेज व उन्नति वर्ष' },
                                  'चन्द्रमा': { life: `${dashaLordForYr} महादशा में मानसिक शांति, रचनात्मक कार्य, यात्राएं और पारिवारिक सुख बढ़ेगा।`, puja: 'सोमवार को शिवलिंग पर कच्चा दूध व जल चढ़ाएं।', mantra: 'ॐ नमः शिवाय (108 बार)', savdhani: 'भावनाओं में बहकर जल्दबाजी में निर्णय न लें।', badge: 'शांति व सौम्य वर्ष' },
                                  'चन्द्र': { life: `${dashaLordForYr} महादशा में मानसिक शांति, रचनात्मक कार्य, यात्राएं और पारिवारिक सुख बढ़ेगा।`, puja: 'सोमवार को शिवलिंग पर कच्चा दूध व जल चढ़ाएं।', mantra: 'ॐ नमः शिवाय (108 बार)', savdhani: 'भावनाओं में बहकर जल्दबाजी में निर्णय न लें।', badge: 'शांति व सौम्य वर्ष' },
                                  'मंगल': { life: `${dashaLordForYr} महादशा में पराक्रम, भूमि-भवन निर्माण व रुके हुए कार्यों में तीव्र गति आएगी।`, puja: 'मंगलवार को हनुमान चालीसा का पाठ करें।', mantra: 'ॐ हं हनुमते नमः (108 बार)', savdhani: 'क्रोध, उतावलेपन और वाहन चलाते समय लापरवाही से बचें।', badge: 'पराक्रम व भूमि योग' },
                                  'बुध': { life: `${dashaLordForYr} महादशा में व्यापार, शिक्षा, संवाद व आर्थिक निवेश से विशेष लाभ मिलेगा।`, puja: 'बुधवार को श्री गणेश जी को दूर्वा अर्पित करें।', mantra: 'ॐ गं गणपतये नमः (108 बार)', savdhani: 'बिना पढ़े किसी कानूनी कागज़ पर हस्ताक्षर न करें।', badge: 'व्यापार व बुद्धि वर्ष' },
                                  'गुरु': { life: `${dashaLordForYr} महादशा में भाग्य उदय, धर्म-कर्म, संतान सुख व दीर्घकालिक धन वृद्धि के प्रबल योग हैं।`, puja: 'गुरुवार को श्री हरि विष्णु व केले के वृक्ष का पूजन करें।', mantra: 'ॐ नमो भगवते वासुदेवाय (108 बार)', savdhani: 'गुरुजनों के प्रति आदर बनाए रखें व अपव्यय रोकें।', badge: 'परम सौभाग्य वर्ष' },
                                  'बृहस्पति': { life: `${dashaLordForYr} महादशा में भाग्य उदय, धर्म-कर्म, संतान सुख व दीर्घकालिक धन वृद्धि के प्रबल योग हैं।`, puja: 'गुरुवार को श्री हरि विष्णु व केले के वृक्ष का पूजन करें।', mantra: 'ॐ नमो भगवते वासुदेवाय (108 बार)', savdhani: 'गुरुजनों के प्रति आदर बनाए रखें व अपव्यय रोकें।', badge: 'परम सौभाग्य वर्ष' },
                                  'शुक्र': { life: `${dashaLordForYr} महादशा में वैवाहिक सुख, वाहन-ऐश्वर्य, कला व लक्ष्मी कृपा प्राप्त होगी।`, puja: 'शुक्रवार को माँ महालक्ष्मी के सम्मुख घी का दीपक जलाएं।', mantra: 'ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद', savdhani: 'दिखावे के अनावश्यक खर्च और अनैतिक प्रलोभनों से बचें।', badge: 'ऐश्वर्य व समृद्धि वर्ष' },
                                  'शनि': { life: `${dashaLordForYr} महादशा में परिश्रम का स्थायी फल, कर्म-सिद्धि व दीर्घकालिक संपत्ति निर्माण होगा।`, puja: 'शनिवार को पीपल के नीचे सरसों तेल का दीपक जलाएं।', mantra: 'ॐ शं शनैश्चराय नमः (108 बार)', savdhani: 'आलस्य, शॉर्टकट व किसी निर्धन के अपमान से पूरी तरह बचें।', badge: 'कर्म व स्थिरता वर्ष' },
                                  'राहु': { life: `${dashaLordForYr} महादशा में आकस्मिक अवसर, विदेश/तकनीकी संपर्क व नए प्रयोगों से लाभ संभव है।`, puja: 'शनिवार को भगवान शिव व काल भैरव का स्मरण करें।', mantra: 'ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः', savdhani: 'भ्रम, सट्टेबाजी व अनजान लोगों की चिकनी बातों में न आएं।', badge: 'सतर्क परिवर्तन वर्ष' },
                                  'केतु': { life: `${dashaLordForYr} महादशा में आध्यात्मिक गहराई, शोध व गुप्त विद्याओं में प्रगति होगी।`, puja: 'गणपति व भैरव उपासना कर श्वान को रोटी दें।', mantra: 'ॐ स्रां स्रीं स्रौं सः केतवे नमः', savdhani: 'व्यर्थ चिंता और संदेह से दूर रहें; स्वास्थ्य पर ध्यान दें।', badge: 'आध्यात्मिक शुद्धि वर्ष' },
                                };
                                const info = DASHA_YEAR_MAP[dashaLordForYr] || DASHA_YEAR_MAP['गुरु'];
                                return (
                                  <div key={yr} className="bg-white/95 border border-amber-200 rounded-xl p-2.5 space-y-1.5 text-[11px] shadow-2xs">
                                    <div className="flex items-center justify-between border-b border-amber-100 pb-1">
                                      <span className="font-black text-orange-900 text-xs">✨ वर्ष {yr} ({dashaLordForYr} दशा)</span>
                                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                                        {info.badge}
                                      </span>
                                    </div>
                                    <p className="text-stone-800 leading-snug">
                                      <strong className="text-amber-950">🌟 जीवन कैसा रहेगा:</strong> {info.life}
                                    </p>
                                    <p className="text-stone-800 leading-snug">
                                      <strong className="text-orange-900">🙏 कौन सी पूजा करें:</strong> {info.puja}
                                    </p>
                                    <p className="text-stone-800 leading-snug">
                                      <strong className="text-purple-900">📿 कौन सा मंत्र जपें:</strong> {info.mantra}
                                    </p>
                                    <p className="text-rose-900 leading-snug bg-rose-50/70 px-2 py-1 rounded-lg border border-rose-100">
                                      <strong>⚠️ कहाँ सावधानी रखें:</strong> {info.savdhani}
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })()}

                      {/* Vimshottari Mahadasha Table */}
                      <div className="bg-white border-2 border-amber-300 rounded-2xl p-3 shadow-2xs space-y-2">
                        <div className="flex items-center justify-between">
                          <strong className="text-xs font-black text-amber-950 flex items-center gap-1">
                            <span>⏳</span>
                            <span>विंशोत्तरी महादशा वर्ष-दर-वर्ष समय चक्र तालिका</span>
                          </strong>
                          <span className="text-xs font-bold text-amber-800">
                            जन्म भोग्य: {kundali.vimshottariDasha.birthOpeningDasha} ({kundali.vimshottariDasha.balanceYearsAtBirth} वर्ष)
                          </span>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse text-[11px] text-center border border-amber-200">
                            <thead>
                              <tr className="bg-amber-600 text-white font-bold">
                                <th className="p-1.5 border border-amber-300">महादशा</th>
                                <th className="p-1.5 border border-amber-300">अवधि</th>
                                <th className="p-1.5 border border-amber-300">समय काल</th>
                                <th className="p-1.5 border border-amber-300">स्थिति</th>
                              </tr>
                            </thead>
                            <tbody>
                              {kundali.vimshottariDasha.dashaTimeline.map((d, idx) => {
                                const isCurrent = d.isCurrent;
                                const nowYr = new Date().getFullYear();
                                return (
                                  <tr
                                    key={idx}
                                    className={`${isCurrent ? 'bg-amber-100 font-black' : idx % 2 === 0 ? 'bg-white' : 'bg-amber-50/40'}`}
                                  >
                                    <td className="p-1.5 border border-amber-200 text-amber-950">
                                      {isCurrent ? '★ ' : ''}{d.planetHi} ({d.planetEn})
                                    </td>
                                    <td className="p-1.5 border border-amber-200">{d.durationYears} वर्ष</td>
                                    <td className="p-1.5 border border-amber-200 font-bold">{d.startYear} - {d.endYear}</td>
                                    <td className="p-1.5 border border-amber-200">
                                      {isCurrent ? (
                                        <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full font-black text-xs">
                                          सक्रिय
                                        </span>
                                      ) : d.endYear <= nowYr ? (
                                        <span className="text-stone-400 text-xs">व्यतीत</span>
                                      ) : (
                                        <span className="text-amber-800 text-xs font-bold">आगामी</span>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Sade Sati 3 Cycles Table */}
                      {sadeSatiTimeline.length > 0 && (
                        <div className="bg-white border-2 border-purple-300 rounded-2xl p-3 shadow-2xs space-y-2">
                          <div className="flex items-center justify-between">
                            <strong className="text-xs font-black text-purple-950 flex items-center gap-1">
                              <span>🪐</span>
                              <span>शनि साढ़े साती एवं ढैय्या सम्पूर्ण जीवन तालिका (3 चक्र)</span>
                            </strong>
                            <span className="text-xs font-bold text-purple-800">
                              चंद्र राशि: {kundali.moonSign}
                            </span>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-xs text-center border border-purple-200">
                              <thead>
                                <tr className="bg-purple-700 text-white font-bold">
                                  <th className="p-1.5 border border-purple-300">प्रकार</th>
                                  <th className="p-1.5 border border-purple-300">शनि राशि</th>
                                  <th className="p-1.5 border border-purple-300">प्रारंभ</th>
                                  <th className="p-1.5 border border-purple-300">समाप्ति</th>
                                  <th className="p-1.5 border border-purple-300">चरण</th>
                                  <th className="p-1.5 border border-purple-300">स्थिति</th>
                                </tr>
                              </thead>
                              <tbody>
                                {sadeSatiTimeline.map((item, idx) => (
                                  <tr
                                    key={idx}
                                    className={`${item.isCurrent ? 'bg-purple-100 font-black' : idx % 2 === 0 ? 'bg-white' : 'bg-purple-50/40'}`}
                                  >
                                    <td className="p-1 border border-purple-200 text-purple-950 font-bold">{item.type}</td>
                                    <td className="p-1 border border-purple-200">{item.shaniRashi}</td>
                                    <td className="p-1 border border-purple-200">{item.startDate}</td>
                                    <td className="p-1 border border-purple-200">{item.endDate}</td>
                                    <td className="p-1 border border-purple-200 font-bold">{item.charan}</td>
                                    <td className="p-1 border border-purple-200">
                                      {item.isCurrent ? (
                                        <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full font-black text-xs">
                                          ★ वर्तमान
                                        </span>
                                      ) : (
                                        <span className="text-stone-400 text-xs">शांति काल</span>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* Avakahada Chakra Table */}
                      {avakahada && (
                        <div className="bg-white border-2 border-amber-300 rounded-2xl p-3 shadow-2xs space-y-2">
                          <div className="flex items-center justify-between">
                            <strong className="text-xs font-black text-amber-950 flex items-center gap-1">
                              <span>☸️</span>
                              <span>अवकहड़ा चक्र एवं अनुकूल-घातक तत्व (Avakahada Chakra)</span>
                            </strong>
                            <span className="text-xs font-bold text-emerald-800">
                              {avakahada.dashaBhogya}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-center text-xs">
                            <div className="p-1.5 rounded-xl bg-amber-50 border border-amber-200">
                              <span className="text-stone-500 font-bold block text-xs">पाया</span>
                              <span className="font-black text-amber-950">{avakahada.paya}</span>
                            </div>
                            <div className="p-1.5 rounded-xl bg-amber-50 border border-amber-200">
                              <span className="text-stone-500 font-bold block text-xs">वर्ण</span>
                              <span className="font-black text-amber-950">{avakahada.varna}</span>
                            </div>
                            <div className="p-1.5 rounded-xl bg-amber-50 border border-amber-200">
                              <span className="text-stone-500 font-bold block text-xs">योनि</span>
                              <span className="font-black text-amber-950">{avakahada.yoni}</span>
                            </div>
                            <div className="p-1.5 rounded-xl bg-amber-50 border border-amber-200">
                              <span className="text-stone-500 font-bold block text-xs">गण</span>
                              <span className="font-black text-amber-950">{avakahada.gana}</span>
                            </div>
                            <div className="p-1.5 rounded-xl bg-amber-50 border border-amber-200">
                              <span className="text-stone-500 font-bold block text-xs">वश्य</span>
                              <span className="font-black text-amber-950">{avakahada.vashya}</span>
                            </div>
                            <div className="p-1.5 rounded-xl bg-amber-50 border border-amber-200">
                              <span className="text-stone-500 font-bold block text-xs">नाड़ी</span>
                              <span className="font-black text-amber-950">{avakahada.nadi}</span>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                            <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950">
                              <strong className="block text-emerald-900 font-bold mb-0.5">🌟 अनुकूल तत्व:</strong>
                              <div>शुभ अंक: {avakahada.anukoolBindu.shubhAnk} • दिन: {avakahada.anukoolBindu.shubhDin}</div>
                              <div>शुभ वर्ष: {avakahada.anukoolBindu.shubhVarsh} • लग्न रत्न: {gemstoneRecommendation?.recommendedGemstone?.nameHi?.split('(')[0]?.trim() || avakahada.anukoolBindu.shubhRatna}</div>
                            </div>
                            <div className="p-2 rounded-xl bg-red-50 border border-red-200 text-red-950">
                              <strong className="block text-red-900 font-bold mb-0.5">⚠️ घातक (सावधानी) तत्व:</strong>
                              <div>अशुभ दिन: {avakahada.ghatakBindu.ashubhDin} • नक्षत्र: {avakahada.ghatakBindu.ashubhNakshatra}</div>
                              <div>अशुभ लग्न: {avakahada.ghatakBindu.ashubhLagna} • तिथि: {avakahada.ghatakBindu.ashubhTithi}</div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ======================================================== */}
              {/* SHASTRIYA REMEDIES */}
              {/* ======================================================== */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-orange-950 flex items-center gap-1">
                    <span>🪔</span>
                    <span>{isHi ? 'राशि व ग्रह अनुसार अचूक सुधार व उपाय' : 'Personalized Planetary Remedies:'}</span>
                  </h3>
                  <span className="text-xs font-bold text-orange-700 bg-orange-100 px-2 py-0.5 rounded-full">
                    वेद व शास्त्र सम्मत
                  </span>
                </div>

                {kundali.remedies.map((rem, idx) => (
                  <div
                    key={idx}
                    className="bg-white border-2 border-orange-200 hover:border-orange-300 rounded-2xl p-3 shadow-xs space-y-2 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black text-orange-950 flex items-center gap-1">
                        <span>✨</span>
                        <span>{rem.title}</span>
                      </h4>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-950 border border-amber-300">
                        {rem.deity}
                      </span>
                    </div>

                    {/* Metadata Strip */}
                    <div className="grid grid-cols-2 gap-1.5 text-xs bg-orange-50/60 p-2 rounded-xl border border-orange-100">
                      <div>
                        <strong className="text-orange-900 block font-bold">⏰ {isHi ? 'सर्वश्रेष्ठ समय:' : 'Timing:'}</strong>
                        <span className="text-gray-700 font-medium">{rem.timing}</span>
                      </div>
                      <div>
                        <strong className="text-orange-900 block font-bold">🏺 {isHi ? 'पात्र (बर्तन) नियम:' : 'Vessel:'}</strong>
                        <span className="text-gray-700 font-medium">{rem.vessel}</span>
                      </div>
                    </div>

                    <div className="text-xs text-gray-700 leading-relaxed font-medium bg-amber-50/40 p-2 rounded-xl border border-amber-100">
                      <strong className="text-orange-950 block mb-0.5 font-bold">
                        📜 {isHi ? 'शास्त्र सम्मत विधि:' : 'Authentic Vidhi:'}
                      </strong>
                      <p>{rem.procedure}</p>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-orange-100 text-[11px]">
                      <span className="font-bold text-orange-900">
                        ⏳ {isHi ? 'समय सीमा:' : 'Duration:'} <strong className="text-orange-950">{rem.timeframe}</strong>
                      </span>
                      <span className="font-bold text-emerald-800">
                        🌿 {isHi ? 'लाभ:' : 'Benefits:'} {rem.benefits.split(',')[0]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* ======================================================== */}
              {/* 🔯 TAILORED YANTRA SECTION: KUNDALI-BASED YANTRA & DAILY PAPER DRAWING */}
              {/* ======================================================== */}
              {recommendedYantras.length > 0 && (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                      <span className="text-sm">🔯</span>
                      <span>
                        {isHi ? 'आपकी कुण्डली अनुसार सिद्ध यन्त्र व दैनिक कागज पर निर्माण विधि' : 'Tailored Yantras for Your Kundali'}
                      </span>
                    </h3>
                    {onOpenAllYantras && (
                      <button
                        type="button"
                        onClick={onOpenAllYantras}
                        className="text-xs font-black text-amber-900 bg-amber-200/80 hover:bg-amber-300 px-2 py-0.5 rounded-full border border-amber-300 transition-all flex items-center gap-0.5"
                      >
                        <span>सभी यन्त्र देखें ❯</span>
                      </button>
                    )}
                  </div>

                  {recommendedYantras.map((yantra) => (
                    <div
                      key={yantra.id}
                      className="bg-white border-2 border-red-200 hover:border-red-300 rounded-2xl p-3.5 shadow-xs space-y-3 transition-all"
                    >
                      {/* Yantra Header & Sacred Visual Darshan */}
                      <div className="flex flex-col sm:flex-row items-center gap-3.5 bg-gradient-to-br from-amber-50/70 via-orange-50/40 to-yellow-50/50 p-3 rounded-xl border border-amber-200">
                        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-amber-400 bg-stone-900 shadow-md shrink-0 flex items-center justify-center p-1 relative">
                          <img
                            src={`/images/yantras/${yantra.id}.svg`}
                            alt={yantra.nameHi}
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              // If SVG fails to load for any reason, hide or fallback gracefully
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                          <span className="absolute bottom-1 right-1 text-xs px-1.5 py-0.5 rounded-md bg-amber-500 text-stone-950 font-black">
                            सिद्ध यन्त्र
                          </span>
                        </div>
                        <div className="space-y-1 text-left min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-black uppercase text-red-800 tracking-wider">
                              {yantra.categoryLabelHi} • {yantra.deityOrPlanet}
                            </span>
                            <span
                              className="w-4 h-4 rounded-full border border-gray-300 shadow-2xs shrink-0"
                              style={{ backgroundColor: yantra.drawingInkColorHex }}
                              title={`निर्धारित स्याही: ${yantra.drawingInkColor}`}
                            />
                          </div>
                          <h4 className="text-xs sm:text-sm font-black text-stone-950">
                            {yantra.nameHi}
                          </h4>
                          <p className="text-[11px] text-gray-700 font-medium">
                            {yantra.purposeHi}
                          </p>
                          <div className="text-xs text-amber-900 font-bold flex items-center gap-1 pt-0.5">
                            <span>👁️</span>
                            <span>1 मिनट यन्त्र दर्शन: ध्यानपूर्वक केंद्र बिंदु पर दृष्टि एकाग्र करें।</span>
                          </div>
                        </div>
                      </div>

                      {/* Beej Mantra Strip */}
                      <div className="p-2 rounded-xl bg-orange-50 border border-orange-200 text-center">
                        <span className="text-xs font-bold text-orange-800 block">सिद्ध बीज मंत्र (नित्य जपें):</span>
                        <p className="text-xs font-black text-orange-950 font-serif">
                          {yantra.beejMantra}
                        </p>
                      </div>

                      {/* 🔴 SPECIAL USER REQUEST: DAILY PAPER DRAWING REMEDY */}
                      <div className="bg-red-50/80 border border-red-200 rounded-xl p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <strong className="text-xs font-black text-red-950 flex items-center gap-1">
                            <span>✍️</span>
                            <span>दैनिक कागज पर निर्माण विधि (चमत्कारी सुधार हेतु):</span>
                          </strong>
                          <span className="text-xs font-black px-2 py-0.5 rounded-full bg-red-600 text-white">
                            नित्य उपाय
                          </span>
                        </div>

                        {/* Ink, Paper & Muhurat Specs */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-xs">
                          <div className="p-1.5 rounded-lg bg-white border border-red-200">
                            <span className="text-gray-500 font-bold block">🎨 निर्धारित स्याही/रंग:</span>
                            <div className="flex items-center gap-1 font-black text-red-950">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-gray-400 shrink-0"
                                style={{ backgroundColor: yantra.drawingInkColorHex }}
                              />
                              <span>{yantra.drawingInkColor}</span>
                            </div>
                          </div>

                          <div className="p-1.5 rounded-lg bg-white border border-red-200">
                            <span className="text-gray-500 font-bold block">📜 पत्र/कागज:</span>
                            <span className="font-black text-stone-900 line-clamp-1">{yantra.drawingPaperType}</span>
                          </div>

                          <div className="p-1.5 rounded-lg bg-white border border-red-200">
                            <span className="text-gray-500 font-bold block">⏰ शुभ दिन व समय:</span>
                            <span className="font-black text-stone-900 line-clamp-1">{yantra.drawingDay}</span>
                          </div>
                        </div>

                        {/* Drawing Steps */}
                        <div className="text-[11px] text-stone-800 space-y-1 bg-white/70 p-2 rounded-lg border border-red-100">
                          <strong className="text-stone-950 block font-bold">📋 निर्माण विधि:</strong>
                          <ol className="list-decimal pl-3.5 space-y-0.5 font-medium leading-relaxed">
                            {yantra.drawingVidhiSteps.map((s, idx) => (
                              <li key={idx}><span>{s}</span></li>
                            ))}
                          </ol>
                        </div>

                        {/* Rapid Improvement Benefit */}
                        <div className="text-xs text-red-900 font-bold bg-amber-100/90 p-2 rounded-lg border border-amber-300">
                          🌟 <strong>त्वरित सुधार:</strong> {yantra.dailyDrawingBenefits}
                        </div>
                      </div>

                      {/* Wearing / Installation strip */}
                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-stone-100 text-xs text-stone-700">
                        <span><strong>धातु:</strong> {yantra.dharanMetal}</span>
                        <span><strong>शुभ दिन:</strong> {yantra.dharanDay}</span>
                        <span><strong>स्थान:</strong> {yantra.installationPlacement}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ======================================================== */}
              {/* 💎 TAILORED GEMSTONE SECTION: BHAGYA RATNA & STRICT PROHIBITION */}
              {/* ======================================================== */}
              {gemstoneRecommendation && (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                      <span className="text-sm">💎</span>
                      <span>
                        {isHi ? 'आपकी कुण्डली अनुसार भाग्य रत्न (Ratna Science)' : 'Auspicious Gemstone for Your Kundali'}
                      </span>
                    </h3>
                    {onOpenAllRatnas && (
                      <button
                        type="button"
                        onClick={onOpenAllRatnas}
                        className="text-xs font-black text-amber-900 bg-amber-200/80 hover:bg-amber-300 px-2 py-0.5 rounded-full border border-amber-300 transition-all flex items-center gap-0.5"
                      >
                        <span>रत्न पहचान गाइड ❯</span>
                      </button>
                    )}
                  </div>

                  {/* Primary Recommended Gemstone Card */}
                  <div className="bg-white border-2 border-amber-300 rounded-2xl p-3.5 shadow-xs space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-xs border shrink-0"
                          style={{
                            backgroundColor: `${gemstoneRecommendation.recommendedGemstone.colorHex}15`,
                            borderColor: gemstoneRecommendation.recommendedGemstone.colorHex
                          }}
                        >
                          {gemstoneRecommendation.recommendedGemstone.imageIcon}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                            ★ सर्वोत्तम मुख्य भाग्य रत्न
                          </span>
                          <h4 className="text-xs sm:text-sm font-black text-amber-950 mt-0.5">
                            {gemstoneRecommendation.recommendedGemstone.nameHi}
                          </h4>
                          <span className="text-xs text-gray-500 font-medium">
                            स्वामी ग्रह: {gemstoneRecommendation.recommendedGemstone.planetHi} ({gemstoneRecommendation.recommendedGemstone.planet})
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-amber-950 bg-amber-50/80 p-2.5 rounded-xl border border-amber-200 font-medium leading-relaxed">
                      📜 <strong>ज्योतिषीय कारण:</strong> {gemstoneRecommendation.reasonHi}
                    </p>

                    {/* Wearing Vidhi Grid */}
                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                      <div className="p-2 rounded-xl bg-orange-50/60 border border-orange-100">
                        <span className="text-gray-500 font-bold block">💍 श्रेष्ठ धातु:</span>
                        <span className="font-black text-stone-900">{gemstoneRecommendation.recommendedGemstone.wearingMetalHi}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-orange-50/60 border border-orange-100">
                        <span className="text-gray-500 font-bold block">👆 निर्धारित उंगली:</span>
                        <span className="font-black text-stone-900">{gemstoneRecommendation.recommendedGemstone.wearingFingerHi}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-orange-50/60 border border-orange-100">
                        <span className="text-gray-500 font-bold block">⏰ शुभ दिन व समय:</span>
                        <span className="font-black text-stone-900">{gemstoneRecommendation.recommendedGemstone.wearingDayHi}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-orange-50/60 border border-orange-100">
                        <span className="text-gray-500 font-bold block">उपरत्न:</span>
                        <span className="font-black text-stone-900">{gemstoneRecommendation.recommendedGemstone.substituteStoneHi}</span>
                      </div>
                    </div>

                    {/* Prana Pratishtha Mantra */}
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-center">
                      <span className="text-xs font-bold text-amber-900 block">प्राण-प्रतिष्ठा मंत्र:</span>
                      <p className="text-xs font-black text-orange-950 font-serif">
                        {gemstoneRecommendation.recommendedGemstone.pranaPratishthaMantra}
                      </p>
                    </div>

                    {/* Quick Real Authenticity Sign */}
                    {gemstoneRecommendation.recommendedGemstone.authenticityTests[0] && (
                      <div className="text-[11px] text-stone-800 bg-stone-50 p-2.5 rounded-xl border border-stone-200">
                        <strong className="text-stone-950 font-bold block mb-0.5">
                          🔬 असली रत्न पहचान (घरेलू परीक्षण):
                        </strong>
                        <p>{gemstoneRecommendation.recommendedGemstone.authenticityTests[0].procedureHi}</p>
                        <p className="text-emerald-800 font-bold mt-1">
                          ✓ {gemstoneRecommendation.recommendedGemstone.authenticityTests[0].realSignHi}
                        </p>
                      </div>
                    )}

                    {/* CALM ADVISORY FOR LESS-SUITED GEMSTONES */}
                    {gemstoneRecommendation.prohibitedGemstones.length > 0 && (
                      <div className="p-2.5 rounded-xl bg-amber-50 border-2 border-amber-300 text-xs text-amber-950 space-y-1">
                        <strong className="text-amber-900 font-black flex items-center gap-1.5">
                          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
                          <span>रत्न धारण में सावधानी (बिना परामर्श बचें)</span>
                        </strong>
                        <p className="text-[11px] font-medium leading-relaxed">
                          आपकी लग्न/राशि के अनुसार{' '}
                          <span className="font-black underline text-amber-950">
                            {gemstoneRecommendation.prohibitedGemstones.map((g: any) => g.nameHi.split('(')[0].trim()).join(', ')}
                          </span>
                          {' '}धारण करने से पूर्व योग्य ज्योतिषीय परामर्श लें। मंत्र-जाप, ध्यान व पूजन सर्वथा सुरक्षित एवं शुभ हैं।
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* BOTTOM QUICK CALL-TO-ACTION FOR COMPLETE REPORT */}
              <div className="p-3 bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 rounded-2xl text-white shadow-md flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-black">
                    {isHi ? 'सम्पूर्ण कुण्डली व वेद-शास्त्र फलादेश रिपोर्ट' : 'Complete Vedic Kundali PDF Report'}
                  </h4>
                  <p className="text-xs text-amber-100">
                    {isHi ? '₹19 में सम्पूर्ण विस्तृत फलादेश रिपोर्ट तुरंत पाएं' : 'Get complete report for ₹19'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectReportTier(KUNDALI_REPORT_TIERS[1])}
                  className="px-3 py-1.5 rounded-xl bg-white text-orange-950 font-black text-xs hover:bg-amber-50 active:scale-95 transition-all shadow-xs shrink-0 flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5 text-orange-600" />
                  <span>{isHi ? '₹19 रिपोर्ट लें' : 'Get ₹19 PDF'}</span>
                </button>
              </div>
              </>
            )}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 2: HAST REKHA GYAN (SAMUDRIKA SHASTRA) */}
          {/* ======================================================== */}
          {activeTab === 'hastrekha' && (
            <HastRekhaSection language={language} userProfile={userProfile} />
          )}

          {/* ======================================================== */}
          {/* TAB 3: ANKA JYOTISH (MOBILE & NAME NUMEROLOGY) */}
          {/* ======================================================== */}
          {activeTab === 'ankajyotish' && (
            <AnkaJyotishSection userProfile={userProfile} language={language} />
          )}

          {/* ======================================================== */}
          {/* TAB 4: SAMASYA AUR SAMADHAN Q&A HUB */}
          {/* ======================================================== */}
          {activeTab === 'samadhan' && (
            <div className="space-y-3 animate-fadeIn">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-orange-600 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder={isHi ? 'अपनी समस्या खोजें (कर्ज, विवाह, रोग, नौकरी, शत्रु...)' : 'Search your problem...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs font-bold rounded-2xl border-2 border-orange-200 bg-white text-orange-950 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-xs placeholder:text-gray-400"
                />
              </div>

              {/* Category Filter Horizontal Scroll */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
                {SAMASYA_SAMADHAN_CATEGORIES.map((cat) => {
                  const isSel = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3 py-1.5 rounded-xl font-bold shrink-0 transition-all flex items-center gap-1 text-xs ${
                        isSel
                          ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-md ring-2 ring-orange-300'
                          : 'bg-white text-orange-950 border border-orange-200 hover:bg-orange-50'
                      }`}
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Samasya Samadhan Q&A Cards */}
              <div className="space-y-2.5">
                {filteredSamadhanList.length === 0 ? (
                  <div className="bg-white border border-orange-200 rounded-2xl p-6 text-center text-xs text-gray-500">
                    {isHi ? 'इस विषय में कोई प्रश्न नहीं मिला। कृपया अन्य शब्द खोजें।' : 'No matches found.'}
                  </div>
                ) : (
                  filteredSamadhanList.map((item) => {
                    const isExpanded = expandedItemId === item.id;

                    return (
                      <div
                        key={item.id}
                        className={`rounded-2xl border-2 transition-all p-3 ${
                          isExpanded
                            ? 'bg-gradient-to-b from-white via-orange-50/40 to-amber-50/50 border-orange-400 shadow-md ring-2 ring-orange-300'
                            : 'bg-white border-orange-200 hover:border-orange-300 shadow-xs'
                        }`}
                      >
                        {/* Header */}
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <div>
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-900 inline-flex items-center gap-1 mb-1">
                              <span>{item.categoryIcon}</span>
                              <span>{item.categoryLabel}</span>
                            </span>
                            <h4 className="text-xs sm:text-sm font-black text-orange-950 leading-snug">
                              {item.problemTitle}
                            </h4>
                          </div>

                          <button
                            type="button"
                            onClick={() => setExpandedItemId(isExpanded ? null : item.id)}
                            className="p-1 rounded-xl bg-orange-50 text-orange-800 hover:bg-orange-100 transition-all shrink-0"
                          >
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </div>

                        <p className="text-xs text-gray-600 font-medium mb-2">
                          {item.shortDescription}
                        </p>

                        {/* Expandable Shastriya Details */}
                        {isExpanded && (
                          <div className="space-y-2.5 pt-2 border-t border-orange-200/80 animate-fadeIn text-xs">
                            {/* Shastriya Samadhan */}
                            <div className="bg-orange-50/80 p-2.5 rounded-xl border border-orange-200 text-gray-800 leading-relaxed font-medium">
                              <strong className="text-orange-950 block mb-0.5 font-bold flex items-center gap-1">
                                <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                                <span>{isHi ? 'शास्त्र सम्मत अचूक समाधान:' : 'Scriptural Solution:'}</span>
                              </strong>
                              <p>{item.shastriyaSamadhan}</p>
                            </div>

                            {/* Mantra Box */}
                            <div className="bg-amber-50/90 p-2.5 rounded-xl border border-amber-300">
                              <span className="text-xs font-bold text-amber-900 block mb-0.5">
                                📿 {isHi ? 'निवारक सिद्ध महामंत्र:' : 'Remedy Mantra:'} {item.mantraName}
                              </span>
                              <p className="font-sanskrit font-bold text-amber-950 text-xs sm:text-sm leading-relaxed">
                                {item.mantraSnippet}
                              </p>
                            </div>

                            {/* Duration & Expected Benefits Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                              <div className="p-2 rounded-xl bg-purple-50/60 border border-purple-200">
                                <strong className="text-purple-950 block font-bold">
                                  ⏳ {isHi ? 'सिद्ध होने की समय सीमा:' : 'Timeframe for Siddhi:'}
                                </strong>
                                <span className="text-purple-900 font-medium">{item.timeframe}</span>
                              </div>

                              <div className="p-2 rounded-xl bg-emerald-50/60 border border-emerald-200">
                                <strong className="text-emerald-950 block font-bold">
                                  🌿 {isHi ? 'अपेक्षित लाभ व फलश्रुति:' : 'Expected Benefits:'}
                                </strong>
                                <span className="text-emerald-900 font-medium">{item.expectedBenefits}</span>
                              </div>
                            </div>

                            {/* Action Row */}
                            <div className="pt-1 flex items-center justify-between gap-2">
                              <span className="text-xs text-gray-500 font-medium">
                                🪔 {isHi ? 'सामग्री:' : 'Items:'} {item.samagri.split(',')[0]}
                              </span>

                              <button
                                type="button"
                                onClick={() => handleStartJaapFromSamadhan(item.mantraId)}
                                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-bold text-xs shadow-md hover:brightness-105 active:scale-95 transition-all flex items-center gap-1 shrink-0"
                              >
                                <Play className="w-3 h-3 fill-current" />
                                <span>{isHi ? 'यह जप तुरंत आरंभ करें' : 'Chant Now'}</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {!isExpanded && (
                          <div className="flex items-center justify-between pt-1 border-t border-orange-100 text-[11px]">
                            <span className="font-bold text-orange-900">
                              ⏳ {item.timeframe.split('(')[0]}
                            </span>
                            <button
                              type="button"
                              onClick={() => setExpandedItemId(item.id)}
                              className="text-orange-700 font-bold hover:underline flex items-center gap-0.5"
                            >
                              <span>{isHi ? 'पूर्ण समाधान देखें' : 'View Solution'}</span>
                              <ChevronDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
          {/* Shastric & Legal Disclaimer (inside scrollable body so report gets full height) */}
          <div className="p-3 bg-amber-50/90 border border-amber-300 rounded-2xl text-left select-none">
            <div className="flex items-center gap-1.5 text-amber-950 font-bold text-xs mb-1">
              <span>⚖️</span>
              <span>{isHi ? 'शास्त्रोक्त एवं वैधानिक अस्वीकरण (Legal Disclaimer):' : 'Legal & Astrological Disclaimer:'}</span>
            </div>
            <p className="text-xs text-amber-900/80 leading-relaxed">
              {isHi
                ? 'यह कुण्डली व ज्योतिष समाधान महर्षि पराशर, भृगु संहिता एवं पारंपरिक वैदिक सिद्धांतों पर आधारित आस्था व शैक्षणिक मार्गदर्शन है। यह किसी भी चिकित्सीय, कानूनी या वित्तीय सलाह का विकल्प नहीं है। जीवन के अंतिम निर्णय जातक के अपने कर्म व पुरुषार्थ पर निर्भर हैं।'
                : 'This astrological analysis is based on classical Vedic scriptures for spiritual and personal guidance only. It is not professional legal, medical, or financial advice.'}
            </p>
          </div>
        </div>

        {/* FOOTER */}
        <div className="px-3 py-2.5 bg-white border-t border-orange-200 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-gray-500 font-medium">
            {isHi ? 'सनातन ज्योतिष व मंत्र समाधान' : 'Sanatan Astrological Solutions'}
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-bold text-xs shadow-md hover:brightness-105 active:scale-95 transition-all"
          >
            {isHi ? 'बंद करें' : 'Close'}
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* AUTHENTIC SANSTHA PAYMENT MODAL FOR KUNDALI */}
      {/* ========================================================= */}
      {showPaymentModal && pendingTier && (
        <div className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto animate-fadeIn">
          <div className="bg-[#FFFDF9] border-2 border-orange-400 rounded-3xl max-w-sm w-full p-4 shadow-2xl space-y-3.5 text-center relative select-none">
            <button
              aria-label={isHi ? 'भुगतान विंडो बंद करें' : 'Close payment window'}
              onClick={() => setShowPaymentModal(false)}
              className="absolute top-3 right-3 p-1 rounded-full hover:bg-orange-100 text-gray-500"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-xs font-black uppercase text-orange-800 tracking-wider">
                {isHi ? 'सनातन आध्यात्मिक सेवा' : 'Sanstha Seva & Unlock'}
              </span>
              <h3 className="text-base font-black text-orange-950 mt-0.5">
                {pendingTier.labelHi}
              </h3>
              <div className="inline-block px-3 py-1 rounded-full bg-orange-100 text-orange-950 font-black text-base border border-orange-300 mt-1">
                सहयोग राशि: ₹{pendingTier.price} • सम्पूर्ण रिपोर्ट
              </div>
            </div>

            {!isPlayStoreChannel() && (
              <>
                {/* SANSTHA DYNAMIC QR CODE */}
                <div className="p-2.5 bg-white border-2 border-orange-300 rounded-2xl shadow-sm inline-block mx-auto">
                  <LocalQrCode
                    value={`upi://pay?pa=aasthapoojajap@naviaxis&pn=Aastha%20Pooja%20Jap&am=${pendingTier.price}&tn=Kundali%20${pendingTier.id}&cu=INR`}
                    size={250}
                    alt="Sanstha Donation UPI QR Code"
                    className="w-48 h-48 object-contain mx-auto rounded-xl"
                  />
                  <span className="text-xs font-bold text-gray-500 block mt-1">
                    {isHi ? 'स्वैच्छिक UPI QR (रिपोर्ट स्वतः अनलॉक नहीं होती)' : 'Manual UPI QR (does not auto-unlock)'}
                  </span>
                  <span className="text-[10px] font-semibold text-amber-800 block mt-0.5">
                    {isHi ? 'तुरंत रिपोर्ट खोलने के लिए नीचे भुगतान करें।' : 'Pay below to unlock your report instantly.'}
                  </span>
                </div>

                {/* UPI ID */}
                <div className="flex items-center justify-between p-2 bg-orange-100/70 border border-orange-300 rounded-xl text-xs font-mono">
                  <span className="font-bold text-orange-950 truncate max-w-[200px]">aasthapoojajap@naviaxis</span>
                  <button
                    onClick={() => handleCopyUPI('aasthapoojajap@naviaxis')}
                    className="px-2 py-1 bg-white rounded-lg border border-orange-300 font-sans font-bold text-xs text-orange-900 hover:bg-orange-50 active:scale-95 flex items-center gap-1 shadow-2xs"
                  >
                    {copiedUpi ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedUpi ? (isHi ? 'कॉपी हुआ' : 'Copied') : (isHi ? 'कॉपी' : 'Copy')}</span>
                  </button>
                </div>
              </>
            )}

            {/* ACTIONS */}
            <div className="space-y-2 pt-1">
              {razorpayError && (
                <div className="p-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] font-bold">
                  {razorpayError}
                </div>
              )}
              <button
                type="button"
                disabled={isPayingRazorpay}
                onClick={() => handleRazorpayUnlock(pendingTier)}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-black text-xs shadow-md hover:from-orange-700 hover:to-amber-700 active:scale-95 transition-all flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                <Unlock className="w-4 h-4" />
                <span>
                  {isPayingRazorpay
                    ? (isHi ? 'भुगतान पृष्ठ खुल रहा है...' : 'Opening payment...')
                    : (isHi ? `₹${pendingTier.price} का सुरक्षित भुगतान करें` : `Pay ₹${pendingTier.price} securely`)}
                </span>
              </button>
            </div>

            <p className="text-xs text-gray-500 leading-tight">
              {isHi
                ? 'यह राशि संस्था के आध्यात्मिक प्रकल्प, वेद पाठशाला एवं गौ सेवा में प्रयुक्त होती है।'
                : '100% offline access. Donation supports Sanatan spiritual mission.'}
            </p>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* APPLE-GRADE REALISTIC PDF GENERATION OVERLAY (1-2 Minutes) */}
      {/* ========================================================= */}
      {isGeneratingPdf && activeGeneratingTier && (
        <div className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto animate-fadeIn">
          <div className="bg-[#FFFDF9] border-2 border-amber-400 rounded-3xl max-w-md w-full p-6 shadow-2xl text-center space-y-4 select-none relative overflow-hidden">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-400 via-orange-500 to-amber-600 flex items-center justify-center text-4xl shadow-lg ring-4 ring-amber-200/80 mx-auto animate-pulse">
              ☸️
            </div>

            <div>
              <span className="text-[11px] font-black uppercase text-amber-800 bg-amber-100 border border-amber-300 px-3 py-0.5 rounded-full">
                {isHi ? 'शास्त्र-सम्मत वैदिक कुण्डली संकलन' : 'Shastric Vedic Report Generation'}
              </span>
              <h3 className="text-base sm:text-lg font-black text-orange-950 mt-1.5">
                {activeGeneratingTier.labelHi}
              </h3>
              <p className="text-xs text-orange-800 font-bold">
                {isHi ? 'विस्तृत अधिकृत PDF तैयार हो रही है' : 'Detailed PDF Compiling'}
              </p>
            </div>

            {/* Progress bar */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs font-black text-orange-950 px-1">
                <span className="truncate max-w-[260px] text-left">{pdfProgressStatus}</span>
                <span className="text-orange-600 shrink-0 font-mono">{pdfProgressPercent}%</span>
              </div>
              <div className="w-full bg-orange-100 rounded-full h-3 overflow-hidden p-0.5 border border-orange-200">
                <div
                  className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 h-full rounded-full transition-all duration-500 shadow-xs"
                  style={{ width: `${pdfProgressPercent}%` }}
                />
              </div>
            </div>

            <p className="text-[11px] text-gray-500 leading-relaxed pt-1">
              {isHi
                ? 'कृपया 1 से 2 मिनट प्रतीक्षा करें... पराशर, जैमिनी एवं वैदिक सूत्रों द्वारा आपकी सम्पूर्ण कुण्डली, भाव, दशा व उपाय संकलित हो रहे हैं।'
                : 'Please wait 1-2 minutes... Compiling authentic Vedic calculations and custom remedial guidelines.'}
            </p>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* DOWNLOAD SUCCESS MODAL */}
      {/* ========================================================= */}
      {downloadSuccessModal && activeGeneratingTier && (
        <div className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto animate-fadeIn">
          <div className="bg-[#FFFDF9] border-2 border-emerald-400 rounded-3xl max-w-sm w-full p-5 shadow-2xl text-center space-y-3.5 select-none relative">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-3xl mx-auto shadow-md border-2 border-emerald-300">
              ✓
            </div>

            <div>
              <h3 className="text-base font-black text-emerald-950">
                {isHi ? 'कुण्डली रिपोर्ट सफलतापूर्वक तैयार!' : 'Kundali Report Created!'}
              </h3>
              <p className="text-xs text-emerald-800 font-bold mt-0.5">
                {isHi ? 'विस्तृत वैदिक PDF डाउनलोड हो चुकी है।' : 'Detailed Vedic PDF Downloaded.'}
              </p>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => startPdfGeneration(activeGeneratingTier)}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 text-white font-black text-xs shadow-md hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>{isHi ? '📥 PDF पुनः डाउनलोड करें' : 'Download PDF Again'}</span>
              </button>

              <button
                type="button"
                onClick={() => setDownloadSuccessModal(false)}
                className="w-full py-1.5 text-xs text-gray-500 hover:text-gray-700 font-bold"
              >
                {isHi ? 'पूर्ण (बंद करें)' : 'Done (Close)'}
              </button>
            </div>
          </div>
        </div>
      )}

      <VastuCompassModal
        isOpen={showVastuModal}
        onClose={() => setShowVastuModal(false)}
        language={language}
      />
    </div>
  );
};
