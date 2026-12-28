/**
 * secureStorage.ts
 * Integrity-checked & obfuscated storage envelope for sensitive user profile data
 * and entitlement state in WebView localStorage, with seamless legacy migration.
 */

const ENVELOPE_PREFIX = 'aastha_sec_v1:';
const APP_SALT = 'AasthaPujaJaap::com.divyajaap.app::2026';

function fnv1aHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function xorEncode(plain: string, key: string): string {
  const bytes = new TextEncoder().encode(plain);
  const keyBytes = new TextEncoder().encode(key);
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    out[i] = bytes[i] ^ keyBytes[i % keyBytes.length];
  }
  let binary = '';
  for (let i = 0; i < out.length; i++) {
    binary += String.fromCharCode(out[i]);
  }
  return btoa(binary);
}

function xorDecode(encoded: string, key: string): string {
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  const keyBytes = new TextEncoder().encode(key);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i) ^ keyBytes[i % keyBytes.length];
  }
  return new TextDecoder().decode(bytes);
}

export function setSecureJson<T>(storageKey: string, value: T): void {
  try {
    const json = JSON.stringify(value);
    const sig = fnv1aHash(`${APP_SALT}:${storageKey}:${json}`);
    const payload = xorEncode(json, `${APP_SALT}:${storageKey}`);
    localStorage.setItem(storageKey, `${ENVELOPE_PREFIX}${sig}:${payload}`);
  } catch (e) {
    console.warn(`secureStorage write failed for ${storageKey}:`, e);
  }
}

export function getSecureJson<T>(storageKey: string, options?: { allowLegacyMigration?: boolean }): T | null {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;

    if (raw.startsWith(ENVELOPE_PREFIX)) {
      const rest = raw.slice(ENVELOPE_PREFIX.length);
      const colonIdx = rest.indexOf(':');
      if (colonIdx === -1) return null;
      const sig = rest.slice(0, colonIdx);
      const payload = rest.slice(colonIdx + 1);
      const json = xorDecode(payload, `${APP_SALT}:${storageKey}`);
      const expectedSig = fnv1aHash(`${APP_SALT}:${storageKey}:${json}`);
      if (sig !== expectedSig) {
        console.warn(`secureStorage integrity mismatch for ${storageKey}`);
        return null;
      }
      return JSON.parse(json) as T;
    }

    // Refuse untrusted plaintext JSON unless the caller explicitly opts in for non-entitlement legacy data
    if (!options?.allowLegacyMigration) {
      console.warn(`secureStorage rejected unsigned plaintext entry for ${storageKey}`);
      return null;
    }

    const parsed = JSON.parse(raw) as T;
    setSecureJson(storageKey, parsed);
    return parsed;
  } catch {
    return null;
  }
}
