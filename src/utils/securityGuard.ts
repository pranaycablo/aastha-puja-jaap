/**
 * securityGuard.ts
 * Runtime Anti-Cloning, Signature Verification, and Anti-Reverse-Engineering Guard.
 */

import { Capacitor, registerPlugin } from '@capacitor/core';

interface SecurityGuardNativePlugin {
  verifyIntegrity(): Promise<{
    packageValid: boolean;
    signatureValid: boolean;
    isDebuggable: boolean;
    hookDetected: boolean;
    trusted: boolean;
  }>;
}

const SecurityGuardNative = registerPlugin<SecurityGuardNativePlugin>('SecurityGuard');

export interface IntegrityStatus {
  trusted: boolean;
  reason?: string;
}

const ALLOWED_WEB_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  'aastha-puja-jaap.vercel.app',
  'aastha-puja-jaap.pages.dev'
]);

export async function verifyAppIntegrity(): Promise<IntegrityStatus> {
  // 1. Native Android Package + Signing Certificate + Hook Check
  if (Capacitor.isNativePlatform()) {
    try {
      const res = await SecurityGuardNative.verifyIntegrity();
      if (!res.trusted) {
        return {
          trusted: false,
          reason: !res.packageValid
            ? 'Invalid package clone detected'
            : res.hookDetected
            ? 'Instrumentation hook detected'
            : 'Invalid APK signature'
        };
      }
      return { trusted: true };
    } catch {
      return { trusted: false, reason: 'Native integrity check failed' };
    }
  }

  // 2. Web Hostname Lock (prevents unauthorized domain mirroring)
  try {
    const host = window.location.hostname;
    if (host && !ALLOWED_WEB_HOSTS.has(host) && !host.endsWith('.local')) {
      return { trusted: false, reason: 'Unauthorized host mirror' };
    }
  } catch {}

  return { trusted: true };
}
