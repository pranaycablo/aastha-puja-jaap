/**
 * src/services/payment/paymentHub.ts
 * Provider-independent payment hub defaulting strictly to TEST mode.
 * - Never embeds secret keys or webhook secrets in the APK/frontend.
 * - Never unlocks paid products or simulates a real successful payment without server verification.
 * - Explicitly gates international donations pending FCRA & legal entity verification.
 */

import {
  InternationalDonationComplianceGate,
  PaymentEnvironment,
  PaymentOrderRequest,
  PaymentOrderResult,
  PaymentProviderAdapter,
  PaymentProviderId
} from './types';
import {
  initiateRazorpayPayment,
  RazorpayProductId
} from '../../utils/razorpayService';
import { BACKEND_BASE_URL } from '../../config/backendConfig';

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};

// Explicit TEST default — LIVE mode requires explicit owner opt-in + verified backend secrets.
export const ACTIVE_PAYMENT_ENV: PaymentEnvironment =
  env.VITE_PAYMENT_ENV === 'LIVE' ? 'LIVE' : 'TEST';

export const BACKEND_PAYMENT_BASE_URL = BACKEND_BASE_URL;

/**
 * Legal & compliance gate for receiving foreign donations into India.
 * Foreign donation acceptance MUST remain blocked until beneficiary legal status & FCRA compliance are confirmed.
 */
export const INTERNATIONAL_DONATION_GATE: InternationalDonationComplianceGate = {
  eligible: false,
  beneficiaryType: 'unknown',
  fcraRequired: true,
  fcraVerified: false,
  paypalIndiaRulesVerified: false,
  blockedReason:
    'Beneficiary legal entity (individual vs registered trust/NGO) and Indian FCRA registration/prior-permission eligibility have not been verified by the owner.'
};

export const UPI_DONATION_DISCLAIMER_EN =
  'Donation confirmation is not automatically verified.';
export const UPI_DONATION_DISCLAIMER_HI =
  'दान की पुष्टि स्वतः सत्यापित नहीं होती है। (Donation confirmation is not automatically verified.)';

const razorpayAdapter: PaymentProviderAdapter = {
  id: 'razorpay',
  isConfigured(): boolean {
    return Boolean(env.VITE_BACKEND_URL);
  },
  async initiatePayment(request: PaymentOrderRequest): Promise<PaymentOrderResult> {
    if (request.currency !== 'INR') {
      return {
        status: 'failed',
        provider: 'razorpay',
        environment: ACTIVE_PAYMENT_ENV,
        currency: request.currency,
        errorCode: 'UNSUPPORTED_CURRENCY',
        message: 'Razorpay domestic flow supports INR only.'
      };
    }

    const rzpResult = await initiateRazorpayPayment({
      productId: request.productId as RazorpayProductId,
      description: request.description,
      prefill: request.prefill,
      isHi: request.isHi
    });

    if (rzpResult.cancelled) {
      return {
        status: 'cancelled',
        provider: 'razorpay',
        environment: ACTIVE_PAYMENT_ENV,
        currency: 'INR',
        message: request.isHi ? 'भुगतान रद्द किया गया।' : 'Payment was cancelled.'
      };
    }

    if (!rzpResult.success || !rzpResult.entitlementToken) {
      return {
        status: 'failed',
        provider: 'razorpay',
        environment: ACTIVE_PAYMENT_ENV,
        currency: 'INR',
        errorCode: 'PAYMENT_NOT_VERIFIED',
        message:
          rzpResult.error ||
          (request.isHi
            ? 'सर्वर द्वारा भुगतान सत्यापित नहीं हो सका।'
            : 'Payment could not be verified by the server.')
      };
    }

    return {
      status: 'succeeded',
      provider: 'razorpay',
      environment: ACTIVE_PAYMENT_ENV,
      transactionId: rzpResult.paymentId,
      orderId: rzpResult.orderId,
      providerPaymentId: rzpResult.paymentId,
      currency: 'INR',
      entitlementToken: rzpResult.entitlementToken,
      message: request.isHi ? 'भुगतान सत्यापित हुआ।' : 'Payment verified.'
    };
  }
};

const paypalAdapter: PaymentProviderAdapter = {
  id: 'paypal',
  isConfigured(): boolean {
    return Boolean(env.VITE_PAYPAL_CLIENT_ID && env.VITE_BACKEND_URL);
  },
  async initiatePayment(request: PaymentOrderRequest): Promise<PaymentOrderResult> {
    const gate = canAcceptInternationalDonations();
    if (!gate.allowed && request.productId.toLowerCase().includes('donation')) {
      return {
        status: 'unconfigured_blocked',
        provider: 'paypal',
        environment: ACTIVE_PAYMENT_ENV,
        currency: request.currency,
        errorCode: 'FCRA_COMPLIANCE_BLOCKED',
        message: gate.reason
      };
    }
    if (!this.isConfigured()) {
      return {
        status: 'unconfigured_blocked',
        provider: 'paypal',
        environment: ACTIVE_PAYMENT_ENV,
        currency: request.currency,
        errorCode: 'PAYPAL_SANDBOX_NOT_CONFIGURED',
        message: request.isHi
          ? 'PayPal Sandbox क्रेडेंशियल अभी कॉन्फ़िगर नहीं हैं — कोई भुगतान प्रोसेस नहीं किया गया।'
          : 'PayPal Sandbox credentials are not configured yet. No payment was processed.'
      };
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      try {
        const res = await fetch(`${BACKEND_PAYMENT_BASE_URL}/api/paypal/create-order`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            productId: request.productId,
            currency: request.currency,
            environment: ACTIVE_PAYMENT_ENV
          }),
          signal: controller.signal
        });
        if (!res.ok) {
          return {
            status: res.status === 503 ? 'unconfigured_blocked' : 'failed',
            provider: 'paypal',
            environment: ACTIVE_PAYMENT_ENV,
            currency: request.currency,
            errorCode: `PAYPAL_HTTP_${res.status}`,
            message: 'PayPal backend order creation is unavailable or not configured.'
          };
        }
        const data = (await res.json()) as { orderId?: string };
        return {
          status: 'pending',
          provider: 'paypal',
          environment: ACTIVE_PAYMENT_ENV,
          orderId: data.orderId,
          currency: request.currency,
          message: 'PayPal order created; awaiting buyer approval and server capture.'
        };
      } finally {
        clearTimeout(timer);
      }
    } catch {
      return {
        status: 'failed',
        provider: 'paypal',
        environment: ACTIVE_PAYMENT_ENV,
        currency: request.currency,
        errorCode: 'PAYPAL_NETWORK_ERROR',
        message: 'Could not reach PayPal backend service.'
      };
    }
  }
};

const PROVIDERS: Record<PaymentProviderId, PaymentProviderAdapter> = {
  razorpay: razorpayAdapter,
  paypal: paypalAdapter
};

export function getPaymentProvider(providerId: PaymentProviderId): PaymentProviderAdapter {
  return PROVIDERS[providerId];
}

export function canAcceptInternationalDonations(): {
  allowed: boolean;
  reason: string;
} {
  if (!INTERNATIONAL_DONATION_GATE.eligible || !INTERNATIONAL_DONATION_GATE.fcraVerified) {
    return {
      allowed: false,
      reason: INTERNATIONAL_DONATION_GATE.blockedReason
    };
  }
  return { allowed: true, reason: 'Eligible and verified.' };
}
