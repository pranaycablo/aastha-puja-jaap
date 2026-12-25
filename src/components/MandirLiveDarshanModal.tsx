import React, { useState, useMemo, useEffect } from 'react';
import { MandirDarshanItem, MANDIR_LIVE_DARSHAN_LIST } from '../data/mandirLiveDarshanData';
import { MantraItem, LanguageCode } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { loadCachedDarshanImage } from '../utils/cloudImageLoader';
import { AdMobNativeCard } from './AdMobNativeCard';
import {
  MapPin,
  Clock,
  Sparkles,
  Search,
  Play,
  X,
  Maximize2,
  Tv
} from 'lucide-react';

interface MandirLiveDarshanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMantraAndChant: (mantra: MantraItem) => void;
  language?: LanguageCode;
}

function isVerifiedYoutubeEmbed(url?: string): boolean {
  if (!url) return false;
  return /(?:youtube\.com|youtube-nocookie\.com)\/embed\/(?:live_stream\?channel=UC[a-zA-Z0-9_-]{22}|(?!live_stream)[a-zA-Z0-9_-]{11})(?:$|[?&])/i.test(
    url
  );
}

const CloudDarshanImg: React.FC<{
  src: string;
  alt: string;
  className?: string;
  ariaHidden?: boolean;
}> = ({ src, alt, className = '', ariaHidden }) => {
  const [resolvedSrc, setResolvedSrc] = useState<string>(src);
  useEffect(() => {
    let cancelled = false;
    loadCachedDarshanImage(src).then((url) => {
      if (!cancelled && url) setResolvedSrc(url);
    });
    return () => { cancelled = true; };
  }, [src]);

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      aria-hidden={ariaHidden}
      decoding="async"
      onError={(e) => {
        const target = e.currentTarget;
        if (!target.src.includes('real_shiva.jpg')) {
          target.src = '/images/deities/real_shiva.jpg';
        }
      }}
      className={className}
    />
  );
};

// Falling flower petal item definition
interface FlowerPetal {
  id: number;
  left: number; // 0 to 100%
  size: number; // 18 to 36 px
  duration: number; // 2.2s to 4.2s
  delay: number; // 0s to 1.5s
  type: 'marigold' | 'rose' | 'lotus' | 'jasmine';
  symbol: string;
}

// Daan causes
const DAAN_CAUSES = [
  { id: 'mandir_seva', label: '🛕 मन्दिर नित्य पूजा, दीप व शृंगार सेवा' },
  { id: 'gau_seva', label: '🐄 श्री गौ सेवा (चारा, जल व संरक्षण)' },
  { id: 'annadan', label: '🍚 साधु-संत एवं निर्धन अन्नक्षेत्र सेवा' },
  { id: 'ved_shala', label: '📖 वेद पाठशाला, गुरुकुल व धर्म संस्कृति' }
];

const PRESET_AMOUNTS = [11, 21, 51, 101, 501, 1100];

