/**
 * liveTranslator.ts
 * On-demand + batched translation utility with localStorage caching.
 * Translates Hindi/Sanskrit UI text into ANY of the user's chosen AppLanguageId
 * (including mr, ne, mai, kok, sa, gu, bn, as, te, ta, pa, kn, ml, or)
 * with instant offline fallback to indicScriptEngine transliteration.
 */

import { AppLanguageId } from '../types';
import { localizeText } from './indicScriptEngine';
import { isIndependentTranslatorConfigured, translatePageOnDemand } from './aasthaTranslationClient';

const CACHE_PREFIX = 'aastha_tr_v3_';
const MAX_CACHE_ENTRIES = 600;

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
  sa: 'sa',
  mr: 'mr',
  gu: 'gu',
  bn: 'bn',
  as: 'as',
  ne: 'ne',
  mai: 'mai',
  kok: 'gom',
  te: 'te',
  ta: 'ta',
  pa: 'pa',
  kn: 'kn',
  ml: 'ml',
  or: 'or'
};

const inFlightRequests = new Map<string, Promise<string>>();
const memoryCache = new Map<string, string>();
const MAX_MEM_ENTRIES = 800;

export function getCachedTranslation(text: string, targetLang: AppLanguageId, sourceLang?: string): string | null {
  if (!text) return text;
  if (targetLang === 'hi' && (!sourceLang || sourceLang === 'hi')) return text;
  const srcTag = sourceLang || 'auto';
  const hash = simpleHash(text);
  const key = `${CACHE_PREFIX}${srcTag}_${targetLang}_${hash}`;
  const memHit = memoryCache.get(key + ':' + text);
  if (memHit !== undefined) return memHit;
  try {
    const raw = localStorage.getItem(key);
    const stored = raw ? JSON.parse(raw) : null;
    const val = stored?.original === text && typeof stored.value === 'string' ? stored.value : null;
    if (val !== null) {
      if (memoryCache.size >= MAX_MEM_ENTRIES) {
        const firstKey = memoryCache.keys().next().value;
        if (firstKey) memoryCache.delete(firstKey);
      }
      memoryCache.set(key + ':' + text, val);
    }
    return val;
  } catch {
    return null;
  }
}

function saveTranslationCache(text: string, targetLang: AppLanguageId, translated: string, sourceLang?: string): void {
  const srcTag = sourceLang || 'auto';
  const key = `${CACHE_PREFIX}${srcTag}_${targetLang}_${simpleHash(text)}`;
  if (memoryCache.size >= MAX_MEM_ENTRIES) {
    const firstKey = memoryCache.keys().next().value;
    if (firstKey) memoryCache.delete(firstKey);
  }
  memoryCache.set(key + ':' + text, translated);
  try {
    // Keep cache strictly bounded so localStorage never fills up
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(CACHE_PREFIX)) keys.push(k);
    }
    if (keys.length >= MAX_CACHE_ENTRIES) {
      const toEvict = keys.slice(0, keys.length - MAX_CACHE_ENTRIES + 25);
      toEvict.forEach((k) => localStorage.removeItem(k));
    }
    localStorage.setItem(key, JSON.stringify({original:text, value:translated}));
  } catch {
    // Ignore storage quota errors
  }
}

