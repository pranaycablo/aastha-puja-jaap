import React, { useState } from 'react';
import { X, Search, Clock, Sun, Sparkles } from 'lucide-react';
import { LanguageCode } from '../types';
import { YOGA_PLANS, YogaPlanItem } from '../data/yogaData';
import { useAppLanguage } from '../contexts/LanguageContext';
import { AdMobNativeCard } from './AdMobNativeCard';

const getAsanaPoseVisual = (name: string): { emoji: string; badge: string; grad: string } => {
  const n = name.toLowerCase();
  if (n.includes('मुद्रा') || n.includes('mudra')) return { emoji: '👌', badge: 'मुद्रा', grad: 'from-amber-100 to-orange-200' };
  if (n.includes('प्राणायाम') || n.includes('pranayama') || n.includes('नाड़ी')) return { emoji: '🌬️', badge: 'प्राणायाम', grad: 'from-sky-100 to-cyan-200' };
  if (n.includes('सूर्य') || n.includes('surya')) return { emoji: '☀️', badge: 'सूर्य नमस्कार', grad: 'from-yellow-100 to-amber-200' };
  if (n.includes('त्राटक') || n.includes('trataka')) return { emoji: '🕯️', badge: 'त्राटक', grad: 'from-orange-100 to-rose-200' };
  if (n.includes('बकासन') || n.includes('गरुड़ासन') || n.includes('वृक्षासन') || n.includes('उत्कटासन')) return { emoji: '🧘', badge: 'संतुलन आसन', grad: 'from-emerald-100 to-teal-200' };
  if (n.includes('सिंहासन') || n.includes('सिंहगर्जना')) return { emoji: '🦁', badge: 'कंठ आसन', grad: 'from-amber-100 to-red-200' };
  return { emoji: '🪷', badge: 'योगासन', grad: 'from-orange-100 to-amber-200' };
};

const AsanaSymbolicSvg: React.FC<{
  src: string;
  alt: string;
  titleText: string;
  onZoom: () => void;
}> = ({ src, alt, titleText, onZoom }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const pose = getAsanaPoseVisual(alt);
  return (
    <button
      type="button"
      onClick={onZoom}
      className={`relative group shrink-0 cursor-pointer focus:outline-none w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-2 border-amber-300 shadow-sm bg-gradient-to-br ${pose.grad} flex flex-col items-center justify-center overflow-hidden`}
      title={titleText}
    >
      {!imgFailed ? (
        <img
          src={src}
          alt={alt}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
          loading="lazy"
        />
      ) : (
        <div className="flex flex-col items-center justify-center p-1 text-center">
          <span className="text-3xl leading-none">{pose.emoji}</span>
          <span className="text-[10px] font-black text-amber-950 mt-1">{pose.badge}</span>
        </div>
      )}
      <span className="absolute top-1 left-1 bg-white/90 text-amber-950 text-[10px] font-black px-1.5 py-0.5 rounded-full shadow-xs">
        {pose.emoji} {pose.badge}
      </span>
      <span className="absolute bottom-1 right-1 bg-black/65 text-white text-[10px] px-1.5 py-0.5 rounded-full opacity-90">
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
    <div
      role="dialog"
      aria-modal="true" className="fixed inset-0 z-[100] bg-[#FFFDF9] flex flex-col w-full h-full pb-4 overflow-hidden animate-fadeIn">
      <div className="w-full h-full flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#7C2D12] via-[#9A3412] to-[#7C2D12] border-b-2 border-amber-400/90 text-white px-4 py-2.5 pt-[max(0.6rem,env(safe-area-inset-top,0px))] flex items-center justify-between shrink-0">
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
            aria-label="Close"
            className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 transition-colors cursor-pointer shrink-0"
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
          {filtered.length === 0 ? (
            <div className="text-center py-10 px-4 bg-amber-50/70 rounded-2xl border border-amber-200 space-y-2">
              <p className="text-sm font-black text-amber-950">
                {localize('कोई आसन नहीं मिला', 'No yoga pose found')}
              </p>
              <p className="text-xs text-stone-600">
                {localize('कृपया दूसरा शब्द लिखकर खोजें।', 'Please try another keyword.')}
              </p>
              <button
                type="button"
                onClick={() => setSearch('')}
                className="px-4 py-1.5 rounded-xl bg-orange-600 text-white text-xs font-bold cursor-pointer"
              >
                {localize('सभी आसन दिखाएं', 'Show All Poses')}
              </button>
            </div>
          ) : null}
          {filtered.map((item, idx) => (
            <React.Fragment key={item.id}>
            <div
              className="bg-white border border-amber-200 rounded-2xl p-3 space-y-2 shadow-2xs"
            >
              <div className="flex items-start gap-3">
                <AsanaSymbolicSvg
                  src={item.imageUrl}
                  alt={localize(item.asanaNameHi)}
                  titleText={localize('बड़ा देखने के लिए क्लिक करें', 'Tap to zoom')}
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
          className="fixed inset-0 z-[110] bg-black/85 flex flex-col items-center justify-center p-4 animate-fadeIn"
          onClick={() => setZoomedItem(null)}
        >
          <div
            className="relative max-w-md w-full bg-white rounded-3xl p-3 shadow-2xl border-2 border-amber-400 space-y-2.5 h-full overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomedItem(null)}
              aria-label="Close"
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
