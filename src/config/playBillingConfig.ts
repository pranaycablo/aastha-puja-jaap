/**
 * src/config/playBillingConfig.ts
 * =========================================================================
 * आस्था : पूजा जाप — CENTRALIZED SINGLE SOURCE OF TRUTH FOR GOOGLE PLAY BILLING
 * =========================================================================
 *
 * Play Store Channel Rule:
 * - Google Play Billing is the ONLY active payment system in `VITE_BUILD_CHANNEL=playstore`.
 * - Razorpay, PayPal, direct UPI QR codes, and external payment links remain DISABLED
 *   in Play Store builds.
 * - All product IDs below MUST be created identically in Google Play Console before
 *   switching internal testing to live Play Billing purchases.
 * - Dakshina SKUs are gated (`PLAY_DAKSHINA_POLICY_ENABLED = false`) pending owner
 *   confirmation of Google Play Payments policy eligibility (charitable donations
 *   must not be disguised as in-app digital goods).
 */

export type PlayProductKind = 'non_consumable' | 'consumable' | 'subscription';

export interface PlayBillingProduct {
  productId: string;
  playType: 'inapp' | 'subs';
  kind: PlayProductKind;
  category: 'pdf_report' | 'dakshina';
  referencePriceInr: number;
  titleHi: string;
  titleEn: string;
  descriptionHi: string;
  descriptionEn: string;
  entitlementKey: string;
  requiresServerVerification: boolean;
  policyEligibleForPlayBilling: boolean;
  policyNote: string;
}

/**
 * Policy gate for voluntary Dakshina SKUs inside Google Play Store builds.
 * Keep FALSE until owner confirms Play Console / Google Play Payments policy compliance.
 */
export const PLAY_DAKSHINA_POLICY_ENABLED = false;

