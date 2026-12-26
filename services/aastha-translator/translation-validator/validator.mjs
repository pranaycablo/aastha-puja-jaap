import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LANG_MAP = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'language-mapping.json'), 'utf8')
).languages;

export const STATUS = Object.freeze({
  SOURCE_VERIFIED: 'SOURCE_VERIFIED',
  HUMAN_REVIEWED: 'HUMAN_REVIEWED',
  MACHINE_TRANSLATED_UNVERIFIED: 'MACHINE_TRANSLATED_UNVERIFIED',
  TRANSLATION_PENDING: 'TRANSLATION_PENDING',
  TRANSLATION_FAILED: 'TRANSLATION_FAILED'
});

const GARBAGE_PATTERNS = [
  /MYMEMORY WARNING/i,
  /QUERY LENGTH LIMIT EXCEEDED/i,
  /PLEASE SELECT TWO DISTINCT/i,
  /<script[\s>]/i,
  /javascript:/i,
  /onerror\s*=/i,
  /onload\s*=/i
];

export function sanitizeText(raw) {
  return String(raw || '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\u0000/g, '')
    .trim();
}

export function isSafeContentId(id) {
  return typeof id === 'string' && /^[a-z0-9][a-z0-9_-]{0,95}$/i.test(id);
}

export function validateTranslation({ sourceText, translatedText, sourceLang = 'sa', targetLang }) {
  const issues = [];
  const src = String(sourceText || '').trim();
  const out = sanitizeText(translatedText);

  if (!LANG_MAP[targetLang]) {
    return { valid: false, sanitized: '', issues: [`Unsupported targetLanguage: ${targetLang}`] };
  }
  if (!out) {
    return { valid: false, sanitized: '', issues: ['Empty translation output'] };
  }
  for (const re of GARBAGE_PATTERNS) {
    if (re.test(String(translatedText || ''))) {
      issues.push(`Rejected unsafe or quota-error pattern: ${re}`);
    }
  }
  if (targetLang !== sourceLang && out === src) {
    issues.push('Translation is identical to original source text');
  }
  const meta = LANG_MAP[targetLang];
  if (meta?.scriptRegex) {
    const scriptRe = new RegExp(meta.scriptRegex);
    if (!scriptRe.test(out)) {
      issues.push(`Output does not contain expected ${meta.script} script characters for ${targetLang}`);
    }
  }
  // Reject obvious placeholder strings
  if (/^(Mahabharata|Valmiki Ramayana|Ramayana|Rigveda|Yajurveda|Samaveda|Atharvaveda)\b.*\b(Shloka|Verse)\s+[\d.-]+/i.test(out)) {
    issues.push('Rejected placeholder verse reference string');
  }
  // Guard against silently truncated long verses (<15% of long Sanskrit length for Latin/Indic)
  if (src.length >= 120 && out.length < Math.floor(src.length * 0.15)) {
    issues.push('Output appears suspiciously truncated relative to source verse');
  }
  return { valid: issues.length === 0, sanitized: out, issues };
}
