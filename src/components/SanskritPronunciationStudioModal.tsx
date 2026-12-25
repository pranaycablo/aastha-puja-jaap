import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  X,
  Mic,
  MicOff,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Award,
  BookOpen,
  Play,
  Flame,
  Info
} from 'lucide-react';
import { MantraItem, UserProfile, LanguageCode } from '../types';
import {
  evaluatePronunciation,
  PronunciationEvaluationResult,
  WordPronunciationFeedback
} from '../utils/sanskritPronunciationEvaluator';
import confetti from 'canvas-confetti';

interface SanskritPronunciationStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  initialMantra?: MantraItem;
  language?: LanguageCode;
}

// Famous canonical Vedic Shlokas for quick testing
const SHLOKA_PRESETS: { id: string; nameHi: string; deity: string; text: string }[] = [
  {
    id: 'gayatri',
    nameHi: 'गायत्री महामंत्र (ऋग्वेद)',
    deity: 'माता गायत्री',
    text: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्॥'
  },
  {
    id: 'mahamrityunjaya',
    nameHi: 'महामृत्युंजय मंत्र (यजुर्वेद)',
    deity: 'भगवान शिव',
    text: 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात्॥'
  },
  {
    id: 'shiva_tandav',
    nameHi: 'शिव ताण्डव स्तोत्र (प्रथम श्लोक)',
    deity: 'देवाधिदेव महादेव',
    text: 'जटाटवीगलज्जलप्रवाहपावितस्थले गलेऽवलम्ब्य लम्बितां भुजङ्गतुङ्गमालिकाम्। डमड्डमड्डमड्डमन्निनादवड्डमर्वयं चकार चण्डताण्डवं तनोतु नः शिवः शिवम्॥'
  },
  {
    id: 'gita_1',
    nameHi: 'श्रीमद्भगवद्गीता (अध्याय १, श्लोक १)',
    deity: 'भगवान श्री कृष्ण',
    text: 'धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः। मामकाः पाण्डवाश्चैव किमकुर्वत सञ्जय॥'
  },
  {
    id: 'guru_mantra',
    nameHi: 'गुरु वंदना महामंत्र',
    deity: 'श्री गुरुदेव',
    text: 'गुरुर्ब्रह्मा गुरुर्विष्णुः गुरुर्देवो महेश्वरः। गुरुः साक्षात् परं ब्रह्म तस्मै श्रीगुरवे नमः॥'
  }
];

