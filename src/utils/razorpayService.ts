/**
 * razorpayService.ts
 * Razorpay Payment Gateway integration for Aastha : Puja Jaap.
 * - Fail-closed by default: Demo Mode is ONLY active in dev builds (unless
 *   VITE_RAZORPAY_MODE=live) or when VITE_RAZORPAY_MODE=demo is explicitly set.
 * - To switch to Live Mode: set `VITE_RAZORPAY_MODE=live` & `VITE_BACKEND_URL`
 *   and deploy Cloudflare Worker with `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET`.
 */

import { getSecureJson, setSecureJson } from './secureStorage';
import { isPlayStoreChannel } from '../config/buildChannel';

export type RazorpayProductId =
  | 'kundali_19'
  | 'kundali_97'
  | 'kundali_197'
  | 'anka_19'
  | 'anka_91'
  | 'anka_97'
  | 'anka_197'
  | 'anka_1970'
  | 'hastrekha_19'
  | 'hastrekha_197'
  | 'ebook_dakshina_1'
  | 'ebook_dakshina_3'
  | 'ebook_dakshina_5'
  | 'ebook_dakshina_7'
  | 'ebook_dakshina_11'
  | 'aastha_pdf_basic_19'
  | 'aastha_pdf_detailed_54'
  | 'aastha_pdf_complete_94'
  | 'aastha_dakshina_5'
  | 'aastha_dakshina_11'
  | 'aastha_dakshina_21'
  | 'aastha_dakshina_51'
  | 'aastha_dakshina_111'
  | 'aastha_dakshina_551'
  | 'aastha_dakshina_1111';

export interface RazorpayPaymentParams {
  productId: RazorpayProductId;
  description: string;
  prefill?: {
    name?: string;
    contact?: string;
    email?: string;
  };
  isHi?: boolean;
}

export interface RazorpayPaymentResult {
  success: boolean;
  cancelled?: boolean;
  paymentId?: string;
  orderId?: string;
  entitlementToken?: string;
  error?: string;
}

export interface DemoCheckoutRequest extends RazorpayPaymentParams {
  amountInr: number;
}

type DemoCheckoutListener = (
  req: DemoCheckoutRequest,
  resolve: (res: RazorpayPaymentResult) => void
) => void;

import { BACKEND_BASE_URL } from '../config/backendConfig';

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};

// Production builds ALWAYS fail closed to live mode — even if VITE_RAZORPAY_MODE=demo is accidentally set.
export const IS_RAZORPAY_DEMO_MODE =
  !env.PROD && (env.VITE_RAZORPAY_MODE === 'demo' || (Boolean(env.DEV) && env.VITE_RAZORPAY_MODE !== 'live'));

const PRODUCT_PRICES_INR: Record<RazorpayProductId, number> = {
  kundali_19: 19,
  kundali_97: 97,
  kundali_197: 197,
  anka_19: 19,
  anka_91: 91,
  anka_97: 97,
  anka_197: 197,
  anka_1970: 1970,
  hastrekha_19: 19,
  hastrekha_197: 197,
  ebook_dakshina_1: 1,
  ebook_dakshina_3: 3,
  ebook_dakshina_5: 5,
  ebook_dakshina_7: 7,
  ebook_dakshina_11: 11,
  aastha_pdf_basic_19: 19,
  aastha_pdf_detailed_54: 54,
  aastha_pdf_complete_94: 94,
  aastha_dakshina_5: 5,
  aastha_dakshina_11: 11,
  aastha_dakshina_21: 21,
  aastha_dakshina_51: 51,
  aastha_dakshina_111: 111,
  aastha_dakshina_551: 551,
  aastha_dakshina_1111: 1111
};

const ENTITLEMENT_STORAGE_KEY = 'divya_jaap_entitlement_tokens';

let demoListener: DemoCheckoutListener | null = null;
let checkoutLoadPromise: Promise<boolean> | null = null;

export function registerDemoCheckoutListener(listener: DemoCheckoutListener): () => void {
  demoListener = listener;
  return () => {
    if (demoListener === listener) demoListener = null;
  };
}

function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
    return Promise.resolve(true);
  }
  if (!checkoutLoadPromise) {
    checkoutLoadPromise = new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => {
        checkoutLoadPromise = null;
        resolve(false);
      };
      document.head.appendChild(script);
    });
  }
  return checkoutLoadPromise;
}

export function saveVerifiedEntitlementToken(productId: string, token: string): void {
  const current = getSecureJson<Record<string, string>>(ENTITLEMENT_STORAGE_KEY) || {};
  current[productId] = token;
  setSecureJson(ENTITLEMENT_STORAGE_KEY, current);
}

export function hasVerifiedEntitlementToken(productId: string): boolean {
  const current = getSecureJson<Record<string, string>>(ENTITLEMENT_STORAGE_KEY);
  const token = current?.[productId];
  if (typeof token !== 'string' || !token.includes('.')) return false;
  try {
    const [payloadB64, sig] = token.split('.');
    if (!payloadB64 || !sig || sig.length < 16) return false;
    const decoded = JSON.parse(atob(payloadB64)) as { productId?: string; verifiedAt?: number };
    return decoded.productId === productId && typeof decoded.verifiedAt === 'number';
  } catch {
    return false;
  }
}

