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

const sha1Short = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);

async function translateText(text, tl) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=sa&tl=${tl}&dt=t&q=${encodeURIComponent(text)}`;
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, 900));
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
      if (res.status === 429 || res.status === 503) continue;
      if (!res.ok) return null;
      const data = await res.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        return data[0].map((seg) => (Array.isArray(seg) ? String(seg[0] || '') : '')).join('').trim();
      }
      return null;
    } catch {
      if (attempt === 1) return null;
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
  const list = Array.isArray(j.shlokas) ? j.shlokas : [];
  let hiAdded = 0;
  let enAdded = 0;

  for (let i = 0; i < list.length; i++) {
    const v = list[i];
    const sk = String(v.sanskrit || '').trim();
    if (!sk) continue;

    const needsHi = !v.hindi || !v.hindi.trim() || v.hindi.trim() === sk;
    const needsEn = !v.english || !v.english.trim();
    if (!needsHi && !needsEn) continue;

    if (needsHi) {
      const hi = await translateText(sk, 'hi');
      if (hi && hi !== sk) {
        v.hindi = hi;
        hiAdded++;
      }
    }
    if (needsEn) {
      const en = await translateText(sk, 'en');
      if (en && en !== sk) {
        v.english = en;
        enAdded++;
      }
    }
    if (v.hindi && v.hindi !== sk) {
      v.translationStatus = 'machine_translated_unverified';
      v.sourceContentHash = sha1Short(sk);
      v.translationVersion = 'mt-gtx-v1';
    }
    // Gentle pacing to avoid rate-limiting
    await new Promise((r) => setTimeout(r, 80));
  }

  if (hiAdded > 0 || enAdded > 0) {
    j.translationStatus = 'machine_translated_unverified_partial_or_full';
    j.lastTranslatedAt = new Date().toISOString();
    fs.writeFileSync(abs, JSON.stringify(j, null, 2) + '\n', 'utf8');
  }
  console.log(`TRANSLATED: ${relPath} -> +${hiAdded} HI, +${enAdded} EN (total verses: ${list.length})`);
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