export const SanskritPronunciationStudioModal: React.FC<SanskritPronunciationStudioModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  initialMantra,
  language = 'hi'
}) => {
  const isHi = language === 'hi';

  const [selectedShlokaText, setSelectedShlokaText] = useState<string>(() => {
    return initialMantra?.text || SHLOKA_PRESETS[0].text;
  });

  const [selectedShlokaTitle, setSelectedShlokaTitle] = useState<string>(() => {
    return initialMantra?.name || SHLOKA_PRESETS[0].nameHi;
  });

  const [isListening, setIsListening] = useState<boolean>(false);
  const [micPermissionState, setMicPermissionState] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  const [spokenTranscript, setSpokenTranscript] = useState<string>('');
  const [evaluationResult, setEvaluationResult] = useState<PronunciationEvaluationResult | null>(null);
  const [hasSpeechSupport, setHasSpeechSupport] = useState<boolean>(true);
  const [selectedWordDetail, setSelectedWordDetail] = useState<WordPronunciationFeedback | null>(null);
  const [speechBannerMsg, setSpeechBannerMsg] = useState<string>('');

  const recognitionRef = useRef<any>(null);

  // Check speech recognition support on mount
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setHasSpeechSupport(false);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    };
  }, []);

  // Break shloka text into tokens for word-level evaluation
  const parsedWords = useMemo(() => {
    return selectedShlokaText
      .trim()
      .split(/\s+/)
      .map((word) => ({
        raw: word,
        clean: word.replace(/[॥।,\.!\?\-"'0-9]/g, '').trim()
      }))
      .filter((w) => w.clean.length > 0);
  }, [selectedShlokaText]);

  // Request native OS Microphone Permission from User
  const requestMicPermission = async (): Promise<boolean> => {
    try {
      if (navigator?.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
        return true;
      }
      return true;
    } catch (err: any) {
      console.warn('Microphone permission request:', err);
      return false;
    }
  };

  // Start Speech Recognition
  const handleStartListening = async () => {
    setEvaluationResult(null);
    setSpokenTranscript('');
    setSelectedWordDetail(null);

    // Verify / request mic permission first
    const hasPerm = await requestMicPermission();
    if (!hasPerm) {
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechBannerMsg(
        isHi
          ? 'आपके ब्राउज़र में आवाज़ पहचान उपलब्ध नहीं है। कृपया Chrome या Android ऐप में खोलें।'
          : 'Speech recognition is not supported in this browser. Please use Chrome.'
      );
      setTimeout(() => setSpeechBannerMsg(''), 4000);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'hi-IN'; // Sanskrit spoken words map best to Indo-Aryan phonetics in Android
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          currentTranscript += event.results[i][0].transcript;
        }
        setSpokenTranscript(currentTranscript);

        // Run live real-time evaluation as transcript arrives
        if (currentTranscript.trim().length > 0) {
          const liveResult = evaluatePronunciation(selectedShlokaText, currentTranscript);
          setEvaluationResult(liveResult);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setMicPermissionState('denied');
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error('Failed to start speech recognition', e);
      setIsListening(false);
    }
  };

  // Stop Listening & Finalize Evaluation
  const handleStopAndEvaluate = (textToEvaluate?: string) => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    setIsListening(false);

    const spoken = (textToEvaluate ?? spokenTranscript).trim();
    if (!spoken) {
      setSpeechBannerMsg(
        isHi
          ? 'कोई आवाज़ सुनाई नहीं दी। कृपया माइक्रोफ़ोन में स्पष्ट उच्चारण कर पुनः प्रयास करें।'
          : 'No speech detected. Please speak clearly into the microphone and try again.'
      );
      return;
    }
    setSpeechBannerMsg('');
    const result = evaluatePronunciation(selectedShlokaText, spoken);
    setEvaluationResult(result);

    if (result.overallScorePercent >= 85) {
      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  // Test with pure pronunciation simulation
  const handleTestPureVoiceSimulation = () => {
    setSpokenTranscript(selectedShlokaText);
    handleStopAndEvaluate(selectedShlokaText);
  };

  const handleSelectPreset = (preset: typeof SHLOKA_PRESETS[0]) => {
    setIsListening(false);
    setEvaluationResult(null);
    setSpokenTranscript('');
    setSelectedWordDetail(null);
    setSelectedShlokaTitle(preset.nameHi);
    setSelectedShlokaText(preset.text);
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true" className="fixed inset-0 z-[100] bg-[#FAF7F2] flex flex-col w-full h-full overflow-hidden select-none animate-fadeIn">
      <div className="bg-[#FAF7F2] w-full max-w-lg mx-auto overflow-hidden flex flex-col flex-1 min-h-0">
        {/* HEADER */}
        <div className="p-3.5 sm:p-4 bg-gradient-to-r from-[#5C0F08] via-[#85180C] to-[#5C0F08] text-white flex items-center justify-between border-b-2 border-amber-400/80 shadow-md shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-yellow-300 via-amber-400 to-yellow-500 text-stone-950 flex items-center justify-center text-xl shadow-[0_0_12px_rgba(245,158,11,0.5)] ring-1.5 ring-yellow-200 shrink-0">
              🎙️
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-black uppercase px-2 py-0.2 rounded-full bg-amber-400/20 text-amber-200 border border-amber-400/30">
                  {isHi ? 'AI वैदिक स्वर परीक्षक' : 'AI Sanskrit Voice Evaluator'}
                </span>
                <span className="text-[11px] text-amber-200 font-bold">
                  ह्रस्व-दीर्घ मात्रा शुद्धि
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-white leading-tight">
                {isHi ? 'श्लोक व मंत्र उच्चारण परीक्षक' : 'Sanskrit Shloka Pronunciation Studio'}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* MODAL BODY */}
        <div className="p-3.5 sm:p-4 flex-1 min-h-0 overflow-y-auto pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] space-y-3.5">
          {/* Preset Shloka Selector Chips */}
          <div>
            <span className="text-xs font-black uppercase text-amber-900 tracking-wider block mb-1">
              📜 {isHi ? 'परीक्षण हेतु पावन श्लोक चुनें:' : 'Select Shloka to Test:'}
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
              {SHLOKA_PRESETS.map((p) => {
                const isSelected = selectedShlokaTitle === p.nameHi;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectPreset(p)}
                    className={`px-2.5 py-1 rounded-xl font-black shrink-0 transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white border-orange-500 shadow-xs'
                        : 'bg-white border-amber-200 text-stone-800 hover:bg-amber-50'
                    }`}
                  >
                    {p.nameHi.split('(')[0].trim()}
                  </button>
                );
              })}
            </div>
          </div>

          {/* DYNAMIC SHLOKA TEXT WITH LIVE WORD-LEVEL COLOR HIGHLIGHTING */}
          <div className="bg-gradient-to-br from-[#FFFDF9] via-[#FFF9EE] to-[#FFF3DC] border-2 border-amber-400 rounded-2xl p-3.5 shadow-sm space-y-2.5 relative">
            <div className="flex items-center justify-between border-b border-amber-200/80 pb-1.5">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="text-xs font-black text-amber-950">
                  {selectedShlokaTitle}
                </span>
              </div>
            </div>

            {/* LIVE WORD-BY-WORD COLORIZED SHLOKA TEXT */}
            <div className="p-3 bg-white/90 border border-amber-200/90 rounded-xl min-h-[90px] flex flex-wrap items-center justify-center gap-1.5 text-center leading-loose font-sanskrit text-base sm:text-lg">
              {parsedWords.map((wordItem, idx) => {
                const feedback = evaluationResult?.wordsFeedback?.[idx];

                // Default Idle styling
                let wordColorClass = 'text-stone-900 bg-amber-50/60 border border-amber-200/50 hover:bg-amber-100';
                let statusBadge = null;

                if (feedback) {
                  if (feedback.status === 'pure' || feedback.accuracyPercent >= 80) {
                    // SUDDH UCHCHARAN -> SHUDDH GREEN
                    wordColorClass = 'text-emerald-800 bg-emerald-100 border-2 border-emerald-500 font-black shadow-xs ring-1 ring-emerald-300';
                    statusBadge = '✓';
                  } else {
                    // ASUDDH / MATRA TRUTI -> STRICT RED
                    wordColorClass = 'text-red-700 bg-red-100 border-2 border-red-500 font-black shadow-xs ring-1 ring-red-300';
                    statusBadge = '✗';
                  }
                } else if (isListening) {
                  // In-progress word
                  wordColorClass = 'text-amber-950 bg-amber-200/80 border border-amber-400 animate-pulse';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => feedback && setSelectedWordDetail(feedback)}
                    className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg transition-all cursor-pointer ${wordColorClass}`}
                    title={
                      feedback
                        ? feedback.isCorrect
                          ? 'शुद्ध उच्चारण'
                          : `अशुद्ध: ${feedback.matraFeedbackHi || 'मात्रा त्रुटि'}`
                        : wordItem.raw
                    }
                  >
                    <span>{wordItem.raw}</span>
                    {statusBadge && (
                      <span className="text-[10px] ml-0.5 font-mono opacity-80">
                        {statusBadge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* COLOR LEGEND INDICATOR */}
            <div className="flex items-center justify-center gap-3 text-[11px] font-bold pt-0.5">
              <span className="flex items-center gap-1 text-emerald-800 bg-emerald-100/90 px-2 py-0.5 rounded-full border border-emerald-300 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                <span>🟢 हरा = शुद्ध उच्चारण</span>
              </span>
              <span className="flex items-center gap-1 text-red-800 bg-red-100/90 px-2 py-0.5 rounded-full border border-red-300 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-red-600" />
                <span>🔴 लाल = अशुद्ध / मात्रा त्रुटि</span>
              </span>
            </div>

            {/* CLICKED WORD DRILL-DOWN POPUP */}
            {selectedWordDetail && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 space-y-1 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <strong className="font-black text-amber-900">
                    शब्द विश्लेषण: "{selectedWordDetail.canonicalWord}"
                  </strong>
                  <button
                    type="button"
                    onClick={() => setSelectedWordDetail(null)}
                    className="text-stone-400 hover:text-stone-700"
                  >
                    ✕
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1 text-[11px]">
                  <div>
                    <span className="text-stone-500 font-bold block">आपकी वाणी:</span>
                    <span className="font-bold text-stone-900">
                      {selectedWordDetail.spokenWord || '(अस्पष्ट / छूटा हुआ)'}
                    </span>
                  </div>
                  <div>
                    <span className="text-stone-500 font-bold block">शुद्धता स्कोर:</span>
                    <span className={`font-black ${selectedWordDetail.accuracyPercent >= 80 ? 'text-emerald-700' : 'text-red-600'}`}>
                      {selectedWordDetail.accuracyPercent}%
                    </span>
                  </div>
                </div>
                {selectedWordDetail.matraFeedbackHi && (
                  <p className="text-[11px] text-amber-900 bg-amber-100/80 p-1.5 rounded font-medium mt-1">
                    💡 <strong>मार्गदर्शन:</strong> {selectedWordDetail.matraFeedbackHi}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Interactive Voice Recitation Controller */}
          <div className="p-4 rounded-3xl bg-gradient-to-b from-[#1C0603] via-[#2F0B05] to-[#140302] border-2 border-amber-400 shadow-xl text-white text-center space-y-3">
            <div className="flex items-center justify-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isListening ? 'bg-red-500 animate-ping' : 'bg-amber-400'}`} />
              <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                {isListening
                  ? (isHi ? '🎤 आपकी वाणी सुनी जा रही है...' : '🎤 Listening to your voice...')
                  : (isHi ? '🎙️ श्लोक बोलकर उच्चारण जांचें' : 'Tap to start speaking')}
              </span>
            </div>

            {/* Animated Audio Listening Waveform */}
            {isListening ? (
              <div className="flex items-center justify-center gap-1.5 py-2">
                <span className="w-1.5 h-8 bg-amber-400 rounded-full animate-bounce [animation-delay:0.1s]" />
                <span className="w-1.5 h-12 bg-orange-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-14 bg-yellow-300 rounded-full animate-bounce [animation-delay:0.3s]" />
                <span className="w-1.5 h-10 bg-amber-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                <span className="w-1.5 h-6 bg-red-400 rounded-full animate-bounce [animation-delay:0.2s]" />
              </div>
            ) : (
              <p className="text-xs text-amber-200/80 font-medium">
                {isHi
                  ? 'माइक दबाकर शांत वातावरण में स्पष्ट वाणी में श्लोक का पाठ करें। शुद्ध शब्द हरे तथा त्रुटि वाले शब्द लाल रंग में दिखेंगे।'
                  : 'Press mic and recite clearly. Correct words appear Green, errors appear Red.'}
              </p>
            )}

            {/* Spoken transcript live preview */}
            {spokenTranscript && (
              <div className="bg-black/50 border border-amber-400/40 rounded-xl p-2.5 text-xs text-amber-100 font-sanskrit text-left">
                <span className="text-[10px] text-amber-300 block font-bold mb-0.5">आपकी उच्चारित वाणी:</span>
                "{spokenTranscript}"
              </div>
            )}

            {/* Microphone Action Buttons */}
            <div className="flex items-center justify-center gap-2 pt-1">
              {isListening ? (
                <button
                  type="button"
                  onClick={() => handleStopAndEvaluate()}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-red-600 text-white font-black text-sm shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 ring-4 ring-red-400/50 cursor-pointer animate-pulse"
                >
                  <MicOff className="w-4 h-4" />
                  <span>{isHi ? '🔴 उच्चारण पूरा हुआ (जांचें)' : 'Stop & Evaluate'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStartListening}
                  className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 font-black text-sm shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 ring-4 ring-amber-400/50 hover:brightness-105 cursor-pointer"
                >
                  <Mic className="w-5 h-5 text-slate-950" />
                  <span>{isHi ? '🎙️ बोलें और उच्चारण परखें' : 'Start Reciting'}</span>
                </button>
              )}
            </div>

            {/* Quick Demo Evaluation Test */}
            {!isListening && (
              <button
                type="button"
                onClick={handleTestPureVoiceSimulation}
                className="text-[11px] text-amber-300 underline font-bold hover:text-white transition-all cursor-pointer block mx-auto pt-1"
              >
                ⚡ {isHi ? 'आदर्श शुद्ध उच्चारण का डेमो टेस्ट देखें' : 'View Sample Pure Recitation Report'}
              </button>
            )}
          </div>

          {/* COMPREHENSIVE EVALUATION REPORT CARD */}
          {evaluationResult && (
            <div className="bg-white border-2 border-amber-300 rounded-3xl p-4 shadow-md space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-amber-200 pb-2">
                <div className="flex items-center gap-1.5">
                  <Award className="w-5 h-5 text-amber-600" />
                  <h4 className="text-sm font-black text-amber-950">
                    {isHi ? 'वैदिक स्वर एवं मात्रा मूल्यांकन' : 'Pronunciation Metric Report'}
                  </h4>
                </div>
                <span className={`text-xs font-black px-2.5 py-0.5 rounded-full ${evaluationResult.gradeBadgeBg} shadow-2xs`}>
                  {evaluationResult.overallScorePercent}% {evaluationResult.gradeHi.split('(')[0].trim()}
                </span>
              </div>

              {/* 3 Metric Progress Strips */}
              <div className="grid grid-cols-3 gap-1.5 text-center text-xs">
                {/* Overall Score */}
                <div className="p-2 rounded-xl bg-amber-50 border border-amber-200">
                  <span className="text-[10px] text-stone-500 font-bold block">कुल शुद्धता</span>
                  <span className="text-base font-black text-amber-950 font-mono">
                    {evaluationResult.overallScorePercent}%
                  </span>
                </div>
                {/* Matra Score */}
                <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200">
                  <span className="text-[10px] text-emerald-800 font-bold block">ह्रस्व-दीर्घ मात्रा</span>
                  <span className="text-base font-black text-emerald-950 font-mono">
                    {evaluationResult.matraAccuracyPercent}%
                  </span>
                </div>
                {/* Visarga Score */}
                <div className="p-2 rounded-xl bg-purple-50 border border-purple-200">
                  <span className="text-[10px] text-purple-800 font-bold block">विसर्ग व स्वर</span>
                  <span className="text-base font-black text-purple-950 font-mono">
                    {evaluationResult.visargaSwaraAccuracyPercent}%
                  </span>
                </div>
              </div>

              {/* Shastric Verdict */}
              <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950 leading-relaxed font-medium">
                <strong>शास्त्रोक्त फलादेश:</strong> {evaluationResult.verdictHi}
              </div>

              {/* Word-by-Word Color Breakdown */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-stone-600 block">
                  शब्द-दर-शब्द विस्तृत शुद्धता सूची:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {evaluationResult.wordsFeedback.map((w, idx) => {
                    let chipClass = 'bg-emerald-100 text-emerald-950 border-emerald-300';
                    let icon = '🟢';
                    if (w.status === 'matra_warning') {
                      chipClass = 'bg-rose-100 text-rose-950 border-rose-300';
                      icon = '🔴';
                    } else if (w.status === 'mispronounced' || w.status === 'omitted') {
                      chipClass = 'bg-rose-100 text-rose-950 border-rose-300';
                      icon = '🔴';
                    }

                    return (
                      <span
                        key={idx}
                        className={`text-xs px-2.5 py-1 rounded-xl border flex items-center gap-1 font-sanskrit shadow-2xs ${chipClass}`}
                      >
                        <span>{icon}</span>
                        <strong className="font-bold">{w.canonicalWord}</strong>
                        <span className="text-[10px] opacity-75">({w.accuracyPercent}%)</span>
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Specific Vedic Improvement Guidance */}
              {evaluationResult.keyAdviceListHi.length > 0 && (
                <div className="space-y-1 pt-1 border-t border-amber-200/80">
                  <span className="text-[11px] font-bold text-amber-900 block flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>शास्त्रोक्त उच्चारण सुधार हेतु सुझाव:</span>
                  </span>
                  <ul className="space-y-1">
                    {evaluationResult.keyAdviceListHi.map((advice, i) => (
                      <li
                        key={i}
                        className="text-xs text-stone-700 bg-amber-50/50 p-1.5 rounded-lg border border-amber-100 flex items-start gap-1"
                      >
                        <span className="text-amber-600 font-bold">•</span>
                        <span>{advice}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* VEDIC SUTRA REFERENCE NOTE */}
          <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-950 space-y-1">
            <div className="flex items-center gap-1 font-black text-amber-900">
              <BookOpen className="w-3.5 h-3.5 text-amber-700" />
              <span>पाणिनीय शिक्षा सूत्र:</span>
            </div>
            <p className="text-[11px] text-stone-600 leading-relaxed italic">
              "मन्त्रो हीनः स्वरतो वर्णतो वा मिथ्याप्रयुक्तो न तमर्थमाह। स वाग्वज्रो यजमानं हिनस्ति यथेन्द्रशत्रुः स्वरतोऽपराधात्॥"
            </p>
            <p className="text-[10px] text-amber-900/80 font-medium">
              भावार्थ: स्वर या वर्ण से हीन मिथ्या प्रयुक्त मंत्र यथोचित फल नहीं देता, अतः शुद्ध उच्चारण ही फलदायी है।
            </p>
          </div>
        </div>
      </div>
      {speechBannerMsg && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[120] max-w-[90vw] px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg bg-amber-800 text-white border border-amber-500">
          {speechBannerMsg}
        </div>
      )}
    </div>
  );
};
