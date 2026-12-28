import React, { useState, useEffect } from 'react';
import { X, Sparkles, Send, AlertTriangle, ShieldCheck, BookOpen } from 'lucide-react';
import { UserProfile } from '../types';
import { runAasthaBrain, BrainResponse } from '../utils/brain/aasthaBrainEngine';
import { useAppLanguage } from '../contexts/LanguageContext';

interface AasthaBrainModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
  userProfile: UserProfile;
}

export const AasthaBrainModal: React.FC<AasthaBrainModalProps> = ({
  isOpen,
  onClose,
  initialQuery = '',
  userProfile
}) => {
  const { isEn, localize } = useAppLanguage();
  const [query, setQuery] = useState(initialQuery);
  const [response, setResponse] = useState<BrainResponse | null>(null);

  useEffect(() => {
    if (isOpen && initialQuery.trim()) {
      setQuery(initialQuery);
      setResponse(
        runAasthaBrain({
          query: initialQuery,
          userProfile,
          preferredLanguage: isEn ? 'en' : undefined
        })
      );
    }
  }, [isOpen, initialQuery, userProfile, isEn]);

  if (!isOpen) return null;

  const handleAsk = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;
    setResponse(
      runAasthaBrain({
        query,
        userProfile,
        preferredLanguage: isEn ? 'en' : undefined
      })
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true" className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
      <div className="bg-[#FFFDF9] w-full max-w-lg max-h-[92dvh] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-amber-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 bg-gradient-to-r from-[#7C2D12] via-[#9A3412] to-[#7C2D12] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-sm font-black truncate">
                {localize('आस्था ज्ञान', 'Aastha Brain')}
              </h2>
              <p className="text-[11px] text-amber-200 truncate">
                {localize('ज्योतिष • कुण्डली • वास्तु • धर्म', 'Jyotish • Kundali • Vastu • Dharma')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Input */}
        <form onSubmit={handleAsk} className="p-3 bg-white border-b border-stone-200 flex gap-2 shrink-0">
          <div className="relative flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={localize('प्रश्न पूछें: कुण्डली, मूलांक, वास्तु, पूजा...', 'Ask: Kundali, Numerology, Vastu, Puja...')}
              className="w-full pl-3 pr-8 py-2 rounded-xl bg-stone-100 border border-stone-200 text-xs sm:text-sm font-semibold text-stone-900 focus:outline-none focus:border-orange-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => { setQuery(''); setResponse(null); }}
                aria-label="Clear question"
                className="absolute right-2 top-2 text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-black text-xs flex items-center gap-1 shrink-0 active:scale-95"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{localize('पूछें', 'Ask')}</span>
          </button>
        </form>

        {/* Body */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1 text-xs text-stone-800">
          {!response ? (
            <div className="text-center py-8 text-stone-500 space-y-2">
              <p className="font-bold text-stone-700">
                {localize('अपना प्रश्न ऊपर लिखें', 'Type your question above')}
              </p>
              <div className="flex flex-wrap justify-center gap-1.5 pt-2">
                {[
                  localize('मेरी कुंडली बताओ', 'Show my Kundali'),
                  localize('मेरा मूलांक क्या है?', 'What is my Moolank?'),
                  localize('ईशान कोण में पूजा घर', 'North-East Pooja Vastu'),
                  localize('शिव पूजा कैसे करें?', 'How to do Shiva Puja?')
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setQuery(sample);
                      setResponse(
                        runAasthaBrain({
                          query: sample,
                          userProfile,
                          preferredLanguage: isEn ? 'en' : undefined
                        })
                      );
                    }}
                    className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 font-bold text-[11px] hover:bg-amber-100"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {/* Mode & Domain Badges */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-bold text-[10px] flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>{localize('ऑफ़लाइन प्रमाणित मार्गदर्शन', 'Offline Verified Guidance')}</span>
                </span>
                {response.domainsExecuted.map((d) => {
                  const labels: Record<string, { hi: string; en: string }> = {
                    dharmik: { hi: 'धर्मज्ञान', en: 'Dharma' },
                    kundali: { hi: 'कुण्डली', en: 'Kundali' },
                    astrology: { hi: 'ज्योतिष', en: 'Astrology' },
                    numerology: { hi: 'अंकशास्त्र', en: 'Numerology' },
                    vastu: { hi: 'वास्तु', en: 'Vastu' },
                    hast_rekha: { hi: 'हस्तज्ञान', en: 'Palmistry' },
                    panchang: { hi: 'पंचांग', en: 'Panchang' }
                  };
                  return (
                    <span key={d} className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 font-bold text-[10px]">
                      {isEn ? labels[d]?.en || d : labels[d]?.hi || d}
                    </span>
                  );
                })}
              </div>

              {response.contradictions.length > 0 && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>{response.contradictions.join(' ')}</div>
                </div>
              )}

              {/* 1. Direct Answer */}
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
                <div className="font-black text-amber-950 mb-1">{localize('1. सीधा उत्तर', '1. Direct Answer')}</div>
                <p className="text-stone-900 font-semibold whitespace-pre-line leading-relaxed">{response.directAnswer}</p>
              </div>

              {/* 2. Calculation & Logic */}
              <div className="p-3 rounded-2xl bg-white border border-stone-200">
                <div className="font-black text-stone-900 mb-1">{localize('2. गणना व तर्क', '2. Calculation & Logic')}</div>
                <p className="text-stone-700 leading-relaxed">{response.calculationAndLogic}</p>
              </div>

              {/* 3. Detailed Analysis & Traditional */}
              <div className="p-3 rounded-2xl bg-white border border-stone-200 space-y-1.5">
                <div className="font-black text-stone-900">{localize('3. विस्तृत विश्लेषण व पारंपरिक अर्थ', '3. Analysis & Traditional Meaning')}</div>
                <p className="text-stone-700 leading-relaxed">{response.detailedAnalysis}</p>
                <p className="text-stone-600 leading-relaxed">{response.traditionalInterpretation}</p>
              </div>

              {/* 4. Practical Suggestions */}
              <div className="p-3 rounded-2xl bg-white border border-stone-200">
                <div className="font-black text-stone-900 mb-1">{localize('4. व्यावहारिक सुझाव', '4. Practical Suggestions')}</div>
                <ul className="list-disc pl-4 space-y-1 text-stone-700">
                  {response.practicalSuggestions.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              {/* 5. Sources & Limitations */}
              <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 space-y-1.5 text-[11px] text-stone-600">
                <div className="flex items-center gap-1 font-bold text-stone-800">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{localize('स्रोत व सीमाएं', 'Sources & Limitations')}</span>
                </div>
                <p><strong>{localize('स्रोत:', 'Source:')}</strong> {response.sourcesAndMethod.join(' | ')}</p>
                <p><strong>{localize('सीमा:', 'Limit:')}</strong> {response.limitations}</p>
                <p><strong>{localize('अगला कदम:', 'Next:')}</strong> {response.nextStep}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
