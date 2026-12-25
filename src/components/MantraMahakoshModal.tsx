import React, { useState, useMemo } from 'react';
import { MantraItem, LanguageCode } from '../types';
import {
  MAHAKOSH_CATEGORIES,
  CANONICAL_MAHAKOSH_MANTRAS
} from '../data/canonicalMantraMahakoshData';
import { ttsEngine } from '../utils/ttsEngine';
import { formatMantraForEasyRecitation } from '../utils/sanskritPronunciationHelper';
import { getMantraSpiritualDetails } from '../utils/mantraGuideHelper';
import { AdMobNativeCard } from './AdMobNativeCard';
import { useAppLanguage } from '../contexts/LanguageContext';
import {
  BookOpen,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
  ShieldAlert,
  Flame,
  Clock,
  Compass,
  CheckCircle2,
  AlertTriangle,
  Play,
  X,
  Share2,
  Heart,
  ChevronRight,
  Info
} from 'lucide-react';

interface MantraMahakoshModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMantraAndChant: (mantra: MantraItem) => void;
  language?: LanguageCode;
}

export const MantraMahakoshModal: React.FC<MantraMahakoshModalProps> = ({
  isOpen,
  onClose,
  onSelectMantraAndChant,
  language = 'hi'
}) => {
  const { localize } = useAppLanguage();
  const isHi = language === 'hi';
  const [selectedCategory, setSelectedCategory] = useState<string>('naam_jaap');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [playingMantraId, setPlayingMantraId] = useState<string | null>(null);

  // Sub-modals for the 2 interactive buttons per mantra
  const [activeSiddhiMantra, setActiveSiddhiMantra] = useState<MantraItem | null>(null);
  const [activeWarningMantra, setActiveWarningMantra] = useState<MantraItem | null>(null);

  // Stop TTS on unmount or close
  React.useEffect(() => {
    return () => {
      ttsEngine.stop();
    };
  }, []);

  const handleToggleAudio = (mantra: MantraItem) => {
    if (playingMantraId === mantra.id) {
      ttsEngine.stop();
      setPlayingMantraId(null);
    } else {
      ttsEngine.stop();
      setPlayingMantraId(mantra.id);
      ttsEngine.speakMantra(mantra.text, {
        lang: 'hi',
        rate: 0.9,
        onEnd: () => setPlayingMantraId(null),
        onError: () => setPlayingMantraId(null)
      });
    }
  };

  const filteredMantras = useMemo(() => {
    let list = CANONICAL_MAHAKOSH_MANTRAS;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      return list.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.text.toLowerCase().includes(q) ||
          m.deityLabel.toLowerCase().includes(q) ||
          (m.meaning && m.meaning.toLowerCase().includes(q)) ||
          (m.benefits && m.benefits.toLowerCase().includes(q))
      );
    }
    return list.filter((m) => {
      if (selectedCategory === 'pujan_navgrah') {
        return m.category === 'pujan_navgrah' || m.category === 'nitya_prarthana';
      }
      return m.category === selectedCategory;
    });
  }, [selectedCategory, searchQuery]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true" className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 bg-[#FFFBF5] animate-fadeIn">
      <div className="relative w-full max-w-4xl h-full flex flex-col bg-gradient-to-b from-[#FFFFFF] via-[#FFFBF5] to-[#FFF4E6] text-[#291810] rounded-3xl border border-orange-200 shadow-lg overflow-hidden">
        {/* Header Bar */}
        <div className="p-4 sm:p-5 aastha-chrome-top flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/20 border border-orange-100/50 flex items-center justify-center text-2xl">
              📿
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-wide">
                  {isHi ? 'सम्पूर्ण सनातन व शाबर मंत्र महाकोश' : 'Sanatan & Shabar Mantra Mahakosh'}
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-white/20 text-white text-xs font-bold border border-white/30">
                  {localize('9 श्रेणियां', '9 Categories')}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-orange-100">
                {isHi
                  ? 'प्रामाणिक विधि, सिद्धि विधान, लाभ व सावधानियां (गलत प्रयोग चेतावनी सहित)'
                  : 'Authentic Sadhana Vidhi, Siddhi, Benefits & Strict Warnings'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              ttsEngine.stop();
              onClose();
            }}
            className="min-w-[40px] min-h-[40px] rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-3 sm:p-4 bg-[#FFF7ED] border-b border-orange-200 shrink-0">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C8460C]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isHi
                  ? 'मंत्र, देवी-देवता या प्रयोजन खोजें (उदा. गायत्री, बगलामुखी, नजर दोष, कुबेर, बिच्छू)...'
                  : 'Search mantra, deity, or purpose (e.g. Gayatri, Baglamukhi, Protection)...'
              }
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-orange-300 text-[#291810] placeholder-stone-400 text-sm focus:outline-none focus:border-[#EA580C] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs bg-orange-100 hover:bg-orange-200 text-[#7C2D12] font-bold px-2 py-1 rounded"
              >
                {localize('हटाएं', 'Clear')}
              </button>
            )}
          </div>
        </div>

        {/* Category Horizontal Nav Tabs (Visible when not searching) */}
        {!searchQuery && (
          <div className="px-3 py-2 bg-[#FFFBF5] border-b border-orange-200/80 overflow-x-auto flex gap-2 shrink-0 scrollbar-thin">
            {MAHAKOSH_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 shrink-0 ${
                    isSelected
                      ? 'bg-[#EA580C] text-white shadow-sm'
                      : 'bg-white hover:bg-orange-50 text-[#7C2D12] border border-orange-200'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.name.split('(')[0].trim()}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Mantras List View */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4">
          {/* Category Banner */}
          {!searchQuery && (
            <div className="p-3.5 rounded-2xl bg-[#FFF7ED] border border-orange-200 flex items-start gap-3">
              <span className="text-2xl mt-0.5">
                {MAHAKOSH_CATEGORIES.find((c) => c.id === selectedCategory)?.icon}
              </span>
              <div>
                <h3 className="text-base font-extrabold text-[#7C2D12]">
                  {MAHAKOSH_CATEGORIES.find((c) => c.id === selectedCategory)?.name}
                </h3>
                <p className="text-xs text-[#5C4030] mt-0.5">
                  {MAHAKOSH_CATEGORIES.find((c) => c.id === selectedCategory)?.description}
                </p>
              </div>
            </div>
          )}

          {filteredMantras.length === 0 ? (
            <div className="text-center py-12 text-stone-500">
              {localize('कोई मंत्र नहीं मिला। कृपया अन्य शब्द लिखकर खोजें।', 'No mantras found. Please try a different search term.')}
            </div>
          ) : (
            filteredMantras.map((mantra, idx) => {
              const isPlaying = playingMantraId === mantra.id;
              return (
                <div
                  key={mantra.id}
                  className="rounded-2xl bg-white border border-orange-200 shadow-sm p-4 sm:p-5 transition-colors"
                >
                  {/* Card Header: Category & Deity */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2.5 py-1 rounded-full bg-orange-100 text-[#9A3412] text-[11px] font-bold border border-orange-200">
                      {localize(mantra.categoryLabel)}
                    </span>
                    <span className="text-xs font-semibold text-[#7C2D12] flex items-center gap-1">
                      <span>🚩</span>
                      <span>{localize(mantra.deityLabel)}</span>
                    </span>
                  </div>

                  {/* Mantra Title */}
                  <h4 className="text-lg sm:text-xl font-extrabold text-[#7C2D12] mb-2">
                    {localize(mantra.name)}
                  </h4>

                  {/* Sacred Mantra Text Box with Easy Pronunciation Spacing */}
                  <div className="p-3.5 sm:p-4 rounded-xl bg-[#FFFBF5] border border-orange-200 mb-3 relative group">
                    <p className="text-base sm:text-lg font-serif text-[#291810] leading-loose whitespace-pre-line select-text">
                      {localize(formatMantraForEasyRecitation(mantra.text))}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-orange-200/70">
                      <button
                        onClick={() => handleToggleAudio(mantra)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                          isPlaying
                            ? 'bg-red-600 text-white'
                            : 'bg-orange-100 hover:bg-orange-200 text-[#9A3412] border border-orange-300'
                        }`}
                      >
                        {isPlaying ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        <span>
                          {isPlaying
                            ? localize('ध्वनि रोकें', 'Stop Audio')
                            : localize('मंत्र उच्चारण सुनें', 'Listen Chant')}
                        </span>
                      </button>
                      {mantra.siddhiDays && (
                        <span className="text-[11px] text-[#785A47] flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#EA580C]" />
                          <span>{localize('अवधि:', 'Duration:')} {localize(mantra.siddhiDays)}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Sacred Spiritual Details: Labh, Jap Sima, Kitne Din */}
                  {(() => {
                    const spiritual = getMantraSpiritualDetails(mantra, language);
                    return (
                      <div className="text-xs sm:text-sm text-[#291810] mb-3 space-y-2 bg-[#FFF7ED] p-3 rounded-xl border border-orange-200">
                        <div className="leading-snug">
                          <span className="text-emerald-800 font-extrabold flex items-center gap-1 mb-0.5">
                            <span>🌿</span>
                            <span>{localize('जप करने से मिलने वाले लाभ:', 'Spiritual Benefits:')}</span>
                          </span>
                          <p className="text-[#5C4030] pl-4 font-medium leading-relaxed">
                            {localize(spiritual.benefits)}
                          </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1.5 border-t border-orange-200/70 text-xs">
                          <div className="bg-white p-1.5 rounded-lg border border-orange-200">
                            <span className="text-[#9A3412] font-bold block">🎯 {localize('जप सीमा:', 'Count Limit:')}</span>
                            <span className="text-[#291810] font-semibold">{localize(spiritual.jaapSima)}</span>
                          </div>
                          <div className="bg-white p-1.5 rounded-lg border border-orange-200">
                            <span className="text-[#9A3412] font-bold block">⏳ {language === 'hi' ? 'कितने दिन करना चाहिए:' : 'Duration:'}</span>
                            <span className="text-[#291810] font-semibold">{spiritual.kitneDin}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* 3 Action Buttons requested by User */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-orange-200/70">
                    {/* BUTTON 1: सिद्ध कैसे करें? (पूजा विधि) */}
                    <button
                      onClick={() => setActiveSiddhiMantra(mantra)}
                      className="w-full py-2 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-[#7C2D12] text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors active:scale-95"
                    >
                      <Flame className="w-4 h-4 text-[#D97706]" />
                      <span>{localize('सिद्ध कैसे करें? पूजा विधि', 'Puja & Chanting Guide')}</span>
                    </button>

                    {/* BUTTON 2: मंत्र उपयोग व चेतावनी */}
                    <button
                      onClick={() => setActiveWarningMantra(mantra)}
                      className="w-full py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-900 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors active:scale-95"
                    >
                      <ShieldAlert className="w-4 h-4 text-rose-600" />
                      <span>{localize('उपयोग व चेतावनी', 'Usage & Safety')}</span>
                    </button>

                    {/* BUTTON 3: माला जप करें */}
                    <button
                      onClick={() => {
                        ttsEngine.stop();
                        onSelectMantraAndChant(mantra);
                        onClose();
                      }}
                      className="w-full py-2 px-3 rounded-xl aastha-btn-primary text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-transform active:scale-95"
                    >
                      <Play className="w-4 h-4 fill-white text-white" />
                      <span>{localize('108 माला जप करें', 'Chant 108 Mala')}</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}

          {/* Bottom Ad Card */}
          <div className="pt-2">
            <AdMobNativeCard language={language} variant="banner" slotName="Mantra Mahakosh" />
          </div>
        </div>
      </div>

      {/* =====================================================================
          MODAL 1: सिद्ध कैसे करें? (पूजा विधि)
          ===================================================================== */}
      {activeSiddhiMantra && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-3 bg-black/85 animate-fadeIn">
          <div className="relative w-full max-w-xl max-h-[88dvh] flex flex-col bg-gradient-to-b from-[#240A06] to-[#120202] text-amber-50 rounded-3xl border-2 border-yellow-500 shadow-2xl overflow-hidden">
            <div className="p-4 bg-gradient-to-r from-amber-900 to-yellow-900 border-b border-amber-600/40 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-yellow-300" />
                <h3 className="text-lg font-black text-amber-100">
                  {localize('सिद्ध कैसे करें? पूजा व साधना विधान', 'How to Practice: Puja & Sadhana Guide')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveSiddhiMantra(null)}
                aria-label="Close"
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-sm">
              <div className="p-3 rounded-xl bg-black/40 border border-amber-700/40">
                <h4 className="text-amber-300 font-bold text-sm mb-1">{activeSiddhiMantra.name}</h4>
                <p className="font-serif text-sm sm:text-base text-amber-100 leading-loose">
                  {formatMantraForEasyRecitation(activeSiddhiMantra.text)}
                </p>
              </div>

              {/* Quick Metrics */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-xl bg-amber-950/50 border border-amber-800/40">
                  <div className="text-[11px] text-amber-400 font-bold flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{localize('सिद्धि समय अवधि:', 'Practice Duration:')}</span>
                  </div>
                  <div className="text-xs text-white font-semibold mt-0.5">
                    {activeSiddhiMantra.siddhiDays || '21 से 41 दिन'}
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-amber-950/50 border border-amber-800/40">
                  <div className="text-[11px] text-amber-400 font-bold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{localize('लक्ष्य जप संख्या:', 'Target Chant Count:')}</span>
                  </div>
                  <div className="text-xs text-white font-semibold mt-0.5">
                    {activeSiddhiMantra.targetCountSiddhi || '11,000 या 1,25,000'}
                  </div>
                </div>
              </div>

              {/* Best Timing & Direction */}
              {activeSiddhiMantra.bestTiming && (
                <div className="p-3 rounded-xl bg-black/30 border border-amber-800/40">
                  <strong className="text-amber-300 flex items-center gap-1 text-xs">
                    <Compass className="w-3.5 h-3.5 text-amber-400" />
                    <span>{localize('श्रेष्ठ समय व मुहूर्त:', 'Best Timing:')}</span>
                  </strong>
                  <p className="text-xs text-stone-200 mt-1">{activeSiddhiMantra.bestTiming}</p>
                </div>
              )}

              {/* Samagri */}
              {activeSiddhiMantra.samagri && (
                <div className="p-3 rounded-xl bg-black/30 border border-amber-800/40">
                  <strong className="text-amber-300 flex items-center gap-1 text-xs">
                    <span className="text-sm">🪔</span>
                    <span>{localize('आवश्यक पूजन सामग्री व आसन:', 'Required Puja Items & Seat:')}</span>
                  </strong>
                  <p className="text-xs text-stone-200 mt-1">{activeSiddhiMantra.samagri}</p>
                </div>
              )}

              {/* Step by step siddhi vidhi */}
              {activeSiddhiMantra.siddhiVidhi && (
                <div className="p-3 rounded-xl bg-amber-950/30 border border-yellow-600/40">
                  <strong className="text-yellow-300 flex items-center gap-1 text-xs mb-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{localize('चरणबद्ध सिद्धि व अनुष्ठान विधि:', 'Step-by-Step Practice Guide:')}</span>
                  </strong>
                  <p className="text-xs text-stone-100 leading-relaxed whitespace-pre-line">
                    {activeSiddhiMantra.siddhiVidhi}
                  </p>
                </div>
              )}
            </div>

            <div className="p-3 bg-black/60 border-t border-amber-800/40 flex justify-end">
              <button
                onClick={() => {
                  const m = activeSiddhiMantra;
                  setActiveSiddhiMantra(null);
                  onSelectMantraAndChant(m);
                  onClose();
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-500 text-stone-950 font-black text-sm flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-stone-950" />
                <span>{localize('इस मंत्र का जप अभी शुरू करें', 'Start Chanting This Mantra Now')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: मंत्र उपयोग व चेतावनी (गलत प्रयोग का परिणाम)
          ===================================================================== */}
      {activeWarningMantra && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-3 bg-black/85 animate-fadeIn">
          <div className="relative w-full max-w-xl max-h-[88dvh] flex flex-col bg-gradient-to-b from-[#2B0808] via-[#1E0404] to-[#120202] text-amber-50 rounded-3xl border-2 border-red-500 shadow-2xl overflow-hidden">
            <div className="p-4 bg-gradient-to-r from-red-950 to-rose-950 border-b border-red-600/40 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-400" />
                <h3 className="text-lg font-black text-red-200">
                  {localize('मंत्र उपयोग, नियम व चेतावनी', 'Mantra Usage, Rules & Precautions')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveWarningMantra(null)}
                aria-label="Close"
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-sm">
              <div className="p-3 rounded-xl bg-black/50 border border-red-800/40">
                <h4 className="text-yellow-300 font-bold text-sm mb-1">{activeWarningMantra.name}</h4>
                <p className="font-serif text-xs text-amber-100">{activeWarningMantra.text}</p>
              </div>

              {/* 1. सात्विक उपयोग व लाभ (कहाँ व कब करें) */}
              <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-600/40">
                <div className="flex items-center gap-1.5 text-emerald-300 font-bold text-xs mb-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{localize('सात्विक उपयोग, परिस्थिति व लाभ:', 'Positive Usage & Context:')}</span>
                </div>
                <p className="text-xs text-stone-200 leading-relaxed">
                  {activeWarningMantra.usageGuide || activeWarningMantra.benefits}
                </p>
              </div>

              {/* 2. खानपान व अवस्था के नियम */}
              <div className="p-3.5 rounded-xl bg-black/40 border border-amber-800/40">
                <div className="flex items-center gap-1.5 text-amber-300 font-bold text-xs mb-1">
                  <Info className="w-4 h-4 text-amber-400" />
                  <span>{localize('शारीरिक पवित्रता व अवस्था नियम:', 'Cleanliness & Posture Guidelines:')}</span>
                </div>
                <ul className="text-xs text-stone-300 space-y-1 list-disc list-inside">
                  <li>{localize('साधना काल में शुद्ध व सात्विक आहार लें।', 'Prefer pure, light, sattvic food during practice.')}</li>
                  <li>{localize('भूमि पर सीधे न बैठें, कुशा या ऊनी आसन का प्रयोग करें।', 'Sit on a clean mat (kusha or wool asana) rather than bare ground.')}</li>
                  <li>{localize('तर्जनी (अंगूठे के पास वाली उंगली) का स्पर्श जप माला से न होने दें।', 'Avoid touching the mala beads with the index finger.')}</li>
                  <li>{localize('जप के उपरांत शांत भाव से प्रणाम व आचमन करें।', 'Close your chanting calmly with a prayer of gratitude.')}</li>
                </ul>
              </div>

              {/* 3. ⚠️ कठोर चेतावनी: गलत प्रयोग का परिणाम */}
              <div className="p-3.5 rounded-xl bg-red-950/60 border-2 border-red-500 shadow-inner">
                <div className="flex items-center gap-1.5 text-red-300 font-black text-xs mb-1.5">
                  <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                  <span>{localize('⚠️ महत्वपूर्ण निर्देश व सावधानी', '⚠️ Important Guidance & Precaution')}</span>
                </div>
                <p className="text-xs text-rose-100 leading-relaxed whitespace-pre-line font-medium">
                  {activeWarningMantra.warning ||
                    localize(
                      'कृपया इस मंत्र का प्रयोग सदैव सकारात्मक भावना, श्रद्धा व लोक-कल्याण के लिए ही करें। किसी भी अनुचित भावना से जप न करें।',
                      'Please practice this mantra always with positive intent, devotion, and goodwill toward all.'
                    )}
                </p>
              </div>
            </div>

            <div className="p-3 bg-black/60 border-t border-red-900/40 flex justify-end">
              <button
                onClick={() => setActiveWarningMantra(null)}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 text-white font-black text-sm"
              >
                {localize('मैंने सभी सावधानियां व नियम समझ लिए हैं', 'I understand these guidelines and precautions')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