export async function verifyEntitlementWithServer(productId: string): Promise<boolean> {
  if (!hasVerifiedEntitlementToken(productId)) return false;
  if (IS_RAZORPAY_DEMO_MODE) return true;
  const current = getSecureJson<Record<string, string>>(ENTITLEMENT_STORAGE_KEY);
  const entitlementToken = current?.[productId];
  if (!entitlementToken) return false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(`${BACKEND_BASE_URL}/api/razorpay/verify-entitlement`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, entitlementToken }),
      signal: controller.signal
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { verified?: boolean };
    return data.verified === true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function initiateRazorpayPayment(
  params: RazorpayPaymentParams
): Promise<RazorpayPaymentResult> {
  const { productId, description, prefill, isHi = true } = params;

  // In-App Demo Mode: opens RazorpayDemoModal so full UX can be tested offline/without live keys
  if (IS_RAZORPAY_DEMO_MODE) {
    if (!demoListener) {
      return {
        success: false,
        error: isHi ? 'भुगतान सुविधा अभी उपलब्ध नहीं है। कृपया थोड़ी देर बाद प्रयास करें।' : 'Razorpay demo UI is not mounted.'
      };
    }
    const amountInr = PRODUCT_PRICES_INR[productId] || 19;
    const demoResult = await new Promise<RazorpayPaymentResult>((resolve) => {
      demoListener!({ ...params, amountInr }, resolve);
    });
    if (demoResult.success && demoResult.entitlementToken) {
      saveVerifiedEntitlementToken(productId, demoResult.entitlementToken);
    }
    return demoResult;
  }

  if (isPlayStoreChannel()) {
    return {
      success: false,
      error: isHi
        ? 'Google Play संस्करण में केवल Google Play Billing ही अनुमत है।'
        : 'Only Google Play Billing is permitted in the Play Store build.'
    };
  }

  const scriptLoaded = await loadRazorpayCheckoutScript();
  if (!scriptLoaded || !(window as unknown as { Razorpay?: unknown }).Razorpay) {
    return {
      success: false,
      error: isHi
        ? 'Razorpay चेकआउट लोड नहीं हो सका। कृपया इंटरनेट कनेक्शन जांचें।'
        : 'Could not load Razorpay Checkout. Please check your internet connection.'
    };
  }

  let orderJson: {
    ok?: boolean;
    orderId?: string;
    amount?: number;
    currency?: string;
    keyId?: string;
    error?: string;
  };

  try {
    const res = await fetch(`${BACKEND_BASE_URL}/api/razorpay/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId })
    });
    orderJson = await res.json();
    if (!res.ok || !orderJson.ok || !orderJson.orderId || !orderJson.keyId) {
      return {
        success: false,
        error:
          orderJson.error ||
          (isHi ? 'ऑर्डर बनाने में त्रुटि आई।' : 'Failed to create payment order.')
      };
    }
  } catch {
    return {
      success: false,
      error: isHi
        ? 'पेमेंट सर्वर से संपर्क नहीं हो सका। कृपया इंटरनेट जांचें।'
        : 'Could not reach payment server. Please check your connection.'
    };
  }

  return new Promise((resolve) => {
    const RazorpayCtor = (
      window as unknown as {
        Razorpay: new (opts: Record<string, unknown>) => {
          open: () => void;
          on: (evt: string, cb: (err: unknown) => void) => void;
        };
      }
    ).Razorpay;

    const rzp = new RazorpayCtor({
      key: orderJson.keyId,
      amount: orderJson.amount,
      currency: orderJson.currency || 'INR',
      name: 'आस्था : पूजा जाप',
      description,
      order_id: orderJson.orderId,
      prefill: {
        name: prefill?.name || '',
        contact: prefill?.contact || '',
        email: prefill?.email || ''
      },
      theme: {
        color: '#EA580C'
      },
      modal: {
        ondismiss: () => {
          resolve({
            success: false,
            cancelled: true,
            error: isHi ? 'भुगतान रद्द किया गया।' : 'Payment cancelled.'
          });
        }
      },
      handler: async (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        try {
          const verifyRes = await fetch(`${BACKEND_BASE_URL}/api/razorpay/verify-payment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...response,
              productId
            })
          });
          const verifyJson = await verifyRes.json();
          if (!verifyRes.ok || !verifyJson.verified || !verifyJson.entitlementToken) {
            resolve({
              success: false,
              error:
                verifyJson.error ||
                (isHi ? 'भुगतान हस्ताक्षर सत्यापन असफल रहा।' : 'Payment signature verification failed.')
            });
            return;
          }

          saveVerifiedEntitlementToken(productId, verifyJson.entitlementToken);
          resolve({
            success: true,
            paymentId: response.razorpay_payment_id,
            orderId: response.razorpay_order_id,
            entitlementToken: verifyJson.entitlementToken
          });
        } catch {
          resolve({
            success: false,
            error: isHi
              ? 'भुगतान सत्यापन के दौरान नेटवर्क त्रुटि आई।'
              : 'Network error while verifying payment.'
          });
        }
      }
    });

    rzp.on('payment.failed', () => {
      resolve({
        success: false,
        error: isHi ? 'भुगतान असफल रहा। कृपया पुनः प्रयास करें।' : 'Payment failed. Please try again.'
      });
    });

    rzp.open();
  });
}
