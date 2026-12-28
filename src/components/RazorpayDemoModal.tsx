import React, { useEffect, useState } from 'react';
import { ShieldCheck, X, Smartphone, CreditCard, Building2, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  registerDemoCheckoutListener,
  DemoCheckoutRequest,
  RazorpayPaymentResult
} from '../utils/razorpayService';

/**
 * In-App Razorpay Demo / Sandbox Checkout Sheet:
 * Lets the user test the complete Razorpay payment flow (UPI / Card / Netbanking)
 * inside the APK before deploying live Razorpay keys on Cloudflare Worker.
 */
export const RazorpayDemoModal: React.FC = () => {
  const [activeReq, setActiveReq] = useState<{
    req: DemoCheckoutRequest;
    resolve: (res: RazorpayPaymentResult) => void;
  } | null>(null);
  const [method, setMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    return registerDemoCheckoutListener((req, resolve) => {
      setMethod('upi');
      setProcessing(false);
      setActiveReq({ req, resolve });
    });
  }, []);

  if (!activeReq) return null;

  const { req, resolve } = activeReq;
  const isHi = req.isHi !== false;

  const handleCloseCancel = () => {
    if (processing) return;
    setActiveReq(null);
    resolve({
      success: false,
      cancelled: true,
      error: isHi ? 'भुगतान रद्द किया गया।' : 'Payment cancelled.'
    });
  };

  const handleSimulateSuccess = () => {
    if (processing) return;
    setProcessing(true);
    setTimeout(() => {
      const orderId = `order_Demo${Date.now().toString(36).toUpperCase()}`;
      const paymentId = `pay_Demo${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
      const entitlementToken = `demo_${req.productId}.${paymentId}`;
      setProcessing(false);
      setActiveReq(null);
      resolve({
        success: true,
        orderId,
        paymentId,
        entitlementToken
      });
    }, 900);
  };

  const handleSimulateFailure = () => {
    if (processing) return;
    setActiveReq(null);
    resolve({
      success: false,
      error: isHi ? 'डेमो भुगतान असफल सिम्युलेट किया गया।' : 'Demo payment failure simulated.'
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true" className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
      <div className="bg-white w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border border-slate-200 select-none">
        {/* Razorpay Header */}
        <div className="bg-[#072654] text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center font-black text-lg shrink-0">
              ॐ
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-black truncate">आस्था : पूजा जाप</h3>
                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-black uppercase">
                  TEST MODE
                </span>
              </div>
              <p className="text-[11px] text-blue-200 truncate">{req.description}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCloseCancel}
            className="p-1.5 rounded-full hover:bg-white/10 text-blue-100"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Amount Bar */}
        <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-600">
            {isHi ? 'देय राशि (Demo)' : 'Payable Amount (Demo)'}
          </span>
          <span className="text-base font-black text-slate-900">₹{req.amountInr}.00</span>
        </div>

        {/* Payment Methods */}
        <div className="p-4 space-y-3">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            {isHi ? 'भुगतान माध्यम चुनें (Razorpay Demo)' : 'Select Payment Method (Demo)'}
          </p>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setMethod('upi')}
              className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                method === 'upi'
                  ? 'border-blue-600 bg-blue-50 text-blue-900 ring-1 ring-blue-600'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span className="text-[11px] font-bold">UPI / QR</span>
            </button>
            <button
              type="button"
              onClick={() => setMethod('card')}
              className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                method === 'card'
                  ? 'border-blue-600 bg-blue-50 text-blue-900 ring-1 ring-blue-600'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span className="text-[11px] font-bold">Card</span>
            </button>
            <button
              type="button"
              onClick={() => setMethod('netbanking')}
              className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                method === 'netbanking'
                  ? 'border-blue-600 bg-blue-50 text-blue-900 ring-1 ring-blue-600'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span className="text-[11px] font-bold">Netbanking</span>
            </button>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
            {method === 'upi' && (
              <>
                <div className="font-bold text-slate-900">GPay / PhonePe / Paytm (Test UPI)</div>
                <div className="text-[11px] text-slate-500">Test VPA: success@razorpay</div>
              </>
            )}
            {method === 'card' && (
              <>
                <div className="font-bold text-slate-900">Visa Test Card •••• 1111</div>
                <div className="text-[11px] text-slate-500">Exp: 12/29 • CVV: 123</div>
              </>
            )}
            {method === 'netbanking' && (
              <>
                <div className="font-bold text-slate-900">SBI / HDFC / ICICI (Test Bank)</div>
                <div className="text-[11px] text-slate-500">Instant Demo Authorization</div>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handleSimulateSuccess}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {processing
                ? (isHi ? 'Razorpay से सत्यापित हो रहा है...' : 'Verifying Payment...')
                : (isHi ? `₹${req.amountInr} डेमो भुगतान सफल करें` : `Pay ₹${req.amountInr} (Demo Success)`)}
            </span>
          </button>

          <button
            type="button"
            disabled={processing}
            onClick={handleSimulateFailure}
            className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-[11px] flex items-center justify-center gap-1"
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{isHi ? 'असफल भुगतान टेस्ट करें' : 'Simulate Failure'}</span>
          </button>

          <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Secured by Razorpay • In-App Demo Mode</span>
          </div>
        </div>
      </div>
    </div>
  );
};
