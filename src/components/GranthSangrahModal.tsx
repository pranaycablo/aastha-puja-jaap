import React, { useState } from 'react';
import { MantraItem, LanguageCode } from '../types';
import { GITA_COMPLETE_MANTRAS } from '../data/gitaCompleteData';
import { CHALISA_SUNDARKAND_MANTRAS } from '../data/chalisaSundarkandData';
import { VED_UPANISHAD_GITA_MANTRAS } from '../data/vedUpanishadGitaData';
import { ttsEngine } from '../utils/ttsEngine';
import { DivineDeityDarshanCard } from './DivineDeityDarshanCard';
import { AdMobNativeCard } from './AdMobNativeCard';
import {
  X,
  Search,
  BookOpen,
  Volume2,
  VolumeX,
  Play,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Bookmark
} from 'lucide-react';

interface GranthSangrahModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectGranthAndChant: (mantra: MantraItem) => void;
  onOpenGrandScriptureReader?: (category?: string) => void;
  language?: LanguageCode;
}

export const GranthSangrahModal: React.FC<GranthSangrahModalProps> = ({
  isOpen,
  onClose,
  onSelectGranthAndChant,
  onOpenGrandScriptureReader,
  language = 'hi'
}) => {
  const isHi = language === 'hi';
  const [activeTab, setActiveTab] = useState<'gita' | 'sundarkand' | 'ramayan' | 'stotram'>('gita');
  const [selectedItemId, setSelectedItemId] = useState<string>('gita-ch-1');
  const [isItemListOpen, setIsItemListOpen] = useState<boolean>(false);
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
  const [searchQuery, setSearchQuery] = useState('');

  // Sunderkand and Ramayan items
  const sundarkandItems = React.useMemo(() => {
    return CHALISA_SUNDARKAND_MANTRAS.filter((m) => m.id.startsWith('sundarkand'));
  }, []);

  const stotramItems = React.useMemo(() => {
    return CHALISA_SUNDARKAND_MANTRAS.filter((m) => m.id.startsWith('stotra'));
  }, []);

  const ramayanVishnuItems = React.useMemo(() => {
    return VED_UPANISHAD_GITA_MANTRAS.filter(
      (m) => m.category === 'ramayan' || m.id === 'mahabharat-vishnu-sahasranam'
    );
  }, []);

  // Determine current list based on active tab
  const currentCategoryList: MantraItem[] = React.useMemo(() => {
    if (activeTab === 'gita') return GITA_COMPLETE_MANTRAS;
    if (activeTab === 'sundarkand') return sundarkandItems;
    if (activeTab === 'ramayan') return ramayanVishnuItems;
    return stotramItems;
  }, [activeTab, sundarkandItems, ramayanVishnuItems, stotramItems]);

  const activeItem: MantraItem = React.useMemo(() => {
    return (
      currentCategoryList.find((item: MantraItem) => item.id === selectedItemId) ||
      currentCategoryList[0] ||
      GITA_COMPLETE_MANTRAS[0]
    );
  }, [currentCategoryList, selectedItemId]);

  React.useEffect(() => {
    if (currentCategoryList.length > 0) {
      setSelectedItemId(currentCategoryList[0].id);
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
        rate: 0.9,
        onEnd: () => setIsPlayingAudio(false),
        onError: () => setIsPlayingAudio(false)
      });
    }
  };

  const handleStartJaap = () => {
    ttsEngine.stop();
    setIsPlayingAudio(false);
    onClose();
    onSelectGranthAndChant(activeItem);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[100] bg-[#FAF7F2] flex flex-col w-full h-full pb-[env(safe-area-inset-bottom,0px)] overflow-hidden animate-fadeIn"
    >
      <div className="bg-[#FAF7F2] w-full h-full flex flex-col overflow-hidden select-none">
        {/* REGAL TEMPLE GRADIENT HEADER */}
        <div className="px-3.5 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top,0px))] aastha-chrome-top flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-white/15 border border-amber-300/40 flex items-center justify-center text-lg shrink-0">📜</span>
            <div className="min-w-0">
              <h2 className="text-[15px] font-extrabold text-white truncate leading-snug">
                {isHi ? 'पवित्र ग्रन्थ' : 'Sacred Scriptures'}
              </h2>
              <p className="text-[11px] font-semibold text-amber-200 truncate">
                {isHi ? 'गीता • सुंदरकांड • रामायण • स्तोत्र' : 'Gita • Ramayan • Stotras'}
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

        {/* PRO CANON SCRIPTURE READER SHORTCUT */}
        {onOpenGrandScriptureReader && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenGrandScriptureReader();
            }}
            className="mx-2.5 mt-2.5 p-2.5 rounded-2xl bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white font-black text-xs flex items-center justify-between shadow-md active:scale-98 transition-all border border-amber-300/60"
          >
            <div className="flex items-center gap-2">
              <span className="text-xl">📖</span>
              <div className="text-left">
                <div className="text-xs sm:text-sm font-black text-amber-100 flex items-center gap-1.5">
                  <span>{isHi ? 'सम्पूर्ण 11 सनातन शास्त्र व वेद वाचन' : 'Complete 11 Scripture Canon Reader'}</span>
                  <span className="bg-amber-400 text-slate-950 text-xs px-1.5 py-0.2 rounded-md font-black">PRO</span>
                </div>
                <div className="text-xs text-amber-200/90 font-normal">
                  {isHi ? 'चार वेद • उपवेद • वेदांग • उपनिषद • महापुराण • दर्शन • नीतियां' : 'All 4 Vedas, Upanishads, 18 Puranas & Darshanas'}
                </div>
              </div>
            </div>
            <span className="text-[11px] bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-xl shrink-0 font-bold">
              {isHi ? 'वाचन करें ➔' : 'Read ➔'}
            </span>
          </button>
        )}

        {/* 4 GRANTH MAIN TABS */}
        <div className="grid grid-cols-4 gap-1 p-2 bg-orange-100/80 border-b border-orange-200 text-xs font-bold">
          <button
            onClick={() => setActiveTab('gita')}
            className={`py-1.5 rounded-xl transition-all text-center ${
              activeTab === 'gita'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'text-orange-950 hover:bg-white/60'
            }`}
          >
            {isHi ? 'भगवद्गीता' : 'Gita'}
          </button>
          <button
            onClick={() => setActiveTab('sundarkand')}
            className={`py-1.5 rounded-xl transition-all text-center ${
              activeTab === 'sundarkand'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'text-orange-950 hover:bg-white/60'
            }`}
          >
            {isHi ? 'सुंदरकांड' : 'Sundarkand'}
          </button>
          <button
            onClick={() => setActiveTab('ramayan')}
            className={`py-1.5 rounded-xl transition-all text-center ${
              activeTab === 'ramayan'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'text-orange-950 hover:bg-white/60'
            }`}
          >
            {isHi ? 'रामायण/विष्णु' : 'Ramayan'}
          </button>
          <button
            onClick={() => setActiveTab('stotram')}
            className={`py-1.5 rounded-xl transition-all text-center ${
              activeTab === 'stotram'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'text-orange-950 hover:bg-white/60'
            }`}
          >
            {isHi ? 'स्तोत्र' : 'Stotras'}
          </button>
        </div>

        {/* VERTICAL BOOK / CHAPTER LIST SELECTOR */}
        <div className="p-2.5 bg-orange-50 border-b border-orange-200 space-y-2">
          <button
            type="button"
            onClick={() => setIsItemListOpen((prev) => !prev)}
            className="w-full px-3 py-2 rounded-xl border-2 border-orange-300 bg-white text-xs sm:text-sm font-black text-orange-950 flex items-center justify-between gap-2 shadow-2xs cursor-pointer"
            aria-expanded={isItemListOpen}
          >
            <span className="truncate">📖 {activeItem.name}</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-100 text-orange-900 border border-orange-200 shrink-0 flex items-center gap-0.5">
              <span>{isHi ? `सूची (${currentCategoryList.length})` : `List (${currentCategoryList.length})`}</span>
              {isItemListOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </span>
          </button>

          {isItemListOpen && (
            <div className="max-h-52 overflow-y-auto space-y-1.5 pr-0.5">
              {currentCategoryList.map((item) => {
                const isActive = item.id === activeItem.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      ttsEngine.stop();
                      setIsPlayingAudio(false);
                      setSelectedItemId(item.id);
                      setIsItemListOpen(false);
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-left text-xs font-bold flex items-center justify-between gap-2 border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-orange-600 text-white border-orange-700 font-black shadow-xs'
                        : 'bg-white text-orange-950 border-orange-200 hover:bg-orange-100/70'
                    }`}
                  >
                    <span className="break-words leading-snug">📖 {item.name}</span>
                    {isActive && <span className="text-[10px] shrink-0 px-1.5 py-0.5 rounded bg-white/20">{isHi ? 'खुला है' : 'Active'}</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* SCRIPTURE CONTENT DISPLAY */}
        <div ref={scrollContainerRef} className="p-3 sm:p-4 overflow-y-auto space-y-3 flex-1 scrollbar-thin">
          
          {/* Divine Deity Darshan Murti Banner */}
          <DivineDeityDarshanCard
            deityType={activeItem.deity || activeItem.id}
            title={activeItem.name}
            subtitle={activeItem.categoryLabel || 'सनातन पावन ग्रन्थ'}
            size="banner"
          />

          <div className="flex items-center justify-between gap-2 border-b border-orange-100 pb-2">
            <div>
              <span className="text-xs font-black uppercase text-orange-800 bg-orange-100 px-2 py-0.5 rounded-md">
                {activeItem.categoryLabel || 'पवित्र ग्रन्थ'}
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
                <span>{isHi ? 'पाठ करने से मिलने वाले लाभ:' : 'Spiritual Benefits:'}</span>
              </strong>
              <p className="text-emerald-950 font-medium leading-relaxed pl-4">
                {activeItem.benefits || activeItem.siddhiVidhi || (isHi ? 'परम आध्यात्मिक शांति, समस्त विघ्न बाधाओं का निवारण और आत्मिक उन्नति।' : 'Spiritual peace, removal of obstacles, and soul elevation.')}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-1.5 pt-1.5 border-t border-orange-200/80 text-[11px]">
              <div className="bg-white/90 p-1.5 rounded-lg border border-purple-200">
                <span className="font-black text-purple-950 block">🎯 {isHi ? 'पाठ सीमा:' : 'Limit:'}</span>
                <span className="font-bold text-purple-900">{activeItem.targetCountSiddhi || (isHi ? 'प्रतिदिन 1 या 3 पाठ' : '1 or 3 daily')}</span>
              </div>
              <div className="bg-white/90 p-1.5 rounded-lg border border-amber-300">
                <span className="font-black text-amber-950 block">⏳ {isHi ? 'कितने दिन करें:' : 'Duration:'}</span>
                <span className="font-bold text-amber-900">{activeItem.siddhiDays || (isHi ? '21 दिन या 41 दिवसीय संकल्प' : '21 or 41 Days')}</span>
              </div>
            </div>
          </div>

          {/* Integrated Compact Native Ad for monetization */}
          <div className="pt-1">
            <AdMobNativeCard variant="compact" slotName="Granth Library Feed" />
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
            <span>
              {isHi
                ? activeTab === 'stotram'
                  ? 'नित्य स्तोत्र पाठ करें 📖'
                  : activeTab === 'sundarkand'
                  ? 'सुंदरकांड पाठ करें 📖'
                  : activeTab === 'gita'
                  ? 'गीता स्वाध्याय करें 📖'
                  : 'साधना काउंटर पर जपें 📿'
                : 'Recite Paath 📖'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
