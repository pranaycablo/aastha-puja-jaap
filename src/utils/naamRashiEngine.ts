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
    hiPrefixes: ['चू', 'चु', 'चे', 'चो', 'ला', 'ली', 'लि', 'लू', 'लु', 'ले', 'लो', 'ल', 'अ', 'आ', 'ब्र', 'व्र', 'बा', 'बी', 'बि', 'बू', 'बु', 'बे', 'बो', 'ब'],
    enPrefixes: ['chu', 'che', 'cho', 'la', 'li', 'lu', 'le', 'lo', 'aa', 'a', 'br', 'vr', 'ba', 'bi', 'bu', 'be', 'bo', 'b'],
  },
  {
    rashiHi: 'वृषभ (Taurus)',
    rashiShortHi: 'वृषभ',
    rashiEn: 'Taurus',
    lordHi: 'शुक्र',
    hiPrefixes: ['इ', 'ई', 'उ', 'ऊ', 'ए', 'ओ', 'वा', 'वी', 'वि', 'वू', 'वु', 'वे', 'वो', 'व'],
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
    hiPrefixes: ['का', 'की', 'कि', 'कू', 'कु', 'क्र', 'क', 'घ', 'ङ', 'छ', 'के', 'को', 'हा', 'ह'],
    enPrefixes: ['chha', 'chh', 'gha', 'gh', 'ka', 'ki', 'ku', 'ke', 'ko', 'kr', 'ha', 'ng'],
  },
  {
    rashiHi: 'कर्क (Cancer)',
    rashiShortHi: 'कर्क',
    rashiEn: 'Cancer',
    lordHi: 'चन्द्र',
    hiPrefixes: ['ही', 'हि', 'हू', 'हु', 'हे', 'हो', 'डा', 'डी', 'डि', 'डू', 'डु', 'डे', 'डो', 'ड'],
    enPrefixes: ['hi', 'hu', 'he', 'ho', 'da', 'di', 'du', 'de', 'do'],
  },
  {
    rashiHi: 'सिंह (Leo)',
    rashiShortHi: 'सिंह',
    rashiEn: 'Leo',
    lordHi: 'सूर्य',
    hiPrefixes: ['मा', 'मी', 'मि', 'मू', 'मु', 'मे', 'मो', 'म', 'टा', 'टी', 'टि', 'टू', 'टु', 'टे', 'ट'],
    enPrefixes: ['ma', 'mi', 'mu', 'me', 'mo'],
  },
  {
    rashiHi: 'कन्या (Virgo)',
    rashiShortHi: 'कन्या',
    rashiEn: 'Virgo',
    lordHi: 'बुध',
    hiPrefixes: ['टो', 'पा', 'पी', 'पि', 'पू', 'पु', 'प्र', 'प', 'ष', 'ण', 'ठ', 'पे', 'पो', 'शा', 'शी', 'शि', 'शु', 'शू', 'शे', 'शो', 'श्र', 'श'],
    enPrefixes: ['sha', 'shri', 'shr', 'sh', 'pa', 'pi', 'pu', 'pr', 'pe', 'po'],
  },
  {
    rashiHi: 'तुला (Libra)',
    rashiShortHi: 'तुला',
    rashiEn: 'Libra',
    lordHi: 'शुक्र',
    hiPrefixes: ['रा', 'री', 'रि', 'रू', 'रु', 'रे', 'रो', 'र', 'ता', 'ती', 'ति', 'तू', 'तु', 'ते', 'त'],
    enPrefixes: ['ra', 'ri', 'ru', 're', 'ro', 'ta', 'ti', 'tu', 'te'],
  },
  {
    rashiHi: 'वृश्चिक (Scorpio)',
    rashiShortHi: 'वृश्चिक',
    rashiEn: 'Scorpio',
    lordHi: 'मंगल',
    hiPrefixes: ['तो', 'ना', 'नी', 'नि', 'नू', 'नु', 'ने', 'नो', 'न', 'या', 'यी', 'यि', 'यू', 'यु', 'य'],
    enPrefixes: ['to', 'na', 'ni', 'nu', 'ne', 'no', 'ya', 'yi', 'yu'],
  },
  {
    rashiHi: 'धनु (Sagittarius)',
    rashiShortHi: 'धनु',
    rashiEn: 'Sagittarius',
    lordHi: 'बृहस्पति',
    hiPrefixes: ['ये', 'यो', 'भा', 'भी', 'भि', 'भू', 'भु', 'भे', 'भ', 'धा', 'धि', 'धी', 'धू', 'ध', 'फा', 'फ', 'ढा', 'ढ'],
    enPrefixes: ['bha', 'bhi', 'bhu', 'bhe', 'bh', 'dha', 'dh', 'pha', 'ph', 'fa', 'fi', 'fu', 'fe', 'fo', 'ye', 'yo'],
  },
  {
    rashiHi: 'मकर (Capricorn)',
    rashiShortHi: 'मकर',
    rashiEn: 'Capricorn',
    lordHi: 'शनि',
    hiPrefixes: ['भो', 'जा', 'जी', 'जि', 'जू', 'जु', 'ज्यो', 'ज', 'खी', 'खि', 'खू', 'खु', 'खे', 'खो', 'ख', 'गा', 'गी', 'गि', 'ज्ञ', 'ग'],
    enPrefixes: ['bho', 'khi', 'khu', 'khe', 'kho', 'kh', 'ja', 'ji', 'ju', 'je', 'jo', 'jy', 'ga', 'gi', 'gy', 'gr'],
  },
  {
    rashiHi: 'कुंभ (Aquarius)',
    rashiShortHi: 'कुंभ',
    rashiEn: 'Aquarius',
    lordHi: 'शनि',
    hiPrefixes: ['गू', 'गु', 'गे', 'गो', 'सा', 'सी', 'सि', 'सू', 'सु', 'से', 'सो', 'सौ', 'स्व', 'स्म', 'स', 'दा', 'द'],
    enPrefixes: ['sau', 'gu', 'ge', 'go', 'sa', 'si', 'su', 'se', 'so', 'sr', 'sw', 'sm'],
  },
  {
    rashiHi: 'मीन (Pisces)',
    rashiShortHi: 'मीन',
    rashiEn: 'Pisces',
    lordHi: 'बृहस्पति',
    hiPrefixes: ['दी', 'दि', 'दू', 'दु', 'थ', 'त्र', 'झ', 'ञ', 'दे', 'दो', 'चा', 'ची', 'चि', 'च'],
    enPrefixes: ['dee', 'doo', 'cha', 'chi', 'tha', 'th', 'tr', 'jha', 'jh', 'nya', 'dr'],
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

  // Strip common honorific prefixes (Shri, Smt, Dr., Pt., Mr., Mrs., etc.) before matching
  const words = trimmed.split(/\s+/);
  const HONORIFICS = new Set(['shri', 'shree', 'sri', 'smt', 'kumari', 'km', 'mr', 'mrs', 'ms', 'dr', 'prof', 'pt', 'pandit', 'swami', 'acharya', 'श्री', 'श्रीमती', 'कु', 'कुमारी', 'डॉ', 'पं', 'पंडित']);
  let firstWord = words[0];
  if (words.length > 1 && HONORIFICS.has(firstWord.toLowerCase().replace(/[.]/g, ''))) {
    firstWord = words[1];
  }
  firstWord = firstWord.replace(/\u093C/g, '');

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
