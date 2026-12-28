/**
 * src/utils/adBrain.ts
 * Centralized Ad Policy & Frequency Control Brain for Aastha : Puja Jaap.
 * Prioritizes spiritual sanctity, retention, zero accidental clicks, and test-safe operation.
 */

export type AdZoneId =
  | 'home_bottom'
  | 'granth_catalog'
  | 'scripture_reader_slot'
  | 'aaj_ka_din_bottom'
  | 'free_report_bottom'
  | 'rewarded_unlock'
  | 'active_jaap_counter'
  | 'audio_aarti_playback'
  | 'chalisa_reading_screen'
  | 'mandir_sanctum_darshan'
  | 'onboarding_profile_setup'
  | 'payment_checkout'
  | 'form_submission';

const STRICT_NO_AD_ZONES = new Set<AdZoneId>([
  'active_jaap_counter',
  'audio_aarti_playback',
  'chalisa_reading_screen',
  'mandir_sanctum_darshan',
  'onboarding_profile_setup',
  'payment_checkout',
  'form_submission'
]);

export interface AdBrainPolicyConfig {
  minInterstitialGapMs: number;
  maxInterstitialsPerSession: number;
  minNativeGapActions: number;
  minBannerGapMs: number;
}

export const DEFAULT_AD_BRAIN_POLICY: AdBrainPolicyConfig = {
  minInterstitialGapMs: 180_000, // 3 minutes minimum between interstitials/rewarded ads
  maxInterstitialsPerSession: 4,
  minNativeGapActions: 1,
  minBannerGapMs: 15_000
};

export interface AdBrainDecision {
  allowed: boolean;
  reason:
    | 'ok'
    | 'strict_no_ad_zone'
    | 'ad_free_pass'
    | 'session_cap_reached'
    | 'cooldown_active';
}

export class AdBrain {
  private lastInterstitialAt = 0;
  private interstitialsShown = 0;
  private lastBannerRequestAt = 0;

  constructor(private readonly policy: AdBrainPolicyConfig = DEFAULT_AD_BRAIN_POLICY) {}

  public isZoneBlocked(zone: AdZoneId): boolean {
    return STRICT_NO_AD_ZONES.has(zone);
  }

  public canShowInterstitial(
    zone: AdZoneId,
    opts?: { hasAdFreePass?: boolean; now?: number }
  ): AdBrainDecision {
    if (this.isZoneBlocked(zone)) return { allowed: false, reason: 'strict_no_ad_zone' };
    if (opts?.hasAdFreePass) return { allowed: false, reason: 'ad_free_pass' };
    if (this.interstitialsShown >= this.policy.maxInterstitialsPerSession) {
      return { allowed: false, reason: 'session_cap_reached' };
    }
    const now = opts?.now ?? Date.now();
    if (this.lastInterstitialAt > 0 && now - this.lastInterstitialAt < this.policy.minInterstitialGapMs) {
      return { allowed: false, reason: 'cooldown_active' };
    }
    return { allowed: true, reason: 'ok' };
  }

  public recordInterstitialShown(now: number = Date.now()): void {
    this.lastInterstitialAt = now;
    this.interstitialsShown += 1;
  }

  public canRequestBanner(
    zone: AdZoneId,
    opts?: { hasAdFreePass?: boolean; now?: number }
  ): AdBrainDecision {
    if (this.isZoneBlocked(zone)) return { allowed: false, reason: 'strict_no_ad_zone' };
    if (opts?.hasAdFreePass) return { allowed: false, reason: 'ad_free_pass' };
    const now = opts?.now ?? Date.now();
    if (this.lastBannerRequestAt > 0 && now - this.lastBannerRequestAt < this.policy.minBannerGapMs) {
      return { allowed: false, reason: 'cooldown_active' };
    }
    return { allowed: true, reason: 'ok' };
  }

  public recordBannerRequested(now: number = Date.now()): void {
    this.lastBannerRequestAt = now;
  }

  public resetSession(): void {
    this.lastInterstitialAt = 0;
    this.interstitialsShown = 0;
    this.lastBannerRequestAt = 0;
  }
}

export const adBrain = new AdBrain();
