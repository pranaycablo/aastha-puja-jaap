import React, { useState } from 'react';
import { X, Search, Leaf, AlertCircle, Sparkles } from 'lucide-react';
import { LanguageCode } from '../types';
import { AYURVEDA_REMEDIES } from '../data/ayurvedaData';
import { useAppLanguage } from '../contexts/LanguageContext';
import { AdMobNativeCard } from './AdMobNativeCard';

interface AyurvedaModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: LanguageCode;
}

export const AyurvedaModal: React.FC<AyurvedaModalProps> = ({
  isOpen,
  onClose,
  language = 'hi'
}) => {
  const { isHi, localize } = useAppLanguage();
  const effectiveIsHi = language ? language === 'hi' && isHi : isHi;
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState<'all' | 'daily' | 'chronic' | 'serious'>('all');

  if (!isOpen) return null;

  const filtered = AYURVEDA_REMEDIES.filter((item) => {
    const matchCat = activeCat === 'all' || item.category === activeCat;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      item.titleHi.toLowerCase().includes(q) ||
      item.titleEn.toLowerCase().includes(q) ||
      item.symptomsHi.toLowerCase().includes(q) ||
      item.herbsHi.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div
      role="dialog"
      aria-modal="true" className="fixed inset-0 z-[100] bg-[#FFFDF9] flex flex-col w-full h-full pb-4 overflow-hidden animate-fadeIn">
      <div className="w-full h-full flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#7C2D12] via-[#9A3412] to-[#7C2D12] border-b-2 border-amber-400/90 text-white px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top,0px))] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Leaf className="w-5 h-5 text-emerald-200" />
            <div>
              <h2 className="text-sm sm:text-base font-black leading-tight">
                {localize('🌿 सनातन आयुर्वेद व घरेलू उपचार', '🌿 Sanatan Ayurveda & Home Remedies')}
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

        {/* Search & Category Tabs */}
        <div className="p-3 border-b border-emerald-100 bg-emerald-50/50 space-y-2 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-emerald-600 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={localize('रोग या लक्षण खोजें (जैसे: सिरदर्द, कब्ज़, लकवा, कैंसर)...', 'Search disease or symptom...')}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs font-semibold text-gray-800 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none text-[11px]">
            {[
              { id: 'all', label: localize('सभी रोग', 'All') },
              { id: 'daily', label: localize('दैनिक समस्याएं', 'Daily Issues') },
              { id: 'chronic', label: localize('पुराने व जीवनशैली रोग', 'Chronic') },
              { id: 'serious', label: localize('गंभीर रोग (लकवा/कैंसर)', 'Serious Care') }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCat(tab.id as any)}
                className={`shrink-0 px-3 py-1 rounded-full font-bold border transition-all cursor-pointer ${
                  activeCat === tab.id
                    ? 'bg-emerald-700 text-white border-emerald-800'
                    : 'bg-white text-emerald-900 border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Remedies List */}
        <div className="p-3 pb-6 overflow-y-auto space-y-2.5 flex-1">
          {filtered.length === 0 ? (
            <div className="text-center py-10 px-4 bg-emerald-50/70 rounded-2xl border border-emerald-200 space-y-2">
              <p className="text-sm font-black text-emerald-950">
                {localize('कोई उपचार नहीं मिला', 'No remedy found')}
              </p>
              <p className="text-xs text-stone-600">
                {localize('कृपया दूसरा रोग या लक्षण लिखें।', 'Please try another symptom or herb.')}
              </p>
              <button
                type="button"
                onClick={() => { setSearch(''); setActiveCat('all'); }}
                className="px-4 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                {localize('सभी उपचार दिखाएं', 'Show All Remedies')}
              </button>
            </div>
          ) : null}
          {filtered.map((item, idx) => (
            <React.Fragment key={item.id}>
            <div
              className="bg-white border border-emerald-200 rounded-2xl p-3 space-y-1.5 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-black text-emerald-950 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{effectiveIsHi ? localize(item.titleHi, item.titleEn) : item.titleEn}</span>
                </h3>
              </div>
              <p className="text-[11px] text-stone-600">
                <strong className="text-stone-800">{localize('लक्षण:', 'Symptoms:')}</strong> {localize(item.symptomsHi)}
              </p>
              <p className="text-xs text-stone-800 leading-relaxed bg-emerald-50/70 p-2 rounded-xl border border-emerald-100">
                <strong className="text-emerald-900">🌿 {localize('आयुर्वेदिक उपाय:', 'Ayurvedic Remedy:')}</strong> {localize(item.remedyHi)}
              </p>
              <p className="text-[11px] text-teal-900">
                <strong>🌱 {localize('मुख्य जड़ी-बूटियाँ:', 'Key Herbs:')}</strong> {localize(item.herbsHi)}
              </p>
              <p className="text-[11px] text-rose-800 flex items-start gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span><strong>{localize('सावधानी:', 'Precaution:')}</strong> {localize(item.precautionHi)}</span>
              </p>
            </div>
            {(idx + 1) % 5 === 0 && (
              <div className="py-1">
                <AdMobNativeCard variant="compact" slotName={`Ayurveda List ${idx + 1}`} />
              </div>
            )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};
