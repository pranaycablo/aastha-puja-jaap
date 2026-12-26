import { AppLanguageId } from '../types';
import { BACKEND_BASE_URL } from '../config/backendConfig';

export type VerificationStatus =
  | 'SOURCE_VERIFIED'
  | 'HUMAN_REVIEWED'
  | 'MACHINE_TRANSLATED_UNVERIFIED'
  | 'TRANSLATION_PENDING'
  | 'TRANSLATION_FAILED';

export interface PageVerseInput {
  verseId: string;
  sourceText: string;
  verifiedTranslation?: string;
  verifiedStatus?: 'SOURCE_VERIFIED' | 'HUMAN_REVIEWED';
  verifiedSource?: string;
}

export interface PageVerseTranslation {
  verseRef: string;
  originalText: string;
  translatedMeaning: string;
  sourceContentHash: string;
  targetLanguage: AppLanguageId;
  provider: string;
  modelVersion: string;
  verificationStatus: VerificationStatus;
  cacheHit: boolean;
  deduped?: boolean;
}

const CONFIGURED_TRANSLATOR_URL = (
  (typeof import.meta !== 'undefined' &&
    (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_AASTHA_TRANSLATOR_URL) ||
  ''
).replace(/\/$/, '');

// Falls back automatically to the live zero-cost Cloudflare Worker `/api/translate` contract.
const TRANSLATOR_BASE_URL = CONFIGURED_TRANSLATOR_URL || BACKEND_BASE_URL.replace(/\/$/, '');

const IN_FLIGHT_PAGE_REQUESTS = new Map<string, Promise<PageVerseTranslation[] | null>>();
const MEMORY_PAGE_CACHE = new Map<string, PageVerseTranslation[]>();

function isCloudflareWorkerBase(baseUrl: string): boolean {
  return !CONFIGURED_TRANSLATOR_URL || baseUrl.includes('.workers.dev');
}

function simpleHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function isIndependentTranslatorConfigured(): boolean {
  return Boolean(TRANSLATOR_BASE_URL);
}

export function getActiveTranslatorContract(): 'worker_api_translate' | 'independent_v1_page' {
  return isCloudflareWorkerBase(TRANSLATOR_BASE_URL) ? 'worker_api_translate' : 'independent_v1_page';
}

async function translateViaWorkerContract(params: {
  bookId: string;
  chapterId: string;
  sourceLanguage: AppLanguageId;
  targetLanguage: AppLanguageId;
  verses: PageVerseInput[];
  signal?: AbortSignal;
}): Promise<PageVerseTranslation[] | null> {
  const results: PageVerseTranslation[] = [];
  for (const verse of params.verses) {
    const hash = simpleHash(`${params.sourceLanguage}:${params.targetLanguage}:${verse.sourceText}`);
    if (verse.verifiedTranslation) {
      results.push({
        verseRef: `${params.bookId}:${params.chapterId}:${verse.verseId}`,
        originalText: verse.sourceText,
        translatedMeaning: verse.verifiedTranslation,
        sourceContentHash: hash,
        targetLanguage: params.targetLanguage,
        provider: verse.verifiedSource || 'verified_corpus',
        modelVersion: 'verified',
        verificationStatus: verse.verifiedStatus || 'SOURCE_VERIFIED',
        cacheHit: true
      });
      continue;
    }

    try {
      const res = await fetch(`${TRANSLATOR_BASE_URL}/api/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: verse.sourceText,
          sourceLang: params.sourceLanguage,
          targetLang: params.targetLanguage
        }),
        signal: params.signal || AbortSignal.timeout(12000)
      });
      if (!res.ok) {
        results.push({
          verseRef: `${params.bookId}:${params.chapterId}:${verse.verseId}`,
          originalText: verse.sourceText,
          translatedMeaning: '',
          sourceContentHash: hash,
          targetLanguage: params.targetLanguage,
          provider: 'cloudflare_worker',
          modelVersion: 'unavailable',
          verificationStatus: 'TRANSLATION_PENDING',
          cacheHit: false
        });
        continue;
      }
      const data = await res.json();
      if (!data?.ok || !data?.translatedText) {
        results.push({
          verseRef: `${params.bookId}:${params.chapterId}:${verse.verseId}`,
          originalText: verse.sourceText,
          translatedMeaning: '',
          sourceContentHash: hash,
          targetLanguage: params.targetLanguage,
          provider: String(data?.provider || 'cloudflare_worker'),
          modelVersion: 'worker_api_translate',
          verificationStatus: 'TRANSLATION_PENDING',
          cacheHit: false
        });
        continue;
      }
      results.push({
        verseRef: `${params.bookId}:${params.chapterId}:${verse.verseId}`,
        originalText: verse.sourceText,
        translatedMeaning: String(data.translatedText),
        sourceContentHash: hash,
        targetLanguage: params.targetLanguage,
        provider: String(data.provider || 'cloudflare_worker'),
        modelVersion: 'worker_api_translate',
        verificationStatus: (data.verificationStatus as VerificationStatus) || 'MACHINE_TRANSLATED_UNVERIFIED',
        cacheHit: Boolean(data.cacheHit)
      });
    } catch {
      results.push({
        verseRef: `${params.bookId}:${params.chapterId}:${verse.verseId}`,
        originalText: verse.sourceText,
        translatedMeaning: '',
        sourceContentHash: hash,
        targetLanguage: params.targetLanguage,
        provider: 'cloudflare_worker',
        modelVersion: 'network_error',
        verificationStatus: 'TRANSLATION_FAILED',
        cacheHit: false
      });
    }
  }
  return results;
}

export async function translatePageOnDemand(params: {
  bookId: string;
  chapterId: string;
  sourceLanguage?: AppLanguageId;
  targetLanguage: AppLanguageId;
  verses: PageVerseInput[];
  signal?: AbortSignal;
}): Promise<PageVerseTranslation[] | null> {
  if (!TRANSLATOR_BASE_URL || params.verses.length === 0) return null;

  const sourceLanguage = params.sourceLanguage || 'sa';
  const requestKey = `${params.bookId}:${params.chapterId}:${sourceLanguage}:${params.targetLanguage}:${params.verses
    .map((v) => v.verseId)
    .join(',')}`;

  const memHit = MEMORY_PAGE_CACHE.get(requestKey);
  if (memHit) {
    return memHit.map((item) => ({ ...item, cacheHit: true }));
  }

  const inFlight = IN_FLIGHT_PAGE_REQUESTS.get(requestKey);
  if (inFlight) return inFlight;

  const promise = (async () => {
    try {
      // Directly use the Cloudflare Worker `/api/translate` contract when no dedicated v1 server is configured.
      if (isCloudflareWorkerBase(TRANSLATOR_BASE_URL)) {
        const adapted = await translateViaWorkerContract({
          ...params,
          sourceLanguage
        });
        if (adapted && adapted.some((r) => Boolean(r.translatedMeaning))) {
          MEMORY_PAGE_CACHE.set(requestKey, adapted);
        }
        return adapted;
      }

      const res = await fetch(`${TRANSLATOR_BASE_URL}/v1/translate/page`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookId: params.bookId,
          chapterId: params.chapterId,
          sourceLanguage,
          targetLanguage: params.targetLanguage,
          verses: params.verses
        }),
        signal: params.signal || AbortSignal.timeout(15000)
      });
      if (res.status === 404) {
        // Automatic contract fallback if a base URL implements /api/translate instead of /v1/translate/page
        const adapted = await translateViaWorkerContract({
          ...params,
          sourceLanguage
        });
        if (adapted && adapted.some((r) => Boolean(r.translatedMeaning))) {
          MEMORY_PAGE_CACHE.set(requestKey, adapted);
        }
        return adapted;
      }
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data?.results)) return null;
      const results = data.results as PageVerseTranslation[];
      MEMORY_PAGE_CACHE.set(requestKey, results);
      return results;
    } catch {
      return null;
    } finally {
      IN_FLIGHT_PAGE_REQUESTS.delete(requestKey);
    }
  })();

  IN_FLIGHT_PAGE_REQUESTS.set(requestKey, promise);
  return promise;
}
