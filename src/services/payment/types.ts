/**
 * src/services/payment/types.ts
 * Provider-independent payment, donation, and refund contracts for Aastha : Puja Jaap.
 * Supports Razorpay (India) and PayPal (International) in TEST or LIVE mode.
 */

export type PaymentEnvironment = 'TEST' | 'LIVE';
export type PaymentProviderId = 'razorpay' | 'paypal';
export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export type TransactionStatus =
  | 'pending'
  | 'succeeded'
  | 'failed'
  | 'cancelled'
  | 'expired'
  | 'unconfigured_blocked';

export type RefundStatus =
  | 'none'
  | 'requested'
  | 'under_review'
  | 'approved'
  | 'processing'
  | 'completed'
  | 'rejected';

export interface PaymentOrderRequest {
  productId: string;
  provider: PaymentProviderId;
  currency: CurrencyCode;
  description: string;
  userRef?: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  isHi?: boolean;
}

export interface PaymentOrderResult {
  status: TransactionStatus;
  provider: PaymentProviderId;
  environment: PaymentEnvironment;
  transactionId?: string;
  orderId?: string;
  providerPaymentId?: string;
  amountMinor?: number; // paise / cents
  currency: CurrencyCode;
  entitlementToken?: string;
  errorCode?: string;
  message: string;
}

export interface RefundRecord {
  refundId: string;
  transactionId: string;
  provider: PaymentProviderId;
  providerPaymentRef: string;
  originalAmountMinor: number;
  refundAmountMinor: number;
  currency: CurrencyCode;
  paymentStatus: TransactionStatus;
  refundStatus: RefundStatus;
  reason: string;
  requestedAt: string;
  adminReviewStatus: 'pending' | 'approved' | 'rejected';
  completedAt: string | null;
  auditTrail: Array<{
    at: string;
    actor: 'user' | 'admin' | 'webhook' | 'system';
    event: string;
  }>;
}

export interface InternationalDonationComplianceGate {
  eligible: boolean;
  beneficiaryType: 'unknown' | 'individual' | 'registered_trust' | 'ngo';
  fcraRequired: boolean;
  fcraVerified: boolean;
  paypalIndiaRulesVerified: boolean;
  blockedReason: string;
}

export interface PaymentProviderAdapter {
  readonly id: PaymentProviderId;
  isConfigured(): boolean;
  initiatePayment(request: PaymentOrderRequest): Promise<PaymentOrderResult>;
}
