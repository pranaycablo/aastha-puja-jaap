import { OfflinePalmViewer } from './OfflinePalmViewer';
import React, { useState, useRef } from 'react';
import {
  HAST_REKHA_LINES,
  HAST_PARVATS,
  AUSPICIOUS_SIGNS,
  HAST_REKHA_SCIENCE
} from '../data/hastRekhaData';
import { UserProfile } from '../types';
import { analyzeHands, extractPalmImageMetrics, extractCleanBwPalmLinesImage, HandScanAnalysisResult } from '../utils/hastRekhaEngine';
import { detectHandOffline, disposeHandLandmarker } from '../utils/offlineHandLandmarker';
import { generateHastRekhaPdfReport } from '../utils/hastRekhaPdfEngine';
import { PalmOutlineGuideSvg, PalmLinesOverlayPreview } from './PalmScanOverlay';
import { isPlayStoreChannel } from '../config/buildChannel';
import { notificationEngine } from '../utils/notificationEngine';
import { admobService } from '../utils/admobService';
import { audioEngine } from '../utils/audioEngine';
import { LocalQrCode } from './LocalQrCode';
import { AdMobNativeCard } from './AdMobNativeCard';
import { initiateRazorpayPayment, RazorpayProductId } from '../utils/razorpayService';
import {
  Sparkles,
  Camera,
  Upload,
  RefreshCw,
  Download,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Heart,
  Compass,
  Award,
  ChevronDown,
  ChevronUp,
  Info,
  ShieldCheck,
  Zap,
  Lock,
  ArrowRight,
  X,
  QrCode,
  Copy,
  Check,
  Unlock
} from 'lucide-react';

interface HastRekhaSectionProps {
  language?: 'hi' | 'en';
  userProfile?: UserProfile;
}