export const PLAY_BILLING_PRODUCTS: Record<string, PlayBillingProduct> = {
  aastha_pdf_basic_19: {
    productId: 'aastha_pdf_basic_19',
    playType: 'inapp',
    kind: 'non_consumable',
    category: 'pdf_report',
    referencePriceInr: 19,
    titleHi: 'सारांश PDF / एकल रिपोर्ट अनलॉक',
    titleEn: 'Summary PDF / Single Report Unlock',
    descriptionHi: 'विस्तृत कुण्डली, हस्तरेखा या अंक ज्ञान सारांश PDF रिपोर्ट डाउनलोड',
    descriptionEn: 'Download summary Kundali, Palmistry, or Numerology PDF report',
    entitlementKey: 'entitlement_pdf_basic_19',
    requiresServerVerification: true,
    policyEligibleForPlayBilling: true,
    policyNote: 'Digital in-app deliverable (PDF export). Fully eligible for Google Play Billing.'
  },
  aastha_pdf_detailed_54: {
    productId: 'aastha_pdf_detailed_54',
    playType: 'inapp',
    kind: 'non_consumable',
    category: 'pdf_report',
    referencePriceInr: 54,
    titleHi: 'विस्तृत वैदिक रिपोर्ट PDF',
    titleEn: 'Detailed Vedic Report PDF',
    descriptionHi: 'विस्तृत कुण्डली, हस्तरेखा या अंक ज्योतिष विश्लेषण PDF रिपोर्ट',
    descriptionEn: 'Detailed Kundali, Palmistry, or Numerology analysis PDF report',
    entitlementKey: 'entitlement_pdf_detailed_54',
    requiresServerVerification: true,
    policyEligibleForPlayBilling: true,
    policyNote: 'Digital in-app deliverable (PDF export). Fully eligible for Google Play Billing.'
  },
  aastha_pdf_complete_94: {
    productId: 'aastha_pdf_complete_94',
    playType: 'inapp',
    kind: 'non_consumable',
    category: 'pdf_report',
    referencePriceInr: 94,
    titleHi: 'सम्पूर्ण महा-संहिता PDF रिपोर्ट',
    titleEn: 'Complete Maha-Samhita PDF Report',
    descriptionHi: 'सम्पूर्ण जीवन फलादेश, वास्तु एवं विस्तृत महा-संहिता PDF रिपोर्ट',
    descriptionEn: 'Complete life forecast, Vastu, and Maha-Samhita PDF report',
    entitlementKey: 'entitlement_pdf_complete_94',
    requiresServerVerification: true,
    policyEligibleForPlayBilling: true,
    policyNote: 'Digital in-app deliverable (PDF export). Fully eligible for Google Play Billing.'
  },
  aastha_dakshina_5: {
    productId: 'aastha_dakshina_5',
    playType: 'inapp',
    kind: 'consumable',
    category: 'dakshina',
    referencePriceInr: 5,
    titleHi: 'शुभ संकल्प दक्षिणा',
    titleEn: 'Shubh Sankalp Dakshina',
    descriptionHi: 'स्वैच्छिक सहयोग (Play नीति समीक्षाधीन)',
    descriptionEn: 'Voluntary support (pending Play policy review)',
    entitlementKey: 'dakshina_5',
    requiresServerVerification: true,
    policyEligibleForPlayBilling: false,
    policyNote: 'Hold disabled in Play Store build: donations require Play policy verification.'
  },
  aastha_dakshina_11: {
    productId: 'aastha_dakshina_11',
    playType: 'inapp',
    kind: 'consumable',
    category: 'dakshina',
    referencePriceInr: 11,
    titleHi: 'स्वैच्छिक सहयोग दक्षिणा',
    titleEn: 'Voluntary Support Dakshina',
    descriptionHi: 'स्वैच्छिक सहयोग (Play नीति समीक्षाधीन)',
    descriptionEn: 'Voluntary support (pending Play policy review)',
    entitlementKey: 'dakshina_11',
    requiresServerVerification: true,
    policyEligibleForPlayBilling: false,
    policyNote: 'Hold disabled in Play Store build: donations require Play policy verification.'
  },
  aastha_dakshina_21: {
    productId: 'aastha_dakshina_21',
    playType: 'inapp',
    kind: 'consumable',
    category: 'dakshina',
    referencePriceInr: 21,
    titleHi: 'ग्रंथ संरक्षण सहयोग',
    titleEn: 'Scripture Preservation Dakshina',
    descriptionHi: 'स्वैच्छिक सहयोग (Play नीति समीक्षाधीन)',
    descriptionEn: 'Voluntary support (pending Play policy review)',
    entitlementKey: 'dakshina_21',
    requiresServerVerification: true,
    policyEligibleForPlayBilling: false,
    policyNote: 'Hold disabled in Play Store build: donations require Play policy verification.'
  },
  aastha_dakshina_51: {
    productId: 'aastha_dakshina_51',
    playType: 'inapp',
    kind: 'consumable',
    category: 'dakshina',
    referencePriceInr: 51,
    titleHi: 'धर्मार्थ सेवा दक्षिणा',
    titleEn: 'Charitable Seva Dakshina',
    descriptionHi: 'स्वैच्छिक सहयोग (Play नीति समीक्षाधीन)',
    descriptionEn: 'Voluntary support (pending Play policy review)',
    entitlementKey: 'dakshina_51',
    requiresServerVerification: true,
    policyEligibleForPlayBilling: false,
    policyNote: 'Hold disabled in Play Store build: donations require Play policy verification.'
  },
  aastha_dakshina_111: {
    productId: 'aastha_dakshina_111',
    playType: 'inapp',
    kind: 'consumable',
    category: 'dakshina',
    referencePriceInr: 111,
    titleHi: 'विशेष धर्मार्थ सहयोग',
    titleEn: 'Patron Support Dakshina',
    descriptionHi: 'स्वैच्छिक सहयोग (Play नीति समीक्षाधीन)',
    descriptionEn: 'Voluntary support (pending Play policy review)',
    entitlementKey: 'dakshina_111',
    requiresServerVerification: true,
    policyEligibleForPlayBilling: false,
    policyNote: 'Hold disabled in Play Store build: donations require Play policy verification.'
  },
  aastha_dakshina_551: {
    productId: 'aastha_dakshina_551',
    playType: 'inapp',
    kind: 'consumable',
    category: 'dakshina',
    referencePriceInr: 551,
    titleHi: 'महा-सेवा सहयोग',
    titleEn: 'Grand Seva Dakshina',
    descriptionHi: 'स्वैच्छिक सहयोग (Play नीति समीक्षाधीन)',
    descriptionEn: 'Voluntary support (pending Play policy review)',
    entitlementKey: 'dakshina_551',
    requiresServerVerification: true,
    policyEligibleForPlayBilling: false,
    policyNote: 'Hold disabled in Play Store build: donations require Play policy verification.'
  },
  aastha_dakshina_1111: {
    productId: 'aastha_dakshina_1111',
    playType: 'inapp',
    kind: 'consumable',
    category: 'dakshina',
    referencePriceInr: 1111,
    titleHi: 'परम आस्था सहयोग',
    titleEn: 'Supreme Patron Dakshina',
    descriptionHi: 'स्वैच्छिक सहयोग (Play नीति समीक्षाधीन)',
    descriptionEn: 'Voluntary support (pending Play policy review)',
    entitlementKey: 'dakshina_1111',
    requiresServerVerification: true,
    policyEligibleForPlayBilling: false,
    policyNote: 'Hold disabled in Play Store build: donations require Play policy verification.'
  }
};

export function resolvePdfPlaySkuByPrice(priceInr: number): string {
  if (priceInr === 19) return PLAY_BILLING_PRODUCTS.aastha_pdf_basic_19.productId;
  if (priceInr === 54) return PLAY_BILLING_PRODUCTS.aastha_pdf_detailed_54.productId;
  if (priceInr !== 94) return '';
  return PLAY_BILLING_PRODUCTS.aastha_pdf_complete_94.productId;
}

export function getPlayBillingProduct(productId: string): PlayBillingProduct | undefined {
  return PLAY_BILLING_PRODUCTS[productId];
}

export function isPlayProductEnabled(productId: string): boolean {
  const product = PLAY_BILLING_PRODUCTS[productId];
  if (!product) return false;
  if (product.category === 'dakshina') {
    return PLAY_DAKSHINA_POLICY_ENABLED && product.policyEligibleForPlayBilling;
  }
  return product.policyEligibleForPlayBilling;
}

export function listActivePlayConsoleProductIds(): string[] {
  return Object.values(PLAY_BILLING_PRODUCTS)
    .filter((p) => p.policyEligibleForPlayBilling)
    .map((p) => p.productId);
}
