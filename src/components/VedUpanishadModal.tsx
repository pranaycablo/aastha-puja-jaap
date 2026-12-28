import React, { useState } from 'react';
import { MantraItem, LanguageCode } from '../types';
import { VED_UPANISHAD_GITA_MANTRAS } from '../data/vedUpanishadGitaData';
import { UPANISHAD_COMPLETE_MANTRAS } from '../data/upanishadCompleteData';
import { ttsEngine } from '../utils/ttsEngine';
import {
  X,
  Search,
  BookOpen,
  Volume2,
  VolumeX,
  Play,
  Sparkles,
  ChevronRight
} from 'lucide-react';

interface VedUpanishadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectVedAndChant: (mantra: MantraItem) => void;
  language?: LanguageCode;
}

export const VedUpanishadModal: React.FC<VedUpanishadModalProps> = ({
  isOpen,
  onClose,
  onSelectVedAndChant,
  language = 'hi'
}) => {
  const isHi = language === 'hi';
  const [activeTab, setActiveTab] = useState<'ved' | 'upanishad'>('ved');
  const [selectedItemId, setSelectedItemId] = useState<string>('ved-rig-nasadiya');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
      window.scrollTo(0, 0);
    }
  }, [isOpen, activeTab, selectedItemId]);

  // Ved items from data
  const vedItems = React.useMemo(() => {
    return VED_UPANISHAD_GITA_MANTRAS.filter((m) => m.category === 'ved' || m.id.startsWith('ved-'));
  }, []);

  // Upanishad items from data
  const upanishadItems = React.useMemo(() => {
    const fromMain = VED_UPANISHAD_GITA_MANTRAS.filter(
      (m) => m.category === 'upanishad' || m.id.startsWith('upanishad-')
    );
    const fromComp = UPANISHAD_COMPLETE_MANTRAS.filter((m) => m.category === 'upanishad');
    return [...fromComp, ...fromMain];
  }, []);

  const currentList = activeTab === 'ved' ? vedItems : upanishadItems;

  const activeItem = React.useMemo(() => {
    return currentList.find((i) => i.id === selectedItemId) || currentList[0] || vedItems[0];
  }, [currentList, selectedItemId, vedItems]);

  React.useEffect(() => {
    if (currentList.length > 0) {
      setSelectedItemId(currentList[0].id);
    }
  }, [activeTab]);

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
      ttsEngine.speakMantra(activeItem.text, {
        lang: 'hi',
        rate: 0.88,
        onEnd: () => setIsPlayingAudio(false),
        onError: () => setIsPlayingAudio(false)
      });
    }
  };

  const handleStartJaap = () => {
    ttsEngine.stop();
    setIsPlayingAudio(false);
    onClose();
    onSelectVedAndChant(activeItem);
  };

  return (
    <div
      role="dialog"
      aria-modal="true" className="fixed inset-0 z-[100] bg-[#FAF7F2] flex flex-col w-full h-full pb-[env(safe-area-inset-bottom,0px)] overflow-hidden animate-fadeIn">
      <div className="bg-[#FAF7F2] w-full h-full flex flex-col overflow-hidden select-none">
        {/* REGAL TEMPLE GRADIENT HEADER */}
        <div className="px-3.5 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top,0px))] aastha-chrome-top flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-white/15 border border-amber-300/40 flex items-center justify-center text-lg shrink-0">🕉️</span>
            <div className="min-w-0">
              <h2 className="text-[15px] font-extrabold text-white truncate leading-snug">
                {isHi ? 'वेद व उपनिषद महासागर' : 'Vedas & Upanishads'}
              </h2>
              <p className="text-[11px] font-semibold text-amber-200 truncate">
                {isHi ? '4 वेद के ऋचाएं एवं प्रमुख उपनिषद' : 'Rig, Yajur, Sam, Atharva & Upanishads'}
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

        {/* 2 MAIN TABS: VED & UPANISHAD */}
        <div className="grid grid-cols-2 gap-1.5 p-2 bg-orange-100/80 border-b border-orange-200 text-xs font-bold">
          <button
            onClick={() => setActiveTab('ved')}
            className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'ved'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'text-orange-950 hover:bg-white/60'
            }`}
          >
            <span>📜</span>
            <span>{isHi ? '4 पवित्र वेद (Vedas)' : '4 Holy Vedas'}</span>
          </button>
          <button
            onClick={() => setActiveTab('upanishad')}
            className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'upanishad'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'text-orange-950 hover:bg-white/60'
            }`}
          >
            <span>🧘‍♂️</span>
            <span>{isHi ? 'मुख्य उपनिषद (Upanishads)' : 'Major Upanishads'}</span>
          </button>
        </div>

        {/* DROPDOWN HYMNS SELECTOR */}
        <div className="p-2.5 bg-orange-50 border-b border-orange-200">
          <label className="text-[11px] font-black text-orange-900 block mb-1">
            {isHi ? `वेद सूक्त / उपनिषद चुनें (${currentList.length} उपलब्ध):` : `Select Ved / Upanishad (${currentList.length} available):`}
          </label>
          <select
            value={selectedItemId}
            onChange={(e) => {
              ttsEngine.stop();
              setIsPlayingAudio(false);
              setSelectedItemId(e.target.value);
            }}
            className="w-full px-3 py-2 rounded-xl border-2 border-orange-300 bg-white text-xs sm:text-sm font-black text-orange-950 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-2xs"
          >
            {currentList.map((item) => (
              <option key={item.id} value={item.id}>
                🕉️ {item.name}
              </option>
            ))}
          </select>
        </div>

        {/* VED / UPANISHAD CONTENT VIEWER */}
        <div ref={scrollContainerRef} className="p-3 sm:p-4 overflow-y-auto space-y-3 flex-1 scrollbar-thin">
          <div className="flex items-center justify-between gap-2 border-b border-orange-100 pb-2">
            <div>
              <span className="text-xs font-black uppercase text-orange-800 bg-orange-100 px-2 py-0.5 rounded-md">
                {activeItem.categoryLabel || (activeTab === 'ved' ? 'वेद सूक्त' : 'उपनिषद')}
              </span>
              <h3 className="text-sm sm:text-base font-black text-orange-950 mt-1">
                {activeItem.name}
              </h3>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Start Chanting Button */}
              <button
                type="button"
                onClick={handleStartJaap}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 text-white font-bold text-xs shadow-xs hover:brightness-105 active:scale-95 flex items-center gap-1"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isHi ? 'जपें' : 'Chant'}</span>
              </button>
            </div>
          </div>

          {/* Verses Scroll Box */}
          <div className="p-3.5 bg-amber-50/60 border border-orange-200 rounded-2xl max-h-[46vh] overflow-y-auto shadow-inner scrollbar-thin">
            <p className="text-sm sm:text-base font-bold font-sanskrit text-amber-950 leading-relaxed whitespace-pre-line text-center">
              {activeItem.text}
            </p>
          </div>

          {/* Sacred Spiritual Details: Labh, Jap Sima, Kitne Din */}
          <div className="bg-orange-50/90 p-3 rounded-2xl border border-orange-200 text-xs text-orange-950 space-y-2">
            <div>
              <strong className="flex items-center gap-1 font-bold text-emerald-900 mb-0.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>{isHi ? 'स्वाध्याय व पाठ से मिलने वाले लाभ:' : 'Spiritual Benefits:'}</span>
              </strong>
              <p className="text-emerald-950 font-medium leading-relaxed pl-4">
                {activeItem.benefits || activeItem.siddhiVidhi || (isHi ? 'वैदिक ज्ञान, ब्रह्म चेतना, चित्त शुद्धि और मोक्ष मार्ग की प्राप्ति।' : 'Vedic wisdom, pure consciousness, inner clarity, and liberation.')}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-1.5 pt-1.5 border-t border-orange-200/80 text-[11px]">
              <div className="bg-white/90 p-1.5 rounded-lg border border-purple-200">
                <span className="font-black text-purple-950 block">🎯 {isHi ? 'स्वाध्याय सीमा:' : 'Limit:'}</span>
                <span className="font-bold text-purple-900">{activeItem.targetCountSiddhi || (isHi ? 'नित्य 1 सूक्त / शांतिपाठ' : '1 Sukta daily')}</span>
              </div>
              <div className="bg-white/90 p-1.5 rounded-lg border border-amber-300">
                <span className="font-black text-amber-950 block">⏳ {isHi ? 'कितने दिन करें:' : 'Duration:'}</span>
                <span className="font-bold text-amber-900">{activeItem.siddhiDays || (isHi ? 'नित्य जीवनपर्यंत' : 'Daily lifelong')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM ACTION */}
        <div className="p-3 bg-orange-50 border-t border-orange-200 flex items-center justify-between gap-2">
          <span className="text-xs text-gray-500 font-bold truncate">
            {activeItem.name}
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
