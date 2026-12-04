/**
 * liveTranslator.ts
 * On-demand translation utility with localStorage caching.
 * Translates Sanskrit/Hindi text into the user's chosen AppLanguageId
 * when online, with zero-latency fallback to indicScriptEngine transliteration offline.
 */

import { AppLanguageId } from '../types';
import { localizeText } from './indicScriptEngine';

const CACHE_PREFIX = 'aastha_tr_v1_';

function simpleHash(str: string): string {
  let h = 5381;
  for (let i = 0; i < str.length; i++) {
    h = (h * 33) ^ str.charCodeAt(i);
  }
  return (h >>> 0).toString(36);
}

const TARGET_LANG_CODE: Partial<Record<AppLanguageId, string>> = {
  en: 'en',
  hi: 'hi',
  mr: 'mr',
  gu: 'gu',
  bn: 'bn',
  as: 'as',
  ne: 'ne',
  te: 'te',
  ta: 'ta',
  pa: 'pa',
  kn: 'kn',
  ml: 'ml',
  or: 'or'
};

export function getCachedTranslation(text: string, targetLang: AppLanguageId): string | null {
  if (!text || targetLang === 'hi' || targetLang === 'sa') return text;
  try {
    const key = `${CACHE_PREFIX}${targetLang}_${simpleHash(text)}`;
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function saveTranslationCache(text: string, targetLang: AppLanguageId, translated: string): void {
  try {
    const key = `${CACHE_PREFIX}${targetLang}_${simpleHash(text)}`;
    localStorage.setItem(key, translated);
  } catch {
    // Ignore storage quota errors
  }
}

export async function translateTextOnDemand(
  text: string,
  targetLang: AppLanguageId
): Promise<string> {
  if (!text || !text.trim()) return '';
  if (targetLang === 'hi' || targetLang === 'sa' || targetLang === 'mai' || targetLang === 'kok') {
    return text;
  }

  const cached = getCachedTranslation(text, targetLang);
  if (cached) return cached;

  const tl = TARGET_LANG_CODE[targetLang];
  if (!tl) {
    return localizeText(text, undefined, targetLang, targetLang === 'en' ? 'en' : 'hi');
  }

  try {
    const snippet = text.slice(0, 1200);
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(
      tl
    )}&dt=t&q=${encodeURIComponent(snippet)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal }).catch(() => null);
    clearTimeout(timer);

    if (res && res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const translated = data[0]
          .map((seg: any) => (Array.isArray(seg) ? seg[0] : ''))
          .join('')
          .trim();
        if (translated) {
          saveTranslationCache(text, targetLang, translated);
          return translated;
        }
      }
    }
  } catch {
    // Offline or rate-limited fallback below
  }

  return localizeText(text, undefined, targetLang, targetLang === 'en' ? 'en' : 'hi');
}
