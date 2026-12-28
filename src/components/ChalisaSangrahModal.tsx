import React, { useState } from 'react';
import { MantraItem, LanguageCode } from '../types';
import { CHALISA_SUNDARKAND_MANTRAS } from '../data/chalisaSundarkandData';
import { ttsEngine } from '../utils/ttsEngine';
import { DivineDeityDarshanCard } from './DivineDeityDarshanCard';
import { AdMobNativeCard } from './AdMobNativeCard';
import { useAppLanguage } from '../contexts/LanguageContext';
import {
  X,
  Search,
  Volume2,
  VolumeX,
  Play,
  Sparkles,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Check
} from 'lucide-react';

interface ChalisaSangrahModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectChalisaAndChant: (mantra: MantraItem) => void;
  language?: LanguageCode;
}

export const ChalisaSangrahModal: React.FC<ChalisaSangrahModalProps> = ({
  isOpen,
  onClose,
  onSelectChalisaAndChant,
  language = 'hi'
}) => {
  const { localize } = useAppLanguage();
  const isHi = language === 'hi';
  const [viewLang, setViewLang] = useState<'hi' | 'en'>(isHi ? 'hi' : 'en');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChalisaId, setSelectedChalisaId] = useState<string>(() => {
    try {
      return localStorage.getItem('aastha_last_chalisa_id') || 'chalisa-hanuman';
    } catch {
      return 'chalisa-hanuman';
    }
  });
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [showFullMeaning, setShowFullMeaning] = useState(false);
  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
      window.scrollTo(0, 0);
    }
  }, [isOpen, selectedChalisaId]);

  // All chalisas from dataset
  const allChalisas = React.useMemo(() => {
    return CHALISA_SUNDARKAND_MANTRAS.filter((m) => m.category === 'chalisa');
  }, []);

  const activeChalisa = React.useMemo(() => {
    return allChalisas.find((c) => c.id === selectedChalisaId) || allChalisas[0];
  }, [allChalisas, selectedChalisaId]);

  const getChalisaSiddhiMantra = (deity?: string, id?: string) => {
    const key = `${deity || ''} ${id || ''}`.toLowerCase();
    if (key.includes('gayatri')) return '॥ ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात् ॥';
    if (key.includes('bhairav')) return '॥ ॐ ह्रीं बं बटुकाय आपदुद्धारणाय कुरु कुरु बटुकाय ह्रीं ॥';
    if (key.includes('hanuman')) return '॥ श्री राम जय राम जय जय राम ॥';
    if (key.includes('shiva') || key.includes('rudra') || key.includes('gorakh')) return '॥ ॐ नमः शिवाय ॥';
    if (key.includes('ganesh')) return '॥ ॐ गं गणपतये नमः ॥';
    if (key.includes('baglamukhi')) return '॥ ॐ ह्लीं बगलामुखी सर्वदुष्टानां वाचं मुखं पदं स्तम्भय जिह्वां कीलय बुद्धिं विनाशय ह्लीं ॐ स्वाहा ॥';
    if (key.includes('tulsi')) return '॥ ॐ नमो भगवते तुलसीदेव्यै नमः ॥';
    if (key.includes('durga') || key.includes('devi') || key.includes('kali') || key.includes('santoshi') || key.includes('sheetla') || key.includes('ganga')) return '॥ सर्वमंगल मांगल्ये शिवे सर्वार्थ साधिके । शरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तुते ॥';
    if (key.includes('lakshmi')) return '॥ ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद ॥';
    if (key.includes('saraswati')) return '॥ ॐ ऐं सरस्वत्यै नमः ॥';
    if (key.includes('surya')) return '॥ ॐ घृणि सूर्याय नमः ॥';
    if (key.includes('shani')) return '॥ ॐ शं शनैश्चराय नमः ॥';
    if (key.includes('navgraha')) return '॥ ॐ ब्रह्मा मुरारिस्त्रिपुरान्तकारी भानुः शशी भूमिसुतो बुधश्च ॥';
    if (key.includes('khatu')) return '॥ ॐ श्री श्याम देवाय नमः ॥';
    if (key.includes('vishwakarma')) return '॥ ॐ विश्वकर्मणे नमः ॥';
    if (key.includes('parashuram')) return '॥ ॐ जामदग्न्याय विद्महे महावीराय धीमहि तन्नो परशुरामः प्रचोदयात् ॥';
    if (key.includes('dattatreya')) return '॥ ॐ द्रां दत्तात्रेयाय नमः ॥';
    if (key.includes('krishna') || key.includes('radha') || key.includes('vishnu')) return '॥ ॐ नमो भगवते वासुदेवाय ॥';
    if (key.includes('ram')) return '॥ श्री राम जय राम जय जय राम ॥';
    if (key.includes('kuber')) return '॥ ॐ यक्षाय कुबेराय वैश्रवणाय धनधान्याधिपतये नमः ॥';
    return '॥ ॐ तत् सत् ॥';
  };

  const isKatha = activeChalisa?.id?.startsWith('katha-');
  const siddhiMantraText = getChalisaSiddhiMantra(activeChalisa?.deity, activeChalisa?.id);

  const filteredList = React.useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return allChalisas;
    return allChalisas.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.deityLabel && c.deityLabel.toLowerCase().includes(q)) ||
        c.text.toLowerCase().includes(q)
    );
  }, [allChalisas, searchQuery]);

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
      ttsEngine.speakMantra(activeChalisa.text, {
        lang: 'hi',
        rate: 0.86,
        withDevotionalMusic: false,
        devotionalMusicMode: 'chalisa_dhun',
        isShlokaChant: true,
        onStart: () => setIsPlayingAudio(true),
        onEnd: () => setIsPlayingAudio(false),
        onError: () => setIsPlayingAudio(false)
      });
    }
  };

  const handleSelectChalisa = (chalisa: MantraItem) => {
    ttsEngine.stop();
    setIsPlayingAudio(false);
    setSelectedChalisaId(chalisa.id);
    try {
      localStorage.setItem('aastha_last_chalisa_id', chalisa.id);
    } catch {}
  };

  const handleStartJaap = () => {
    ttsEngine.stop();
    setIsPlayingAudio(false);
    onClose();
    onSelectChalisaAndChant(activeChalisa);
  };

  return (
    <div
      role="dialog"
      aria-modal="true" className="fixed inset-0 z-[100] bg-[#FAF7F2] flex flex-col w-full h-full pb-[env(safe-area-inset-bottom,0px)] overflow-hidden animate-fadeIn">
      <div className="bg-[#FAF7F2] w-full h-full flex flex-col overflow-hidden select-none">
        {/* REGAL TEMPLE GRADIENT HEADER */}
        <div className="px-3.5 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top,0px))] aastha-chrome-top flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-white/15 border border-amber-300/40 flex items-center justify-center text-lg shrink-0">📿</span>
            <div className="min-w-0">
              <h2 className="text-[15px] font-extrabold text-white truncate leading-snug">
                {isHi ? 'सनातन चालीसा संग्रह' : 'Sacred Chalisa Sangrah'}
              </h2>
              <p className="text-[11px] font-semibold text-amber-200 truncate">
                {allChalisas.length} {isHi ? 'प्रमुख देवी-देवताओं की सिद्ध चालीसाएं' : 'Divine Chalisas'}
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

        {/* SEARCH BAR & HORIZONTAL CHALISA SELECTOR */}
        <div className="p-2.5 bg-orange-50 border-b border-orange-200 space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 text-orange-600 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder={isHi ? 'चालीसा खोजें (उदा. हनुमान, शिव, दुर्गा)...' : 'Search Chalisa...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-orange-300 text-xs font-bold text-orange-950 focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white"
            />
          </div>

          {/* Dropdown Selector so all Chalisas are clearly visible */}
          <div>
            <label className="text-[11px] font-black text-orange-900 block mb-1">
              {isHi ? `चालीसा चुनें (${filteredList.length} उपलब्ध):` : `Select Chalisa (${filteredList.length} available):`}
            </label>
            <select
              value={activeChalisa?.id || ''}
              onChange={(e) => {
                const found = filteredList.find((c) => c.id === e.target.value);
                if (found) handleSelectChalisa(found);
              }}
              className="w-full px-3 py-2 rounded-xl border-2 border-orange-300 bg-white text-xs sm:text-sm font-black text-orange-950 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-2xs"
            >
              {filteredList.map((c) => (
                <option key={c.id} value={c.id}>
                  🔱 {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* SELECTED CHALISA CONTENT VIEWER */}
        <div ref={scrollContainerRef} className="p-3 sm:p-4 overflow-y-auto space-y-3 flex-1 scrollbar-thin">
          
          {/* DIVINE DEITY DARSHAN CARD */}
          <DivineDeityDarshanCard
            deityType={activeChalisa.deity || activeChalisa.id}
            title={activeChalisa.name}
            subtitle={activeChalisa.deityLabel || 'सनातन देव'}
            size="banner"
          />

          <div className="flex items-center justify-between gap-2 border-b border-orange-100 pb-2">
            <div>
              <span className="text-xs font-black uppercase text-orange-800 bg-orange-100 px-2 py-0.5 rounded-md">
                {activeChalisa.deityLabel || 'सनातन देव'}
              </span>
              <h3 className="text-base font-black text-orange-950 mt-1">
                {localize(activeChalisa.name)}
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
                <span>{localize('जपें', 'Chant')}</span>
              </button>
            </div>
          </div>

          {/* Verses Box */}
          <div className="p-3.5 bg-amber-50/60 border border-orange-200 rounded-2xl max-h-[45vh] overflow-y-auto shadow-inner scrollbar-thin space-y-3">
            {!isKatha && (
              <div className="bg-orange-100/90 border border-orange-300 rounded-xl p-2 text-center">
                <span className="text-[10px] font-black text-orange-800 block">
                  🔱 {localize('प्रारम्भिक सिद्धि मंत्र (पाठ से पहले ११ बार जपें)', 'Opening Siddhi Mantra (Chant 11 times before Path)')}
                </span>
                <p className="text-sm font-black text-orange-950 mt-0.5">
                  {localize(siddhiMantraText)}
                </p>
              </div>
            )}
            <p className="text-sm sm:text-base font-bold font-sanskrit text-amber-950 leading-relaxed whitespace-pre-line text-center">
              {localize(activeChalisa.text)}
            </p>
            {!isKatha && (
              <div className="bg-orange-100/90 border border-orange-300 rounded-xl p-2 text-center">
                <span className="text-[10px] font-black text-orange-800 block">
                  {localize('🔱 समापन सिद्धि मंत्र (पाठ के बाद ११ बार जपें)', '🔱 Closing Sacred Mantra (Chant 11 times after recitation)')}
                </span>
                <p className="text-sm font-black text-orange-950 mt-0.5">
                  {localize(siddhiMantraText)}
                </p>
              </div>
            )}
          </div>

          {/* Sacred Spiritual Details: Labh, Jap Sima, Kitne Din */}
          <div className="bg-orange-50/90 p-3 rounded-2xl border border-orange-200 text-xs text-orange-950 space-y-2">
            <div>
              <strong className="flex items-center gap-1 font-bold text-emerald-900 mb-0.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>{isHi ? 'पाठ करने से मिलने वाले लाभ:' : 'Spiritual Benefits:'}</span>
              </strong>
              <p className="text-emerald-950 font-medium leading-relaxed pl-4">
                {activeChalisa.benefits || activeChalisa.siddhiVidhi || (isHi ? 'समस्त कष्टों, भय व संतापों का नाश, मनोकामना पूर्ति और ईश्वरीय कृपा प्राप्ति।' : 'Removal of difficulties, fulfillment of righteous desires, and divine grace.')}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-1.5 pt-1.5 border-t border-orange-200/80 text-[11px]">
              <div className="bg-white/90 p-1.5 rounded-lg border border-purple-200">
                <span className="font-black text-purple-950 block">🎯 {isHi ? 'पाठ सीमा:' : 'Limit:'}</span>
                <span className="font-bold text-purple-900">{isHi ? 'प्रतिदिन 1 से 7 पाठ (संकट में 100 पाठ)' : '1 to 7 daily (100 in crisis)'}</span>
              </div>
              <div className="bg-white/90 p-1.5 rounded-lg border border-amber-300">
                <span className="font-black text-amber-950 block">⏳ {isHi ? 'कितने दिन करें:' : 'Duration:'}</span>
                <span className="font-bold text-amber-900">{isHi ? '40 दिवसीय अनुष्ठान या नित्य प्रतिदिन' : '40 Days or Lifelong Daily'}</span>
              </div>
            </div>
          </div>

          {/* AdMob Native Card inside Chalisa viewer */}
          <div className="pt-1">
            <AdMobNativeCard variant="compact" slotName="Chalisa Paath Feed" />
          </div>
        </div>

        {/* BOTTOM ACTION */}
        <div className="p-3 bg-orange-50 border-t border-orange-200 flex items-center justify-between gap-2">
          <span className="text-xs text-gray-500 font-bold truncate">
            {activeChalisa.name}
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
