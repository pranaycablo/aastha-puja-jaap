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

const sha1Short = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);

const memCache = new Map();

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

async function translateText(text, tl) {
  const cacheKey = `${tl}:${sha1Short(text)}`;
  if (memCache.has(cacheKey)) return memCache.get(cacheKey);

  // Use POST body to eliminate HTTP 414 URI Too Long on long Sanskrit verses
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=sa&tl=${tl}&dt=t`;
  const body = `q=${encodeURIComponent(text)}`;
  const backoffs = [0, 700, 1800, 3500];
  for (let attempt = 0; attempt < backoffs.length; attempt++) {
    if (backoffs[attempt] > 0) await new Promise((r) => setTimeout(r, backoffs[attempt]));
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body,
        signal: AbortSignal.timeout(15000)
      });
      if (res.status === 429 || res.status === 503) continue;
      if (!res.ok) return null;
      const data = await res.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const out = data[0].map((seg) => (Array.isArray(seg) ? String(seg[0] || '') : '')).join('').trim();
        if (out && out !== text) {
          memCache.set(cacheKey, out);
          return out;
        }
      }
      return null;
    } catch {
      if (attempt === backoffs.length - 1) return null;
    }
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

  const jobs = [];
  for (let i = 0; i < list.length; i++) {
    const v = list[i];
    const sk = String(v.sanskrit || '').trim();
    if (!sk) continue;
    const needsHi = !v.hindi || !v.hindi.trim() || v.hindi.trim() === sk;
    const needsEn = isPlaceholderEnglish(v.english, sk);
    if (needsHi || needsEn) jobs.push({ v, sk, needsHi, needsEn });
  }

  let nextIdx = 0;
  let completed = 0;
  const startedAt = Date.now();

  async function worker() {
    while (true) {
      const idx = nextIdx++;
      if (idx >= jobs.length) break;
      const { v, sk, needsHi, needsEn } = jobs[idx];

      // Run HI and EN in parallel for each verse, writing strictly back to its own object `v`
      const [hi, en] = await Promise.all([
        needsHi ? translateText(sk, 'hi') : Promise.resolve(null),
        needsEn ? translateText(sk, 'en') : Promise.resolve(null)
      ]);

      if (hi && hi !== sk) {
        v.hindi = hi;
        v.hindiTranslationStatus = 'machine_translated_unverified';
        v.translationStatus = 'machine_translated_unverified';
        v.sourceContentHash = sha1Short(sk);
        v.translationVersion = 'mt-gtx-v1';
        hiAdded++;
      }
      if (en && en !== sk) {
        v.english = en;
        v.englishTranslationStatus = 'machine_translated_unverified';
        if (!v.sourceContentHash) v.sourceContentHash = sha1Short(sk);
        enAdded++;
      }

      completed++;
      // Periodic crash-safe checkpoint every 100 verses
      if (completed % 100 === 0 && (hiAdded > 0 || enAdded > 0)) {
        j.translationStatus = 'machine_translated_unverified_partial_or_full';
        j.lastTranslatedAt = new Date().toISOString();
        writeJsonAtomic(abs, j);
      }
    }
  }

  const workerCount = Math.min(CONCURRENCY, jobs.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));

  if (hiAdded > 0 || enAdded > 0) {
    j.translationStatus = 'machine_translated_unverified_partial_or_full';
    j.lastTranslatedAt = new Date().toISOString();
    writeJsonAtomic(abs, j);
  }
  const sec = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(`TRANSLATED: ${relPath} -> +${hiAdded} HI, +${enAdded} EN (total verses: ${list.length}, concurrency: ${workerCount}, ${sec}s)`);
  return { relPath, hiAdded, enAdded };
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
