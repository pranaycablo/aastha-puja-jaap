/**
 * admobService.ts
 * Real Google AdMob SDK integration via @capacitor-community/admob
 * with Smart Revenue + UX Frequency Capping:
 * - Adaptive Banner positioned cleanly above BottomNavBar (zero overlap)
 * - Interstitials capped at max 1 per 90s and every 3rd chapter/transition
 * - Rewarded Video Ads for free PDFs/unlocks with graceful offline/web fallback
 */

import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  BannerAdOptions,
  BannerAdPosition,
  BannerAdSize,
  AdOptions,
  RewardAdOptions
} from '@capacitor-community/admob';
import { ADMOB_SETTINGS, getActiveAdUnit } from '../config/admobConfig';

const INTERSTITIAL_COOLDOWN_MS = 90_000; // 90 seconds minimum between interstitials

class AdMobService {
  private initialized = false;
  private bannerVisible = false;
  private lastInterstitialAt = 0;
  private actionCounter = 0;

  public async initialize(): Promise<void> {
    if (this.initialized || !Capacitor.isNativePlatform()) return;
    try {
      await AdMob.initialize({
        initializeForTesting: ADMOB_SETTINGS.isTestMode
      });
      this.initialized = true;
      await this.showBottomBanner();
    } catch (e) {
      console.warn('AdMob init skipped:', e);
    }
  }

  public async showBottomBanner(): Promise<void> {
    if (!Capacitor.isNativePlatform() || this.bannerVisible) return;
    try {
      if (localStorage.getItem('divya_jaap_ad_free_pass') === 'true') return;
    } catch {}

    try {
      const options: BannerAdOptions = {
        adId: getActiveAdUnit('banner'),
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 68, // Sits cleanly above the BottomNavBar
        isTesting: ADMOB_SETTINGS.isTestMode
      };
      await AdMob.showBanner(options);
      this.bannerVisible = true;
    } catch (e) {
      console.warn('AdMob banner err:', e);
    }
  }

  public async hideBottomBanner(): Promise<void> {
    if (!Capacitor.isNativePlatform() || !this.bannerVisible) return;
    try {
      await AdMob.hideBanner();
      this.bannerVisible = false;
    } catch {}
  }

  /**
   * Smart non-intrusive interstitial:
   * Fires only every 3rd eligible transition AND at least 90s after the last interstitial.
   */
  public async showInterstitialIfEligible(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    try {
      if (localStorage.getItem('divya_jaap_ad_free_pass') === 'true') return;
    } catch {}

    this.actionCounter += 1;
    const now = Date.now();
    if (this.actionCounter % 3 !== 0) return;
    if (now - this.lastInterstitialAt < INTERSTITIAL_COOLDOWN_MS) return;

    try {
      const options: AdOptions = {
        adId: getActiveAdUnit('interstitial'),
        isTesting: ADMOB_SETTINGS.isTestMode
      };
      await AdMob.prepareInterstitial(options);
      await AdMob.showInterstitial();
      this.lastInterstitialAt = Date.now();
    } catch (e) {
      console.warn('AdMob interstitial skipped:', e);
    }
  }

  /**
   * Shows a Rewarded Video Ad before unlocking free high-value features (e.g. PDFs).
   * Always invokes onComplete even if ad fails/offline so UX is never broken.
   */
  public async showRewardedAd(onComplete: () => void): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      onComplete();
      return;
    }
    try {
      if (localStorage.getItem('divya_jaap_ad_free_pass') === 'true') {
        onComplete();
        return;
      }
    } catch {}

    try {
      const options: RewardAdOptions = {
        adId: getActiveAdUnit('rewarded'),
        isTesting: ADMOB_SETTINGS.isTestMode
      };
      await AdMob.prepareRewardVideoAd(options);
      await AdMob.showRewardVideoAd();
      onComplete();
    } catch {
      onComplete();
    }
  }
}

export const admobService = new AdMobService();
