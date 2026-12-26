import { AppLanguageId } from '../types';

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

const TRANSLATOR_BASE_URL = (
  (typeof import.meta !== 'undefined' && (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_AASTHA_TRANSLATOR_URL) ||
  ''
).replace(/\/$/, '');

const IN_FLIGHT_PAGE_REQUESTS = new Map<string, Promise<PageVerseTranslation[] | null>>();
const MEMORY_PAGE_CACHE = new Map<string, PageVerseTranslation[]>();

export function isIndependentTranslatorConfigured(): boolean {
  return Boolean(TRANSLATOR_BASE_URL);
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

  const requestKey = `${params.bookId}:${params.chapterId}:${params.targetLanguage}:${params.verses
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
      const res = await fetch(`${TRANSLATOR_BASE_URL}/v1/translate/page`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookId: params.bookId,
          chapterId: params.chapterId,
          sourceLanguage: params.sourceLanguage || 'sa',
          targetLanguage: params.targetLanguage,
          verses: params.verses
        }),
        signal: params.signal || AbortSignal.timeout(15000)
      });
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