export const HastRekhaSection: React.FC<HastRekhaSectionProps> = ({
  language = 'hi',
  userProfile
}) => {
  const isHi = language === 'hi';

  // Sub-tabs
  const [subTab, setSubTab] = useState<'scan' | 'lines' | 'parvats' | 'signs' | 'science'>('lines');

  // Always reset scroll to top on sub-tab change
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [subTab]);

  // Scanner state
  const [rightHandImage, setRightHandImage] = useState<string | null>(null);
  const [leftHandImage, setLeftHandImage] = useState<string | null>(null);
  const [rightBwImage, setRightBwImage] = useState<string | null>(null);
  const [leftBwImage, setLeftBwImage] = useState<string | null>(null);
  const [showBwView, setShowBwView] = useState<boolean>(true);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanStep, setScanStep] = useState<string>('');
  const [scanProgress, setScanProgress] = useState<number>(0);
  const [analysisResult, setAnalysisResult] = useState<HandScanAnalysisResult | null>(null);
  const [resultsActiveTab, setResultsActiveTab] = useState<'overview' | 'lines' | 'mounts' | 'signs' | 'mudras'>('overview');

  // PDF Purchase & Generation Modal State
  const [selectedTier, setSelectedTier] = useState<0 | 19 | 197 | null>(null);
  const [pendingPaymentTier, setPendingPaymentTier] = useState<0 | 19 | 197 | null>(null);
  const [isPayingRazorpay, setIsPayingRazorpay] = useState<boolean>(false);
  const [razorpayError, setRazorpayError] = useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [copiedUpi, setCopiedUpi] = useState<boolean>(false);
  const [isPdfGenerating, setIsPdfGenerating] = useState<boolean>(false);
  const [pdfProgress, setPdfProgress] = useState<number>(0);
  const [pdfStatusText, setPdfStatusText] = useState<string>('');
  const [downloadReady, setDownloadReady] = useState<boolean>(false);

  // File Inputs (Separate Camera & Gallery inputs for zero-friction Android UX)
  const rightInputRef = useRef<HTMLInputElement | null>(null);
  const leftInputRef = useRef<HTMLInputElement | null>(null);
  const rightGalleryRef = useRef<HTMLInputElement | null>(null);
  const leftGalleryRef = useRef<HTMLInputElement | null>(null);

  // Existing Encyclopedia state
  const [selectedLineId, setSelectedLineId] = useState<string>('jeevan_rekha');
  const [selectedParvatId, setSelectedParvatId] = useState<string>('guru_parvat');
  const [expandedSignId, setExpandedSignId] = useState<string | null>('matsya');

  const selectedLine = HAST_REKHA_LINES.find((l) => l.id === selectedLineId) || HAST_REKHA_LINES[0];
  const selectedParvat = HAST_PARVATS.find((p) => p.id === selectedParvatId) || HAST_PARVATS[0];

  // Handle Image Upload
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>, hand: 'right' | 'left') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = reader.result as string;
      if (hand === 'right') {
        setRightHandImage(resultStr);
        setRightBwImage(null);
      } else {
        setLeftHandImage(resultStr);
        setLeftBwImage(null);
      }
      setAnalysisResult(null);
      audioEngine.playTempleBell('vrindavan_garuda', 0.4);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Sample Palm Loader for instant testing
  const loadSamplePalms = () => {
    // Generate simple styled canvas palms as sample images
    const makeCanvasPalm = (label: string, color: string) => {
      const c = document.createElement('canvas');
      c.width = 300;
      c.height = 400;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFF7ED';
        ctx.fillRect(0, 0, 300, 400);
        ctx.fillStyle = color;
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✋ ' + label, 150, 200);
        ctx.font = '12px sans-serif';
        ctx.fillStyle = '#9A3412';
        ctx.fillText('सामुद्रिक नमूना हस्तरेखा', 150, 230);
      }
      return c.toDataURL('image/jpeg');
    };

    setRightHandImage(makeCanvasPalm('दायाँ हाथ (कर्म)', '#EA580C'));
    setLeftHandImage(makeCanvasPalm('बायाँ हाथ (प्रारब्ध)', '#0284C7'));
    setRightBwImage(null);
    setLeftBwImage(null);
    setAnalysisResult(null);
    audioEngine.playTempleBell('vrindavan_garuda', 0.4);
  };

  const [scanError, setScanError] = useState<string>('');
  React.useEffect(() => {
    return () => {
      void disposeHandLandmarker();
    };
  }, []);

  // Trigger Palm Scan (Works immediately with palm photos; enriches with DOB if provided)
  const handleStartScan = async () => {
    if (!rightHandImage && !leftHandImage) {
      setScanError(isHi ? 'कृपया दायाँ अथवा बायाँ हाथ की फोटो अपलोड करें!' : 'Please upload right or left hand photo!');
      return;
    }
    setScanError('');

    setIsScanning(true);
    setScanProgress(0);
    audioEngine.playTempleBell();

    try {
      const [rightMetrics, leftMetrics, rightBw, leftBw] = await Promise.all([
        extractPalmImageMetrics(rightHandImage),
        extractPalmImageMetrics(leftHandImage),
        extractCleanBwPalmLinesImage(rightHandImage),
        extractCleanBwPalmLinesImage(leftHandImage)
      ]);
      setRightBwImage(rightBw);
      setLeftBwImage(leftBw);

      // Genuine offline MediaPipe 21-landmark hand-presence verification (zero CDN)
      const imgData = rightHandImage || leftHandImage;
      let mpStatusMsg = '';
      if (imgData && typeof Image !== 'undefined') {
        const imgEl = await new Promise<HTMLImageElement | null>((resolve) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = () => resolve(null);
          el.src = imgData;
        });
        const mpRes = await detectHandOffline(imgEl);
        mpStatusMsg = isHi ? mpRes.messageHi : mpRes.messageEn;
      }

      // Fail fast with honest error — NEVER run a fake 2.7s scanning animation or invent palm-line scores
      const anyValid = Boolean(rightMetrics?.isValidPalm || leftMetrics?.isValidPalm);
      if (!anyValid) {
        if (mpStatusMsg) {
          setScanError(mpStatusMsg);
          return;
        }
        const result = analyzeHands(rightHandImage, leftHandImage, userProfile, rightMetrics, leftMetrics);
        setAnalysisResult(result);
        return;
      }

      const steps = [
        { text: isHi ? 'हस्त तत्व व हथेली का आकार परीक्षण...' : 'Analyzing palm element...', pct: 18 },
        { text: isHi ? 'कर्म (दायाँ) व प्रारब्ध (बायाँ) तुलनात्मक समन्वय...' : 'Evaluating Karma vs Destiny balance...', pct: 36 },
        { text: isHi ? 'जीवन, मस्तिष्क, हृदय व भाग्य रेखा का मापन...' : 'Measuring major palm lines...', pct: 54 },
        { text: isHi ? '7 ग्रहों के पर्वतों का उभार व ऊर्जा प्रवाह...' : 'Scanning 7 Planetary Mounts...', pct: 72 },
        { text: isHi ? 'प्रमुख पारंपरिक संकेतों की पहचान...' : 'Detecting traditional indicators...', pct: 90 },
        { text: isHi ? 'सरल मार्गदर्शन एवं हस्त-मुद्रा अभ्यास तैयार!' : 'Reading & Mudra guidance complete!', pct: 100 }
      ];

      for (let i = 0; i < steps.length; i++) {
        setScanStep(steps[i].text);
        setScanProgress(steps[i].pct);
        await new Promise((r) => setTimeout(r, 450));
      }

      const result = analyzeHands(rightHandImage, leftHandImage, userProfile, rightMetrics, leftMetrics);
      setAnalysisResult(result);
      audioEngine.playShankh('panchjanya', 0.7);
    } catch (err) {
      const msg = err instanceof Error && err.message ? err.message : '';
      setScanError(
        msg || (isHi ? 'हथेली फोटो पढ़ने में त्रुटि आई। कृपया पुनः प्रयास करें।' : 'Unable to analyze palm image at this time.')
      );
    } finally {
      setIsScanning(false);
    }
  };

  const [pdfGuardError, setPdfGuardError] = useState<string>('');

  const ensureHandsUploadedForPdf = (): boolean => {
    if (!rightHandImage && !leftHandImage) {
      setPdfGuardError(
        isHi
          ? '⚠️ सटीक हस्तरेखा रिपोर्ट बनाने के लिए कृपया पहले अपने हाथ (दायाँ या बायाँ) की स्पष्ट फोटो अपलोड / क्लिक करें।'
          : '⚠️ Please upload or capture a clear photo of your palm (Right or Left) first to generate your real report.'
      );
      setTimeout(() => {
        const el = document.getElementById('hastrekha-upload-section');
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
      return false;
    }
    setPdfGuardError('');
    return true;
  };

  const handleInitiatePdfPayment = (tier: 0 | 19 | 197) => {
    if (!ensureHandsUploadedForPdf()) return;
    if (tier === 0) {
      handleGeneratePdf(0);
      return;
    }
    setPendingPaymentTier(tier);
    setShowPaymentModal(true);
  };

  const handleCopyUpi = () => {
    try {
      navigator.clipboard?.writeText('aasthapoojajap@naviaxis');
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2500);
    } catch {
      // ignore
    }
  };

  // Trigger PDF Generation after Payment Page confirmation
  const handleGeneratePdf = async (tier: 0 | 19 | 197) => {
    if (!ensureHandsUploadedForPdf()) {
      setShowPaymentModal(false);
      return;
    }
    setShowPaymentModal(false);
    let currentAnalysis = analysisResult;
    if (!currentAnalysis) {
      currentAnalysis = analyzeHands(rightHandImage, leftHandImage, userProfile);
      setAnalysisResult(currentAnalysis);
    }

    setSelectedTier(tier);
    setIsPdfGenerating(true);
    setPdfProgress(0);
    setDownloadReady(false);
    audioEngine.playTempleBell();

    try {
      await generateHastRekhaPdfReport({
        tierPrice: tier,
        userProfile,
        analysis: currentAnalysis,
        rightHandImage: rightBwImage || rightHandImage,
        leftHandImage: leftBwImage || leftHandImage,
        onProgress: (pct, msg) => {
          setPdfProgress(pct);
          setPdfStatusText(msg);
        }
      });

      // Save report into In-App Notification Center for unlimited reading & re-download
      const userName = userProfile?.name?.trim() || 'साधक';
      const title =
        tier === 197
          ? 'सम्पूर्ण हस्तरेखा महा-संहिता'
          : tier === 0
          ? 'निःशुल्क बेसिक हस्तरेखा रिपोर्ट'
          : 'विस्तृत हस्तरेखा फलदीपिका';
      const summaryLines: string[] = [
        `हस्त तत्व: ${currentAnalysis.elementNameHi} (${currentAnalysis.handTypeHi}) • कर्म-प्रारब्ध संतुलन: ${currentAnalysis.karmaVsDestinyScore}%`,
        currentAnalysis.karmaNarrativeHi ? `दायाँ हाथ (कर्म): ${currentAnalysis.karmaNarrativeHi}` : '',
        currentAnalysis.destinyNarrativeHi ? `बायाँ हाथ (प्रारब्ध): ${currentAnalysis.destinyNarrativeHi}` : '',
        currentAnalysis.lifeLine?.descriptionHi ? `जीवन रेखा (${currentAnalysis.lifeLine.vitalityScore}%): ${currentAnalysis.lifeLine.descriptionHi}` : '',
        currentAnalysis.headLine?.descriptionHi ? `मस्तिष्क रेखा (${currentAnalysis.headLine.focusScore}%): ${currentAnalysis.headLine.descriptionHi}` : '',
        currentAnalysis.heartLine?.descriptionHi ? `हृदय रेखा (${currentAnalysis.heartLine.emotionalScore}%): ${currentAnalysis.heartLine.descriptionHi}` : '',
        currentAnalysis.fateLine?.descriptionHi ? `भाग्य रेखा (${currentAnalysis.fateLine.fortuneScore}%): ${currentAnalysis.fateLine.descriptionHi}` : '',
        currentAnalysis.lifeLine?.remedyHi ? `प्रमुख उपाय: ${currentAnalysis.lifeLine.remedyHi}` : 'नित्य प्रातः सूर्य को जल अर्पित करें एवं इष्ट मंत्र का जप करें।'
      ].filter(Boolean);

      notificationEngine.addSavedPdfReportNotification({
        reportType: 'hast_rekha',
        tier,
        title,
        userName,
        generatedAt: new Date().toLocaleString('hi-IN'),
        summaryLines,
        analysisData: currentAnalysis,
        rightHandImage: undefined,
        leftHandImage: undefined,
      });

      setDownloadReady(true);
      audioEngine.playShankh('panchjanya', 0.7);
    } catch (err) {
      console.error('Hast Rekha PDF error:', err);
      setScanError('PDF निर्माण में त्रुटि आई। कृपया पुनः प्रयास करें।');
    } finally {
      setIsPdfGenerating(false);
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn select-none">
      {/* 1. TOP HEADER BANNER */}
      <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white rounded-2xl p-3 sm:p-4 shadow-md flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-3xl p-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20">
            ✋
          </span>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-base sm:text-lg font-black tracking-wide">
                {isHi ? 'हस्तरेखा परिचय' : 'Palmistry guide'}
              </h2>
              <span className="text-xs bg-amber-400 text-orange-950 font-black px-1.5 py-0.5 rounded uppercase">
                {isHi ? 'परंपरा' : 'Tradition'}
              </span>
            </div>
            <p className="text-[11px] text-amber-100">
              {isHi
                ? 'केवल पारंपरिक जानकारी। फोटो से भविष्य या स्वास्थ्य की भविष्यवाणी नहीं की जाती।'
                : 'Traditional interpretations only. No health or future predictions from photographs.'}
            </p>
          </div>
        </div>
      </div>

      <OfflinePalmViewer hi={isHi} />
      {scanError && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center justify-between gap-2">
          <span>⚠️ {scanError}</span>
          <button type="button" onClick={() => setScanError('')} className="text-rose-600 font-black px-1">✕</button>
        </div>
      )}

      {/* 2. SUB-TABS NAVIGATION */}
      <div className="grid grid-cols-4 gap-1 p-1 bg-orange-100/80 rounded-2xl border border-orange-200 text-xs font-bold text-center">
        

        <button
          type="button"
          onClick={() => setSubTab('lines')}
          className={`py-2 px-1 rounded-xl transition-all ${
            subTab === 'lines'
              ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-xs font-black'
              : 'text-orange-950 hover:bg-white/60'
          }`}
        >
          <span>📿</span>
          <span className="block text-xs sm:text-[11px] mt-0.5 font-bold">
            {isHi ? 'प्रमुख रेखाएं' : 'Lines'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('parvats')}
          className={`py-2 px-1 rounded-xl transition-all ${
            subTab === 'parvats'
              ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-xs font-black'
              : 'text-orange-950 hover:bg-white/60'
          }`}
        >
          <span>⛰️</span>
          <span className="block text-xs sm:text-[11px] mt-0.5 font-bold">
            {isHi ? '7 पर्वत' : 'Mounts'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('signs')}
          className={`py-2 px-1 rounded-xl transition-all ${
            subTab === 'signs'
              ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-xs font-black'
              : 'text-orange-950 hover:bg-white/60'
          }`}
        >
          <span>✨</span>
          <span className="block text-xs sm:text-[11px] mt-0.5 font-bold">
            {isHi ? 'शुभ चिह्न' : 'Signs'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('science')}
          className={`py-2 px-1 rounded-xl transition-all ${
            subTab === 'science'
              ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-xs font-black'
              : 'text-orange-950 hover:bg-white/60'
          }`}
        >
          <span>🔬</span>
          <span className="block text-xs sm:text-[11px] mt-0.5 font-bold">
            {isHi ? 'रेखा सुधार' : 'Remedies'}
          </span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* SUBTAB 0: SCAN & ON-SCREEN READING + PDF DOWNLOADS */}
      {/* ========================================================= */}
      {subTab === 'scan' && (
        <div className="space-y-4">
          {/* UPLOAD CARDS CONTAINER */}
          <div id="hastrekha-upload-section" className="bg-gradient-to-br from-amber-50 to-orange-50/70 rounded-2xl p-3 sm:p-4 border-2 border-orange-200/90 shadow-sm space-y-3">
            {pdfGuardError && (
              <div className="rounded-xl bg-red-50 border border-red-300 px-3 py-2 text-xs font-bold text-red-900">
                {pdfGuardError}
              </div>
            )}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm sm:text-base font-black text-orange-950 flex items-center gap-1.5">
                  <span>📷</span>
                  <span>{isHi ? 'दोनों हाथों की फोटो अपलोड / खींचें' : 'Upload Palm Photos'}</span>
                </h3>
                <p className="text-[11px] text-orange-800">
                  {isHi
                    ? 'दायाँ हाथ: कर्म व वर्तमान जीवन | बायाँ हाथ: प्रारब्ध व पूर्वजन्म संचित'
                    : 'Right Hand: Karma & Present | Left Hand: Inherent Destiny'}
                </p>
              </div>

              <button
                type="button"
                onClick={loadSamplePalms}
                className="text-xs bg-orange-100 hover:bg-orange-200 text-orange-900 font-bold px-2.5 py-1 rounded-lg border border-orange-300 transition-all flex items-center gap-1"
              >
                <span>✨</span>
                <span>{isHi ? 'नमूना हाथ देखें' : 'Sample Palm'}</span>
              </button>
            </div>

            {/* DUAL HAND UPLOAD GRID (Left on Left side, Right on Right side) */}
            <div className="grid grid-cols-2 gap-3">
              {/* LEFT HAND CARD */}
              <div className="bg-white rounded-xl border-2 border-dashed border-sky-300 p-2.5 flex flex-col items-center text-center relative overflow-hidden group">
                <span className="text-xs font-black uppercase tracking-wider text-sky-900 bg-sky-100 px-2 py-0.5 rounded-full mb-1">
                  ✋ {isHi ? 'बायाँ हाथ (Left)' : 'Left Hand'}
                </span>
                <span className="text-xs text-sky-700 font-medium mb-2">
                  {isHi ? 'प्रारब्ध • संचित भाग्य' : 'Inherent Destiny'}
                </span>

                {leftHandImage ? (
                  <div className="relative w-full aspect-[3/4] rounded-lg overflow-hidden border border-sky-200 mb-2">
                    <img
                      src={leftHandImage}
                      alt="Left Palm"
                      className="w-full h-full object-contain bg-stone-50"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setLeftHandImage(null);
                        setLeftBwImage(null);
                        setAnalysisResult(null);
                      }}
                      className="absolute top-1 right-1 bg-black/60 hover:bg-black/80 text-white rounded-full p-1"
                      title="हटाएं"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => leftInputRef.current?.click()}
                    className="relative w-full aspect-[3/4] bg-sky-50/70 hover:bg-sky-100/70 rounded-lg border border-dashed border-sky-300 flex flex-col items-center justify-center p-2 cursor-pointer transition-all mb-2 overflow-hidden"
                  >
                    <PalmOutlineGuideSvg hand="left" className="w-[84%] h-[84%] opacity-85" />
                    <div className="absolute inset-x-1 bottom-2 flex flex-col items-center bg-white/85 backdrop-blur-xs rounded-lg py-1 px-1.5 border border-sky-200/80 shadow-2xs">
                      <span className="text-[10.5px] font-black text-sky-950 leading-tight">
                        {isHi ? 'हाथ इस फ्रेम में रखें' : 'Align palm in frame'}
                      </span>
                      <span className="text-[9.5px] text-sky-700 font-semibold leading-tight">
                        {isHi ? 'टैप करें' : 'Tap to upload'}
                      </span>
                    </div>
                  </button>
                )}

                <input
                  type="file"
                  ref={leftInputRef}
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => handleImageFileChange(e, 'left')}
                />
                <input
                  type="file"
                  ref={leftGalleryRef}
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageFileChange(e, 'left')}
                />

                <div className="w-full grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => leftInputRef.current?.click()}
                    className="text-[11px] font-bold bg-sky-50 hover:bg-sky-100 text-sky-900 py-1.5 px-1 rounded-lg border border-sky-200 flex items-center justify-center gap-1"
                  >
                    <Camera className="w-3 h-3" />
                    <span>{isHi ? 'कैमरा' : 'Camera'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => leftGalleryRef.current?.click()}
                    className="text-[11px] font-bold bg-sky-50 hover:bg-sky-100 text-sky-900 py-1.5 px-1 rounded-lg border border-sky-200 flex items-center justify-center gap-1"
                  >
                    <Upload className="w-3 h-3" />
                    <span>{isHi ? 'गैलरी' : 'Gallery'}</span>
                  </button>
                </div>
              </div>

              {/* RIGHT HAND CARD */}
              <div className="bg-white rounded-xl border-2 border-dashed border-orange-300 p-2.5 flex flex-col items-center text-center relative overflow-hidden group">
                <span className="text-xs font-black uppercase tracking-wider text-orange-900 bg-orange-100 px-2 py-0.5 rounded-full mb-1">
                  ✋ {isHi ? 'दायाँ हाथ (Right)' : 'Right Hand'}
                </span>
                <span className="text-xs text-orange-700 font-medium mb-2">
                  {isHi ? 'कर्म • वर्तमान जीवन' : 'Karma & Present'}
                </span>

                {rightHandImage ? (
                  <div className="relative w-full aspect-[3/4] rounded-lg overflow-hidden border border-orange-200 mb-2">
                    <img
                      src={rightHandImage}
                      alt="Right Palm"
                      className="w-full h-full object-contain bg-stone-50"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setRightHandImage(null);
                        setRightBwImage(null);
                        setAnalysisResult(null);
                      }}
                      className="absolute top-1 right-1 bg-black/60 hover:bg-black/80 text-white rounded-full p-1"
                      title="हटाएं"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => rightInputRef.current?.click()}
                    className="relative w-full aspect-[3/4] bg-orange-50/70 hover:bg-orange-100/70 rounded-lg border border-dashed border-orange-300 flex flex-col items-center justify-center p-2 cursor-pointer transition-all mb-2 overflow-hidden"
                  >
                    <PalmOutlineGuideSvg hand="right" className="w-[84%] h-[84%] opacity-85" />
                    <div className="absolute inset-x-1 bottom-2 flex flex-col items-center bg-white/85 backdrop-blur-xs rounded-lg py-1 px-1.5 border border-orange-200/80 shadow-2xs">
                      <span className="text-[10.5px] font-black text-orange-950 leading-tight">
                        {isHi ? 'हाथ इस फ्रेम में रखें' : 'Align palm in frame'}
                      </span>
                      <span className="text-[9.5px] text-orange-700 font-semibold leading-tight">
                        {isHi ? 'टैप करें' : 'Tap to upload'}
                      </span>
                    </div>
                  </button>
                )}

                <input
                  type="file"
                  ref={rightInputRef}
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => handleImageFileChange(e, 'right')}
                />
                <input
                  type="file"
                  ref={rightGalleryRef}
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageFileChange(e, 'right')}
                />

                <div className="w-full grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => rightInputRef.current?.click()}
                    className="text-[11px] font-bold bg-orange-50 hover:bg-orange-100 text-orange-900 py-1.5 px-1 rounded-lg border border-orange-200 flex items-center justify-center gap-1"
                  >
                    <Camera className="w-3 h-3" />
                    <span>{isHi ? 'कैमरा' : 'Camera'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => rightGalleryRef.current?.click()}
                    className="text-[11px] font-bold bg-orange-50 hover:bg-orange-100 text-orange-900 py-1.5 px-1 rounded-lg border border-orange-200 flex items-center justify-center gap-1"
                  >
                    <Upload className="w-3 h-3" />
                    <span>{isHi ? 'गैलरी' : 'Gallery'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* GUIDELINE TIP */}
            <div className="bg-amber-100/80 rounded-xl p-2 border border-amber-300 flex items-center gap-2 text-xs text-amber-950">
              <Info className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                {isHi
                  ? 'उत्तम परिणाम के लिए: हाथ समतल रखें, उंगलियां खुली हों व पर्याप्त रोशनी में फोटो लें।'
                  : 'For best results: Keep palm flat, fingers open, and take photo in good lighting.'}
              </span>
            </div>

            {/* SCAN ACTION BUTTON */}
            <button
              type="button"
              disabled={isScanning || (!rightHandImage && !leftHandImage)}
              onClick={handleStartScan}
              className={`w-full py-3 px-4 rounded-xl font-black text-sm shadow-md transition-all flex items-center justify-center gap-2 ${
                isScanning || (!rightHandImage && !leftHandImage)
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white hover:from-amber-700 hover:to-orange-700 hover:shadow-lg active:scale-[0.98]'
              }`}
            >
              {isScanning ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{scanStep || (isHi ? 'स्कैनिंग जारी है...' : 'Scanning...')}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-200" />
                  <span>{isHi ? '🔮 हस्तरेखा स्कैन व दिव्य फलादेश देखें' : '🔮 Scan Palm & Reveal Destiny'}</span>
                </>
              )}
            </button>
          </div>

          {/* SCANNING PROGRESS OVERLAY */}
          {isScanning && (
            <div className="bg-orange-950 text-white p-4 rounded-2xl shadow-xl space-y-3 border-2 border-amber-400 animate-pulse">
              <div className="flex items-center justify-between text-xs font-bold text-amber-300">
                <span>{scanStep}</span>
                <span>{scanProgress}%</span>
              </div>
              <div className="w-full bg-orange-900/80 rounded-full h-2.5 overflow-hidden border border-amber-400/40">
                <div
                  className="bg-gradient-to-r from-amber-400 to-yellow-300 h-full transition-all duration-300"
                  style={{ width: `${scanProgress}%` }}
                />
              </div>
              <div className="text-xs text-amber-200/80 text-center font-mono">
                पारंपरिक सामुद्रिक शास्त्र संदर्भ • हस्तरेखा छवि विश्लेषण
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* ON-SCREEN COMPREHENSIVE READING (IF ANALYZED) */}
          {/* ========================================================= */}
          {analysisResult && (
            <div className="space-y-4 animate-fadeIn">
              {/* ELEMENT & OVERVIEW BANNER */}
              <div className="bg-gradient-to-br from-amber-500 via-orange-600 to-amber-700 text-white rounded-2xl p-4 shadow-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs bg-black/20 text-amber-200 font-bold px-2 py-0.5 rounded-full border border-white/20">
                    {analysisResult.elementNameHi}
                  </span>
                  <span className="text-xs font-black text-amber-100">
                    ऊर्जा संकेत: {analysisResult.lifeLine.vitalityScore}%
                  </span>
                </div>
                <h3 className="text-lg font-black">{analysisResult.elementNameEn} • {analysisResult.handTypeHi}</h3>
                
                {/* Vedic Cross-Engine Synchronization Badge */}
                <div className="flex items-center gap-1.5 flex-wrap my-1.5 text-xs text-amber-100">
                  <span className="bg-black/30 px-2 py-0.5 rounded-md border border-white/20">
                    🪐 लग्न: <strong>{analysisResult.vedicAnchor.lagnaSignHi}</strong>
                  </span>
                  <span className="bg-black/30 px-2 py-0.5 rounded-md border border-white/20">
                    🌙 राशि: <strong>{analysisResult.vedicAnchor.moonSignHi}</strong>
                  </span>
                  <span className="bg-black/30 px-2 py-0.5 rounded-md border border-white/20">
                    ✨ नक्षत्र: <strong>{analysisResult.vedicAnchor.nakshatraHi}</strong>
                  </span>
                  <span className="bg-black/30 px-2 py-0.5 rounded-md border border-white/20">
                    🔢 मूलांक: <strong>{analysisResult.vedicAnchor.moolank} ({analysisResult.vedicAnchor.primaryRulerPlanetHi})</strong>
                  </span>
                </div>

                <p className="text-xs text-amber-100 mt-1 leading-relaxed">
                  {analysisResult.elementDescHi}
                </p>

                {/* Karma vs Destiny Meter */}
                <div className="mt-3 bg-black/25 rounded-xl p-2.5 border border-white/15">
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>कर्म उत्थान सूचकांक (Karma Elevation)</span>
                    <span className="text-amber-300">{analysisResult.karmaVsDestinyScore}%</span>
                  </div>
                  <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-yellow-300 to-amber-300 h-full rounded-full"
                      style={{ width: `${analysisResult.karmaVsDestinyScore}%` }}
                    />
                  </div>
                  <p className="text-xs text-amber-200 mt-1.5 leading-normal">
                    {analysisResult.karmaNarrativeHi}
                  </p>
                </div>
              </div>

              {/* INTERACTIVE COLOR-CODED PALM LINE GUIDE OVERLAY */}
              {(rightHandImage || leftHandImage) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {leftHandImage && (
                    <PalmLinesOverlayPreview
                      imageSrc={leftHandImage}
                      bwImageSrc={leftBwImage}
                      hand="left"
                      isHi={isHi}
                    />
                  )}
                  {rightHandImage && (
                    <PalmLinesOverlayPreview
                      imageSrc={rightHandImage}
                      bwImageSrc={rightBwImage}
                      hand="right"
                      isHi={isHi}
                    />
                  )}
                </div>
              )}

              {/* CLEAN B&W PALM LINE MAP (ADAPTIVE RIDGE SKETCH) */}
              {(rightBwImage || leftBwImage) && (
                <div className="bg-white rounded-2xl p-3 border border-stone-300 shadow-xs space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-black text-stone-900">
                      🖤 {isHi ? 'साफ़ ब्लैक एंड व्हाइट हस्तरेखा स्कैन' : 'Clean B&W Palm Line Map'}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowBwView((v) => !v)}
                      className="text-[10px] font-black px-2 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300"
                    >
                      {showBwView
                        ? (isHi ? 'मूल फोटो देखें' : 'Show Original')
                        : (isHi ? 'B&W रेखाएं देखें' : 'Show B&W Lines')}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(leftBwImage || leftHandImage) && (
                      <div className="text-center">
                        <div className="aspect-[3/4] rounded-xl overflow-hidden border-2 border-stone-800 bg-white">
                          <img
                            src={showBwView ? (leftBwImage || leftHandImage || '') : (leftHandImage || '')}
                            alt="Left Hand Clean Lines"
                            className="w-full h-full object-contain bg-white"
                          />
                        </div>
                        <div className="text-[10px] font-bold text-stone-700 mt-1">
                          {isHi ? 'बायाँ हाथ (प्रारब्ध)' : 'Left Hand (Destiny)'}
                        </div>
                      </div>
                    )}
                    {(rightBwImage || rightHandImage) && (
                      <div className="text-center">
                        <div className="aspect-[3/4] rounded-xl overflow-hidden border-2 border-stone-800 bg-white">
                          <img
                            src={showBwView ? (rightBwImage || rightHandImage || '') : (rightHandImage || '')}
                            alt="Right Hand Clean Lines"
                            className="w-full h-full object-contain bg-white"
                          />
                        </div>
                        <div className="text-[10px] font-bold text-stone-700 mt-1">
                          {isHi ? 'दायाँ हाथ (कर्म)' : 'Right Hand (Karma)'}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="bg-stone-50 border border-stone-200 rounded-xl px-2.5 py-1.5 text-[11px] text-stone-700 leading-snug">
                    {isHi
                      ? 'यह सरल मार्गदर्शन आपकी फोटो की साफ़ रेखाओं और जन्म विवरण (यदि प्रोफाइल में है) के आधार पर बनाया गया है।'
                      : 'Simple guidance based on your clean palm line photo and birth details (if provided).'}
                  </div>
                </div>
              )}

              {/* READING SUB-TABS */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs font-bold">
                {[
                  { id: 'overview', label: isHi ? 'संक्षिप्त फलादेश' : 'Overview', icon: '📜' },
                  { id: 'lines', label: isHi ? 'प्रमुख रेखाएं' : 'Lines', icon: '📿' },
                  { id: 'mounts', label: isHi ? '7 ग्रह पर्वत' : 'Mounts', icon: '⛰️' },
                  { id: 'signs', label: isHi ? 'शुभ चिह्न' : 'Signs', icon: '✨' },
                  { id: 'mudras', label: isHi ? 'मुद्रा व उपाय' : 'Mudras', icon: '🧘' }
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setResultsActiveTab(t.id as any)}
                    className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-all flex items-center gap-1 ${
                      resultsActiveTab === t.id
                        ? 'bg-orange-600 text-white font-black shadow-xs'
                        : 'bg-white text-orange-950 border border-orange-200 hover:bg-orange-50'
                    }`}
                  >
                    <span>{t.icon}</span>
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>

              {/* TAB 1: LINES FIRST -> THEN PAST, PRESENT, FUTURE & IMPROVEMENTS */}
              {resultsActiveTab === 'overview' && (
                <div className="space-y-3">
                  {/* STEP 1: ALL 7 PALM LINES FIRST (Simple & Clear) */}
                  <div className="bg-white rounded-2xl p-3 border border-orange-200 shadow-xs space-y-2">
                    <h4 className="text-xs font-black text-orange-950 flex items-center gap-1.5">
                      <span>✋</span>
                      <span>{isHi ? '1. आपके हाथ की सभी 7 प्रमुख रेखाओं का सरल अर्थ' : '1. All 7 Major Palm Lines (Simple Guide)'}</span>
                    </h4>
                    <div className="space-y-2">
                      {[
                        { icon: '🌱', title: analysisResult.lifeLine.nameHi, desc: analysisResult.lifeLine.descriptionHi, score: `${analysisResult.lifeLine.vitalityScore}%` },
                        { icon: '🧠', title: analysisResult.headLine.nameHi, desc: analysisResult.headLine.descriptionHi, score: `${analysisResult.headLine.focusScore}%` },
                        { icon: '❤️', title: analysisResult.heartLine.nameHi, desc: analysisResult.heartLine.descriptionHi, score: `${analysisResult.heartLine.emotionalScore}%` },
                        { icon: '⚡', title: analysisResult.fateLine.nameHi, desc: analysisResult.fateLine.descriptionHi, score: `${analysisResult.fateLine.fortuneScore}%` },
                        { icon: '☀️', title: analysisResult.sunLine.nameHi, desc: analysisResult.sunLine.descriptionHi, score: `${analysisResult.sunLine.fameScore}%` },
                        { icon: '💼', title: analysisResult.mercuryLine.nameHi, desc: analysisResult.mercuryLine.descriptionHi, score: `${analysisResult.mercuryLine.businessAcumenScore}%` },
                        { icon: '💍', title: analysisResult.marriageLine.nameHi, desc: analysisResult.marriageLine.descriptionHi, score: `${analysisResult.marriageLine.compatibilityScore}%` }
                      ].map((ln, idx) => (
                        <div key={idx} className="bg-orange-50/50 rounded-xl p-2.5 border border-orange-100">
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="text-xs font-black text-orange-950">{ln.icon} {ln.title}</span>
                            <span className="text-[10px] font-black text-orange-800 bg-white px-2 py-0.5 rounded-full border border-orange-200">{ln.score}</span>
                          </div>
                          <p className="text-[11px] text-stone-700 leading-relaxed">{ln.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* STEP 2: PAST, PRESENT, FUTURE & IMPROVEMENTS BASED ON THE LINES */}
                  {analysisResult.lifeTimeline && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-black text-stone-900 px-0.5">
                        {isHi ? '2. इन रेखाओं के अनुसार आपका जीवन (भूत • वर्तमान • भविष्य)' : '2. Your Life Based on These Lines'}
                      </h4>
                      <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs leading-relaxed text-amber-950">
                        <div className="font-black text-amber-900 mb-1">⏳ {isHi ? 'बीता समय (Past)' : 'Past'}</div>
                        <p>{analysisResult.lifeTimeline.pastHi}</p>
                      </div>
                      <div className="bg-sky-50 p-3 rounded-xl border border-sky-200 text-xs leading-relaxed text-sky-950">
                        <div className="font-black text-sky-900 mb-1">⚡ {isHi ? 'अभी का समय (Present)' : 'Present'}</div>
                        <p>{analysisResult.lifeTimeline.presentHi}</p>
                      </div>
                      <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200 text-xs leading-relaxed text-emerald-950">
                        <div className="font-black text-emerald-900 mb-1">🔮 {isHi ? 'आने वाला समय (Future)' : 'Future'}</div>
                        <p>{analysisResult.lifeTimeline.futureHi}</p>
                      </div>
                      <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-300 text-xs leading-relaxed text-emerald-950">
                        <div className="font-black text-emerald-900 mb-1.5">✨ {isHi ? 'आगे बढ़ने की शुभ दिशा (सरल कदम)' : 'Positive Direction & Simple Steps'}</div>
                        <ul className="space-y-1 list-disc list-inside">
                          {analysisResult.lifeTimeline.improvementsHi.map((tip, idx) => (
                            <li key={idx}>{tip}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Quick Cards Grid */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-white p-3 rounded-xl border border-orange-200 shadow-xs">
                      <div className="text-orange-600 font-bold mb-1">🌱 जीवन शक्ति</div>
                      <div className="text-base font-black text-orange-950">
                        {analysisResult.lifeLine.vitalityScore}%
                      </div>
                      <div className="text-xs text-gray-600">{analysisResult.lifeLine.natureHi}</div>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-orange-200 shadow-xs">
                      <div className="text-blue-600 font-bold mb-1">🧠 मेधा व बुद्धि</div>
                      <div className="text-base font-black text-orange-950">
                        {analysisResult.headLine.focusScore}%
                      </div>
                      <div className="text-xs text-gray-600">{analysisResult.headLine.intellectTypeHi}</div>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-orange-200 shadow-xs">
                      <div className="text-purple-600 font-bold mb-1">⚡ भाग्य उत्कर्ष</div>
                      <div className="text-base font-black text-orange-950">
                        {analysisResult.fateLine.fortuneScore}%
                      </div>
                      <div className="text-xs text-gray-600">{analysisResult.fateLine.careerTrajectoryHi}</div>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-orange-200 shadow-xs">
                      <div className="text-amber-600 font-bold mb-1">☀️ यश व प्रतिष्ठा</div>
                      <div className="text-base font-black text-orange-950">
                        {analysisResult.sunLine.fameScore}%
                      </div>
                      <div className="text-xs text-gray-600">{analysisResult.sunLine.fameStatusHi}</div>
                    </div>
                  </div>

                  {/* Milestones Timeline */}
                  <div className="bg-white rounded-2xl p-3 border border-orange-200 shadow-xs space-y-2">
                    <h4 className="text-xs font-black text-orange-950 flex items-center gap-1.5">
                      <span>⏳</span>
                      <span>{isHi ? 'आयु कालखंड एवं प्रमुख भाग्योदय वर्ष' : 'Age Milestones & Fate Peak'}</span>
                    </h4>
                    <div className="space-y-2">
                      {analysisResult.milestones.map((m, idx) => (
                        <div
                          key={idx}
                          className="bg-orange-50/60 rounded-xl p-2.5 border border-orange-100 flex items-start gap-2.5"
                        >
                          <span className="text-xs font-black text-orange-700 bg-white px-2 py-0.5 rounded-lg border border-orange-200 shrink-0">
                            {m.ageRange}
                          </span>
                          <div>
                            <div className="text-xs font-bold text-orange-950">{m.focusAreaHi}</div>
                            <div className="text-[11px] text-gray-600 leading-relaxed mt-0.5">
                              {m.forecastHi}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: MAJOR LINES */}
              {resultsActiveTab === 'lines' && (
                <div className="space-y-3">
                  {[
                    { data: analysisResult.lifeLine, score: analysisResult.lifeLine.vitalityScore },
                    { data: analysisResult.headLine, score: analysisResult.headLine.focusScore },
                    { data: analysisResult.heartLine, score: analysisResult.heartLine.emotionalScore },
                    { data: analysisResult.fateLine, score: analysisResult.fateLine.fortuneScore },
                    { data: analysisResult.sunLine, score: analysisResult.sunLine.fameScore },
                    { data: analysisResult.mercuryLine, score: analysisResult.mercuryLine.businessAcumenScore },
                    { data: analysisResult.marriageLine, score: analysisResult.marriageLine.compatibilityScore }
                  ].map(({ data: line, score }, idx) => {
                    const badgeLabel = score >= 82 ? 'मजबूत' : score >= 70 ? 'संतुलित' : 'विकासशील';
                    const badgeCls =
                      score >= 82
                        ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                        : score >= 70
                          ? 'text-amber-700 bg-amber-50 border-amber-200'
                          : 'text-sky-700 bg-sky-50 border-sky-200';
                    return (
                    <div
                      key={idx}
                      className="bg-white rounded-2xl p-3 border border-orange-200 shadow-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-black text-orange-950">{line.nameHi}</h4>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full border shrink-0 ${badgeCls}`}>
                          {badgeLabel} • {score}%
                        </span>
                      </div>
                      <p className="text-xs text-gray-700 leading-relaxed">{line.descriptionHi}</p>
                      <div className="bg-emerald-50 rounded-xl p-2 border border-emerald-200 text-[11px] text-emerald-950">
                        <strong>सरल उपाय:</strong> {line.remedyHi}
                      </div>
                    </div>
                  );
                  })}
                </div>
              )}

              {/* TAB 3: 7 MOUNTS */}
              {resultsActiveTab === 'mounts' && (
                <div className="space-y-2.5">
                  {analysisResult.mounts.map((m) => (
                    <div
                      key={m.id}
                      className="bg-white rounded-2xl p-3 border border-orange-200 shadow-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-black text-orange-950">
                          {m.nameHi} <span className="text-xs text-gray-500 font-normal">({m.planetHi})</span>
                        </div>
                        <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                          {m.elevationPercent}% उभार ({m.statusHi})
                        </span>
                      </div>
                      <div className="text-xs text-gray-700">{m.influenceHi}</div>
                      <div className="text-xs text-emerald-800 font-medium pt-1">
                        <strong>शांति उपाय:</strong> {m.remedyHi}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 4: SACRED SIGNS */}
              {resultsActiveTab === 'signs' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {analysisResult.identifiedSigns.map((s) => (
                    <div
                      key={s.id}
                      className="bg-gradient-to-br from-amber-50 to-orange-50/60 rounded-2xl p-3 border border-amber-300 shadow-xs space-y-1"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{s.icon}</span>
                        <div>
                          <div className="text-xs font-black text-amber-950">{s.nameHi}</div>
                          <div className="text-xs text-amber-800 font-medium">📍 {s.locationHi}</div>
                        </div>
                      </div>
                      <p className="text-xs text-gray-700">{s.meaningHi}</p>
                      <div className="text-xs font-bold text-emerald-800 bg-white/80 p-1.5 rounded-lg border border-amber-200">
                        फल: {s.blessingHi}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 5: MUDRAS & REMEDIES */}
              {resultsActiveTab === 'mudras' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {analysisResult.recommendedMudras.map((m, idx) => (
                      <div
                        key={idx}
                        className="bg-white rounded-2xl p-3 border border-orange-200 shadow-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <h5 className="text-xs font-black text-orange-950">🪷 {m.nameHi}</h5>
                          <span className="text-xs font-bold text-sky-800 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
                            {m.durationHi}
                          </span>
                        </div>
                        <div className="text-[11px] text-gray-700">{m.purposeHi}</div>
                        <div className="bg-sky-50/70 p-2 rounded-xl text-xs text-sky-950 border border-sky-100">
                          <strong>विधि:</strong> {m.techniqueHi}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Remedial Suite */}
                  <div className="bg-amber-50 rounded-2xl p-3.5 border border-amber-300 space-y-2">
                    <h4 className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                      <span>💎</span>
                      <span>शास्त्रोक्त रत्न, रुद्राक्ष एवं जीवनशैली विधान</span>
                    </h4>
                    <div className="text-xs text-amber-900 space-y-1.5">
                      <div><strong>रत्न विधान:</strong> {analysisResult.remedialSuite.gemstoneHi}</div>
                      <div><strong>रुद्राक्ष:</strong> {analysisResult.remedialSuite.rudrakshaHi}</div>
                      <div><strong>यन्त्र स्थापन:</strong> {analysisResult.remedialSuite.yantraHi}</div>
                      <div><strong>नित्य मंत्र:</strong> {analysisResult.remedialSuite.mantraHi}</div>
                      <div><strong>गौसेवा/दान:</strong> {analysisResult.remedialSuite.daanHi}</div>
                      <div><strong>दैनिक आचरण:</strong> {analysisResult.remedialSuite.lifestyleTipHi}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* PDF REPORT DOWNLOAD SECTION (₹19 & ₹197) */}
              {/* ========================================================= */}
              <div className="bg-gradient-to-b from-orange-50 to-amber-100/80 rounded-2xl p-4 border-2 border-orange-300 shadow-md space-y-3">
                <div className="text-center">
                  <span className="text-2xl">📜</span>
                  <h3 className="text-base font-black text-orange-950">
                    {isHi ? 'विस्तृत हस्तरेखा PDF रिपोर्ट व मार्गदर्शन' : 'Download Shastric Palmistry PDF Reports'}
                  </h3>
                  <p className="text-xs text-orange-800">
                    {isHi
                      ? 'अपने हाथ की सम्पूर्ण सामुद्रिक महा-संहिता तुरंत सुरक्षित PDF में डाउनलोड करें'
                      : 'Download authentic palmistry report with lifelong remedies'}
                  </p>
                </div>

                {/* INLINE NATIVE ADVANCED AD (High-intent result screen above PDF download CTA) */}
                <AdMobNativeCard language={language} variant="native_advanced" slotName="Hastrekha Report Summary" />

                {/* FREE BASIC PDF DOWNLOAD CARD */}
                <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-3.5 border-2 border-emerald-400 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-2.5">
                  <div>
                    <span className="text-[11px] font-black bg-emerald-600 text-white px-2 py-0.5 rounded-full">
                      {isHi ? '100% निःशुल्क' : '100% FREE'}
                    </span>
                    <h4 className="text-sm font-black text-emerald-950 mt-1">
                      {isHi ? 'निःशुल्क बेसिक हस्तरेखा रिपोर्ट (PDF)' : 'Free Basic Palmistry Report (PDF)'}
                    </h4>
                    <p className="text-[11px] text-emerald-800">
                      {isHi ? 'हस्त तत्व, प्रमुख रेखाएं व मूल फलादेश तुरंत मुफ्त डाउनलोड करें।' : 'Instant free download of your palm element & major lines.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isPdfGenerating}
                    onClick={() => handleInitiatePdfPayment(0)}
                    className="w-full sm:w-auto py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 shrink-0 active:scale-95"
                  >
                    <Download className="w-4 h-4" />
                    <span>{isHi ? 'फ्री PDF डाउनलोड' : 'Free PDF'}</span>
                  </button>
                </div>

                {/* TWO TIERS GRID */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {/* TIER 1: ₹19 (DETAILED) */}
                  <div className="bg-white rounded-2xl p-3.5 border-2 border-orange-200 shadow-xs flex flex-col justify-between hover:border-orange-400 transition-all">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-bold bg-orange-100 text-orange-800 px-2 py-0.5 rounded-md">
                          विस्तृत रिपोर्ट
                        </span>
                        <div className="text-right">
                          <span className="text-lg font-black text-orange-600">₹19</span>
                          <span className="text-xs text-gray-400 line-through ml-1">₹149</span>
                        </div>
                      </div>
                      <h4 className="text-sm font-black text-orange-950 mb-1">
                        {isHi ? 'विस्तृत हस्तरेखा फलदीपिका' : 'Detailed Palmistry Report'}
                      </h4>
                      <ul className="text-[11px] text-gray-600 space-y-1 mb-3">
                        <li>✓ दोनों हाथों का तुलनात्मक विश्लेषण</li>
                        <li>✓ जीवन, मस्तिष्क, हृदय व भाग्य रेखा फलादेश</li>
                        <li>✓ 7 ग्रहों के पर्वतों का सूक्ष्म प्रभाव</li>
                        <li>✓ दुर्लभ शुभ चिह्नों का फलादेश</li>
                        <li>✓ प्रमुख जीवन चरण मार्गदर्शन व सरल उपाय</li>
                      </ul>
                    </div>

                    <button
                      type="button"
                      disabled={isPdfGenerating}
                      onClick={() => handleInitiatePdfPayment(19)}
                      className="w-full py-2 px-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-black text-xs shadow-xs transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isHi ? '₹19 में रिपोर्ट प्राप्त करें' : 'Get Full Report for ₹19'}</span>
                    </button>
                  </div>

                  {/* TIER 2: ₹197 (VIP) */}
                  <div className="bg-gradient-to-b from-amber-500/10 to-orange-500/15 rounded-2xl p-3.5 border-2 border-amber-400 shadow-sm flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-gradient-to-l from-amber-500 to-orange-600 text-white text-xs font-black px-2 py-0.5 rounded-bl-lg">
                      सर्वाधिक लोकप्रिय VIP
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-bold bg-amber-400 text-orange-950 px-2 py-0.5 rounded-md">
                          सम्पूर्ण महा-संहिता
                        </span>
                        <div className="text-right">
                          <span className="text-xl font-black text-amber-700">₹197</span>
                          <span className="text-xs text-gray-400 line-through ml-1">₹999</span>
                        </div>
                      </div>
                      <h4 className="text-sm font-black text-orange-950 mb-1">
                        {isHi ? 'सम्पूर्ण व्यक्तिगत हस्तरेखा महा-संहिता' : 'Complete Master Palm Treatise'}
                      </h4>
                      <ul className="text-[11px] text-gray-700 space-y-1 mb-3">
                        <li>✓ सम्पूर्ण विस्तृत फलादेश</li>
                        <li>✓ 100-वर्षीय आयु कालखंड मानचित्र (0-100 yrs)</li>
                        <li>✓ अंगूठा व उंगलियों के पोर/चक्र विज्ञान</li>
                        <li>✓ मंगल रेखा (देवदूत सुरक्षा कवच) व विया लस्किविया</li>
                        <li>✓ पंचतत्व एवं 7 चक्र सरल हस्त-मुद्रा अभ्यास</li>
                        <li>✓ शुभाशीर्वाद सारांश पृष्ठ</li>
                      </ul>
                    </div>

                    <button
                      type="button"
                      disabled={isPdfGenerating}
                      onClick={() => handleInitiatePdfPayment(197)}
                      className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-black text-xs shadow-md transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                      <span>{isHi ? '₹197 में सम्पूर्ण रिपोर्ट प्राप्त करें' : 'Get Complete Treatise for ₹197'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PAYMENT MODAL BEFORE PDF GENERATION */}
          {showPaymentModal && pendingPaymentTier && (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
              style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 0px))' }}
            >
              <div className="bg-[#FFFDF9] border-2 border-orange-400 rounded-3xl max-w-sm w-full max-h-[90dvh] overflow-y-auto p-5 shadow-2xl space-y-3.5 text-center relative select-none">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="absolute top-3 right-3 p-1 rounded-full hover:bg-orange-100 text-gray-500"
                >
                  <X className="w-5 h-5" />
                </button>

                <div>
                  <span className="text-xs font-black uppercase text-orange-800 tracking-wider">
                    {isHi ? 'सनातन आध्यात्मिक सेवा' : 'Sanstha Seva & Unlock'}
                  </span>
                  <h3 className="text-base font-black text-orange-950 mt-0.5">
                    {pendingPaymentTier === 197
                      ? (isHi ? 'सम्पूर्ण हस्तरेखा महा-संहिता' : 'Complete Master Palm Treatise')
                      : (isHi ? 'विस्तृत हस्तरेखा फलदीपिका' : 'Detailed Palmistry Report')}
                  </h3>
                  <div className="inline-block px-3 py-1 rounded-full bg-orange-100 text-orange-950 font-black text-sm border border-orange-300 mt-1">
                    {isHi ? `सहयोग राशि: ₹${pendingPaymentTier} • सम्पूर्ण PDF` : `Fee: ₹${pendingPaymentTier} • Full PDF`}
                  </div>
                </div>

                {!isPlayStoreChannel() && (
                  <>
                    <div className="p-2.5 bg-white border-2 border-orange-300 rounded-2xl shadow-sm inline-block mx-auto">
                      <LocalQrCode
                        value={`upi://pay?pa=aasthapoojajap@naviaxis&pn=Aastha%20Pooja%20Jap&am=${pendingPaymentTier}&tn=HastRekha%20Report&cu=INR`}
                        size={250}
                        alt="UPI QR Code"
                        className="w-44 h-44 object-contain mx-auto rounded-xl"
                      />
                      <span className="text-[11px] font-bold text-gray-500 block mt-1">
                        {isHi ? 'स्वैच्छिक UPI QR (स्वतः अनलॉक नहीं होता)' : 'Manual UPI QR (does not auto-unlock)'}
                      </span>
                      <span className="text-[10px] font-semibold text-amber-800 block mt-0.5">
                        {isHi ? 'तुरंत रिपोर्ट खोलने के लिए नीचे भुगतान करें।' : 'Pay below to unlock your report instantly.'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-2 bg-orange-100/70 border border-orange-300 rounded-xl text-xs font-mono">
                      <span className="font-bold text-orange-950 truncate max-w-[200px]">aasthapoojajap@naviaxis</span>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="px-2 py-1 bg-white rounded-lg border border-orange-300 font-sans font-bold text-xs text-orange-900 hover:bg-orange-50 active:scale-95 flex items-center gap-1"
                      >
                        {copiedUpi ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedUpi ? (isHi ? 'कॉपी हुआ' : 'Copied') : (isHi ? 'कॉपी' : 'Copy')}</span>
                      </button>
                    </div>
                  </>
                )}

                <div className="space-y-2 pt-1">
                  {razorpayError && (
                    <div className="p-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] font-bold">
                      {razorpayError}
                    </div>
                  )}
                  <button
                    type="button"
                    disabled={isPayingRazorpay}
                    onClick={async () => {
                      if (!pendingPaymentTier || isPayingRazorpay) return;
                      setRazorpayError(null);
                      setIsPayingRazorpay(true);
                      if (isPlayStoreChannel()) {
                        const { resolvePdfPlaySkuByPrice } = await import('../config/playBillingConfig');
                        const playSku = resolvePdfPlaySkuByPrice(pendingPaymentTier);
                        const { initiatePlayBillingPurchase } = await import('../services/payment/playBillingService');
                        const pbRes = await initiatePlayBillingPurchase(playSku, isHi);
                        setIsPayingRazorpay(false);
                        if (!pbRes.success) {
                          if (!pbRes.cancelled) setRazorpayError(pbRes.error || (isHi ? 'भुगतान पूरा नहीं हो सका।' : 'Payment failed'));
                          return;
                        }
                        handleGeneratePdf(pendingPaymentTier);
                        return;
                      }
                      const productId = `hastrekha_${pendingPaymentTier}` as RazorpayProductId;
                      const res = await initiateRazorpayPayment({
                        productId,
                        description:
                          pendingPaymentTier === 197
                            ? 'सम्पूर्ण हस्तरेखा महा-संहिता PDF (₹197)'
                            : 'विस्तृत हस्तरेखा फलदीपिका PDF (₹19)',
                        prefill: { name: userProfile?.name, contact: userProfile?.phone },
                        isHi
                      });
                      setIsPayingRazorpay(false);
                      if (!res.success) {
                        if (!res.cancelled) setRazorpayError(res.error || 'Payment failed');
                        return;
                      }
                      handleGeneratePdf(pendingPaymentTier);
                    }}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-black text-xs shadow-md hover:from-orange-700 hover:to-amber-700 active:scale-95 transition-all flex items-center justify-center gap-1.5 disabled:opacity-60"
                  >
                    <Unlock className="w-4 h-4" />
                    <span>
                      {isPayingRazorpay
                        ? (isHi ? 'भुगतान पृष्ठ खुल रहा है...' : 'Opening payment...')
                        : (isHi ? `₹${pendingPaymentTier} का सुरक्षित भुगतान करें` : `Pay ₹${pendingPaymentTier} securely`)}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PDF GENERATING MODAL */}
          {isPdfGenerating && (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
              style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 0px))' }}
            >
              <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center space-y-4 shadow-2xl border-2 border-orange-300">
                <div className="w-16 h-16 mx-auto rounded-full bg-orange-100 flex items-center justify-center">
                  <RefreshCw className="w-8 h-8 text-orange-600 animate-spin" />
                </div>
                <div>
                  <h3 className="text-base font-black text-orange-950">
                    {selectedTier === 197 ? 'सम्पूर्ण हस्तरेखा महा-संहिता' : 'हस्तरेखा फलदीपिका'} तैयार हो रही है...
                  </h3>
                  <p className="text-xs text-gray-600 mt-1">{pdfStatusText}</p>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden border border-gray-200">
                  <div
                    className="bg-gradient-to-r from-orange-500 to-amber-500 h-full transition-all duration-300 rounded-full"
                    style={{ width: `${pdfProgress}%` }}
                  />
                </div>
                <div className="text-[11px] font-mono text-orange-700 font-bold">{pdfProgress}% संकलित</div>
                <div className="text-xs text-gray-500">
                  उच्च रेजोल्यूशन PDF संकलन • कृपया प्रतीक्षा करें
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* SUBTAB 1: MAJOR PALM LINES (प्रमुख रेखाएं) */}
      {/* ========================================================= */}
      {subTab === 'lines' && (
        <div className="space-y-3.5">
          {/* Interactive Palm SVG Graphic */}
          <div className="bg-gradient-to-b from-amber-50 to-orange-50/80 rounded-3xl p-3 border-2 border-orange-200/90 shadow-xs">
            <div className="flex items-center justify-between mb-1.5 px-1">
              <span className="text-xs font-black text-orange-950 flex items-center gap-1">
                <span>✋</span>
                <span>{isHi ? 'हथेली में रेखा की स्थिति (टैप करके चुनें):' : 'Interactive Palm (Tap line):'}</span>
              </span>
              <span className="text-xs text-amber-800 font-bold bg-amber-200/60 px-2 py-0.5 rounded-full">
                {selectedLine.nameHi.split('(')[0].trim()}
              </span>
            </div>

            {/* SVG Visual Palm Diagram */}
            <div className="relative w-full max-w-xs mx-auto aspect-[4/5] bg-white rounded-2xl border border-orange-200 p-2 shadow-inner flex items-center justify-center">
              <svg viewBox="0 0 400 500" className="w-full h-full drop-shadow-sm select-none">
                {/* Hand Palm Outline */}
                <path
                  d="M 120 450 
                     C 100 440, 80 400, 75 350
                     C 70 300, 65 240, 65 220
                     C 65 190, 85 180, 100 200
                     C 115 220, 125 245, 130 250
                     C 130 230, 125 140, 125 100
                     C 125 80, 150 80, 150 100
                     L 155 210
                     C 155 180, 175 60, 175 40
                     C 175 20, 205 20, 205 40
                     L 210 205
                     C 210 180, 235 70, 235 55
                     C 235 35, 265 35, 265 55
                     L 265 220
                     C 265 200, 290 120, 290 110
                     C 290 95, 315 95, 315 110
                     C 315 150, 315 230, 315 270
                     C 315 330, 310 390, 280 440
                     C 260 470, 160 470, 120 450 Z"
                  fill="#FFF7ED"
                  stroke="#EA580C"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                />

                {/* Wrist Bracelets (मणिबंध रेखाएं) */}
                <path d="M 140 455 Q 200 470 260 455" stroke="#D97706" strokeWidth="2.5" fill="none" strokeDasharray="3 3" />
                <path d="M 145 465 Q 200 480 255 465" stroke="#D97706" strokeWidth="2.5" fill="none" strokeDasharray="3 3" />

                {/* 1. Jeevan Rekha (Life Line) */}
                <path
                  d="M 130 250 C 145 280, 155 330, 150 390 C 145 425, 135 440, 150 450"
                  stroke={selectedLineId === 'jeevan_rekha' ? '#16A34A' : '#86EFAC'}
                  strokeWidth={selectedLineId === 'jeevan_rekha' ? '7' : '3.5'}
                  fill="none"
                  strokeLinecap="round"
                  className="cursor-pointer transition-all hover:stroke-green-600"
                  onClick={() => setSelectedLineId('jeevan_rekha')}
                />

                {/* 2. Mastishk Rekha (Head Line) */}
                <path
                  d="M 130 250 C 160 260, 230 280, 275 320"
                  stroke={selectedLineId === 'mastishk_rekha' ? '#2563EB' : '#93C5FD'}
                  strokeWidth={selectedLineId === 'mastishk_rekha' ? '7' : '3.5'}
                  fill="none"
                  strokeLinecap="round"
                  className="cursor-pointer transition-all hover:stroke-blue-600"
                  onClick={() => setSelectedLineId('mastishk_rekha')}
                />

                {/* 3. Hriday Rekha (Heart Line) */}
                <path
                  d="M 315 270 C 260 250, 190 230, 160 200"
                  stroke={selectedLineId === 'hriday_rekha' ? '#E11D48' : '#FDA4AF'}
                  strokeWidth={selectedLineId === 'hriday_rekha' ? '7' : '3.5'}
                  fill="none"
                  strokeLinecap="round"
                  className="cursor-pointer transition-all hover:stroke-rose-600"
                  onClick={() => setSelectedLineId('hriday_rekha')}
                />

                {/* 4. Bhagya Rekha (Fate Line) */}
                <path
                  d="M 200 450 C 205 380, 205 300, 205 210"
                  stroke={selectedLineId === 'bhagya_rekha' ? '#9333EA' : '#D8B4FE'}
                  strokeWidth={selectedLineId === 'bhagya_rekha' ? '7' : '3.5'}
                  fill="none"
                  strokeLinecap="round"
                  className="cursor-pointer transition-all hover:stroke-purple-600"
                  onClick={() => setSelectedLineId('bhagya_rekha')}
                />

                {/* 5. Surya Rekha (Sun Line) */}
                <path
                  d="M 245 350 C 248 300, 250 250, 250 215"
                  stroke={selectedLineId === 'surya_rekha' ? '#EA580C' : '#FDBA74'}
                  strokeWidth={selectedLineId === 'surya_rekha' ? '7' : '3.5'}
                  fill="none"
                  strokeLinecap="round"
                  className="cursor-pointer transition-all hover:stroke-orange-600"
                  onClick={() => setSelectedLineId('surya_rekha')}
                />

                {/* 6. Vivah Rekha (Marriage Line) */}
                <path
                  d="M 315 250 L 290 250"
                  stroke={selectedLineId === 'vivah_rekha' ? '#DB2777' : '#F472B6'}
                  strokeWidth={selectedLineId === 'vivah_rekha' ? '6' : '3'}
                  fill="none"
                  strokeLinecap="round"
                  className="cursor-pointer transition-all hover:stroke-pink-600"
                  onClick={() => setSelectedLineId('vivah_rekha')}
                />

                {/* 7. Budh Rekha (Health/Mercury Line) */}
                <path
                  d="M 160 420 C 210 380, 270 320, 290 260"
                  stroke={selectedLineId === 'budh_rekha' ? '#0D9488' : '#5EEAD4'}
                  strokeWidth={selectedLineId === 'budh_rekha' ? '7' : '3.5'}
                  fill="none"
                  strokeLinecap="round"
                  className="cursor-pointer transition-all hover:stroke-teal-600"
                  onClick={() => setSelectedLineId('budh_rekha')}
                />
              </svg>
            </div>
          </div>

          {/* Line Selector Buttons */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs font-bold">
            {HAST_REKHA_LINES.map((line) => (
              <button
                key={line.id}
                type="button"
                onClick={() => setSelectedLineId(line.id)}
                className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-all flex items-center gap-1 ${
                  selectedLineId === line.id
                    ? 'bg-orange-600 text-white font-black shadow-xs'
                    : 'bg-white text-orange-950 border border-orange-200 hover:bg-orange-50'
                }`}
              >
                <span>{line.icon}</span>
                <span>{line.nameHi.split('(')[0].trim()}</span>
              </button>
            ))}
          </div>

          {/* Selected Line Card */}
          <div className="bg-white rounded-2xl p-4 border border-orange-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-orange-100 pb-2">
              <div>
                <h3 className="text-base font-black text-orange-950 flex items-center gap-1.5">
                  <span>{selectedLine.icon}</span>
                  <span>{selectedLine.nameHi}</span>
                </h3>
                <span className="text-xs text-orange-700 font-semibold">{selectedLine.sanskritName}</span>
              </div>
              <span className="text-xs font-mono font-bold text-gray-500">{selectedLine.nameEn}</span>
            </div>

            <p className="text-xs text-gray-700 leading-relaxed">{selectedLine.significanceHi}</p>
            <div className="text-[11px] text-gray-600 bg-orange-50/70 p-2.5 rounded-xl border border-orange-100">
              <strong>स्थिति:</strong> {selectedLine.locationHi}
            </div>

            {/* Good Signs */}
            <div className="space-y-1.5">
              <h4 className="text-xs font-black text-emerald-800 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>{isHi ? 'शुभ लक्षण व संकेत:' : 'Auspicious Signs:'}</span>
              </h4>
              <div className="space-y-1">
                {selectedLine.goodSigns.map((g, idx) => (
                  <div key={idx} className="bg-emerald-50/60 p-2 rounded-lg text-[11px] text-emerald-950 border border-emerald-100">
                    <strong>{g.title}:</strong> {g.desc}
                  </div>
                ))}
              </div>
            </div>

            {/* Shastric Remedy */}
            <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/15 rounded-xl p-3 border border-amber-300 space-y-1 text-xs">
              <div className="font-black text-amber-950 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                <span>{isHi ? 'शास्त्रोक्त सुधार उपाय:' : 'Shastric Remedies:'}</span>
              </div>
              <div className="text-[11px] text-amber-900 leading-relaxed">
                <div><strong>मंत्र:</strong> {selectedLine.remedies.mantra}</div>
                <div><strong>मुद्रा:</strong> {selectedLine.remedies.mudra}</div>
                <div><strong>दान/सेवा:</strong> {selectedLine.remedies.daanSeva}</div>
                <div><strong>धातु/रत्न:</strong> {selectedLine.remedies.metalOrRing}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUBTAB 2: 7 PALM MOUNTS (7 पर्वत) */}
      {/* ========================================================= */}
      {subTab === 'parvats' && (
        <div className="space-y-3.5">
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs font-bold">
            {HAST_PARVATS.map((parvat) => (
              <button
                key={parvat.id}
                type="button"
                onClick={() => setSelectedParvatId(parvat.id)}
                className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-all ${
                  selectedParvatId === parvat.id
                    ? 'bg-orange-600 text-white font-black shadow-xs'
                    : 'bg-white text-orange-950 border border-orange-200 hover:bg-orange-50'
                }`}
              >
                {parvat.nameHi.split('(')[0].trim()}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl p-4 border border-orange-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-orange-100 pb-2">
              <h3 className="text-base font-black text-orange-950">{selectedParvat.nameHi}</h3>
              <span className="text-xs bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-full">
                {selectedParvat.rulingPlanet}
              </span>
            </div>

            <div className="text-xs text-gray-700"><strong>कारक तत्व:</strong> {selectedParvat.nature}</div>
            <div className="text-[11px] text-gray-600 bg-orange-50/70 p-2.5 rounded-xl border border-orange-100">
              <strong>स्थिति:</strong> {selectedParvat.locationHi}
            </div>

            <div className="space-y-1">
              <div className="text-xs font-bold text-orange-950">{isHi ? 'मुख्य लक्षण:' : 'Key Features:'}</div>
              <ul className="text-[11px] text-gray-600 space-y-1 list-disc pl-4">
                {selectedParvat.features.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>

            <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 text-xs text-emerald-950">
              <strong>उभार के शुभ प्रभाव:</strong> {selectedParvat.balancedEffects}
            </div>

            <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-200 text-xs text-amber-950">
              <strong>उपाय:</strong> {selectedParvat.remedy}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUBTAB 3: AUSPICIOUS SIGNS (शुभ चिह्न) */}
      {/* ========================================================= */}
      {subTab === 'signs' && (
        <div className="space-y-3">
          {AUSPICIOUS_SIGNS.map((sign) => {
            const isExpanded = expandedSignId === sign.id;
            return (
              <div
                key={sign.id}
                className="bg-white rounded-2xl border border-orange-200 shadow-xs overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setExpandedSignId(isExpanded ? null : sign.id)}
                  className="w-full p-3.5 flex items-center justify-between hover:bg-orange-50/40 text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{sign.symbol}</span>
                    <div>
                      <h4 className="text-sm font-black text-orange-950">{sign.nameHi}</h4>
                      <p className="text-xs text-orange-700">{sign.meaningHi}</p>
                    </div>
                  </div>
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-orange-600" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                </button>

                {isExpanded && (
                  <div className="p-3.5 pt-0 border-t border-orange-100 bg-orange-50/30 text-xs space-y-2">
                    <p className="text-gray-700 leading-relaxed">{sign.shastricResult}</p>
                    <div className="text-[11px] text-amber-900 bg-amber-100/60 p-2 rounded-xl border border-amber-200">
                      <strong>हथेली में श्रेष्ठतम स्थान:</strong> {sign.bestMount}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================= */}
      {/* SUBTAB 4: SCIENCE & REMEDIES (रेखा परिवर्तन विज्ञान) */}
      {/* ========================================================= */}
      {subTab === 'science' && (
        <div className="space-y-3.5">
          <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-2xl p-4 shadow-sm text-center">
            <h3 className="text-base font-black">{HAST_REKHA_SCIENCE.titleHi}</h3>
            <p className="text-xs text-amber-200 italic mt-1 font-serif">{HAST_REKHA_SCIENCE.quoteHi}</p>
            <p className="text-[11px] text-amber-100 mt-1">{HAST_REKHA_SCIENCE.quoteMeaningHi}</p>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-orange-200 shadow-xs space-y-2">
            <h4 className="text-xs font-black text-orange-950 flex items-center gap-1.5">
              <span>🔬</span>
              <span>{isHi ? 'पारंपरिक दर्शन व आध्यात्मिक दृष्टिकोण:' : 'Traditional Philosophy & Guidance:'}</span>
            </h4>
            <div className="space-y-1.5">
              {HAST_REKHA_SCIENCE.scientificBasis.map((sb, idx) => (
                <div key={idx} className="text-xs text-gray-700 leading-relaxed flex items-start gap-1.5">
                  <span className="text-orange-500 font-bold">•</span>
                  <span>{sb}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-black text-orange-950 px-1">
              {isHi ? 'रेखाओं को सुधारने के 5 दिव्य स्तंभ:' : '5 Pillars of Transformation:'}
            </h4>
            {HAST_REKHA_SCIENCE.fivePillarsOfTransformation.map((pillar, idx) => (
              <div key={idx} className="bg-white rounded-2xl p-3 border border-orange-200 shadow-xs">
                <div className="text-xs font-black text-orange-900">{pillar.pillar}</div>
                <div className="text-[11px] text-gray-600 mt-0.5 leading-relaxed">{pillar.desc}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
