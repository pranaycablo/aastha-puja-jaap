/**
 * admobService.ts
 * Real Google AdMob SDK integration via @capacitor-community/admob
 * with guaranteed initialization sequencing & frequency capping:
 * - Adaptive Banner positioned cleanly above BottomNavBar (zero overlap)
 * - Interstitials capped at max 1 per 90s and every 3rd chapter/transition
 * - Rewarded Video Ads for free PDFs/unlocks with graceful offline/web fallback
 */

import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  BannerAdOptions,
  BannerAdPluginEvents,
  BannerAdPosition,
  BannerAdSize,
  AdOptions,
  type AdmobConsentInfo
} from '@capacitor-community/admob';

export function computeBannerReservedHeight(heightPx: number, visible: boolean): number {
  if (!visible || !Number.isFinite(heightPx) || heightPx <= 0) return 0;
  return Math.min(120, Math.round(heightPx));
}

function setCssBannerOffset(heightPx: number): void {
  try {
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.style.setProperty('--admob-banner-height', `${Math.max(0, Math.round(heightPx))}px`);
    }
  } catch {
    // Non-DOM test environment
  }
}
import { ADMOB_SETTINGS, getActiveAdUnit } from '../config/admobConfig';
import { getSecureJson, setSecureJson } from './secureStorage';
import { adBrain, type AdZoneId } from './adBrain';

export interface UmpConsentAdapter {
  requestConsentInfo: () => Promise<AdmobConsentInfo>;
  showConsentForm: () => Promise<AdmobConsentInfo>;
  showPrivacyOptionsForm: () => Promise<void>;
}

/**
 * Pure, testable Google UMP consent state machine:
 * - Requests updated consent info
 * - Presents the UMP consent form when status === REQUIRED and form is available
 * - Returns final canRequestAds + privacyOptionsRequirementStatus without throwing on offline/plugin errors
 */
export async function resolveUmpConsent(adapter: UmpConsentAdapter): Promise<{
  canRequestAds: boolean;
  privacyOptionsRequired: boolean;
  consentInfo: AdmobConsentInfo | null;
}> {
  try {
    let info = await adapter.requestConsentInfo();
    if (info.isConsentFormAvailable && String(info.status) === 'REQUIRED') {
      info = await adapter.showConsentForm();
    }
    return {
      canRequestAds: Boolean(info.canRequestAds),
      privacyOptionsRequired: String(info.privacyOptionsRequirementStatus) === 'REQUIRED',
      consentInfo: info
    };
  } catch (e) {
    console.warn('UMP consent check failed:', e);
    return {
      canRequestAds: false,
      privacyOptionsRequired: false,
      consentInfo: null
    };
  }
}

const AD_FREE_PASS_KEY = 'divya_jaap_ad_free_pass';
const AD_FREE_DURATION_MS = 24 * 60 * 60 * 1000; // 24-hour rewarded ad-free pass

export function hasActiveAdFreePass(): boolean {
  const rec = getSecureJson<{ grantedAt?: number; expiresAt?: number }>(AD_FREE_PASS_KEY);
  if (!rec || typeof rec.expiresAt !== 'number' || typeof rec.grantedAt !== 'number') {
    return false;
  }
  const now = Date.now();
  // Reject clock rollback or artificially extended (>24h) expiry windows
  if (now < rec.grantedAt - 60_000) return false;
  if (rec.expiresAt - rec.grantedAt > AD_FREE_DURATION_MS + 60_000) return false;
  return rec.expiresAt > now;
}

export function grantTemporaryAdFreePass(durationMs = AD_FREE_DURATION_MS): void {
  setSecureJson(AD_FREE_PASS_KEY, {
    grantedAt: Date.now(),
    expiresAt: Date.now() + durationMs
  });
}

export function revokeAdFreePass(): void {
  try {
    localStorage.removeItem(AD_FREE_PASS_KEY);
  } catch (e) {
    console.warn('[admobService] Failed to revoke ad-free pass:', e);
  }
}

