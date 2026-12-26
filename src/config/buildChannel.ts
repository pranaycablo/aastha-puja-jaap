/**
 * src/config/buildChannel.ts
 * Single source of truth for distribution channel compliance.
 * - 'playstore': Google Play Store build (NO external APK sideloading, NO raw UPI QR for digital goods/dakshina; Play Billing only)
 * - 'direct': Direct APK / Web build (supports Razorpay / UPI QR)
 */

import { Capacitor } from '@capacitor/core';

export type BuildChannel = 'playstore' | 'direct';

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};

function detectDefaultBuildChannel(): BuildChannel {
  const explicit = String(env.VITE_BUILD_CHANNEL || '').trim().toLowerCase();
  if (explicit === 'playstore') return 'playstore';
  // Enforce Google Play Billing only on native Android even when VITE_BUILD_CHANNEL is unset
  try {
    if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android') {
      return 'playstore';
    }
  } catch {
    // Non-Capacitor Node/test environment
  }
  return 'direct';
}

export const BUILD_CHANNEL: BuildChannel = detectDefaultBuildChannel();

export function isPlayStoreChannel(channel: BuildChannel = BUILD_CHANNEL): boolean {
  return channel === 'playstore';
}

export function resolveDigitalPaymentMethod(
  channel: BuildChannel = BUILD_CHANNEL
): 'play_billing' | 'razorpay_upi' {
  return channel === 'playstore' ? 'play_billing' : 'razorpay_upi';
}

export function resolveUpdateUrl(
  manifest: { apkDownloadUrl?: string; playStoreUrl: string },
  channel: BuildChannel = BUILD_CHANNEL
): string {
  if (channel === 'playstore') {
    return manifest.playStoreUrl;
  }
  return manifest.apkDownloadUrl || manifest.playStoreUrl;
}
