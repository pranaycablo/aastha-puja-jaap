/**
 * src/services/payment/playBillingService.ts
 * Google Play Billing adapter for Play Store channel (`VITE_BUILD_CHANNEL=playstore`).
 * - Single payment system for Play Store builds.
 * - Uses centralized catalog in `src/config/playBillingConfig.ts`.
 * - Never fakes a successful purchase.
 * - Fails closed when native Play Billing plugin is unavailable or product is policy-gated.
 */

import { BACKEND_BASE_URL } from '../../config/backendConfig';
import { Capacitor, registerPlugin } from '@capacitor/core';
import {
  getPlayBillingProduct,
  isPlayProductEnabled,
  type PlayBillingProduct
} from '../../config/playBillingConfig';

// Keep verified tokens in memory only. Always revalidate before reuse.
const restored = new Map<string, string>();

async function verifyOnServer(productId?: string, purchaseToken?: string): Promise<boolean> {
  if (!BACKEND_BASE_URL.startsWith('https://')) return false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 13000);
  try {
    const response = await fetch(BACKEND_BASE_URL + (productId ? '/api/verify-purchase' : '/api/config'), {
      method: productId ? 'POST' : 'GET', cache: 'no-store', redirect: 'error',
      signal: controller.signal,
      headers: productId ? { 'Content-Type': 'application/json' } : {},
      body: productId ? JSON.stringify({ productId, purchaseToken }) : undefined
    });
    if (!response.ok) return false;
    const result = await response.json();
    return result.ok === true && (productId
      ? result.valid === true && result.productId === productId
      : result.playVerificationConfigured === true && result.allowedPackage === 'com.aasthapujajaap.app');
  } catch { return false; }
  finally { clearTimeout(timer); }
}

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
    const existing = restored.get(productId);
    if (existing) {
      if (await verifyOnServer(productId, existing)) return { success: true, sku: productId, purchaseToken: existing };
      restored.delete(productId);
      return { success: false, errorCode: 'RESTORE_RECHECK_FAILED',
        error: isHi ? 'पुरानी खरीद की पुष्टि नहीं हुई। दोबारा भुगतान न करें।' : 'Restore recheck failed. Do not pay again.' };
    }
    if (!await verifyOnServer()) return {
      success: false, errorCode: 'VERIFIER_OFFLINE',
      error: isHi ? 'खरीद का सत्यापन उपलब्ध नहीं है। भुगतान शुरू नहीं हुआ।' : 'Verification unavailable. Checkout has not started.'
    };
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
      if (!await verifyOnServer(res.productId, res.purchaseToken)) return {
        success: false, errorCode: 'SERVER_NOT_VERIFIED',
        error: isHi ? 'खरीद की पुष्टि नहीं हुई। दोबारा भुगतान न करें। बाद में खरीद पुनर्स्थापित करें।' : 'Could not verify purchase. Do not pay again. Retry Restore Purchases later.'
      };
      restored.set(productId, res.purchaseToken);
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
    restored.clear();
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
    for (const item of list) {
      if (!await verifyOnServer(item.productId, item.purchaseToken)) {
        return { ok: false, purchases: [], error: 'Purchase verification unavailable or denied.' };
      }
    }
    for (const item of list) restored.set(item.productId, item.purchaseToken);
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
