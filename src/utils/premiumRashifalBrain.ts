/**
 * premiumRashifalBrain.ts
 * Personal, relatable, daily IST non-repeating Rashifal brain.
 * - Syncs lucky color & number strictly to the ACTIVE Rashi (Naam or Janma).
 * - Generates crisp daily score meters (Work, Money, Love, Health, Peace).
 * - Generates a relatable daily 1-minute sankalp/tip personalized with the user's first name.
 * - Zero Kundali/planet jargon; zero third-party names; monotonic IST epochDay (0 year-boundary repeats).
 */

export interface RashifalScoreMetric {
  key: 'work' | 'money' | 'love' | 'health' | 'peace';
  labelHi: string;
  labelEn: string;
  score: number; // 65..96
  colorClass: string;
}

export interface ActiveRashiLuck {
  colorHi: string;
  colorEn: string;
  colorHex: string;
  luckyNumber: number;
}

const RASHI_LUCK_BY_NUM: Record<number, { colorHi: string; colorEn: string; colorHex: string; nums: number[] }> = {
  1: { colorHi: 'सिंदूरी लाल', colorEn: 'Vermilion Red', colorHex: '#DC2626', nums: [1, 9, 3] },
  2: { colorHi: 'दूधिया सफेद', colorEn: 'Pearl White', colorHex: '#64748B', nums: [2, 6, 7] },
  3: { colorHi: 'पन्ना हरा', colorEn: 'Emerald Green', colorHex: '#059669', nums: [5, 3, 6] },
  4: { colorHi: 'सफेद', colorEn: 'White', colorHex: '#64748B', nums: [2, 4, 7] },
  5: { colorHi: 'केसरिया', colorEn: 'Saffron', colorHex: '#EA580C', nums: [1, 5, 9] },
  6: { colorHi: 'हरा', colorEn: 'Green', colorHex: '#16A34A', nums: [5, 6, 2] },
  7: { colorHi: 'हल्का गुलाबी', colorEn: 'Light Pink', colorHex: '#DB2777', nums: [6, 2, 7] },
  8: { colorHi: 'मैरून', colorEn: 'Maroon', colorHex: '#B91C1C', nums: [9, 5, 8] },
  9: { colorHi: 'हल्दी पीला', colorEn: 'Turmeric Yellow', colorHex: '#CA8A04', nums: [3, 9, 1] },
  10: { colorHi: 'गहरा नीला', colorEn: 'Deep Blue', colorHex: '#3730A3', nums: [8, 4, 6] },
  11: { colorHi: 'आसमानी नीला', colorEn: 'Sky Blue', colorHex: '#0284C7', nums: [8, 7, 4] },
  12: { colorHi: 'पीला', colorEn: 'Yellow', colorHex: '#D97706', nums: [3, 7, 2] }
};

const MICRO_SANKALP_POOL = [
  {
    hi: 'आज सुबह 1 मिनट शांत बैठकर अपने सबसे ज़रूरी एक काम को तय करें और दिनभर उसी पर ध्यान रखें।',
    en: 'Pause for one quiet minute this morning to pick your top priority and stay centered on it.'
  },
  {
    hi: 'आज किसी एक करीबी को दिल से धन्यवाद या हालचाल का छोटा संदेश भेजें — दिन का मिज़ाज हल्का होगा।',
    en: 'Send one thoughtful check-in message to someone close—it lifts both your day and theirs.'
  },
  {
    hi: 'आज खाना खाते समय फोन दूर रखें और हर काम को बिना जल्दबाज़ी के पूरा करने का अभ्यास करें।',
    en: 'Keep your phone aside during meals today and move through tasks without rushing.'
  },
  {
    hi: 'आज दोपहर में 2 मिनट आँखें बंद कर 5 गहरी साँसें लें — तनाव घटेगा और फ़ैसले साफ़ होंगे।',
    en: 'Take five slow, deep breaths this afternoon to reset stress and sharpen your focus.'
  },
  {
    hi: 'आज किसी छोटे खर्चे को लिखें और एक गैर-ज़रूरी काम को प्रेम से "कल के लिए" टालें।',
    en: 'Note one small expense today and gently postpone one non-essential task.'
  },
  {
    hi: 'आज रात सोने से पहले दिन की 2 अच्छी बातें याद करें जिनके लिए आप आभारी हैं।',
    en: 'Before sleep tonight, recall two simple moments from today you feel grateful for.'
  },
  {
    hi: 'आज किसी सहकर्मी या परिवार के सदस्य की छोटी बात ध्यान से बिना टोके सुनें।',
    en: 'Listen fully without interrupting to one family member or colleague today.'
  },
  {
    hi: 'आज दिन की शुरुआत 1 गिलास गुनगुने पानी और 5 मिनट हल्की सैर या स्ट्रेचिंग से करें।',
    en: 'Start smoothly with a glass of water and five minutes of gentle stretching or walking.'
  },
  {
    hi: 'आज घर या कार्यस्थल की एक छोटी जगह को 2 मिनट में साफ़ व व्यवस्थित कर दें।',
    en: 'Take two minutes to tidy one small corner of your desk or room today.'
  },
  {
    hi: 'आज किसी भी कठिन स्थिति में तुरंत जवाब देने से पहले 10 सेकंड शांत रहें।',
    en: 'Pause for ten calm seconds before responding to any stressful message today.'
  }
];

