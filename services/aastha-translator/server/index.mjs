import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SharedTranslationCache, buildCacheKey, sha256Short } from '../cache/sharedCache.mjs';
import { STATUS, isSafeContentId, sanitizeText, validateTranslation } from '../translation-validator/validator.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(ROOT, '..', '..');

const LANG_MAP = JSON.parse(fs.readFileSync(path.join(ROOT, 'language-mapping.json'), 'utf8'));
const GLOSSARY = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripture-glossary.json'), 'utf8'));
const MODEL_CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, 'model-config', 'models.json'), 'utf8'));
const COST_GUARD_POLICY = JSON.parse(fs.readFileSync(path.join(ROOT, 'cost-guard.json'), 'utf8'));

// Hard Zero Recurring Cost Guards — ALWAYS default to FREE_ONLY_MODE=true
const FREE_ONLY_MODE = process.env.FREE_ONLY_MODE !== 'false' && COST_GUARD_POLICY.FREE_ONLY_MODE !== false;
const ALLOW_PAID_API = !FREE_ONLY_MODE && process.env.ALLOW_PAID_API === 'true' && COST_GUARD_POLICY.ALLOW_PAID_API === true;
const ALLOW_PAID_INFERENCE = !FREE_ONLY_MODE && process.env.ALLOW_PAID_INFERENCE === 'true' && COST_GUARD_POLICY.ALLOW_PAID_INFERENCE === true;
const ALLOW_AUTO_UPGRADE = false;
const ALLOW_AUTO_BILLING = false;
const DAILY_FREE_QUOTA_LIMIT = Number(process.env.DAILY_FREE_QUOTA_LIMIT || COST_GUARD_POLICY.dailyFreeQuotaLimit || 5000);

const PORT = Number(process.env.AASTHA_TRANSLATOR_PORT || 8787);
const INDICTRANS2_URL = (process.env.INDICTRANS2_URL || '').trim();
const AUTH_TRANSLATE_URL = (process.env.AUTH_TRANSLATE_URL || '').trim();
const AUTH_TRANSLATE_TOKEN = (process.env.AUTH_TRANSLATE_TOKEN || '').trim();
const MODEL_VERSION = process.env.MODEL_VERSION || 'indictrans2-dist-320m-v1';
const TRANSLATION_VERSION = '1';
const MAX_VERSES_PER_PAGE = 40;
const MAX_CHARS_PER_VERSE = 2000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQ = 60;

const FORBIDDEN_PERSONAL_KEYS = new Set([
  'birthDate', 'dob', 'birthTime', 'birthPlace', 'palmImage', 'email', 'phone', 'name', 'userProfile', 'kundali'
]);

const STATUS_RANK = {
  [STATUS.SOURCE_VERIFIED]: 4,
  [STATUS.HUMAN_REVIEWED]: 3,
  [STATUS.MACHINE_TRANSLATED_UNVERIFIED]: 2,
  [STATUS.TRANSLATION_PENDING]: 1,
  [STATUS.TRANSLATION_FAILED]: 0
};