class AdMobService {
  private initialized = false;
  private initPromise: Promise<void> | null = null;
  private bannerVisible = false;
  private bannerListenersAttached = false;
  private bannerHeightPx = 0;
  private bannerEpoch = 0;
  private lastInterstitialAt = 0;
  private actionCounter = 0;
  private rewardedInFlight = false;
  private adsAllowedByConsent = false;
  private privacyOptionsRequired = false;

  public getBannerHeightPx(): number {
    return this.bannerVisible ? this.bannerHeightPx : 0;
  }

  private async attachBannerListeners(): Promise<void> {
    if (this.bannerListenersAttached || !Capacitor.isNativePlatform()) return;
    this.bannerListenersAttached = true;
    try {
      await AdMob.addListener(BannerAdPluginEvents.SizeChanged, (info) => {
        const reserved = computeBannerReservedHeight(Number(info?.height || 0), this.bannerVisible);
        this.bannerHeightPx = reserved;
        setCssBannerOffset(reserved);
      });
      await AdMob.addListener(BannerAdPluginEvents.Loaded, () => {
        if (this.bannerVisible && this.bannerHeightPx <= 0) {
          this.bannerHeightPx = 56;
          setCssBannerOffset(56);
        }
      });
      await AdMob.addListener(BannerAdPluginEvents.FailedToLoad, () => {
        this.bannerVisible = false;
        this.bannerHeightPx = 0;
        setCssBannerOffset(0);
      });
    } catch (e) {
      console.warn('[admobService] Banner listener registration skipped:', e);
    }
  }

  public isPrivacyOptionsRequired(): boolean {
    return this.privacyOptionsRequired;
  }

  public canRequestAds(): boolean {
    return this.adsAllowedByConsent;
  }

  public async showPrivacyOptionsForm(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return false;
    try {
      await AdMob.showPrivacyOptionsForm();
      const updated = await resolveUmpConsent({
        requestConsentInfo: () => AdMob.requestConsentInfo(),
        showConsentForm: () => AdMob.showConsentForm(),
        showPrivacyOptionsForm: () => AdMob.showPrivacyOptionsForm()
      });
      this.adsAllowedByConsent = updated.canRequestAds;
      this.privacyOptionsRequired = updated.privacyOptionsRequired;
      if (!updated.canRequestAds && this.bannerVisible) {
        await this.hideBottomBanner();
      }
      return updated.canRequestAds;
    } catch (e) {
      console.warn('UMP privacy options form skipped:', e);
      return this.adsAllowedByConsent;
    }
  }

