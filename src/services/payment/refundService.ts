/**
 * src/services/payment/refundService.ts
 * Server-authoritative refund request client.
 * - NEVER initiates or marks a refund completed from frontend alone.
 * - Requires backend authorization, original transaction verification, and duplicate prevention.
 */

import { BACKEND_PAYMENT_BASE_URL } from './paymentHub';
import { RefundRecord } from './types';

export interface RefundRequestPayload {
  transactionId: string;
  providerPaymentRef: string;
  reason: string;
}

export interface RefundApiResponse {
  ok: boolean;
  status: 'requested' | 'rejected' | 'blocked_unconfigured' | 'duplicate' | 'error';
  message: string;
  record?: RefundRecord;
}

export const REFUND_POLICY_NOTICE_EN =
  'Refund requests are reviewed manually through the authorized support workflow. Final eligibility and timelines follow the policy approved by the app owner.';
export const REFUND_POLICY_NOTICE_HI =
  'रिफंड अनुरोध अधिकृत सपोर्ट प्रक्रिया के माध्यम से जाँचे जाते हैं। अंतिम पात्रता व समय-सीमा ऐप स्वामी द्वारा स्वीकृत नीति के अनुसार होगी।';

export async function submitRefundRequest(
  payload: RefundRequestPayload
): Promise<RefundApiResponse> {
  const txId = (payload.transactionId || '').trim();
  const reason = (payload.reason || '').trim();
  if (!txId || reason.length < 5) {
    return {
      ok: false,
      status: 'rejected',
      message: 'Valid transaction ID and refund reason (min 5 characters) are required.'
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(`${BACKEND_PAYMENT_BASE_URL}/api/refunds/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transactionId: txId,
        providerPaymentRef: (payload.providerPaymentRef || '').trim(),
        reason: reason.slice(0, 500)
      }),
      signal: controller.signal
    });

    if (res.status === 404 || res.status === 501 || res.status === 503) {
      return {
        ok: false,
        status: 'blocked_unconfigured',
        message: 'Backend refund endpoint is not yet deployed/configured with provider credentials.'
      };
    }

    if (res.status === 409) {
      return {
        ok: false,
        status: 'duplicate',
        message: 'A refund request already exists for this transaction.'
      };
    }

    if (!res.ok) {
      return {
        ok: false,
        status: 'error',
        message: `Refund request failed with HTTP ${res.status}.`
      };
    }

    const data = (await res.json()) as { record?: RefundRecord; message?: string };
    return {
      ok: true,
      status: 'requested',
      message: data.message || 'Refund request recorded for admin review.',
      record: data.record
    };
  } catch {
    return {
      ok: false,
      status: 'blocked_unconfigured',
      message: 'Unable to reach backend refund service. Refund was NOT processed.'
    };
  } finally {
    clearTimeout(timer);
  }
}