async function fetchSingleTranslation(
  text: string,
  tl: string,
  signal?: AbortSignal,
  sourceLang: string = 'auto'
): Promise<string | null> {
  const sl = sourceLang || 'auto';
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
    sl
  )}&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(text)}`;
  const delays = [0, 600];
  for (let attempt = 0; attempt < delays.length; attempt++) {
    if (signal?.aborted) return null;
    if (delays[attempt] > 0) {
      await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
      if (signal?.aborted) return null;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const onParentAbort = () => controller.abort();
    signal?.addEventListener('abort', onParentAbort);
    try {
      const res = await fetch(url, { signal: controller.signal }).catch(() => null);
      if (res && res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && Array.isArray(data[0])) {
          const translated = data[0]
            .map((seg: unknown) => (Array.isArray(seg) ? String(seg[0] || '') : ''))
            .join('')
            .trim();
          if (translated) return translated;
        }
        return null;
      }
      if (res && (res.status === 429 || res.status === 503) && attempt === 0) {
        continue;
      }
      return null;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onParentAbort);
    }
  }
  return null;
}

export async function translateTextOnDemand(
  text: string,
  targetLang: AppLanguageId,
  signal?: AbortSignal,
  sourceLang: string = 'auto'
): Promise<string> {
  if (!text || !text.trim()) return '';
  if (targetLang === 'hi' && sourceLang === 'hi') return text;

  const cached = getCachedTranslation(text, targetLang, sourceLang);
  if (cached) return cached;

  const tl = TARGET_LANG_CODE[targetLang];
  if (!tl) {
    return localizeText(text, undefined, targetLang, targetLang === 'en' ? 'en' : 'hi');
  }

  const dedupeKey = `${sourceLang}->${targetLang}::${text}`;
  const existing = inFlightRequests.get(dedupeKey);
  if (existing) return existing;

  const promise = (async () => {
    try {
      // Priority 1: Aastha Independent On-Demand Translation Service (when configured)
      if (isIndependentTranslatorConfigured() && text.length <= 2000) {
        const res = await translatePageOnDemand({
          bookId: 'ui_or_verse',
          chapterId: 'live',
          sourceLanguage: sourceLang === 'auto' ? 'sa' : (sourceLang as AppLanguageId),
          targetLanguage: targetLang,
          verses: [{ verseId: `v_${simpleHash(text)}`, sourceText: text }]
        });
        const first = res?.[0];
        if (first && first.translatedMeaning && first.verificationStatus !== 'TRANSLATION_PENDING') {
          saveTranslationCache(text, targetLang, first.translatedMeaning, sourceLang);
          return first.translatedMeaning;
        }
      }
      // Do not tie shared deduped request to a single caller's AbortSignal
      if (text.length <= 1200) {
        const translated = await fetchSingleTranslation(text, tl, undefined, sourceLang);
        if (translated) {
          saveTranslationCache(text, targetLang, translated, sourceLang);
          return translated;
        }
      } else {
        const parts = text.split('\n');
        const out: string[] = [];
        let buffer = '';
        let anyChunkFailed = false;
        for (const p of parts) {
          if ((buffer + '\n' + p).length > 1000 && buffer) {
            const tr = await fetchSingleTranslation(buffer, tl, undefined, sourceLang);
            if (!tr) anyChunkFailed = true;
            out.push(tr || buffer);
            buffer = p;
          } else {
            buffer = buffer ? `${buffer}\n${p}` : p;
          }
        }
        if (buffer) {
          const tr = await fetchSingleTranslation(buffer, tl, undefined, sourceLang);
          if (!tr) anyChunkFailed = true;
          out.push(tr || buffer);
        }
        const merged = out.join('\n').trim();
        if (merged && merged !== text && !anyChunkFailed) {
          saveTranslationCache(text, targetLang, merged, sourceLang);
          return merged;
        }
      }
    } finally {
      inFlightRequests.delete(dedupeKey);
    }
    return localizeText(text, undefined, targetLang, targetLang === 'en' ? 'en' : 'hi');
  })();

  inFlightRequests.set(dedupeKey, promise);
  return promise;
}

/**
 * Translates a batch of unique short UI strings with a single joined request per chunk.
 * Falls back cleanly to per-item translation if the line count mismatches.
 */
export async function translateBatchOnDemand(
  texts: string[],
  targetLang: AppLanguageId,
  signal?: AbortSignal,
  sourceLang: string = 'auto'
): Promise<Map<string, string>> {
  const results = new Map<string, string>();
  if ((targetLang === 'hi' && sourceLang === 'hi') || texts.length === 0) return results;

  const uncached: string[] = [];
  for (const t of texts) {
    const trimmed = t.trim();
    if (!trimmed) continue;
    const cached = getCachedTranslation(trimmed, targetLang, sourceLang);
    if (cached) {
      results.set(trimmed, cached);
    } else if (!uncached.includes(trimmed)) {
      uncached.push(trimmed);
    }
  }

  const tl = TARGET_LANG_CODE[targetLang];
  if (!tl || uncached.length === 0 || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return results;
  }

  const SEP = '\n|||\n';
  const chunks: string[][] = [];
  let current: string[] = [];
  let currentLen = 0;

  for (const item of uncached) {
    if (item.includes('\n')) {
      chunks.push([item]);
      continue;
    }
    if (currentLen + item.length + SEP.length > 900 && current.length > 0) {
      chunks.push(current);
      current = [];
      currentLen = 0;
    }
    current.push(item);
    currentLen += item.length + SEP.length;
  }
  if (current.length > 0) chunks.push(current);

  for (const chunk of chunks) {
    if (signal?.aborted) break;
    if (chunk.length === 1) {
      const tr = await translateTextOnDemand(chunk[0], targetLang, signal, sourceLang);
      results.set(chunk[0], tr);
      continue;
    }
    const joined = chunk.join(SEP);
    const rawTranslated = await fetchSingleTranslation(joined, tl, signal, sourceLang);
    if (rawTranslated) {
      const split = rawTranslated.split(/\s*\|\|\|\s*/);
      if (split.length === chunk.length) {
        chunk.forEach((orig, idx) => {
          const val = (split[idx] || orig).trim();
          saveTranslationCache(orig, targetLang, val, sourceLang);
          results.set(orig, val);
        });
        continue;
      }
    }
    // Safe fallback if separator count changed
    const settled = await Promise.allSettled(
      chunk.map((item) => translateTextOnDemand(item, targetLang, signal, sourceLang))
    );
    settled.forEach((r, idx) => {
      if (r.status === 'fulfilled') results.set(chunk[idx], r.value);
    });
  }

  return results;
}