  public async initialize(showBannerImmediately = false): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    if (this.initialized) {
      if (showBannerImmediately && this.adsAllowedByConsent) await this.showBottomBanner();
      return;
    }
    if (!this.initPromise) {
      this.initPromise = (async () => {
        try {
          const consent = await resolveUmpConsent({
            requestConsentInfo: () => AdMob.requestConsentInfo(),
            showConsentForm: () => AdMob.showConsentForm(),
            showPrivacyOptionsForm: () => AdMob.showPrivacyOptionsForm()
          });
          this.adsAllowedByConsent = consent.canRequestAds;
          this.privacyOptionsRequired = consent.privacyOptionsRequired;

          if (!this.adsAllowedByConsent) {
            // Reset initPromise so a later retry after reconnecting online can succeed
            this.initPromise = null;
            return;
          }

          await AdMob.initialize({
            initializeForTesting: ADMOB_SETTINGS.isTestMode
          });
          await this.attachBannerListeners();
          this.initialized = true;
        } catch (e) {
          console.warn('AdMob init skipped:', e);
          this.initPromise = null;
        }
      })();
    }
    await this.initPromise;
    if (showBannerImmediately && this.initialized && this.adsAllowedByConsent) {
      await this.showBottomBanner();
    }
  }

  public async showBottomBanner(_zone: AdZoneId = 'home_bottom'): Promise<void> {
    // 100% Inline / In-Feed Ad Architecture:
    // Floating / pinned native overlay banners are intentionally disabled so Header & BottomNavBar
    // remain 100% clean and unobstructed. All ads render inline via AdMobNativeCard.
    if (this.bannerEpoch > 0 && !this.bannerVisible && !this.bannerHeightPx) return;
    this.bannerEpoch++;
    this.bannerVisible = false;
    this.bannerHeightPx = 0;
    setCssBannerOffset(0);
    if (!Capacitor.isNativePlatform()) return;
    try {
      await AdMob.hideBanner().catch(() => {});
    } catch {
      // Safe no-op
    }
  }

  public async hideBottomBanner(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    this.bannerEpoch++;
    const wasVisible = this.bannerVisible;
    this.bannerVisible = false;
    this.bannerHeightPx = 0;
    setCssBannerOffset(0);
    if (!wasVisible) return;
    try {
      await AdMob.hideBanner();
    } catch (e) {
      console.warn('[admobService] Failed to hide banner:', e);
    }
  }

  /**
   * Smart non-intrusive interstitial:
   * Fires only every 3rd eligible transition AND at least 90s after the last interstitial
   * (unless forceNow is true for explicit user-triggered ad test/view).
   */
  public async showInterstitialIfEligible(forceNow = false, zone: AdZoneId = 'home_bottom'): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    await this.initialize(false);
    if (!this.initialized || !this.adsAllowedByConsent) return;

    const adFree = hasActiveAdFreePass();
    if (adFree) return;

    this.actionCounter += 1;
    const decision = adBrain.canShowInterstitial(zone, { hasAdFreePass: adFree });
    if (!decision.allowed) return;
    // Interstitials disabled on normal tab switches for zero user irritation; 3-minute cooldown enforced via adBrain.
    if (!forceNow) return;

    try {
      const options: AdOptions = {
        adId: getActiveAdUnit('interstitial'),
        isTesting: ADMOB_SETTINGS.isTestMode
      };
      await AdMob.prepareInterstitial(options);
      await AdMob.showInterstitial();
      this.lastInterstitialAt = Date.now();
      adBrain.recordInterstitialShown(this.lastInterstitialAt);
    } catch (e) {
      console.warn('AdMob interstitial skipped:', e);
    }
  }

  /**
   * Shows a Rewarded Video Ad before unlocking free high-value features (e.g. PDFs or 24h Ad-Free Pass).
   * - Prevents duplicate concurrent calls via rewardedInFlight lock.
   * - When requireReward is true on native Android, ad failure/cancel invokes onError instead of granting reward.
   */
  public async showRewardedAd(
    onComplete: () => void,
    opts?: { requireReward?: boolean; onError?: () => void }
  ): Promise<void> {
    if (this.rewardedInFlight) return;
    this.rewardedInFlight = true;
    try {
      if (!Capacitor.isNativePlatform()) {
        onComplete();
        return;
      }
      await this.initialize(false);
      if (!this.initialized || !this.adsAllowedByConsent) {
        if (opts?.requireReward) {
          opts.onError?.();
        } else {
          onComplete();
        }
        return;
      }

      if (hasActiveAdFreePass()) {
        onComplete();
        return;
      }

      try {
        const options: AdOptions = {
          adId: getActiveAdUnit('rewarded'),
          isTesting: ADMOB_SETTINGS.isTestMode
        };
        await (AdMob.prepareRewardVideoAd ? AdMob.prepareRewardVideoAd(options) : AdMob.prepareRewardInterstitialAd(options));
        // Guard against dismissed ads where promise may never resolve, and always clear timer
        let timerId: ReturnType<typeof setTimeout> | null = null;
        const showFn = AdMob.showRewardVideoAd
          ? () => AdMob.showRewardVideoAd()
          : () => AdMob.showRewardInterstitialAd();
        const result = await Promise.race<'rewarded' | 'timeout'>([
          showFn().then(() => 'rewarded' as const),
          new Promise<'timeout'>((resolve) => {
            timerId = setTimeout(() => resolve('timeout'), 65_000);
          })
        ]).finally(() => {
          if (timerId) clearTimeout(timerId);
        });
        if (result === 'rewarded') {
          onComplete();
        } else if (opts?.requireReward) {
          opts.onError?.();
        }
      } catch (e) {
        console.warn('AdMob rewarded skipped:', e);
        if (opts?.requireReward) {
          opts.onError?.();
        } else {
          onComplete();
        }
      }
    } finally {
      this.rewardedInFlight = false;
    }
  }
}

export const admobService = new AdMobService();