export function createTranslatorServer({
  cacheDir,
  customModelFn = null
} = {}) {
  const cache = new SharedTranslationCache(cacheDir);
  const inFlight = new Map();
  const rateBuckets = new Map();
  const metrics = { requests: 0, deduped: 0, modelCalls: 0, fallbackCount: 0, blockedPaidAttempts: 0, dailyFreeUsed: 0, dailyQuotaDay: new Date().toISOString().slice(0, 10) };
  let breakerCooldownUntil = 0;

  function consumeDailyFreeQuota() {
    const today = new Date().toISOString().slice(0, 10);
    if (metrics.dailyQuotaDay !== today) {
      metrics.dailyQuotaDay = today;
      metrics.dailyFreeUsed = 0;
    }
    if (metrics.dailyFreeUsed >= DAILY_FREE_QUOTA_LIMIT) return false;
    metrics.dailyFreeUsed++;
    return true;
  }

  function checkRateLimit(ip) {
    const now = Date.now();
    const b = rateBuckets.get(ip) || { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
    if (now > b.resetAt) {
      b.count = 0;
      b.resetAt = now + RATE_LIMIT_WINDOW_MS;
    }
    b.count++;
    rateBuckets.set(ip, b);
    return b.count <= RATE_LIMIT_MAX_REQ;
  }

  async function callSelfHostedModel({ text, sourceLang, targetLang }) {
    if (customModelFn) {
      return customModelFn({ text, sourceLang, targetLang, glossary: GLOSSARY.terms });
    }
    if (!INDICTRANS2_URL || Date.now() < breakerCooldownUntil) return null;

    const srcCode = LANG_MAP.languages[sourceLang]?.flores200 || 'san_Deva';
    const tgtCode = LANG_MAP.languages[targetLang]?.flores200;
    if (!tgtCode) return null;

    try {
      const res = await fetch(`${INDICTRANS2_URL.replace(/\/$/, '')}/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, source_lang: srcCode, target_lang: tgtCode }),
        signal: AbortSignal.timeout(15000)
      });
      if (res.status === 429 || res.status >= 500) {
        breakerCooldownUntil = Date.now() + 60_000;
        return null;
      }
      if (!res.ok) return null;
      const data = await res.json();
      if (typeof data?.translation === 'string' && data.translation.trim()) {
        return { text: data.translation, provider: 'aastha_indictrans2_self_hosted', modelVersion: data.model_version || MODEL_VERSION };
      }
      return null;
    } catch {
      breakerCooldownUntil = Date.now() + 30_000;
      return null;
    }
  }

  async function callAuthorizedExternal({ text, sourceLang, targetLang }) {
    // Hard Financial Liability Guard: NEVER call paid external APIs in FREE_ONLY_MODE
    if (FREE_ONLY_MODE || !ALLOW_PAID_API) {
      if (AUTH_TRANSLATE_URL) metrics.blockedPaidAttempts++;
      return null;
    }
    if (!AUTH_TRANSLATE_URL || !AUTH_TRANSLATE_TOKEN) return null;
    try {
      const res = await fetch(AUTH_TRANSLATE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${AUTH_TRANSLATE_TOKEN}`
        },
        body: JSON.stringify({ text, sourceLang, targetLang }),
        signal: AbortSignal.timeout(12000)
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (typeof data?.translation === 'string' && data.translation.trim()) {
        return { text: data.translation, provider: 'authorized_external_provider', modelVersion: data.modelVersion || 'external-v1' };
      }
      return null;
    } catch {
      return null;
    }
  }

  async function resolveVerseTranslation({ bookId, chapterId, verse, sourceLang, targetLang }) {
    const verseId = String(verse.verseId || '').trim();
    const sourceText = String(verse.sourceText || '').trim();
    const sourceContentHash = sha256Short(sourceText);

    const cacheParams = {
      bookId,
      chapterId,
      verseId,
      sourceLanguage: sourceLang,
      targetLanguage: targetLang,
      sourceContentHash,
      modelVersion: MODEL_VERSION,
      glossaryVersion: GLOSSARY.glossaryVersion,
      translationVersion: TRANSLATION_VERSION
    };

    // Priority 1 & 2: caller-provided authentic source-verified / human-reviewed translation
    if (verse.verifiedTranslation && (verse.verifiedStatus === STATUS.SOURCE_VERIFIED || verse.verifiedStatus === STATUS.HUMAN_REVIEWED)) {
      const check = validateTranslation({
        sourceText,
        translatedText: verse.verifiedTranslation,
        sourceLang,
        targetLang
      });
      if (check.valid) {
        return cache.set(cacheParams, {
          verseRef: `${bookId}:${chapterId}:${verseId}`,
          originalText: sourceText,
          translatedMeaning: check.sanitized,
          provider: verse.verifiedSource || 'authentic_edition',
          verificationStatus: verse.verifiedStatus,
          cacheHit: false
        });
      }
    }

    // Priority 3: permanent shared translation cache (source-hash checked)
    const cached = cache.get(cacheParams);
    if (cached && (STATUS_RANK[cached.verificationStatus] || 0) >= STATUS_RANK[STATUS.MACHINE_TRANSLATED_UNVERIFIED]) {
      return { ...cached, cacheHit: true };
    }

    // Concurrent request deduplication (single job for identical simultaneous requests)
    const key = buildCacheKey(cacheParams);
    if (inFlight.has(key)) {
      metrics.deduped++;
      const sharedResult = await inFlight.get(key);
      return { ...sharedResult, deduped: true };
    }

    const jobPromise = (async () => {
      if (!consumeDailyFreeQuota()) {
        metrics.fallbackCount++;
        return {
          verseRef: `${bookId}:${chapterId}:${verseId}`,
          bookId,
          chapterId,
          verseId,
          sourceLanguage: sourceLang,
          targetLanguage: targetLang,
          sourceContentHash,
          originalText: sourceText,
          translatedMeaning: '',
          provider: 'none',
          modelVersion: MODEL_VERSION,
          glossaryVersion: GLOSSARY.glossaryVersion,
          verificationStatus: STATUS.TRANSLATION_PENDING,
          message: 'Daily free quota reached. Original Sanskrit text preserved unchanged (FREE_ONLY_MODE active).',
          cacheHit: false
        };
      }
      metrics.modelCalls++;
      // Priority 4: Aastha self-hosted open-source model (IndicTrans2)
      let rawResult = await callSelfHostedModel({ text: sourceText, sourceLang, targetLang });

      // Priority 5: Authorized external provider — HARD BLOCKED in FREE_ONLY_MODE
      if (!rawResult && !FREE_ONLY_MODE && ALLOW_PAID_API) {
        rawResult = await callAuthorizedExternal({ text: sourceText, sourceLang, targetLang });
      }

      if (rawResult) {
        const check = validateTranslation({
          sourceText,
          translatedText: rawResult.text,
          sourceLang,
          targetLang
        });
        if (check.valid) {
          return cache.set(cacheParams, {
            verseRef: `${bookId}:${chapterId}:${verseId}`,
            originalText: sourceText,
            translatedMeaning: check.sanitized,
            provider: rawResult.provider,
            modelVersion: rawResult.modelVersion || MODEL_VERSION,
            verificationStatus: STATUS.MACHINE_TRANSLATED_UNVERIFIED,
            cacheHit: false
          });
        }
      }

      // Priority 6: Honest safe fallback — preserve original Sanskrit untouched, never fabricate
      metrics.fallbackCount++;
      return {
        verseRef: `${bookId}:${chapterId}:${verseId}`,
        bookId,
        chapterId,
        verseId,
        sourceLanguage: sourceLang,
        targetLanguage: targetLang,
        sourceContentHash,
        originalText: sourceText,
        translatedMeaning: '',
        provider: 'none',
        modelVersion: MODEL_VERSION,
        glossaryVersion: GLOSSARY.glossaryVersion,
        verificationStatus: STATUS.TRANSLATION_PENDING,
        message: 'Translation temporarily unavailable. Original Sanskrit text preserved unchanged.',
        cacheHit: false
      };
    })();

    inFlight.set(key, jobPromise);
    try {
      return await jobPromise;
    } finally {
      inFlight.delete(key);
    }
  }

  function sendJson(res, statusCode, payload) {
    const body = JSON.stringify(payload);
    res.writeHead(statusCode, {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    res.end(body);
  }

  const server = http.createServer(async (req, res) => {
    metrics.requests++;
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
      });
      res.end();
      return;
    }

    const url = new URL(req.url || '/', `http://localhost:${PORT}`);
    const ip = req.socket?.remoteAddress || 'local';
    if (!checkRateLimit(ip)) {
      sendJson(res, 429, { error: 'Rate limit exceeded. Please retry after a short pause.' });
      return;
    }

    if (req.method === 'GET' && url.pathname === '/health') {
      sendJson(res, 200, {
        status: 'ok',
        service: 'aastha-independent-translator',
        modelVersion: MODEL_VERSION,
        glossaryVersion: GLOSSARY.glossaryVersion,
        recommendedModels: MODEL_CONFIG.recommendedPrimary,
        backendMode: customModelFn
          ? 'custom_injected_model'
          : INDICTRANS2_URL
            ? 'indictrans2_python_worker'
            : AUTH_TRANSLATE_URL
              ? 'authorized_external_provider'
              : 'cache_only_safe_fallback',
        inFlightJobs: inFlight.size,
        costGuard: {
          FREE_ONLY_MODE,
          ALLOW_PAID_API,
          ALLOW_PAID_INFERENCE,
          ALLOW_AUTO_UPGRADE,
          ALLOW_AUTO_BILLING,
          authorizedIncrementalBudgetUSD: COST_GUARD_POLICY.authorizedIncrementalBudgetUSD,
          dailyFreeQuotaLimit: DAILY_FREE_QUOTA_LIMIT
        },
        cache: cache.getStats(),
        metrics
      });
      return;
    }

    if (req.method === 'GET' && url.pathname === '/v1/languages') {
      sendJson(res, 200, {
        count: Object.keys(LANG_MAP.languages).length,
        languages: LANG_MAP.languages
      });
      return;
    }

    if (req.method === 'GET' && url.pathname === '/v1/cache/stats') {
      sendJson(res, 200, { cache: cache.getStats(), metrics });
      return;
    }

    if (req.method === 'POST' && url.pathname === '/v1/cache/export') {
      const publicDir = path.join(REPO_ROOT, 'public', 'data', 'translations');
      const result = cache.exportToPublic(publicDir);
      sendJson(res, 200, { ok: true, ...result, destination: 'public/data/translations/' });
      return;
    }

    if (req.method === 'POST' && url.pathname === '/v1/translate/page') {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
        if (body.length > 512_000) req.destroy();
      });
      req.on('end', async () => {
        let payload;
        try {
          payload = JSON.parse(body || '{}');
        } catch {
          sendJson(res, 400, { error: 'Invalid JSON body' });
          return;
        }

        // Security gate: reject any unrelated personal user data fields
        for (const k of Object.keys(payload)) {
          if (FORBIDDEN_PERSONAL_KEYS.has(k)) {
            sendJson(res, 400, { error: `Forbidden personal data field in translation request: ${k}` });
            return;
          }
        }

        const bookId = sanitizeText(payload.bookId);
        const chapterId = sanitizeText(payload.chapterId);
        const sourceLang = sanitizeText(payload.sourceLanguage || 'sa').toLowerCase();
        const targetLang = sanitizeText(payload.targetLanguage || '').toLowerCase();
        const verses = Array.isArray(payload.verses) ? payload.verses : [];

        if (!isSafeContentId(bookId) || !isSafeContentId(chapterId)) {
          sendJson(res, 400, { error: 'Invalid bookId or chapterId' });
          return;
        }
        if (!LANG_MAP.languages[targetLang]) {
          sendJson(res, 400, { error: `Unsupported targetLanguage: ${targetLang}` });
          return;
        }
        if (verses.length === 0 || verses.length > MAX_VERSES_PER_PAGE) {
          sendJson(res, 400, { error: `verses must contain 1..${MAX_VERSES_PER_PAGE} items per page request` });
          return;
        }
        for (const v of verses) {
          if (!v || !isSafeContentId(String(v.verseId || '')) || typeof v.sourceText !== 'string' || v.sourceText.length > MAX_CHARS_PER_VERSE) {
            sendJson(res, 400, { error: 'Invalid verse entry or exceeds 2000-character safety cap' });
            return;
          }
        }

        const startedAt = Date.now();
        const results = await Promise.all(
          verses.map((verse) => resolveVerseTranslation({ bookId, chapterId, verse, sourceLang, targetLang }))
        );
        sendJson(res, 200, {
          bookId,
          chapterId,
          sourceLanguage: sourceLang,
          targetLanguage: targetLang,
          modelVersion: MODEL_VERSION,
          glossaryVersion: GLOSSARY.glossaryVersion,
          latencyMs: Date.now() - startedAt,
          results
        });
      });
      return;
    }

    sendJson(res, 404, { error: 'Not found' });
  });

  return { server, cache, metrics };
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  const { server } = createTranslatorServer();
  server.listen(PORT, () => {
    console.log(`Aastha Independent Translation Service listening on http://localhost:${PORT}`);
  });
}
