import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ScriptureBook, ScriptureChapter } from '../data/grandScriptureCanonData';
import { generateAndDownloadScriptureEbook, EbookLanguageMode } from '../utils/ebookPdfGenerator';
import {
  SANSTHA_UPI_CONFIG,
  DAKSHINA_TIER_OPTIONS,
  generateDynamicUpiQrUrl
} from '../config/monetizationConfig';
import { isPlayStoreChannel } from '../config/buildChannel';
import { LocalQrCode } from './LocalQrCode';
import {
  initiateRazorpayPayment,
  hasVerifiedEntitlementToken,
  RazorpayProductId
} from '../utils/razorpayService';
import {
  X,
  Download,
  Heart,
  QrCode,
  Copy,
  Check,
  Sparkles,
  BookOpen,
  ShieldCheck,
  Smartphone,
  AlertTriangle,
  Lock,
  Unlock,
  CheckCircle2,
  RefreshCw,
  Radio,
  Zap
} from 'lucide-react';

interface EbookDakshinaDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  book: ScriptureBook;
  chapters: ScriptureChapter[];
  languageMode?: EbookLanguageMode;
  customUpiId?: string;
}

export const EbookDakshinaDownloadModal: React.FC<EbookDakshinaDownloadModalProps> = ({
  isOpen,
  onClose,
  book,
  chapters,
  languageMode = 'hindi',
  customUpiId
}) => {
  const [selectedLang, setSelectedLang] = useState<EbookLanguageMode>(
    languageMode || 'hindi'
  );
  const [selectedAmount, setSelectedAmount] = useState<number>(11);
  
  // LIVE TRANSACTION MONITOR STATE (NO MANUAL UTR NEEDED)
  const [isMonitoring, setIsMonitoring] = useState<boolean>(false);
  const [monitorStepText, setMonitorStepText] = useState<string>('');
  const [isPaymentVerified, setIsPaymentVerified] = useState<boolean>(false);
  const [verifiedTxnId, setVerifiedTxnId] = useState<string | null>(null);

  const [hasCopiedUpi, setHasCopiedUpi] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadStatusText, setDownloadStatusText] = useState('');

  const autoVerifyTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Active UPI ID (strictly validate any customUpiId; always fall back to official configured VPA)
  const activeUpiId = useMemo(() => {
    const vpaRe = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/;
    if (customUpiId && vpaRe.test(customUpiId.trim())) return customUpiId.trim();
    return SANSTHA_UPI_CONFIG.vpa;
  }, [customUpiId]);

  // Check per-book unlock strictly (never unlock all 72 scriptures globally by amount tier)
  useEffect(() => {
    if (!book) return;
    import('../utils/pdfStorageDb')
      .then(({ isBookUnlocked }) => {
        const unlocked = isBookUnlocked(book.id);
        setIsPaymentVerified(unlocked);
        if (!unlocked) {
          setVerifiedTxnId(null);
          setIsMonitoring(false);
        }
      })
      .catch(() => {
        setIsPaymentVerified(false);
      });
  }, [book, isOpen, selectedAmount]);

  // Note: Never auto-verify payments on visibilitychange/focus — server-side Razorpay verification is required.
  useEffect(() => {
    return () => {
      if (autoVerifyTimeoutRef.current) clearTimeout(autoVerifyTimeoutRef.current);
    };
  }, []);

  if (!isOpen || !book) return null;

  // Generate dynamic amount-locked UPI URL & Dynamic QR
  const transactionNote = `Dakshina-${book.titleHi.replace(/\s+/g, '').slice(0, 25)}`;
  const { upiUrl } = generateDynamicUpiQrUrl(
    activeUpiId,
    SANSTHA_UPI_CONFIG.payeeName,
    selectedAmount,
    transactionNote
  );

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(activeUpiId).catch(() => {});
    setHasCopiedUpi(true);
    setTimeout(() => setHasCopiedUpi(false), 2500);
  };

  const handleTriggerDownloadAuto = async () => {
    setIsDownloading(true);
    setDownloadProgress(10);
    setDownloadStatusText('ई-बुक तैयार हो रही है...');
    try {
      await generateAndDownloadScriptureEbook(book, chapters, selectedLang, (pct, status) => {
        setDownloadProgress(pct);
        setDownloadStatusText(status);
      });
      setTimeout(() => {
        setIsDownloading(false);
        onClose();
      }, 1200);
    } catch (e) {
      console.error('Download error:', e);
      setIsDownloading(false);
      setDownloadStatusText('PDF डाउनलोड में त्रुटि आई। कृपया पुनः प्रयास करें।');
      setMonitorStepText('PDF बनाने या सहेजने में त्रुटि आई। कृपया पुनः प्रयास करें।');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true" className="fixed inset-0 z-[110] bg-[#FAF7F2] flex flex-col w-full h-full overflow-hidden select-none animate-fadeIn">
      <div className="bg-[#FAF7F2] max-w-md mx-auto w-full overflow-hidden flex flex-col flex-1 min-h-0">
        
        {/* TOP HEADER */}
        <div className="p-4 bg-gradient-to-r from-amber-700 via-orange-600 to-amber-800 text-white flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl p-1.5 rounded-2xl bg-white/20">📥</span>
            <div>
              <h3 className="text-base font-black text-amber-100 flex items-center gap-1.5">
                <span>ई-बुक PDF डाउनलोड</span>
                <span className="bg-amber-400 text-slate-950 text-xs px-2 py-0.5 rounded-md font-black">
                  ₹{selectedAmount} दक्षिणा
                </span>
              </h3>
              <p className="text-[11px] text-amber-200">
                {book.titleHi} • {book.categoryNameHi}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/20 active:scale-95 transition-all text-amber-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* BODY */}
        <div className="p-4 flex-1 min-h-0 overflow-y-auto pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] space-y-3.5 text-amber-950 text-xs">
          
          {/* Book Summary Card */}
          <div className="p-3 rounded-2xl bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 flex items-center justify-between">
            <div>
              <div className="font-black text-sm text-orange-950 flex items-center gap-1.5">
                <span>{book.icon}</span>
                <span>{book.titleHi}</span>
              </div>
              <div className="text-[11px] text-orange-800 font-medium mt-0.5">
                {book.badge} • सम्पूर्ण श्लोक व भावार्थ
              </div>
            </div>
            <span className="text-xs font-black text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full border border-emerald-300">
              HD A4 PDF
            </span>
          </div>

          {/* SHASTRIC MARYADA BANNER (SANATAN DHARMA MANDATE) */}
          <div className="p-3 bg-gradient-to-br from-amber-100/90 via-orange-100/80 to-amber-50 border border-amber-300 rounded-2xl text-left space-y-1 shadow-2xs">
            <div className="flex items-center gap-1.5 text-amber-950 font-black text-xs">
              <span>📜</span>
              <span>सनातन सेवा एवं सहयोग:</span>
            </div>
            <p className="text-[11px] text-amber-900 leading-relaxed font-medium">
              पवित्र ग्रंथों का पाठ ऐप में निःशुल्क उपलब्ध है। यदि आप इस ग्रंथ की सुंदर प्रिंट-योग्य PDF अपने फ़ोन में सहेजना चाहते हैं, तो अपनी श्रद्धानुसार <strong>₹5 से ₹1111</strong> की स्वैच्छिक दक्षिणा देकर PDF प्राप्त कर सकते हैं।
            </p>
          </div>

          {/* DAKSHINA AMOUNT SELECTOR (₹1 to ₹11) */}
          {!isPaymentVerified && (
            <div className="space-y-1.5">
              <label className="font-black text-orange-950 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-rose-600 fill-rose-600" />
                  <span>स्वैच्छिक धर्मार्थ दक्षिणा चुनें (₹5 से ₹1111):</span>
                </span>
                <span className="font-mono text-xs font-black text-orange-700 bg-orange-100 px-2 py-0.5 rounded-md">
                  चयनित: ₹{selectedAmount}
                </span>
              </label>

              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {DAKSHINA_TIER_OPTIONS.map((opt) => (
                  <button
                    key={opt.amount}
                    type="button"
                    onClick={() => {
                      setSelectedAmount(opt.amount);
                    }}
                    className={`min-h-[44px] py-2 px-1 rounded-xl text-xs font-black border transition-all text-center flex flex-col items-center justify-center ${
                      selectedAmount === opt.amount
                        ? 'bg-orange-700 text-white border-orange-800 shadow-xs ring-2 ring-amber-300'
                        : 'bg-white text-orange-950 border-orange-200 hover:bg-orange-50'
                    }`}
                  >
                    <span className="text-sm font-black">₹{opt.amount}</span>
                    <span className="text-[0.625rem] opacity-90 truncate max-w-[65px]">{opt.amount === 11 ? 'सुझावित' : 'दक्षिणा'}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Language Selection */}
          <div className="space-y-1.5">
            <label className="font-black text-orange-950 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-amber-600" />
              <span>ई-बुक भाषा प्रारूप चुनें:</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {[
                { id: 'hindi', label: '🇮🇳 केवल हिन्दी' },
                { id: 'sanskrit', label: '🕉️ केवल संस्कृत' },
                { id: 'english', label: '🌍 English' },
                { id: 'bengali', label: '🪷 বাংলা (Bengali)' },
                { id: 'tamil', label: '🔱 தமிழ் (Tamil)' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedLang(opt.id as EbookLanguageMode)}
                  className={`p-2 rounded-xl text-xs font-bold border transition-all text-center ${
                    selectedLang === opt.id || (selectedLang === 'pure_hindi' && opt.id === 'hindi') || (selectedLang === 'pure_sanskrit' && opt.id === 'sanskrit') || (selectedLang === 'pure_english' && opt.id === 'english')
                      ? 'bg-amber-500 text-slate-950 border-amber-600 font-black shadow-xs'
                      : 'bg-white text-orange-950 border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* DUAL-CHANNEL PAYMENT: Play Billing (playstore) vs UPI/Razorpay (direct) */}
          {!isPaymentVerified ? (
            <div className="p-3.5 rounded-2xl bg-gradient-to-b from-amber-50/90 to-orange-50 border-2 border-amber-300 space-y-3">
              {!isPlayStoreChannel() ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="font-black text-orange-950 text-xs flex items-center gap-1">
                      <QrCode className="w-3.5 h-3.5 text-amber-700" />
                      <span>UPI QR कोड (₹{selectedAmount} राशि)</span>
                    </span>
                    <span className="text-xs font-black text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300 flex items-center gap-1">
                      <span>स्वैच्छिक सहयोग</span>
                    </span>
                  </div>

                  <div className="bg-white p-3 rounded-2xl border-2 border-orange-200 shadow-xs text-center max-w-[210px] mx-auto relative group">
                    <LocalQrCode
                      value={upiUrl}
                      size={250}
                      alt={`UPI QR for Rs ${selectedAmount}`}
                      className="w-40 h-40 object-contain mx-auto rounded-lg"
                    />
                    <span className="text-[0.6875rem] font-bold text-stone-600 block mt-1">
                      स्कैन करें • राशि ₹{selectedAmount} स्वतः भरी आएगी
                    </span>
                    <span className="text-[0.6875rem] font-semibold text-amber-800 block mt-1">
                      दान की पुष्टि स्वतः सत्यापित नहीं होती। PDF अनलॉक के लिए नीचे सुरक्षित भुगतान करें।
                    </span>
                  </div>
                </>
              ) : (
                <div className="text-center text-xs font-bold text-orange-950 bg-white/80 rounded-xl p-2.5 border border-amber-200">
                  Google Play द्वारा सुरक्षित भुगतान • राशि: <strong>₹{selectedAmount}</strong>
                </div>
              )}

              {/* Quick Pay Button */}
              <div className="space-y-2">
                <button
                  type="button"
                  disabled={isMonitoring}
                  onClick={async () => {
                    if (isMonitoring) return;
                    setIsMonitoring(true);
                    const isAppHi = (localStorage.getItem('aastha_preferred_language') || 'hi') !== 'en';
                    const playSku = `aastha_dakshina_${selectedAmount}`;
                    try {
                      if (isPlayStoreChannel()) {
                        setMonitorStepText(isAppHi ? 'Google Play खुल रहा है...' : 'Opening Google Play...');
                        const { initiatePlayBillingPurchase } = await import('../services/payment/playBillingService');
                        const pbRes = await initiatePlayBillingPurchase(playSku, isAppHi);
                        if (!pbRes.success || !pbRes.purchaseToken) {
                          if (!pbRes.cancelled) setMonitorStepText(pbRes.error || (isAppHi ? 'भुगतान असफल रहा।' : 'Payment failed.'));
                          return;
                        }
                        const { markBookUnlocked } = await import('../utils/pdfStorageDb');
                        markBookUnlocked(book.id, pbRes.purchaseToken);
                        setIsPaymentVerified(true);
                        setVerifiedTxnId(pbRes.purchaseToken.slice(0, 16));
                        setTimeout(() => handleTriggerDownloadAuto(), 500);
                        return;
                      }
                      setMonitorStepText(isAppHi ? 'सुरक्षित भुगतान पृष्ठ खुल रहा है...' : 'Opening secure payment...');
                      const productId = playSku as RazorpayProductId;
                      const res = await initiateRazorpayPayment({
                        productId,
                        description: `${isAppHi ? book.titleHi : (book.titleEn || book.titleHi)} - ${isAppHi ? 'धर्म दक्षिणा' : 'E-Book Dakshina'} (₹${selectedAmount})`,
                        isHi: isAppHi
                      });
                      if (!res.success) {
                        if (!res.cancelled) {
                          setMonitorStepText(res.error || (isAppHi ? 'भुगतान असफल रहा।' : 'Payment failed.'));
                        }
                        return;
                      }
                      const token = res.entitlementToken || res.paymentId || '';
                      if (!token) {
                        setMonitorStepText(isAppHi ? 'भुगतान सत्यापन अधूरा रहा।' : 'Payment verification incomplete.');
                        return;
                      }
                      const { markBookUnlocked } = await import('../utils/pdfStorageDb');
                      markBookUnlocked(book.id, token);
                      setIsPaymentVerified(true);
                      setVerifiedTxnId(res.paymentId || '');
                      setTimeout(() => {
                        handleTriggerDownloadAuto();
                      }, 500);
                    } catch {
                      setMonitorStepText(isAppHi ? 'भुगतान प्रक्रिया में त्रुटि आई। पुनः प्रयास करें।' : 'Payment error occurred. Please retry.');
                    } finally {
                      setIsMonitoring(false);
                    }
                  }}
                  className="w-full min-h-[44px] py-3 rounded-xl bg-orange-700 hover:bg-orange-800 text-white font-black text-xs text-center shadow-md active:scale-95 flex items-center justify-center gap-1.5 transition-all"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>
                    {isPlayStoreChannel()
                      ? `Google Play से ₹${selectedAmount} सुरक्षित भुगतान करें`
                      : `₹${selectedAmount} का सुरक्षित भुगतान करें (UPI / GPay / Card)`}
                  </span>
                </button>

                {!isPlayStoreChannel() && (
                  <div className="flex items-center justify-between p-2 bg-orange-100/70 border border-orange-300 rounded-xl text-xs font-mono">
                    <span className="font-bold text-orange-950 truncate max-w-[220px]">{activeUpiId}</span>
                    <button
                      onClick={handleCopyUpi}
                      className="px-2 py-1 bg-white rounded-lg border border-orange-300 font-sans font-bold text-[11px] text-orange-900 hover:bg-orange-50 active:scale-95 flex items-center gap-1 shadow-2xs"
                    >
                      {hasCopiedUpi ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{hasCopiedUpi ? 'कॉपी हुआ' : 'कॉपी'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* LIVE TRANSACTION MONITOR (NO UTR NEEDED) */}
              <div className="pt-2 border-t border-orange-200 space-y-2 text-center">
                {isMonitoring ? (
                  <div className="p-3 bg-amber-100/90 border border-amber-300 rounded-2xl space-y-2 animate-pulse">
                    <div className="flex items-center justify-center gap-2 text-orange-950 font-black text-xs">
                      <RefreshCw className="w-4 h-4 text-orange-600 animate-spin" />
                      <span>{monitorStepText}</span>
                    </div>
                    <div className="w-full bg-orange-200 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-orange-600 h-full w-2/3 animate-pulse" />
                    </div>
                    <p className="text-[10px] text-orange-900">
                      {isPlayStoreChannel()
                        ? 'Google Play भुगतान की पुष्टि की प्रतीक्षा हो रही है...'
                        : 'भुगतान की पुष्टि की प्रतीक्षा हो रही है...'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {monitorStepText && (
                      <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl p-2">
                        {monitorStepText}
                      </p>
                    )}
                    <p className="text-[10.5px] text-gray-500 leading-tight">
                      ✨ ऊपर दिए गए बटन से भुगतान पूरा होते ही ई-बुक स्वतः डाउनलोड हो जाएगी।
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* PAYMENT VERIFIED BADGE */
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-400 space-y-2 text-center animate-fadeIn">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xl mx-auto border border-emerald-300 shadow-2xs">
                ✓
              </div>
              <div>
                <h4 className="text-xs font-black text-emerald-950 flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>₹{selectedAmount} दक्षिणा स्वतः सत्यापित हो चुकी है!</span>
                </h4>
                <p className="text-[11px] text-emerald-800 font-mono mt-0.5">
                  Ref ID: {verifiedTxnId} • अधिकृत सनातन ई-बुक सक्रिय
                </p>
              </div>
            </div>
          )}

          {/* DOWNLOAD PROGRESS & ACTION */}
          <div className="space-y-2 pt-1">
            {isDownloading && (
              <div className="bg-amber-50 rounded-xl p-3 border border-amber-300 text-center space-y-1.5 animate-pulse">
                <div className="flex justify-between text-[11px] font-bold text-amber-950">
                  <span>{downloadStatusText}</span>
                  <span>{downloadProgress}%</span>
                </div>
                <div className="w-full bg-amber-200 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-orange-500 to-amber-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${downloadProgress}%` }}
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleTriggerDownloadAuto}
              disabled={isDownloading || !isPaymentVerified}
              className={`w-full py-3.5 rounded-2xl font-black text-sm shadow-md active:scale-98 transition-all flex items-center justify-center gap-2 border ${
                isPaymentVerified
                  ? 'bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-700 text-white border-emerald-400 hover:brightness-105'
                  : 'bg-gray-200 text-gray-500 border-gray-300 cursor-not-allowed'
              }`}
            >
              {isPaymentVerified ? (
                <>
                  <Download className="w-4 h-4 fill-current" />
                  <span>{isDownloading ? 'ई-बुक PDF संकलित हो रही है...' : '📥 डाउनलोड सम्पूर्ण अधिकृत ई-बुक (PDF)'}</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>🔒 दक्षिणा समर्पण के उपरांत स्वतः डाउनलोड खुलेगा</span>
                </>
              )}
            </button>
          </div>

        </div>

        {/* FOOTER NOTE */}
        <div className="p-3 bg-orange-100/60 border-t border-orange-200 text-center text-xs text-orange-900/80 font-medium">
          🔒 सुरक्षित एवं प्रामाणिक सनातन ई-बुक • आस्था : पूजा जाप
        </div>
      </div>
    </div>
  );
};
