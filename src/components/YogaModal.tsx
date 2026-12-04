import React, { useState } from 'react';
import { X, Search, Clock, Sun, Sparkles } from 'lucide-react';
import { LanguageCode } from '../types';
import { YOGA_PLANS, YogaPlanItem } from '../data/yogaData';
import { useAppLanguage } from '../contexts/LanguageContext';
import { AdMobNativeCard } from './AdMobNativeCard';

const AsanaSymbolicSvg: React.FC<{
  src: string;
  alt: string;
  onZoom: () => void;
}> = ({ src, alt, onZoom }) => {
  return (
    <button
      type="button"
      onClick={onZoom}
      className="relative group shrink-0 cursor-pointer focus:outline-none"
      title="बड़ा देखने के लिए क्लिक करें"
    >
      <img
        src={src}
        alt={alt}
        className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-amber-300 shadow-sm bg-amber-50 group-hover:scale-105 transition-transform"
        loading="lazy"
      />
      <span className="absolute bottom-1 right-1 bg-black/65 text-white text-[9px] px-1.5 py-0.5 rounded-full opacity-90">
        🔍
      </span>
    </button>
  );
};

interface YogaModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: LanguageCode;
}

export const YogaModal: React.FC<YogaModalProps> = ({
  isOpen,
  onClose,
  language = 'hi'
}) => {
  const { localize } = useAppLanguage();
  const [search, setSearch] = useState('');
  const [zoomedItem, setZoomedItem] = useState<YogaPlanItem | null>(null);

  if (!isOpen) return null;

  const filtered = YOGA_PLANS.filter((item) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      item.problemHi.toLowerCase().includes(q) ||
      item.asanaNameHi.toLowerCase().includes(q) ||
      item.benefitsHi.toLowerCase().includes(q)
    );
  });

  return (
    <div className="fixed inset-0 z-50 bg-[#FFFDF9] flex flex-col w-full h-full pb-14 overflow-hidden animate-fadeIn">
      <div className="w-full h-full flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#7C2D12] via-[#9A3412] to-[#7C2D12] border-b-2 border-amber-400/90 text-white px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Sun className="w-5 h-5 text-yellow-200" />
            <div>
              <h2 className="text-sm sm:text-base font-black leading-tight">
                {localize('🧘‍♂️ योग, आसन व प्राणायाम मार्गदर्शिका', '🧘‍♂️ Yoga, Asanas & Pranayama Guide')}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-amber-100 bg-amber-50/50 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-amber-600 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={localize('समस्या या आसन खोजें (जैसे: मोटापा, बाल, सुस्ती, तनाव)...', 'Search problem or asana...')}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-amber-200 bg-white text-xs font-semibold text-gray-800 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Yoga Cards */}
        <div className="p-3 overflow-y-auto space-y-2.5 flex-1">
          {filtered.map((item, idx) => (
            <React.Fragment key={item.id}>
            <div
              className="bg-white border border-amber-200 rounded-2xl p-3 space-y-2 shadow-2xs"
            >
              <div className="flex items-start gap-3">
                <AsanaSymbolicSvg
                  src={item.imageUrl}
                  alt={localize(item.asanaNameHi)}
                  onZoom={() => setZoomedItem(item)}
                />
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs sm:text-sm font-black text-orange-950 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>{localize(item.problemHi)}</span>
                  </h3>
                  <p className="text-xs font-bold text-amber-800 mt-0.5">
                    {localize('आसन:', 'Asana:')} {localize(item.asanaNameHi)}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-1 text-[10px] font-bold text-stone-600">
                    <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {localize(item.whenToDoHi)}
                    </span>
                    <span className="bg-orange-100 text-orange-900 px-2 py-0.5 rounded-full">
                      ⏱️ {localize(item.durationHi)}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-stone-800 leading-relaxed bg-amber-50/70 p-2 rounded-xl border border-amber-100">
                <strong className="text-orange-900">{localize('कैसे करें (विधि):', 'How to Do (Steps):')}</strong> {localize(item.howToDoHi)}
              </p>
              <p className="text-[11px] text-emerald-900 font-semibold">
                <strong>✅ {localize('लाभ:', 'Benefits:')}</strong> {localize(item.benefitsHi)}
              </p>
            </div>
            {(idx + 1) % 5 === 0 && (
              <div className="py-1">
                <AdMobNativeCard variant="compact" slotName={`Yoga List ${idx + 1}`} />
              </div>
            )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Fullscreen Image Lightbox with Step-by-Step Guide */}
      {zoomedItem && (
        <div
          className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 animate-fadeIn"
          onClick={() => setZoomedItem(null)}
        >
          <div
            className="relative max-w-md w-full bg-white rounded-3xl p-3 shadow-2xl border-2 border-amber-400 space-y-2.5 h-full overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomedItem(null)}
              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-orange-600 text-white flex items-center justify-center shadow-lg hover:bg-orange-700 cursor-pointer z-10"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={zoomedItem.imageUrl}
              alt={localize(zoomedItem.asanaNameHi)}
              className="w-full h-auto max-h-[50vh] object-contain rounded-2xl bg-amber-50"
            />
            <div className="space-y-1.5 text-xs">
              <h4 className="text-sm font-black text-orange-950">{localize(zoomedItem.asanaNameHi)}</h4>
              <p className="text-[11px] font-bold text-amber-800">
                ⏰ {localize(zoomedItem.whenToDoHi)} • ⏱️ {localize(zoomedItem.durationHi)}
              </p>
              <p className="text-stone-800 leading-relaxed bg-amber-50 p-2 rounded-xl border border-amber-100">
                <strong className="text-orange-900">{localize('कैसे करें:', 'How to Do:')}</strong> {localize(zoomedItem.howToDoHi)}
              </p>
              <p className="text-emerald-900 font-semibold">
                <strong>✅ {localize('लाभ:', 'Benefits:')}</strong> {localize(zoomedItem.benefitsHi)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
