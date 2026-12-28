import React, { useState } from 'react';
import { MantraItem, LanguageCode } from '../types';
import { COMPLETE_AARTI_COLLECTION, AartiItem, aartiToMantraItem } from '../data/aartiData';
import { ttsEngine } from '../utils/ttsEngine';
import { getDeityVisualInfo } from '../utils/deityImageHelper';
import { useAppLanguage } from '../contexts/LanguageContext';
import {
  X,
  Search,
  Volume2,
  VolumeX,
  Play,
  Sparkles,
  Flame,
  ChevronDown,
  ChevronUp,
  Clock
} from 'lucide-react';

interface AartiSangrahModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAartiAndChant: (mantra: MantraItem) => void;
  language?: LanguageCode;
}

export const AartiSangrahModal: React.FC<AartiSangrahModalProps> = ({
  isOpen,
  onClose,
  onSelectAartiAndChant,
  language = 'hi'
}) => {
  const { localize } = useAppLanguage();
  const isHi = language === 'hi';
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAartiId, setSelectedAartiId] = useState<string>(() => {
    try {
      return localStorage.getItem('aastha_last_aarti_id') || 'aarti-om-jai-jagdish';
    } catch {
      return 'aarti-om-jai-jagdish';
    }
  });
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [showFullBenefits, setShowFullBenefits] = useState(false);
  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
      window.scrollTo(0, 0);
    }
  }, [isOpen, selectedAartiId]);

  const activeAarti = React.useMemo(() => {
    return COMPLETE_AARTI_COLLECTION.find((a) => a.id === selectedAartiId) || COMPLETE_AARTI_COLLECTION[0];
  }, [selectedAartiId]);

  const filteredList = React.useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return COMPLETE_AARTI_COLLECTION;
    return COMPLETE_AARTI_COLLECTION.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.deity.toLowerCase().includes(q) ||
        a.text.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  React.useEffect(() => {
    return () => {
      ttsEngine.stop();
    };
  }, []);

  if (!isOpen) return null;

  const handleToggleAudio = () => {
    if (isPlayingAudio) {
      ttsEngine.stop();
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      ttsEngine.speakMantra(activeAarti.text, {
        lang: 'hi',
        rate: 0.88,
        withDevotionalMusic: false,
        devotionalMusicMode: 'aarti_music',
        isShlokaChant: true,
        onStart: () => setIsPlayingAudio(true),
        onEnd: () => setIsPlayingAudio(false),
        onError: () => setIsPlayingAudio(false)
      });
    }
  };

  const handleSelectAarti = (aarti: AartiItem) => {
    ttsEngine.stop();
    setIsPlayingAudio(false);
    setSelectedAartiId(aarti.id);
    try {
      localStorage.setItem('aastha_last_aarti_id', aarti.id);
    } catch {}
  };

  const handleStartJaap = () => {
    ttsEngine.stop();
    setIsPlayingAudio(false);
    onClose();
    onSelectAartiAndChant(aartiToMantraItem(activeAarti));
  };

  return (
    <div
      role="dialog"
      aria-modal="true" className="fixed inset-0 z-[100] bg-[#FAF7F2] flex flex-col w-full h-full pb-[env(safe-area-inset-bottom,0px)] overflow-hidden animate-fadeIn">
      <div className="bg-[#FAF7F2] w-full h-full flex flex-col overflow-hidden select-none">
        {/* REGAL TEMPLE GRADIENT HEADER */}
        <div className="px-3.5 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top,0px))] aastha-chrome-top flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-white/15 border border-amber-300/40 flex items-center justify-center text-lg shrink-0">🪔</span>
            <div className="min-w-0">
              <h2 className="text-[15px] font-extrabold text-white truncate leading-snug">
                {isHi ? 'सनातन महाआरती संग्रह' : 'Divine Aarti Sangrah'}
              </h2>
              <p className="text-[11px] font-semibold text-amber-200 truncate">
                {COMPLETE_AARTI_COLLECTION.length} {isHi ? 'प्रमुख देवी-देवताओं की पावन आरतियां' : 'Complete Holy Aartis'}
              </p>
            </div>
          </div>
          <button type="button" onClick={handleToggleAudio} aria-pressed={isPlayingAudio}
            className="ml-auto shrink-0 min-h-[44px] px-3 bg-white/15 rounded-xl font-bold text-white text-xs">
            {isPlayingAudio ? (isHi ? 'रोकें' : 'Stop') : (isHi ? 'सुनें' : 'Listen')}
          </button>
          <button
            onClick={onClose}
            aria-label="Close"
            className="min-w-[40px] min-h-[40px] rounded-full bg-white/15 hover:bg-white/25 border border-amber-300/35 active:scale-95 transition-colors text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* SEARCH BAR & AARTI SELECTION TABS */}
        <div className="p-2.5 bg-orange-50 border-b border-orange-200 space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 text-orange-600 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder={isHi ? 'आरती खोजें (उदा. जगदीश, गणेश, शिव, हनुमान)...' : 'Search Aarti...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-orange-300 text-xs font-bold text-orange-950 focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white"
            />
          </div>

          {/* Quick Horizontal Aartis Carousel */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {filteredList.map((a) => {
              const isSelected = a.id === selectedAartiId;
              return (
                <button
                  key={a.id}
                  onClick={() => handleSelectAarti(a)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1 ${
                    isSelected
                      ? 'bg-orange-600 text-white shadow-xs ring-1 ring-orange-400'
                      : 'bg-white text-orange-950 border border-orange-200 hover:bg-orange-100'
                  }`}
                >
                  <span>{a.deityIcon}</span>
                  <span className="truncate max-w-[120px]">{a.deity}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SELECTED AARTI DETAIL VIEWER */}
        <div ref={scrollContainerRef} className="p-3 sm:p-4 overflow-y-auto space-y-3 flex-1 scrollbar-thin">
          <div className="flex items-center justify-between gap-2 border-b border-orange-100 pb-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {(() => {
                const deityInfo = getDeityVisualInfo(activeAarti.deity || activeAarti.name);
                return (
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-black/20 border-2 border-amber-400 shrink-0 p-0.5 shadow-sm">
                    <img
                      src={deityInfo.imageSrc}
                      alt={deityInfo.nameHi}
                      className="w-full h-full object-contain rounded-lg"
                      loading="lazy"
                    />
                  </div>
                );
              })()}
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-base">{activeAarti.deityIcon}</span>
                  <span className="text-xs font-black uppercase text-orange-800 bg-orange-100 px-2 py-0.5 rounded-md leading-snug">
                    {activeAarti.deity}
                  </span>
                </div>
                <h3 className="text-base font-black text-orange-950 mt-1 leading-snug">
                  {localize(activeAarti.name)}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Start Chanting Button */}
              <button
                type="button"
                onClick={handleStartJaap}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 text-white font-bold text-xs shadow-xs hover:brightness-105 active:scale-95 flex items-center gap-1"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{localize('जपें', 'Chant')}</span>
              </button>
            </div>
          </div>

          {/* Quick Timing & Significance Pill */}
          <div className="flex items-center justify-between text-[11px] bg-orange-50/70 p-2 rounded-xl border border-orange-200">
            <span className="text-orange-950 font-bold flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-orange-600" />
              <span>{localize('शुभ समय:', 'Auspicious Time:')} {localize(activeAarti.timing)}</span>
            </span>
          </div>

          {/* Verses Box */}
          <div className="p-3.5 bg-amber-50/60 border border-orange-200 rounded-2xl max-h-[42vh] overflow-y-auto shadow-inner scrollbar-thin">
            <p className="text-sm sm:text-base font-bold font-sanskrit text-amber-950 leading-relaxed whitespace-pre-line text-center">
              {localize(activeAarti.text)}
            </p>
          </div>

          {/* Meaning & Benefits */}
          {/* Sacred Spiritual Details: Labh, Jap Sima, Kitne Din */}
          <div className="bg-orange-50/90 p-3 rounded-2xl border border-orange-200 text-xs text-orange-950 space-y-2">
            <div>
              <strong className="flex items-center gap-1 font-bold text-emerald-900 mb-0.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>{isHi ? 'आरती करने से मिलने वाले लाभ:' : 'Spiritual Benefits:'}</span>
              </strong>
              <p className="text-emerald-950 font-medium leading-relaxed pl-4">
                {activeAarti.benefits || (isHi ? 'दैवीय कृपा, पापों का शमन, घर में सुख-शांति, दरिद्रता नाश व सकारात्मक ऊर्जा का वास।' : 'Divine grace, cleansing of sins, peace, prosperity and positive energy.')}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-1.5 pt-1.5 border-t border-orange-200/80 text-[11px]">
              <div className="bg-white/90 p-1.5 rounded-lg border border-purple-200">
                <span className="font-black text-purple-950 block">🎯 {isHi ? 'आरती सीमा:' : 'Limit:'}</span>
                <span className="font-bold text-purple-900">{isHi ? 'प्रातः व सायं 1-1 बार' : '1 time each morning & evening'}</span>
              </div>
              <div className="bg-white/90 p-1.5 rounded-lg border border-amber-300">
                <span className="font-black text-amber-950 block">⏳ {isHi ? 'कितने दिन करें:' : 'Duration:'}</span>
                <span className="font-bold text-amber-900">{isHi ? 'नित्य प्रतिदिन (जीवनपर्यंत)' : 'Daily lifelong'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM ACTION */}
        <div className="p-3 bg-orange-50 border-t border-orange-200 flex items-center justify-between gap-2">
          <span className="text-xs text-gray-500 font-bold truncate">
            {activeAarti.name}
          </span>
          <button
            onClick={handleStartJaap}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-black text-xs shadow-md hover:brightness-105 active:scale-95 flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{isHi ? 'माला काउंटर पर जपें 📿' : 'Chant on Mala'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
