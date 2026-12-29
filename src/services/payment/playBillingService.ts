/**
 * src/services/payment/playBillingService.ts
 * Google Play Billing adapter for Play Store channel (`VITE_BUILD_CHANNEL=playstore`).
 * - Single payment system for Play Store builds.
 * - Uses centralized catalog in `src/config/playBillingConfig.ts`.
 * - Never fakes a successful purchase.
 * - Fails closed when native Play Billing plugin is unavailable or product is policy-gated.
 */

import { Capacitor, registerPlugin } from '@capacitor/core';
import {
  getPlayBillingProduct,
  isPlayProductEnabled,
  type PlayBillingProduct
} from '../../config/playBillingConfig';

export interface PlayBillingPurchaseResult {
  success: boolean;
  cancelled?: boolean;
  pending?: boolean;
  sku?: string;
  purchaseToken?: string;
  errorCode?: string;
  error?: string;
}

export interface PlayProductPriceInfo {
  productId: string;
  formattedPrice: string;
  currencyCode?: string;
  priceAmountMicros?: number;
}

interface NativePlayBillingPlugin {
  purchaseInApp(options: { productId: string; type: 'inapp' | 'subs' }): Promise<{
    purchased?: boolean;
    cancelled?: boolean;
    pending?: boolean;
    purchaseToken?: string;
    productId?: string;
    error?: string;
  }>;
  queryProductDetails?(options: { productIds: string[]; type: 'inapp' | 'subs' }): Promise<{
    products?: PlayProductPriceInfo[];
  }>;
  queryPurchases?(options: { type: 'inapp' | 'subs' }): Promise<{
    ok?: boolean;
    error?: string;
    purchases?: Array<{
      productId: string;
      purchaseToken: string;
      purchaseState?: number;
      isAcknowledged?: boolean;
    }>;
  }>;
}

const NativePlayBilling = registerPlugin<NativePlayBillingPlugin>('PlayBilling');

function getNativePlayBillingPlugin(): NativePlayBillingPlugin | null {
  return Capacitor.isNativePlatform() ? NativePlayBilling : null;
}

export function getAuthorizedPlayProduct(productId: string): PlayBillingProduct | null {
  const product = getPlayBillingProduct(productId);
  if (!product) return null;
  if (!isPlayProductEnabled(productId)) return null;
  return product;
}

export async function initiatePlayBillingPurchase(
  productId: string,
  isHi = true
): Promise<PlayBillingPurchaseResult> {
  const catalogProduct = getPlayBillingProduct(productId);
  if (!catalogProduct) {
    return {
      success: false,
      errorCode: 'UNKNOWN_PRODUCT_ID',
      error: isHi
        ? 'अमान्य उत्पाद आईडी — कोई भुगतान नहीं काटा गया।'
        : 'Unknown product ID — no charge was made.'
    };
  }

  if (!isPlayProductEnabled(productId)) {
    return {
      success: false,
      errorCode: 'POLICY_GATED_DISABLED',
      error: isHi
        ? 'स्वैच्छिक दक्षिणा Google Play नीति समीक्षा के कारण अभी इस संस्करण में निष्क्रिय है। कोई शुल्क नहीं लिया गया।'
        : 'Voluntary Dakshina is currently disabled in this Play Store build pending Google Play policy review. No charge was made.'
    };
  }

  if (!Capacitor.isNativePlatform()) {
    return {
      success: false,
      errorCode: 'NOT_ANDROID_NATIVE',
      error: isHi
        ? 'Google Play Billing केवल Android ऐप (Play Store संस्करण) में उपलब्ध है।'
        : 'Google Play Billing is available only inside the Play Store Android app.'
    };
  }

  const plugin = getNativePlayBillingPlugin();
  if (!plugin) {
    return {
      success: false,
      errorCode: 'PLUGIN_UNAVAILABLE',
      error: isHi
        ? 'Google Play Billing अभी कॉन्फ़िगर नहीं है — कोई भुगतान नहीं काटा गया।'
        : 'Google Play Billing is not configured yet — no charge was made.'
    };
  }

  try {
    const res = await plugin.purchaseInApp({
      productId: catalogProduct.productId,
      type: catalogProduct.playType
    });
    if (res?.cancelled) {
      return { success: false, cancelled: true, errorCode: 'USER_CANCELED' };
    }
    if (res?.pending) {
      return {
        success: false,
        pending: true,
        errorCode: 'PURCHASE_PENDING',
        error: isHi
          ? 'Google Play पर भुगतान लंबित है। पुष्टि होने तक दोबारा भुगतान न करें।'
          : 'Payment is pending confirmation on Google Play.'
      };
    }
    if (res?.purchased === true && res.productId === catalogProduct.productId && res.purchaseToken?.trim()) {
      return {
        success: true,
        sku: catalogProduct.productId,
        purchaseToken: res.purchaseToken
      };
    }
    return {
      success: false,
      errorCode: 'PURCHASE_NOT_VERIFIED',
      error:
        res?.error ||
        (isHi
          ? 'Google Play द्वारा भुगतान सत्यापित नहीं हुआ।'
          : 'Purchase could not be verified by Google Play.')
    };
  } catch (err) {
    return {
      success: false,
      errorCode: 'PLAY_BILLING_EXCEPTION',
      error:
        err instanceof Error
          ? err.message
          : isHi
            ? 'Google Play Billing त्रुटि।'
            : 'Google Play Billing error.'
    };
  }
}

