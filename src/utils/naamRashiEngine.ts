/**
 * Naam Rashi (नाम राशि) Engine
 *
 * Determines Vedic Rashi based on the first phonetic syllable (ध्वनि / नामाक्षर)
 * of the user's name in either Devanagari (Hindi) or Roman (English/Hinglish).
 */

export interface NaamRashiResult {
  rashiHi: string;       // e.g. "मेष (Aries)"
  rashiShortHi: string;  // e.g. "मेष"
  rashiEn: string;       // e.g. "Aries"
  lordHi: string;        // e.g. "मंगल"
  matchedSyllable: string;
}

interface RashiRule {
  rashiHi: string;
  rashiShortHi: string;
  rashiEn: string;
  lordHi: string;
  hiPrefixes: string[];
  enPrefixes: string[];
}

const NAAM_RASHI_RULES: RashiRule[] = [
  {
    rashiHi: 'मेष (Aries)',
    rashiShortHi: 'मेष',
    rashiEn: 'Aries',
    lordHi: 'मंगल',
    hiPrefixes: ['चू', 'चे', 'चो', 'ला', 'ली', 'लू', 'ले', 'लो', 'अ', 'आ'],
    enPrefixes: ['chu', 'che', 'cho', 'la', 'li', 'lu', 'le', 'lo', 'aa', 'a'],
  },
  {
    rashiHi: 'वृषभ (Taurus)',
    rashiShortHi: 'वृषभ',
    rashiEn: 'Taurus',
    lordHi: 'शुक्र',
    hiPrefixes: ['इ', 'ई', 'उ', 'ऊ', 'ए', 'ओ', 'वा', 'वी', 'वू', 'वे', 'वो'],
    enPrefixes: [
      'ee', 'oo', 'va', 'wa', 'vi', 'wi', 'vu', 'wu', 've', 'we', 'vo', 'wo',
      'i', 'u', 'e', 'o',
    ],
  },
  {
    rashiHi: 'मिथुन (Gemini)',
    rashiShortHi: 'मिथुन',
    rashiEn: 'Gemini',
    lordHi: 'बुध',
    hiPrefixes: ['का', 'की', 'कू', 'घ', 'ङ', 'छ', 'के', 'को', 'हा'],
    enPrefixes: ['chha', 'chh', 'gha', 'gh', 'ka', 'ki', 'ku', 'ke', 'ko', 'ha', 'ng'],
  },
  {
    rashiHi: 'कर्क (Cancer)',
    rashiShortHi: 'कर्क',
    rashiEn: 'Cancer',
    lordHi: 'चन्द्र',
    hiPrefixes: ['ही', 'हू', 'हे', 'हो', 'डा', 'डी', 'डू', 'डे', 'डो'],
    enPrefixes: ['hi', 'hu', 'he', 'ho', 'da', 'di', 'du', 'de', 'do'],
  },
  {
    rashiHi: 'सिंह (Leo)',
    rashiShortHi: 'सिंह',
    rashiEn: 'Leo',
    lordHi: 'सूर्य',
    hiPrefixes: ['मा', 'मी', 'मू', 'मे', 'मो', 'टा', 'टी', 'टू', 'टे'],
    enPrefixes: ['ma', 'mi', 'mu', 'me', 'mo', 'ta', 'ti', 'tu', 'te'],
  },
  {
    rashiHi: 'कन्या (Virgo)',
    rashiShortHi: 'कन्या',
    rashiEn: 'Virgo',
    lordHi: 'बुध',
    hiPrefixes: ['टो', 'पा', 'पी', 'पू', 'ष', 'ण', 'ठ', 'पे', 'पो'],
    enPrefixes: ['sha', 'sh', 'tha', 'to', 'pa', 'pi', 'pu', 'na', 'pe', 'po'],
  },
  {
    rashiHi: 'तुला (Libra)',
    rashiShortHi: 'तुला',
    rashiEn: 'Libra',
    lordHi: 'शुक्र',
    hiPrefixes: ['रा', 'री', 'रू', 'रे', 'रो', 'ता', 'ती', 'तू', 'ते'],
    enPrefixes: ['ra', 'ri', 'ru', 're', 'ro', 'ta', 'ti', 'tu', 'te'],
  },
  {
    rashiHi: 'वृश्चिक (Scorpio)',
    rashiShortHi: 'वृश्चिक',
    rashiEn: 'Scorpio',
    lordHi: 'मंगल',
    hiPrefixes: ['तो', 'ना', 'नी', 'नू', 'ने', 'नो', 'या', 'यी', 'यू'],
    enPrefixes: ['to', 'na', 'ni', 'nu', 'ne', 'no', 'ya', 'yi', 'yu'],
  },
  {
    rashiHi: 'धनु (Sagittarius)',
    rashiShortHi: 'धनु',
    rashiEn: 'Sagittarius',
    lordHi: 'बृहस्पति',
    hiPrefixes: ['ये', 'यो', 'भा', 'भी', 'भू', 'धा', 'फा', 'ढा', 'भे'],
    enPrefixes: ['bha', 'bhi', 'bhu', 'bhe', 'dha', 'pha', 'fa', 'ye', 'yo'],
  },
  {
    rashiHi: 'मकर (Capricorn)',
    rashiShortHi: 'मकर',
    rashiEn: 'Capricorn',
    lordHi: 'शनि',
    hiPrefixes: ['भो', 'जा', 'जी', 'खी', 'खू', 'खे', 'खो', 'गा', 'गी'],
    enPrefixes: ['bho', 'khi', 'khu', 'khe', 'kho', 'ja', 'ji', 'ga', 'gi'],
  },
  {
    rashiHi: 'कुंभ (Aquarius)',
    rashiShortHi: 'कुंभ',
    rashiEn: 'Aquarius',
    lordHi: 'शनि',
    hiPrefixes: ['गू', 'गे', 'गो', 'सा', 'सी', 'सू', 'से', 'सो', 'दा'],
    enPrefixes: ['sau', 'gu', 'ge', 'go', 'sa', 'si', 'su', 'se', 'so', 'da'],
  },
  {
    rashiHi: 'मीन (Pisces)',
    rashiShortHi: 'मीन',
    rashiEn: 'Pisces',
    lordHi: 'बृहस्पति',
    hiPrefixes: ['दी', 'दू', 'थ', 'झ', 'ञ', 'दे', 'दो', 'चा', 'ची'],
    enPrefixes: ['dee', 'doo', 'cha', 'chi', 'tha', 'jha', 'nya', 'di', 'du', 'de', 'do'],
  },
];