export const MandirLiveDarshanModal: React.FC<MandirLiveDarshanModalProps> = ({
  isOpen,
  onClose,
  onSelectMantraAndChant,
  language = 'hi'
}) => {
  const isHi = language === 'hi';
  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'char_dham' | 'jyotirlinga' | 'shaktipeeth' | 'maha_mandir'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Track visual view mode ('mandir' vs 'deity') for each temple card in the list
  const [cardViewModes, setCardViewModes] = useState<Record<string, 'mandir' | 'deity'>>({});

  // Active Interactive Sanctum Darshan Temple
  const [activeDarshanTemple, setActiveDarshanTemple] = useState<MandirDarshanItem | null>(null);
  const [sanctumViewMode, setSanctumViewMode] = useState<'deity' | 'mandir' | 'live'>('deity');
  const [showFullscreenZoom, setShowFullscreenZoom] = useState<boolean>(false);
  const [isYoutubeFullscreen, setIsYoutubeFullscreen] = useState<boolean>(false);

  // Always reset scroll to top on open or filter change
  React.useEffect(() => {
    if (isOpen) {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
      window.scrollTo(0, 0);
    }
  }, [isOpen, selectedFilter, activeDarshanTemple]);

  // Ritual Offerings States
  const [flowerShowerActive, setFlowerShowerActive] = useState<boolean>(false);
  const [flowerPetals, setFlowerPetals] = useState<FlowerPetal[]>([]);
  const [jalAbhishekActive, setJalAbhishekActive] = useState<boolean>(false);
  const [chandanActive, setChandanActive] = useState<boolean>(false);
  const [diyaActive, setDiyaActive] = useState<boolean>(false);
  const [bellRinging, setBellRinging] = useState<boolean>(false);
  const [shankhActive, setShankhActive] = useState<boolean>(false);

  // Offerings Counters
  const [offeringCounts, setOfferingCounts] = useState<{
    flowers: number;
    jal: number;
    chandan: number;
    aarti: number;
    bell: number;
    shankh: number;
  }>({
    flowers: 0,
    jal: 0,
    chandan: 0,
    aarti: 0,
    bell: 0,
    shankh: 0
  });

  // Daan (Donation) Modal State
  const [showDaanModal, setShowDaanModal] = useState<boolean>(false);
  const [daanAmount, setDaanAmount] = useState<number>(51);
  const [customAmountInput, setCustomAmountInput] = useState<string>('');
  const [selectedCause, setSelectedCause] = useState<string>(DAAN_CAUSES[0].id);
  const [devoteeName, setDevoteeName] = useState<string>('');
  const [devoteeGotra, setDevoteeGotra] = useState<string>('');
  const [devoteePrayer, setDevoteePrayer] = useState<string>('');
  const [daanSubmittedReceipt, setDaanSubmittedReceipt] = useState<{
    id: string;
    amount: number;
    causeName: string;
    templeName: string;
    deityName: string;
    name: string;
    gotra: string;
    date: string;
  } | null>(null);

  // Generate realistic flower particles when flower shower is triggered
  useEffect(() => {
    if (flowerShowerActive) {
      const petalTypes: Array<{ type: 'marigold' | 'rose' | 'lotus' | 'jasmine'; symbol: string }> = [
        { type: 'marigold', symbol: '🏵️' },
        { type: 'rose', symbol: '🌹' },
        { type: 'lotus', symbol: '🪷' },
        { type: 'jasmine', symbol: '🌼' },
        { type: 'marigold', symbol: '🌸' }
      ];

      const newPetals: FlowerPetal[] = Array.from({ length: 48 }, (_, i) => {
        const pType = petalTypes[i % petalTypes.length];
        return {
          id: Date.now() + i,
          left: Math.random() * 92 + 4, // 4% to 96%
          size: Math.floor(Math.random() * 18) + 18, // 18px to 36px
          duration: Math.random() * 1.8 + 2.2, // 2.2s to 4.0s
          delay: Math.random() * 1.2, // 0 to 1.2s
          type: pType.type,
          symbol: pType.symbol
        };
      });

      setFlowerPetals(newPetals);
      const timer = setTimeout(() => {
        setFlowerShowerActive(false);
      }, 4200);

      return () => clearTimeout(timer);
    }
  }, [flowerShowerActive]);

  const filteredTemples = useMemo(() => {
    let list = MANDIR_LIVE_DARSHAN_LIST;
    if (selectedFilter === 'char_dham') {
      const charDhamIds = [
        'badrinath',
        'dwarkadhish',
        'jagannath_puri',
        'rameshwaram_jyotirlinga',
        'kedarnath',
        'gangotri',
        'yamunotri'
      ];
      list = list.filter((t) => t.category === 'char_dham' || charDhamIds.includes(t.id));
    } else if (selectedFilter === 'jyotirlinga') {
      const jyotirlingaIds = [
        'somnath',
        'mallikarjuna',
        'mahakaleshwar',
        'omkareshwar',
        'kedarnath',
        'bhimashankar',
        'kashi_vishwanath',
        'trimbakeshwar',
        'baidyanath',
        'nageshwar',
        'rameshwaram_jyotirlinga',
        'grishneshwar'
      ];
      list = list.filter((t) => t.category === 'jyotirlinga' || jyotirlingaIds.includes(t.id));
    } else if (selectedFilter === 'shaktipeeth') {
      const shaktipeethIds = [
        'kamakhya_devi',
        'vaishno_devi',
        'kalighat_shaktipeeth',
        'jwalamukhi_shaktipeeth',
        'kolhapur_mahalakshmi',
        'naina_devi_shaktipeeth',
        'harsiddhi_shaktipeeth',
        'vishalakshi_shaktipeeth',
        'ambaji_shaktipeeth',
        'chhinnamastika_shaktipeeth'
      ];
      list = list.filter((t) => t.category === 'shaktipeeth' || shaktipeethIds.includes(t.id));
    } else if (selectedFilter === 'maha_mandir') {
      const mandirIds = [
        'ayodhya_ram_mandir',
        'banke_bihari',
        'tirupati_balaji',
        'siddhivinayak',
        'shirdi_sai',
        'meenakshi_temple'
      ];
      list = list.filter((t) => t.category === 'maha_mandir' || mandirIds.includes(t.id));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.nameEn.toLowerCase().includes(q) ||
          t.deity.toLowerCase().includes(q) ||
          t.location.toLowerCase().includes(q) ||
          t.state.toLowerCase().includes(q)
      );
    }
    return list;
  }, [selectedFilter, searchQuery]);

  const toggleCardView = (templeId: string, mode: 'mandir' | 'deity') => {
    setCardViewModes((prev) => ({
      ...prev,
      [templeId]: mode
    }));
  };

  // Open Full Sanctum Garbhagriha Interactive Darshan (supports direct in-app YouTube Live mode)
  const handleOpenDarshan = (temple: MandirDarshanItem, initialMode: 'deity' | 'mandir' | 'live' = 'deity') => {
    setActiveDarshanTemple(temple);
    setSanctumViewMode(initialMode);
    setIsYoutubeFullscreen(false);
    if (initialMode !== 'live') {
      audioEngine.playTempleBell('kashi_brass', 0.9);
    }
  };

  // ==========================================
  // RITUAL OFFERING HANDLERS
  // ==========================================

  // 1. जल अर्पण (Jal / Ganga Jal Abhishek)
  const handleOfferJal = () => {
    setJalAbhishekActive(true);
    setOfferingCounts((prev) => ({ ...prev, jal: prev.jal + 1 }));
    audioEngine.playJalAbhishek(3.0);
    setTimeout(() => setJalAbhishekActive(false), 3200);
  };

  // 2. पुष्प वर्षा (Real Flower Shower Falling from Top to Bottom)
  const handleTriggerFlowerShower = () => {
    setFlowerShowerActive(true);
    setOfferingCounts((prev) => ({ ...prev, flowers: prev.flowers + 1 }));
    audioEngine.playFlowerShower();
  };

  // 3. चन्दन अर्पण (Sandalwood Tilak Offering)
  const handleOfferChandan = () => {
    setChandanActive(true);
    setOfferingCounts((prev) => ({ ...prev, chandan: prev.chandan + 1 }));
    audioEngine.playChandanTilak();
    setTimeout(() => setChandanActive(false), 3500);
  };

  // 4. दीपक व कर्पूर आरती (Diya / Aarti Parikrama)
  const handleTriggerDiya = () => {
    setDiyaActive(true);
    setOfferingCounts((prev) => ({ ...prev, aarti: prev.aarti + 1 }));
    audioEngine.playDiyaAarti();
    setTimeout(() => setDiyaActive(false), 3800);
  };

  // 5. मन्दिर घण्टी नाद (Temple Brass Bell Ring)
  const handleRingBell = () => {
    setBellRinging(true);
    setOfferingCounts((prev) => ({ ...prev, bell: prev.bell + 1 }));
    audioEngine.playTempleBell('kashi_brass', 1.0);
    setTimeout(() => setBellRinging(false), 1400);
  };

  // 6. दिव्य शंखनाद (Sacred Shankhnaad)
  const handleBlowShankh = () => {
    setShankhActive(true);
    setOfferingCounts((prev) => ({ ...prev, shankh: prev.shankh + 1 }));
    audioEngine.playShankh('panchjanya', 1.0);
    setTimeout(() => setShankhActive(false), 3600);
  };

  // 7. दान अर्पण (Daan / Dakshina Offering)
  const handleOpenDaan = () => {
    setShowDaanModal(true);
    setDaanSubmittedReceipt(null);
  };

  const handleConfirmDaan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDarshanTemple) return;

    const finalAmount = customAmountInput ? parseInt(customAmountInput, 10) || daanAmount : daanAmount;
    const causeObj = DAAN_CAUSES.find((c) => c.id === selectedCause) || DAAN_CAUSES[0];

    audioEngine.playCoinDrop();

    const receipt = {
      id: `SANKALP-${Date.now().toString().slice(-6)}`,
      amount: finalAmount,
      causeName: causeObj.label,
      templeName: activeDarshanTemple.name,
      deityName: activeDarshanTemple.deity,
      name: devoteeName.trim() || 'श्रद्धालु भक्त',
      gotra: devoteeGotra.trim() || 'कश्यप / सर्वगोत्र',
      date: new Date().toLocaleDateString('hi-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    };

    setDaanSubmittedReceipt(receipt);
  };

  const handleStartChanting = (temple: MandirDarshanItem) => {
    const customMantra: MantraItem = {
      id: `mandir-${temple.id}`,
      name: `${temple.name} - ${temple.deityMantraName}`,
      text: temple.deityMantra,
      deity: 'tridev',
      deityLabel: temple.deity,
      category: 'naam_jaap',
      categoryLabel: temple.name,
      meaning: `${temple.name} (${temple.location}, ${temple.state}) के अधिष्ठाता ${temple.deity} का पावन जप।`,
      benefits: temple.significance,
      siddhiVidhi: `प्रतिदिन ${temple.name} का ध्यान कर पूर्व मुख होकर कम से कम 1 या 3 माला जप करें।`,
      samagri: 'रुद्राक्ष या तुलसी माला, शुद्ध गाय के घी का दीपक।',
      bestTiming: temple.aartiTimings
    };

    onSelectMantraAndChant(customMantra);
    setActiveDarshanTemple(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true" className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 bg-[#FFFBF5] animate-fadeIn">
      <div className="relative w-full max-w-4xl h-full flex flex-col bg-gradient-to-b from-[#5C1A0B] via-[#7C2D12] to-[#4A1408] text-amber-50 rounded-3xl border-2 border-amber-400/70 shadow-lg overflow-hidden">
        
        {/* ======================================================== */}
        {/* HEADER BAR */}
        {/* ======================================================== */}
        <div className="p-3.5 sm:p-4 aastha-chrome-top flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-2xl bg-white/20 border border-orange-100/50 flex items-center justify-center text-xl shrink-0">
              🛕
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center flex-wrap gap-1.5">
                <h2 className="text-sm sm:text-xl font-extrabold text-white tracking-wide leading-snug">
                  {isHi ? 'चार धाम, 12 ज्योतिर्लिंग व 51 शक्तिपीठ दर्शन' : 'Char Dham, 12 Jyotirlinga & 51 Shaktipeeth Darshan'}
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-white/25 text-white text-[10px] sm:text-xs font-bold uppercase flex items-center gap-1 shrink-0">
                  <span>🕉️</span>
                  <span>साक्षात् दर्शन</span>
                </span>
              </div>
              <p className="text-[11px] text-amber-300/80 truncate">
                {isHi
                  ? 'असली मन्दिर व भगवान के दिव्य विग्रह • जल, पुष्प वर्षा, चन्दन, आरती व दान अर्पण'
                  : 'Real Temple & Vigraha Darshan • Jal, Flowers, Chandan, Diya & Daan Offering'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-amber-200 transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ======================================================== */}
        {/* SEARCH BAR */}
        {/* ======================================================== */}
        <div className="p-2.5 sm:p-3 bg-black/40 border-b border-amber-900/60 shrink-0">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isHi
                  ? 'मंदिर, धाम या देवता खोजें (उदा. केदारनाथ, बद्रीनाथ, काशी, अयोध्या, महाकाल, तिरुपति)...'
                  : 'Search shrine or deity (e.g. Kedarnath, Badrinath, Kashi, Ayodhya, Mahakal)...'
              }
              className="w-full pl-10 pr-10 py-2 rounded-xl bg-black/60 border border-amber-500/50 text-amber-100 placeholder-amber-400/40 text-xs sm:text-sm focus:outline-none focus:border-amber-400 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs bg-amber-900/60 hover:bg-amber-800 text-amber-200 px-2 py-0.5 rounded cursor-pointer"
              >
                हटाएं
              </button>
            )}
          </div>
        </div>

        {/* ======================================================== */}
        {/* FILTER CATEGORY TABS */}
        {/* ======================================================== */}
        <div className="px-3 py-2 bg-black/30 border-b border-amber-900/40 overflow-x-auto flex gap-1.5 shrink-0 scrollbar-none text-xs">
          {[
            { id: 'all', label: isHi ? 'सभी पावन धाम' : 'All Shrines', icon: '🚩' },
            { id: 'char_dham', label: isHi ? 'चार धाम' : 'Char Dham', icon: '🏔️' },
            { id: 'jyotirlinga', label: isHi ? '12 ज्योतिर्लिंग' : '12 Jyotirlingas', icon: '🔱' },
            { id: 'shaktipeeth', label: isHi ? '51 शक्तिपीठ' : '51 Shaktipeeths', icon: '🌸' },
            { id: 'maha_mandir', label: isHi ? 'प्रमुख महामंदिर' : 'Major Temples', icon: '🛕' }
          ].map((tab) => {
            const isSelected = selectedFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedFilter(tab.id as any)}
                className={`px-3 py-1 rounded-xl font-bold whitespace-nowrap transition-all flex items-center gap-1 shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-600 text-stone-950 shadow-md ring-2 ring-amber-300'
                    : 'bg-stone-900/80 hover:bg-stone-800 text-amber-200/80 border border-amber-800/40'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ======================================================== */}
        {/* TEMPLE CARDS LIST */}
        {/* ======================================================== */}
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredTemples.map((temple) => {
              const currentView = cardViewModes[temple.id] || 'mandir';
              const activeImage = currentView === 'mandir' ? temple.mandirImageUrl : temple.deityImageUrl;

              return (
                <div
                  key={temple.id}
                  className="rounded-3xl bg-gradient-to-b from-[#2A0C07] to-[#1A0403] border-2 border-amber-500/40 hover:border-amber-400 shadow-xl overflow-hidden flex flex-col justify-between transition-all group"
                >
                  {/* Temple / Deity Banner Frame with Dual Toggle - 100% Full Uncropped View */}
                  <div 
                    onClick={() => handleOpenDarshan(temple)}
                    className="relative h-56 sm:h-64 w-full overflow-hidden bg-stone-950 cursor-pointer flex items-center justify-center p-2"
                  >
                    {/* Lightweight radial glow backdrop (eliminates 33x duplicate image decodes & GPU blur layers) */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.22),transparent_72%)] pointer-events-none"
                    />
                    {/* Main crisp uncropped image - 100% full view */}
                    <CloudDarshanImg
                      src={activeImage}
                      alt={temple.name}
                      className="relative z-5 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2A0C07] via-transparent to-black/25 pointer-events-none z-6" />

                    {/* Category Badge & Dual Darshan Toggle Switch */}
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 z-10 pointer-events-none">
                      <span className="px-2 py-0.5 rounded-full bg-black/85 text-amber-300 text-[11px] font-bold border border-amber-400/50 shadow-md truncate max-w-[52%]">
                        {temple.categoryLabel}
                      </span>

                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="pointer-events-auto flex items-center bg-black/85 rounded-xl p-0.5 border border-amber-400/60 shadow-lg text-[11px] shrink-0"
                      >
                        <button
                          type="button"
                          onClick={() => toggleCardView(temple.id, 'mandir')}
                          className={`px-2 py-0.5 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
                            currentView === 'mandir'
                              ? 'bg-amber-400 text-stone-950 shadow-xs'
                              : 'text-amber-200 hover:text-white'
                          }`}
                        >
                          🛕 मन्दिर
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCardView(temple.id, 'deity')}
                          className={`px-2 py-0.5 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
                            currentView === 'deity'
                              ? 'bg-amber-400 text-stone-950 shadow-xs'
                              : 'text-amber-200 hover:text-white'
                          }`}
                        >
                          🕉️ विग्रह
                        </button>
                      </div>
                    </div>

                    {/* Title & Location on Image Bottom */}
                    <div className="absolute bottom-2.5 left-3 right-3 z-10">
                      <h3 className="text-base sm:text-lg font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                        {temple.name}
                      </h3>
                      <div className="flex items-center gap-2 text-[11px] text-amber-300 font-semibold drop-shadow-sm">
                        <span className="flex items-center gap-0.5">
                          <MapPin className="w-3 h-3 text-amber-400" />
                          <span>{temple.location}, {temple.state}</span>
                        </span>
                        <span>•</span>
                        <span className="text-amber-200 font-bold">{temple.deity}</span>
                      </div>
                    </div>
                  </div>

                  {/* Content & Description */}
                  <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between space-y-2.5">
                    <p className="text-xs text-stone-300 leading-relaxed line-clamp-2">
                      {temple.description}
                    </p>

                    {/* Aarti Timing Box */}
                    <div className="p-2 rounded-xl bg-black/40 border border-amber-800/40 text-xs text-amber-200 flex items-start gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-amber-300">आरती व दर्शन समय: </strong>
                        <span>{temple.aartiTimings}</span>
                      </div>
                    </div>

                    {/* Deity Mantra Box */}
                    <div className="p-2 rounded-xl bg-amber-950/40 border border-amber-600/30 text-xs">
                      <div className="text-amber-400 font-bold mb-0.5 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-yellow-400" />
                        <span>{temple.deityMantraName}:</span>
                      </div>
                      <p className="font-serif text-amber-100 text-xs truncate">
                        {temple.deityMantra}
                      </p>
                    </div>

                    {/* Primary Action Buttons (Darshan, In-App Live Darshan Video, Chant) */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      {/* BUTTON 1: साक्षात् दर्शन एवं पूजन अर्पण */}
                      <button
                        type="button"
                        onClick={() => handleOpenDarshan(temple, 'deity')}
                        className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:brightness-110 text-stone-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer ring-1 ring-yellow-200"
                      >
                        <span>🙏</span>
                        <span>दर्शन व अर्पण</span>
                      </button>

                      {/* BUTTON 2: इन-ऐप लाइव दर्शन (सीधे ऐप के अंदर वीडियो चलेगा) */}
                      <button
                        type="button"
                        onClick={() => handleOpenDarshan(temple, 'live')}
                        className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:brightness-110 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all ring-1 ring-rose-400/50 cursor-pointer"
                      >
                        <Tv className="w-3.5 h-3.5" />
                        <span>लाइव दर्शन</span>
                      </button>

                      {/* BUTTON 3: धाम का पावन मंत्र जपें */}
                      <button
                        type="button"
                        onClick={() => handleStartChanting(temple)}
                        className="col-span-2 py-2 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-200 font-bold text-xs flex items-center justify-center gap-1.5 border border-amber-500/40 active:scale-95 transition-all cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                        <span>📿 मंत्र जपें</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Native Ad Banner */}
          <div className="pt-2">
            <AdMobNativeCard language={language} variant="banner" slotName="Mandir Live Darshan" />
          </div>
        </div>

        {/* ======================================================== */}
        {/* 🙏 INTERACTIVE SANCTUM GARBHAGRIHA DARSHAN (साक्षात् दर्शन एवं पूजन) */}
        {/* ======================================================== */}
        {activeDarshanTemple && (
          <div className="fixed inset-0 z-[60] bg-[#FFFDF9] flex flex-col w-full h-full pb-14 overflow-hidden animate-fadeIn">
            <div className="relative w-full max-w-xl bg-gradient-to-b from-[#1E0804] via-[#2A0C06] to-[#120202] rounded-3xl border-2 border-amber-400 p-3 sm:p-4 shadow-2xl flex flex-col gap-2.5 text-white h-full overflow-hidden">
              
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setActiveDarshanTemple(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center font-bold text-base active:scale-95 transition-all cursor-pointer z-30 shadow-md"
              >
                ✕
              </button>

              {/* Top Details & Title */}
              <div className="pr-10">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-stone-950 text-xs font-black uppercase flex items-center gap-1">
                    <span>🕉️</span>
                    <span>साक्षात् गर्भगृह दर्शन</span>
                  </span>
                  <span className="text-xs text-amber-300 font-bold">
                    {activeDarshanTemple.location}, {activeDarshanTemple.state}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-black text-amber-200 mt-0.5 truncate">
                  {activeDarshanTemple.name}
                </h3>
              </div>

              {/* View Switch: विग्रह vs मन्दिर vs इन-ऐप लाइव YouTube */}
              <div className="flex items-center justify-between bg-black/40 px-2 py-1 rounded-xl border border-amber-500/30 text-[11px] gap-1 overflow-x-auto">
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSanctumViewMode('deity')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                      sanctumViewMode === 'deity'
                        ? 'bg-amber-400 text-stone-950 shadow-md'
                        : 'text-amber-200 hover:text-white'
                    }`}
                  >
                    🕉️ साक्षात् विग्रह
                  </button>
                  <button
                    type="button"
                    onClick={() => setSanctumViewMode('mandir')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                      sanctumViewMode === 'mandir'
                        ? 'bg-amber-400 text-stone-950 shadow-md'
                        : 'text-amber-200 hover:text-white'
                    }`}
                  >
                    🛕 मन्दिर वास्तु
                  </button>
                  <button
                    type="button"
                    onClick={() => setSanctumViewMode('live')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1 ${
                      sanctumViewMode === 'live'
                        ? 'bg-red-600 text-white shadow-md ring-1 ring-rose-300'
                        : 'text-rose-300 hover:text-white'
                    }`}
                  >
                    <Tv className="w-3 h-3" />
                    <span>लाइव दर्शन</span>
                  </button>
                </div>
                <div className="text-xs text-amber-300/80 hidden sm:block truncate">
                  {activeDarshanTemple.deity}
                </div>
              </div>

              {/* ======================================================== */}
              {/* SANCTUM FRAME (IN-APP YOUTUBE LIVE PLAYER WITH FULLSCREEN OR UNCHOPPED GARBHAGRIHA VIEW) */}
              {/* ======================================================== */}
              {sanctumViewMode === 'live' ? (
                isVerifiedYoutubeEmbed(activeDarshanTemple.embedLiveStreamUrl) ? (
                <div
                  className={
                    isYoutubeFullscreen
                      ? 'fixed inset-0 z-[120] bg-black flex flex-col w-full max-w-full h-full'
                      : 'relative w-full h-[360px] sm:h-[440px] rounded-2xl overflow-hidden bg-black border-2 border-red-500/70 shadow-[inset_0_0_50px_rgba(0,0,0,0.95)] flex flex-col'
                  }
                >
                  <iframe
                    key={activeDarshanTemple.id}
                    src={activeDarshanTemple.embedLiveStreamUrl}
                    title={`${activeDarshanTemple.name} Live Darshan`}
                    className="w-full flex-1 border-0 bg-black"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                  <div className="px-3 py-1.5 bg-stone-950/95 border-t border-amber-500/30 flex items-center justify-between text-[11px] text-amber-200">
                    <span className="truncate">📺 {activeDarshanTemple.name} — इन-ऐप लाइव दर्शन</span>
                    <button
                      type="button"
                      onClick={() => setIsYoutubeFullscreen((prev) => !prev)}
                      className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-black shrink-0 ml-2 flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
                    >
                      <Maximize2 className="w-3 h-3" />
                      <span>{isYoutubeFullscreen ? 'सामान्य स्क्रीन' : 'फ़ुल स्क्रीन'}</span>
                    </button>
                  </div>
                </div>
                ) : (
                <div className="relative w-full h-[360px] sm:h-[440px] rounded-2xl overflow-hidden bg-gradient-to-b from-[#1A0503] to-black border-2 border-amber-500/60 flex flex-col items-center justify-center p-5 text-center space-y-3">
                  <div className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-amber-400/70 shadow-lg bg-black flex items-center justify-center">
                    <CloudDarshanImg
                      src={activeDarshanTemple.deityImageUrl}
                      alt={activeDarshanTemple.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="space-y-1 max-w-sm">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[11px] font-bold">
                      {isHi ? 'लाइव स्ट्रीम सूचना' : 'Live Stream Notice'}
                    </span>
                    <h4 className="text-sm font-black text-amber-200">
                      {isHi
                        ? `${activeDarshanTemple.name} का सीधा YouTube लाइव अभी उपलब्ध नहीं है`
                        : `Direct YouTube Live for ${activeDarshanTemple.nameEn} is currently unavailable`}
                    </h4>
                    <p className="text-xs text-stone-300">
                      {isHi
                        ? `आरती समय: ${activeDarshanTemple.aartiTimings}`
                        : `Aarti Timings: ${activeDarshanTemple.aartiTimings}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSanctumViewMode('deity')}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 font-black text-xs shadow-md active:scale-95 transition-all cursor-pointer"
                  >
                    {isHi ? '🕉️ साक्षात् विग्रह दर्शन व पूजन करें' : '🕉️ Open Sanctum Darshan & Puja'}
                  </button>
                </div>
                )
              ) : (
              <div className="relative w-full h-[360px] sm:h-[440px] rounded-2xl overflow-hidden bg-black border-2 border-amber-500/70 shadow-[inset_0_0_50px_rgba(0,0,0,0.95)] flex items-center justify-center p-2">
                
                {/* Ambient blurred backdrop layer for sacred temple atmosphere */}
                <CloudDarshanImg
                  src={sanctumViewMode === 'deity' ? activeDarshanTemple.deityImageUrl : activeDarshanTemple.mandirImageUrl}
                  alt=""
                  ariaHidden={true}
                  className="absolute inset-0 w-full h-full object-cover filter blur-xl opacity-40 scale-125 pointer-events-none"
                />

                {/* Main 100% Full Uncropped Image showing complete Shikhara, Kalash, & Deity Vigraha */}
                <CloudDarshanImg
                  src={sanctumViewMode === 'deity' ? activeDarshanTemple.deityImageUrl : activeDarshanTemple.mandirImageUrl}
                  alt={activeDarshanTemple.name}
                  className="relative z-10 max-h-full max-w-full object-contain mx-auto drop-shadow-[0_8px_30px_rgba(0,0,0,0.95)] transition-all duration-300"
                />

                {/* Full-view Zoom Lightbox button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowFullscreenZoom(true);
                  }}
                  className="absolute bottom-2.5 right-2.5 z-35 px-2.5 py-1 rounded-xl bg-black/80 hover:bg-black/95 text-amber-300 border border-amber-400/60 text-[11px] font-bold flex items-center gap-1 shadow-lg active:scale-95 transition-all cursor-pointer"
                  title="पूरा बड़ा चित्र देखें"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span>बड़ा देखें</span>
                </button>

                {/* Subtle dark gradient overlay to give garbhagriha depth */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35 pointer-events-none z-15" />

                {/* Temple Hanging Brass Bell at Top Center (interactive tap) */}
                <div 
                  onClick={handleRingBell}
                  className="absolute top-1 left-1/2 -translate-x-1/2 cursor-pointer z-30 flex flex-col items-center group"
                  title="घंटी बजाएं"
                >
                  <div className="w-1 h-6 bg-gradient-to-b from-amber-700 to-yellow-600 rounded-full" />
                  <div 
                    className={`text-2xl sm:text-3xl filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)] transition-transform ${
                      bellRinging ? 'animate-[templeBellSwing_1.2s_ease-in-out]' : 'group-hover:scale-110'
                    }`}
                  >
                    🔔
                  </div>
                  {bellRinging && (
                    <div className="absolute -bottom-2 w-10 h-10 rounded-full border border-yellow-300 animate-[shankhSoundwave_1.2s_ease-out] pointer-events-none" />
                  )}
                </div>

                {/* =================================================== */}
                {/* 1. जल अभिषेक एनिमेशन (Jal Abhishek Stream Cascading Down) */}
                {/* =================================================== */}
                {jalAbhishekActive && (
                  <div className="absolute inset-0 pointer-events-none z-20 flex flex-col items-center">
                    {/* Golden Kalash pouring water at top */}
                    <div className="pt-2 text-3xl sm:text-4xl animate-bounce drop-shadow-lg">
                      🏺
                    </div>
                    {/* Shimmering Crystalline Water Stream Cascading Down */}
                    <div className="w-3.5 sm:w-4 flex-1 bg-gradient-to-b from-cyan-200/90 via-sky-300/80 to-cyan-100/90 rounded-full shadow-[0_0_15px_rgba(56,189,248,0.9)] animate-[jalStreamFlow_2.5s_infinite]" />
                    {/* Water Splash at bottom */}
                    <div className="w-24 h-6 rounded-full bg-cyan-300/40 filter blur-xs animate-[waterSplashRing_1s_infinite]" />
                    <div className="absolute bottom-6 px-3 py-1 rounded-full bg-black/80 text-cyan-200 text-[11px] font-bold border border-cyan-400">
                      💧 पवित्र गंगाजल अभिषेक समर्पित!
                    </div>
                  </div>
                )}

                {/* =================================================== */}
                {/* 2. पुष्प वर्षा एनिमेशन (Real Flower Shower Falling from Top to Bottom) */}
                {/* =================================================== */}
                {flowerShowerActive && (
                  <div className="absolute inset-0 pointer-events-none z-25 overflow-hidden">
                    {flowerPetals.map((petal) => (
                      <span
                        key={petal.id}
                        className="absolute select-none pointer-events-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
                        style={{
                          left: `${petal.left}%`,
                          fontSize: `${petal.size}px`,
                          animation: `fallPetalsNatural ${petal.duration}s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${petal.delay}s forwards`,
                          willChange: 'transform, top, opacity'
                        }}
                      >
                        {petal.symbol}
                      </span>
                    ))}
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/80 text-yellow-300 text-[11px] font-bold border border-yellow-400 shadow-lg animate-pulse">
                      🌸 दिव्य पुष्प वर्षा समर्पित!
                    </div>
                  </div>
                )}

                {/* =================================================== */}
                {/* 3. चन्दन तिलक एनिमेशन (Glowing Tilak on Deity Forehead) */}
                {/* =================================================== */}
                {chandanActive && (
                  <div className="absolute inset-0 pointer-events-none z-20 flex flex-col items-center justify-center">
                    {/* Glowing Tilak on forehead region */}
                    <div className="relative -top-8 flex flex-col items-center">
                      <div className="w-5 h-8 bg-gradient-to-b from-yellow-300 via-amber-400 to-red-500 rounded-full shadow-[0_0_25px_rgba(250,204,21,1)] animate-ping" />
                      <div className="w-7 h-10 bg-gradient-to-b from-yellow-200 via-amber-400 to-red-600 rounded-full shadow-[0_0_30px_rgba(245,158,11,1)] absolute top-0" />
                    </div>
                    <div className="absolute bottom-6 px-3 py-1 rounded-full bg-black/80 text-amber-200 text-[11px] font-bold border border-amber-400">
                      🪵 सुगन्धित चन्दन-केसर तिलक समर्पित!
                    </div>
                  </div>
                )}

                {/* =================================================== */}
                {/* 4. कर्पूर व दीपक आरती एनिमेशन (Diya Parikrama Orbit) */}
                {/* =================================================== */}
                {diyaActive && (
                  <div className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center">
                    {/* Diya moving in circular Aarti motion */}
                    <div className="animate-[aartiClockwiseOrbit_3.5s_linear_infinite] flex flex-col items-center">
                      <span className="text-4xl filter drop-shadow-[0_0_20px_rgba(251,191,36,1)]">
                        🪔
                      </span>
                      <div className="w-16 h-16 rounded-full bg-amber-400/30 filter blur-md -mt-6" />
                    </div>
                    <div className="absolute bottom-6 px-3 py-1 rounded-full bg-black/80 text-yellow-200 text-[11px] font-bold border border-yellow-400">
                      🪔 कर्पूर आरती व दीप दर्शन!
                    </div>
                  </div>
                )}

                {/* =================================================== */}
                {/* 5. शंखनाद एनिमेशन (Shankhnaad Radiating Waves) */}
                {/* =================================================== */}
                {shankhActive && (
                  <div className="absolute inset-0 pointer-events-none z-20 flex flex-col items-center justify-center">
                    <div className="relative flex items-center justify-center">
                      <span className="text-5xl filter drop-shadow-[0_0_20px_rgba(255,255,255,0.9)] animate-pulse">
                        🐚
                      </span>
                      <div className="absolute w-24 h-24 rounded-full border-2 border-white/80 animate-[shankhSoundwave_2s_ease-out_infinite]" />
                      <div className="absolute w-36 h-36 rounded-full border border-amber-300/80 animate-[shankhSoundwave_2s_ease-out_0.6s_infinite]" />
                    </div>
                    <div className="absolute bottom-6 px-3 py-1 rounded-full bg-black/80 text-amber-100 text-[11px] font-bold border border-amber-300">
                      🐚 पावन शंखनाद गुंजायमान!
                    </div>
                  </div>
                )}

                {/* Bottom Shloka Banner inside sanctum */}
                <div className="absolute bottom-2 left-2 right-2 text-center pointer-events-none z-15">
                  <p className="text-xs sm:text-[11px] font-serif text-amber-100 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-xl border border-amber-500/40 inline-block shadow-lg">
                    {activeDarshanTemple.deityMantra}
                  </p>
                </div>
              </div>
              )}

              {/* ======================================================== */}
              {/* 7 SACRED OFFERING BUTTONS (जल, पुष्प, चन्दन, दीपक, घण्टी, शंख, दान) */}
              {/* ======================================================== */}
              <div className="bg-black/60 p-2 sm:p-2.5 rounded-2xl border border-amber-500/40 shadow-inner">
                <div className="text-xs font-black text-amber-300 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>🙏 पावन पूजन अर्पण (क्लिक कर समर्पित करें)</span>
                  <span className="text-stone-400 font-normal">
                    पुष्प: {offeringCounts.flowers} • जल: {offeringCounts.jal} • दीप: {offeringCounts.aarti}
                  </span>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                  {/* 1. जल अर्पण */}
                  <button
                    type="button"
                    onClick={handleOfferJal}
                    className="flex flex-col items-center justify-center p-1.5 rounded-xl bg-gradient-to-b from-cyan-950 to-blue-950 hover:from-cyan-900 border border-cyan-500/50 active:scale-90 transition-all cursor-pointer shadow-md"
                    title="पवित्र जल / गंगाजल अभिषेक"
                  >
                    <span className="text-lg sm:text-xl">💧</span>
                    <span className="text-xs sm:text-xs font-bold text-cyan-200 mt-0.5">जल</span>
                  </button>

                  {/* 2. पुष्प वर्षा */}
                  <button
                    type="button"
                    onClick={handleTriggerFlowerShower}
                    className="flex flex-col items-center justify-center p-1.5 rounded-xl bg-gradient-to-b from-rose-950 to-red-950 hover:from-rose-900 border border-rose-500/50 active:scale-90 transition-all cursor-pointer shadow-md"
                    title="दिव्य पुष्प वर्षा"
                  >
                    <span className="text-lg sm:text-xl">🌸</span>
                    <span className="text-xs sm:text-xs font-bold text-rose-200 mt-0.5">पुष्प</span>
                  </button>

                  {/* 3. चन्दन अर्पण */}
                  <button
                    type="button"
                    onClick={handleOfferChandan}
                    className="flex flex-col items-center justify-center p-1.5 rounded-xl bg-gradient-to-b from-amber-950 to-yellow-950 hover:from-amber-900 border border-amber-500/50 active:scale-90 transition-all cursor-pointer shadow-md"
                    title="सुगन्धित चन्दन-केसर तिलक"
                  >
                    <span className="text-lg sm:text-xl">🪵</span>
                    <span className="text-xs sm:text-xs font-bold text-amber-200 mt-0.5">चन्दन</span>
                  </button>

                  {/* 4. दीपक / आरती */}
                  <button
                    type="button"
                    onClick={handleTriggerDiya}
                    className="flex flex-col items-center justify-center p-1.5 rounded-xl bg-gradient-to-b from-orange-950 to-amber-950 hover:from-orange-900 border border-orange-500/50 active:scale-90 transition-all cursor-pointer shadow-md"
                    title="कर्पूर आरती व दीप"
                  >
                    <span className="text-lg sm:text-xl">🪔</span>
                    <span className="text-xs sm:text-xs font-bold text-orange-200 mt-0.5">दीपक</span>
                  </button>

                  {/* 5. घण्टी नाद */}
                  <button
                    type="button"
                    onClick={handleRingBell}
                    className="flex flex-col items-center justify-center p-1.5 rounded-xl bg-gradient-to-b from-yellow-950 to-stone-900 hover:from-yellow-900 border border-yellow-500/50 active:scale-90 transition-all cursor-pointer shadow-md"
                    title="मन्दिर की घंटी बजाएं"
                  >
                    <span className="text-lg sm:text-xl">🔔</span>
                    <span className="text-xs sm:text-xs font-bold text-yellow-200 mt-0.5">घण्टी</span>
                  </button>

                  {/* 6. शंखनाद */}
                  <button
                    type="button"
                    onClick={handleBlowShankh}
                    className="flex flex-col items-center justify-center p-1.5 rounded-xl bg-gradient-to-b from-stone-900 to-amber-950 hover:from-stone-800 border border-stone-400/50 active:scale-90 transition-all cursor-pointer shadow-md"
                    title="पावन शंखनाद"
                  >
                    <span className="text-lg sm:text-xl">🐚</span>
                    <span className="text-xs sm:text-xs font-bold text-stone-200 mt-0.5">शंख</span>
                  </button>

                  {/* 7. दान अर्पण */}
                  <button
                    type="button"
                    onClick={handleOpenDaan}
                    className="flex flex-col items-center justify-center p-1.5 rounded-xl bg-gradient-to-b from-yellow-700 to-amber-800 hover:from-yellow-600 border-2 border-yellow-300 text-stone-950 active:scale-90 transition-all cursor-pointer shadow-lg"
                    title="दान पात्र व सेवा संकल्प"
                  >
                    <span className="text-lg sm:text-xl">🪙</span>
                    <span className="text-xs sm:text-xs font-black text-stone-950 mt-0.5">दान</span>
                  </button>
                </div>
              </div>

              {/* Bottom Quick Action Bar */}
              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => handleStartChanting(activeDarshanTemple)}
                  className="py-2 px-3.5 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-500 text-stone-950 font-black flex items-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-stone-950" />
                  <span>108 बार पावन जप करें</span>
                </button>

                <button
                  type="button"
                  onClick={handleTriggerFlowerShower}
                  className="py-2 px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-amber-200 font-bold flex items-center gap-1.5 border border-amber-400/40 active:scale-95 transition-all cursor-pointer"
                >
                  <span>🌸 पुनः पुष्प वर्षा</span>
                </button>
              </div>

            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* 🪙 DAAN PATRA & SEVA SANKALPA MODAL (दान पात्र एवं संकल्प) */}
        {/* ======================================================== */}
        {showDaanModal && activeDarshanTemple && (
          <div className="fixed inset-0 z-[70] bg-[#FFFDF9] flex flex-col w-full h-full pb-14 overflow-hidden animate-fadeIn">
            <div className="relative w-full max-w-md bg-gradient-to-b from-[#2B0E07] via-[#1E0804] to-[#120202] rounded-3xl border-2 border-amber-400 p-4 sm:p-5 shadow-2xl text-white h-full overflow-y-auto">
              
              <button
                type="button"
                onClick={() => {
                  setShowDaanModal(false);
                  setDaanSubmittedReceipt(null);
                }}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm cursor-pointer z-10"
              >
                ✕
              </button>

              {!daanSubmittedReceipt ? (
                <form onSubmit={handleConfirmDaan} className="space-y-3.5">
                  <div className="text-center space-y-1">
                    <span className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-2xl shadow-inner">
                      🪙
                    </span>
                    <h3 className="text-lg font-black text-amber-200">
                      पावन दान पात्र एवं सेवा संकल्प
                    </h3>
                    <p className="text-[11px] text-stone-300">
                      {activeDarshanTemple.name} • {activeDarshanTemple.deity}
                    </p>
                  </div>

                  {/* Select Cause */}
                  <div>
                    <label className="text-xs font-bold text-amber-300 block mb-1.5">
                      1. सेवा उद्देश्य चुनें:
                    </label>
                    <div className="space-y-1.5">
                      {DAAN_CAUSES.map((cause) => (
                        <button
                          key={cause.id}
                          type="button"
                          onClick={() => setSelectedCause(cause.id)}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                            selectedCause === cause.id
                              ? 'bg-amber-500/30 border-amber-400 text-amber-100 shadow-sm'
                              : 'bg-black/40 border-amber-900/60 text-stone-300 hover:bg-black/60'
                          }`}
                        >
                          {cause.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Select Preset Amount */}
                  <div>
                    <label className="text-xs font-bold text-amber-300 block mb-1.5">
                      2. दान राशि चुनें (₹):
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {PRESET_AMOUNTS.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => {
                            setDaanAmount(amt);
                            setCustomAmountInput('');
                          }}
                          className={`py-2 rounded-xl font-black text-sm border transition-all cursor-pointer ${
                            daanAmount === amt && !customAmountInput
                              ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-stone-950 border-yellow-200 shadow-md ring-2 ring-amber-300'
                              : 'bg-black/40 border-amber-800/60 text-amber-200 hover:bg-black/60'
                          }`}
                        >
                          ₹{amt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Devotee Details */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-amber-300 block">
                      3. संकल्प हेतु भक्त विवरण:
                    </label>
                    <input
                      type="text"
                      value={devoteeName}
                      onChange={(e) => setDevoteeName(e.target.value)}
                      placeholder="आपका नाम (उदा. राहुल शर्मा)"
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-amber-500/40 text-amber-100 placeholder-stone-500 text-xs focus:outline-none focus:border-amber-400"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={devoteeGotra}
                        onChange={(e) => setDevoteeGotra(e.target.value)}
                        placeholder="गोत्र (उदा. भारद्वाज/कश्यप)"
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-amber-500/40 text-amber-100 placeholder-stone-500 text-xs focus:outline-none focus:border-amber-400"
                      />
                      <input
                        type="text"
                        value={devoteePrayer}
                        onChange={(e) => setDevoteePrayer(e.target.value)}
                        placeholder="मनोकामना (आरोग्य, सुख)"
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-amber-500/40 text-amber-100 placeholder-stone-500 text-xs focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-500 text-stone-950 font-black text-sm shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 ring-2 ring-yellow-200 cursor-pointer"
                  >
                    <span>🪙</span>
                    <span>प्रतीकात्मक संकल्प दर्ज करें (कोई शुल्क नहीं)</span>
                  </button>
                </form>
              ) : (
                /* ======================================================== */
                /* PUNYA SANKALPA RECEIPT (पुण्य संकल्प पत्र) */
                /* ======================================================== */
                <div className="space-y-3.5 text-center animate-fadeIn">
                  <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-3xl">
                    ✅
                  </div>
                  <h3 className="text-lg font-black text-emerald-300">
                    प्रतीकात्मक सेवा संकल्प दर्ज हुआ
                  </h3>
                  <p className="text-[11px] text-amber-200/90">
                    सूचना: यह केवल डिजिटल भावनात्मक संकल्प है — कोई वास्तविक धनराशि नहीं काटी गई है।
                  </p>
                  
                  {/* Certificate Card */}
                  <div className="p-3.5 rounded-2xl bg-black/60 border-2 border-amber-400/70 text-left space-y-2 text-xs">
                    <div className="flex items-center justify-between border-b border-amber-500/30 pb-2">
                      <span className="font-bold text-amber-300">प्रतीकात्मक संकल्प पत्र (अ-वित्तीय)</span>
                      <span className="text-xs text-stone-400">{daanSubmittedReceipt.id}</span>
                    </div>
                    <div className="space-y-1 text-stone-200">
                      <p><strong>भक्त नाम: </strong>{daanSubmittedReceipt.name}</p>
                      <p><strong>गोत्र: </strong>{daanSubmittedReceipt.gotra}</p>
                      <p><strong>समर्पित धाम: </strong>{daanSubmittedReceipt.templeName}</p>
                      <p><strong>अधिष्ठाता देव: </strong>{daanSubmittedReceipt.deityName}</p>
                      <p><strong>सेवा कार्य: </strong>{daanSubmittedReceipt.causeName}</p>
                      <p><strong>संकल्प राशि (प्रतीकात्मक): </strong><span className="text-yellow-300 font-bold">₹{daanSubmittedReceipt.amount}</span></p>
                      <p><strong>दिनांक: </strong>{daanSubmittedReceipt.date}</p>
                    </div>
                    <div className="pt-2 border-t border-amber-500/30 text-center font-serif text-[11px] text-amber-200">
                      "भवतः दानं भगवतः चरणेषु समर्पितम्। ईश्वरः भवन्तं सर्वदा सुखं शान्तिं च ददातु।"
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setShowDaanModal(false);
                      setDaanSubmittedReceipt(null);
                    }}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-stone-950 font-black text-xs cursor-pointer shadow-md"
                  >
                    सम्पन्न (दर्शन पर लौटें)
                  </button>
                </div>
              )}

            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* 🔍 HD FULLSCREEN ZOOM LIGHTBOX MODAL (पूरा बड़ा साक्षात दर्शन) */}
        {/* ======================================================== */}
        {showFullscreenZoom && activeDarshanTemple && (
          <div 
            onClick={() => setShowFullscreenZoom(false)}
            className="fixed inset-0 z-[80] bg-black/98 flex flex-col items-center justify-between p-3 sm:p-6 animate-fadeIn select-none"
          >
            <div className="w-full max-w-4xl flex items-center justify-between text-white z-20">
              <div>
                <h3 className="text-base sm:text-xl font-black text-amber-200">
                  {activeDarshanTemple.name} • {sanctumViewMode === 'deity' ? activeDarshanTemple.deity : 'मन्दिर वास्तु'}
                </h3>
                <p className="text-xs text-amber-300/80">
                  {activeDarshanTemple.location}, {activeDarshanTemple.state} • 100% संपूर्ण अनक्रॉप्ड साक्षात दर्शन
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFullscreenZoom(false)}
                className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center font-bold text-lg active:scale-95 transition-all cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="relative flex-1 w-full max-w-4xl flex items-center justify-center overflow-hidden my-2">
              <CloudDarshanImg
                src={sanctumViewMode === 'deity' ? activeDarshanTemple.deityImageUrl : activeDarshanTemple.mandirImageUrl}
                alt={activeDarshanTemple.name}
                className="max-h-full max-w-full object-contain rounded-2xl drop-shadow-[0_10px_40px_rgba(245,158,11,0.5)] border border-amber-500/40"
              />
            </div>

            <div className="text-center z-20 pb-2">
              <p className="text-xs sm:text-sm font-serif text-amber-200 bg-stone-900/90 px-4 py-1.5 rounded-full border border-amber-500/50 inline-block shadow-lg">
                {activeDarshanTemple.deityMantra}
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