export async function queryPlayLocalizedPrices(
  productIds: string[]
): Promise<Record<string, PlayProductPriceInfo>> {
  const map: Record<string, PlayProductPriceInfo> = {};
  const plugin = getNativePlayBillingPlugin();
  if (!plugin || !plugin.queryProductDetails || productIds.length === 0) {
    return map;
  }
  try {
    const res = await plugin.queryProductDetails({ productIds, type: 'inapp' });
    for (const p of res?.products || []) {
      if (p.productId && p.formattedPrice) {
        map[p.productId] = p;
      }
    }
  } catch {
    // Keep empty map; callers fall back cleanly without faking Play prices
  }
  return map;
}

export interface RestorePurchasesResult {
  ok: boolean;
  purchases: Array<{ productId: string; purchaseToken: string; isAcknowledged?: boolean }>;
  errorCode?: string;
  error?: string;
}

export async function restorePlayPurchases(): Promise<RestorePurchasesResult> {
  if (!Capacitor.isNativePlatform()) {
    return {
      ok: false,
      purchases: [],
      errorCode: 'NOT_ANDROID_NATIVE',
      error: 'Google Play purchase restore is available only inside the Android app.'
    };
  }
  const plugin = getNativePlayBillingPlugin();
  if (!plugin || !plugin.queryPurchases) {
    return {
      ok: false,
      purchases: [],
      errorCode: 'PLUGIN_METHOD_UNAVAILABLE',
      error: 'Google Play Billing restore method is unavailable on this build.'
    };
  }
  try {
    const res = await plugin.queryPurchases({ type: 'inapp' });
    if (res?.ok !== true || !Array.isArray(res.purchases)) {
      return {
        ok: false,
        purchases: [],
        errorCode: 'QUERY_FAILED',
        error: res.error || 'Could not query Google Play purchases.'
      };
    }
    const list = (res?.purchases || [])
      .filter((p) => p.purchaseState === 1 && Boolean(p.purchaseToken?.trim()) &&
        getAuthorizedPlayProduct(p.productId)?.kind === 'non_consumable')
      .map((p) => ({
        productId: p.productId,
        purchaseToken: p.purchaseToken,
        isAcknowledged: Boolean(p.isAcknowledged)
      }));
    return { ok: true, purchases: list };
  } catch (err) {
    return {
      ok: false,
      purchases: [],
      errorCode: 'RESTORE_EXCEPTION',
      error: err instanceof Error ? err.message : 'Google Play Billing restore error.'
    };
  }
}