function scoreFromSeed(seed: number, min = 68, max = 95): number {
  const mixed = ((seed * 1103515245 + 12345) >>> 16) & 0x7fff;
  return min + (mixed % (max - min + 1));
}

export function getIstEpochDay(): number {
  return Math.floor((Date.now() + 5.5 * 3600000) / 86400000);
}

export function getActiveRashiLuck(rashiNum: number, istEpochDay = getIstEpochDay()): ActiveRashiLuck {
  const safeRashi = rashiNum >= 1 && rashiNum <= 12 ? Math.floor(rashiNum) : 1;
  const cfg = RASHI_LUCK_BY_NUM[safeRashi] || RASHI_LUCK_BY_NUM[1];
  const luckyNumber = cfg.nums[(istEpochDay + safeRashi) % cfg.nums.length];
  return {
    colorHi: cfg.colorHi,
    colorEn: cfg.colorEn,
    colorHex: cfg.colorHex,
    luckyNumber
  };
}

export function getDailyMoodScores(rashiNum: number, istEpochDay = getIstEpochDay()): RashifalScoreMetric[] {
  const safeRashi = rashiNum >= 1 && rashiNum <= 12 ? Math.floor(rashiNum) : 1;
  const base = istEpochDay * 31 + safeRashi * 17;
  return [
    { key: 'work', labelHi: 'करियर', labelEn: 'Work', score: scoreFromSeed(base + 1, 70, 95), colorClass: 'bg-amber-600' },
    { key: 'money', labelHi: 'धन', labelEn: 'Money', score: scoreFromSeed(base + 2, 66, 92), colorClass: 'bg-emerald-600' },
    { key: 'love', labelHi: 'रिश्ते', labelEn: 'Love', score: scoreFromSeed(base + 3, 72, 96), colorClass: 'bg-pink-600' },
    { key: 'health', labelHi: 'सेहत', labelEn: 'Health', score: scoreFromSeed(base + 4, 68, 94), colorClass: 'bg-blue-600' },
    { key: 'peace', labelHi: 'मन की शांति', labelEn: 'Peace', score: scoreFromSeed(base + 5, 70, 96), colorClass: 'bg-purple-600' }
  ];
}

export function getDailyMicroSankalp(rashiNum: number, firstName?: string, istEpochDay = getIstEpochDay()): { hi: string; en: string } {
  const safeRashi = rashiNum >= 1 && rashiNum <= 12 ? Math.floor(rashiNum) : 1;
  const item = MICRO_SANKALP_POOL[(istEpochDay + safeRashi * 3) % MICRO_SANKALP_POOL.length];
  const cleanFirst = (firstName || '').trim().split(/\s+/)[0] || '';
  const hasRealFirst =
    cleanFirst.length > 0 &&
    !['साधक', 'भक्त', 'devotee'].includes(cleanFirst.toLowerCase());
  return {
    hi: hasRealFirst ? `${cleanFirst}, ${item.hi}` : item.hi,
    en: hasRealFirst ? `${cleanFirst}, ${item.en}` : item.en
  };
}