// Build flattened lookup sorted by prefix length descending (longest phonetic match first)
const HI_LOOKUP: Array<{ prefix: string; rule: RashiRule }> = [];
const EN_LOOKUP: Array<{ prefix: string; rule: RashiRule }> = [];

for (const rule of NAAM_RASHI_RULES) {
  for (const p of rule.hiPrefixes) {
    HI_LOOKUP.push({ prefix: p, rule });
  }
  for (const p of rule.enPrefixes) {
    EN_LOOKUP.push({ prefix: p.toLowerCase(), rule });
  }
}

HI_LOOKUP.sort((a, b) => b.prefix.length - a.prefix.length);
EN_LOOKUP.sort((a, b) => b.prefix.length - a.prefix.length);

/**
 * Computes Naam Rashi from the user's name based on the first phonetic syllable.
 * Returns null if the name is empty or cannot be matched.
 */
export function getNaamRashiFromName(name?: string | null): NaamRashiResult | null {
  if (!name) return null;
  const trimmed = name.trim();
  if (!trimmed) return null;

  // Use the first word (first name) for Naam Rashi
  const firstWord = trimmed.split(/\s+/)[0];

  // Check Devanagari prefixes first
  for (const item of HI_LOOKUP) {
    if (firstWord.startsWith(item.prefix)) {
      return {
        rashiHi: item.rule.rashiHi,
        rashiShortHi: item.rule.rashiShortHi,
        rashiEn: item.rule.rashiEn,
        lordHi: item.rule.lordHi,
        matchedSyllable: item.prefix,
      };
    }
  }

  // Normalize Roman/English name: strip non-alpha characters from start
  const cleanEn = firstWord.toLowerCase().replace(/[^a-z]/g, '');
  if (!cleanEn) return null;

  for (const item of EN_LOOKUP) {
    if (cleanEn.startsWith(item.prefix)) {
      return {
        rashiHi: item.rule.rashiHi,
        rashiShortHi: item.rule.rashiShortHi,
        rashiEn: item.rule.rashiEn,
        lordHi: item.rule.lordHi,
        matchedSyllable: item.prefix.toUpperCase(),
      };
    }
  }

  return null;
}
