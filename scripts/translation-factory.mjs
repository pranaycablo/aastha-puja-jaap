/**
 * Resumable Batch Translation Factory.
 * Translates Sanskrit-only verses into Hindi & English while preserving original Sanskrit.
 * Explicitly labels outputs as "machine_translated_unverified" with sourceContentHash.
 * Checkpoints progress after every chapter in FACTORY_TRANSLATION_STATE.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const STATE_PATH = path.resolve('audit_reports/sanatan_library/FACTORY_TRANSLATION_STATE.json');
const TARGETS = process.argv.slice(2);
const DEFAULT_TARGETS = [
  'public/data/scriptures/samkhya_darshana/chapter_1.json',
  'public/data/scriptures/brahma_purana/chapter_1.json'
];
const CONCURRENCY = Math.max(1, Math.min(8, parseInt(process.env.TRANSLATION_CONCURRENCY || '3', 10) || 3));
const EXTRA_LANGS = (process.env.TRANSLATION_LANGS || '')
  .split(',')
  .map((s) => s.trim().toLowerCase())
  .filter((s) => s && s !== 'hi' && s !== 'en' && s !== 'sa');
const MYMEMORY_EMAIL = (process.env.MYMEMORY_EMAIL || '').trim();

const sha1Short = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);

const memCache = new Map();
let gtCooldownUntil = 0;
let mmQuotaExhausted = false;

function isGarbageTranslation(out, src) {
  if (!out) return true;
  const t = String(out).trim();
  if (!t || t === String(src || '').trim()) return true;
  if (/MYMEMORY WARNING|QUERY LENGTH LIMIT EXCEEDED|PLEASE SELECT TWO DISTINCT/i.test(t)) return true;
  return false;
}

function writeJsonAtomic(absPath, obj) {
  const tmpPath = `${absPath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(obj, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpPath, absPath);
}

function collectVerses(j) {
  if (Array.isArray(j.shlokas) && j.shlokas.length > 0) return j.shlokas;
  if (Array.isArray(j.sections) && j.sections.length > 0) {
    const out = [];
    for (const s of j.sections) {
      if (Array.isArray(s?.verses)) {
        for (const v of s.verses) out.push(v);
      }
    }
    return out;
  }
  return [];
}

function isPlaceholderEnglish(en, sk) {
  const t = String(en || '').trim();
  if (!t || t === sk) return true;
  return /^(Mahabharata|Valmiki Ramayana|Ramayana|Rigveda|Yajurveda|Samaveda|Atharvaveda)\b.*\b(Shloka|Verse)\s+[\d.-]+/i.test(t);
}

async function translateViaGoogle(text, sl, tl) {
  if (Date.now() < gtCooldownUntil) return null;
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t`;
  const body = `q=${encodeURIComponent(text)}`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body,
      signal: AbortSignal.timeout(12000)
    });
    if (res.status === 429 || res.status === 503) {
      gtCooldownUntil = Date.now() + 5 * 60 * 1000;
      console.log(`[GT] HTTP ${res.status} — cooling down 5m, switching to MyMemory fallback`);
      return null;
    }
    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data) && Array.isArray(data[0])) {
      const out = data[0].map((seg) => (Array.isArray(seg) ? String(seg[0] || '') : '')).join('').trim();
      if (!isGarbageTranslation(out, text)) return { text: out, provider: 'google_gtx_free' };
    }
    return null;
  } catch {
    return null;
  }
}

async function translateViaMyMemory(text, sl, tl) {
  if (mmQuotaExhausted) return null;
  const chunk = text.length > 480 ? text.slice(0, 480) : text;
  if (text.length > 480) return null; // Never silently truncate sacred verses
  const emailParam = MYMEMORY_EMAIL ? `&de=${encodeURIComponent(MYMEMORY_EMAIL)}` : '';
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=${sl}|${tl}${emailParam}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (res.status === 429) {
      mmQuotaExhausted = true;
      console.log('[MM] HTTP 429 — MyMemory daily quota reached for this run');
      return null;
    }
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.quotaFinished) {
      mmQuotaExhausted = true;
      console.log('[MM] quotaFinished=true — stopping MyMemory for this run');
      return null;
    }
    const out = String(data?.responseData?.translatedText || '').trim();
    if (!isGarbageTranslation(out, text)) return { text: out, provider: 'mymemory_free' };
    return null;
  } catch {
    return null;
  }
}

async function translateText(text, tl, sl = 'sa') {
  const cacheKey = `${sl}:${tl}:${sha1Short(text)}`;
  if (memCache.has(cacheKey)) return memCache.get(cacheKey);

  let result = await translateViaGoogle(text, sl, tl);
  if (!result) result = await translateViaMyMemory(text, sl, tl);
  if (result && !isGarbageTranslation(result.text, text)) {
    memCache.set(cacheKey, result);
    return result;
  }
  return null;
}

async function processFile(relPath) {
  const abs = path.resolve(relPath);
  if (!fs.existsSync(abs)) {
    console.log(`MISSING: ${relPath}`);
    return { relPath, hiAdded: 0, enAdded: 0 };
  }
  const j = JSON.parse(fs.readFileSync(abs, 'utf8'));
  const list = collectVerses(j);
  let hiAdded = 0;
  let enAdded = 0;
  let extraAdded = 0;

  const jobs = [];
  for (let i = 0; i < list.length; i++) {
    const v = list[i];
    const sk = String(v.sanskrit || '').trim();
    if (!sk) continue;
    const needsHi = !v.hindi || !v.hindi.trim() || v.hindi.trim() === sk;
    const needsEn = isPlaceholderEnglish(v.english, sk);
    const missingExtra = EXTRA_LANGS.filter(
      (l) => !v.translations || !v.translations[l] || !String(v.translations[l]).trim()
    );
    if (needsHi || needsEn || missingExtra.length > 0) {
      jobs.push({ v, sk, needsHi, needsEn, missingExtra });
    }
  }

  let nextIdx = 0;
  let completed = 0;
  const startedAt = Date.now();

  async function worker() {
    while (true) {
      if (Date.now() < gtCooldownUntil && mmQuotaExhausted) break;
      const idx = nextIdx++;
      if (idx >= jobs.length) break;
      const { v, sk, needsHi, needsEn, missingExtra } = jobs[idx];

      // Run HI and EN in parallel for each verse, writing strictly back to its own object `v`
      const [hiRes, enRes] = await Promise.all([
        needsHi ? translateText(sk, 'hi', 'sa') : Promise.resolve(null),
        needsEn ? translateText(sk, 'en', 'sa') : Promise.resolve(null)
      ]);

      if (hiRes && hiRes.text && hiRes.text !== sk) {
        v.hindi = hiRes.text;
        v.hindiTranslationStatus = 'machine_translated_unverified';
        v.translationStatus = 'machine_translated_unverified';
        v.translationProvider = hiRes.provider;
        v.sourceContentHash = sha1Short(sk);
        v.translationVersion = hiRes.provider === 'google_gtx_free' ? 'mt-gtx-v1' : 'mt-mm-v1';
        hiAdded++;
      }
      if (enRes && enRes.text && enRes.text !== sk) {
        v.english = enRes.text;
        v.englishTranslationStatus = 'machine_translated_unverified';
        if (!v.translationProvider) v.translationProvider = enRes.provider;
        if (!v.sourceContentHash) v.sourceContentHash = sha1Short(sk);
        enAdded++;
      }

      // Optional regional-language translations pivoted from verified/available Hindi meaning
      if (missingExtra.length > 0 && v.hindi && v.hindi.trim() && v.hindi.trim() !== sk) {
        if (!v.translations) v.translations = {};
        for (const lang of missingExtra) {
          if (Date.now() < gtCooldownUntil && mmQuotaExhausted) break;
          const r = await translateText(v.hindi.trim(), lang, 'hi');
          if (r && r.text && r.text !== v.hindi.trim()) {
            v.translations[lang] = r.text;
            extraAdded++;
          }
        }
      }

      completed++;
      // Periodic crash-safe checkpoint every 50 verses
      if (completed % 50 === 0 && (hiAdded > 0 || enAdded > 0 || extraAdded > 0)) {
        j.translationStatus = 'machine_translated_unverified_partial_or_full';
        j.lastTranslatedAt = new Date().toISOString();
        writeJsonAtomic(abs, j);
      }
    }
  }

  const workerCount = Math.min(CONCURRENCY, jobs.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));

  if (hiAdded > 0 || enAdded > 0 || extraAdded > 0) {
    j.translationStatus = 'machine_translated_unverified_partial_or_full';
    j.lastTranslatedAt = new Date().toISOString();
    writeJsonAtomic(abs, j);
  }
  const sec = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(`TRANSLATED: ${relPath} -> +${hiAdded} HI, +${enAdded} EN${EXTRA_LANGS.length ? `, +${extraAdded} EXTRA` : ''} (total verses: ${list.length}, concurrency: ${workerCount}, ${sec}s)`);
  return { relPath, hiAdded, enAdded, extraAdded };
}

async function main() {
  fs.mkdirSync(path.dirname(STATE_PATH), { recursive: true });
  const state = fs.existsSync(STATE_PATH)
    ? JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'))
    : { runs: [], totalHiAdded: 0, totalEnAdded: 0 };

  const files = TARGETS.length > 0 ? TARGETS : DEFAULT_TARGETS;
  let totalHi = 0;
  let totalEn = 0;
  const details = [];

  for (const f of files) {
    const res = await processFile(f);
    totalHi += res.hiAdded;
    totalEn += res.enAdded;
    details.push(res);
  }

  state.totalHiAdded += totalHi;
  state.totalEnAdded += totalEn;
  state.runs.push({ at: new Date().toISOString(), totalHi, totalEn, details });
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n', 'utf8');
  console.log('\nTRANSLATION FACTORY SUMMARY:', JSON.stringify({ totalHi, totalEn, details }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
