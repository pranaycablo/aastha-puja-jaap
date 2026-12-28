/**
 * Canonical English & Hindi localization helpers for daily guidance,
 * AajKaDinModal, and MainLandingPage.
 *
 * Design principles:
 * - Uses stable identifiers and explicit dictionary lookups instead of fragile
 *   character-by-character Romanization.
 * - Preserves exact numeric time ranges, astrology outputs, and sacred mantras.
 * - Handles missing/undefined inputs safely without fabricating data.
 */

export const DEITY_EN_NAMES: Record<string, string> = {
  shiva: 'Lord Shiva',
  hanuman: 'Lord Hanuman',
  ram: 'Lord Rama',
  krishna: 'Lord Krishna',
  durga: 'Maa Durga',
  ganesha: 'Lord Ganesha',
  lakshmi: 'Maa Mahalakshmi',
  saraswati: 'Maa Saraswati',
  vishnu: 'Lord Vishnu',
  surya: 'Lord Surya',
  gayatri: 'Maa Gayatri',
  shani: 'Lord Shani',
  bhairav: 'Lord Kaal Bhairav'
};

export const RASHI_HI_TO_EN: Record<string, string> = {
  'मेष': 'Aries',
  'वृषभ': 'Taurus',
  'वृष': 'Taurus',
  'मिथुन': 'Gemini',
  'कर्क': 'Cancer',
  'सिंह': 'Leo',
  'कन्या': 'Virgo',
  'तुला': 'Libra',
  'वृश्चिक': 'Scorpio',
  'धनु': 'Sagittarius',
  'मकर': 'Capricorn',
  'कुंभ': 'Aquarius',
  'कुम्भ': 'Aquarius',
  'मीन': 'Pisces'
};

export const WEEKDAY_HI_TO_EN: Record<string, string> = {
  'रविवार': 'Sunday',
  'सोमवार': 'Monday',
  'मंगलवार': 'Tuesday',
  'बुधवार': 'Wednesday',
  'गुरुवार': 'Thursday',
  'बृहस्पतिवार': 'Thursday',
  'शुक्रवार': 'Friday',
  'शनिवार': 'Saturday'
};

export const PLANET_HI_TO_EN: Record<string, string> = {
  'सूर्य देव': 'Sun',
  'सूर्यदेव': 'Sun',
  'सूर्य': 'Sun',
  'चन्द्र देव': 'Moon',
  'चंद्र देव': 'Moon',
  'चन्द्र': 'Moon',
  'चंद्र': 'Moon',
  'मंगल देव': 'Mars',
  'मंगल': 'Mars',
  'बुध देव': 'Mercury',
  'बुध': 'Mercury',
  'देवगुरु बृहस्पति': 'Jupiter',
  'गुरु देव': 'Jupiter',
  'बृहस्पति': 'Jupiter',
  'गुरु': 'Jupiter',
  'शुक्र देव': 'Venus',
  'शुक्राचार्य': 'Venus',
  'शुक्र': 'Venus',
  'शनि देव': 'Saturn',
  'शनिदेव': 'Saturn',
  'शनि': 'Saturn',
  'राहु': 'Rahu',
  'केतु': 'Ketu'
};

export const NAVATARA_HI_TO_EN: Record<string, string> = {
  'जन्म तारा': 'Janma Tara (Birth Star)',
  'संपत तारा': 'Sampat Tara (Wealth Star)',
  'विपत तारा': 'Vipat Tara (Caution Star)',
  'क्षेम तारा': 'Kshem Tara (Well-being Star)',
  'प्रत्यरि तारा': 'Pratyari Tara (Obstacle Star)',
  'साधक तारा': 'Sadhak Tara (Achievement Star)',
  'वध / निधन तारा': 'Vadha Tara (High Caution Star)',
  'वध तारा': 'Vadha Tara (High Caution Star)',
  'मित्र तारा': 'Mitra Tara (Friendly Star)',
  'परम मित्र तारा': 'Param Mitra Tara (Best Friend Star)'
};

const HI_MONTH_TO_EN: [RegExp, string][] = [
  [/जनवरी/g, 'January'],
  [/फरवरी/g, 'February'],
  [/मार्च/g, 'March'],
  [/अप्रैल/g, 'April'],
  [/मई/g, 'May'],
  [/जून/g, 'June'],
  [/जुलाई/g, 'July'],
  [/अगस्त/g, 'August'],
  [/सितंबर|सितम्बर/g, 'September'],
  [/अक्टूबर/g, 'October'],
  [/नवंबर|नवम्बर/g, 'November'],
  [/दिसंबर|दिसम्बर/g, 'December']
];

/** Ordered longest-first so compound color phrases never corrupt into broken words. */
const COLOR_HI_TO_EN_PHRASES: [RegExp, string][] = [
  [/दूधिया सफेद/g, 'Pearl White'],
  [/चमकदार सफेद/g, 'Bright White'],
  [/चमकीला गुलाबी/g, 'Bright Pink'],
  [/गुलाबी श्वेत/g, 'Rose White'],
  [/मोतिया श्वेत|मोती श्वेत/g, 'Pearl White'],
  [/सुनहरा केसरिया/g, 'Golden Saffron'],
  [/पन्ना हरा/g, 'Emerald Green'],
  [/हल्दी पीला/g, 'Turmeric Yellow'],
  [/सिंदूरी लाल/g, 'Vermilion Red'],
  [/विद्युत नीला/g, 'Electric Blue'],
  [/आसमानी नीला/g, 'Sky Blue'],
  [/गहरा बैंगनी/g, 'Deep Purple'],
  [/गहरा नीला/g, 'Deep Blue'],
  [/गहरा हरा/g, 'Forest Green'],
  [/गहरा लाल/g, 'Deep Red'],
  [/गहरा नारंगी/g, 'Deep Orange'],
  [/हल्का नीला/g, 'Light Blue'],
  [/हल्का हरा/g, 'Light Green'],
  [/हल्का पीला/g, 'Light Yellow'],
  [/हल्का गुलाबी/g, 'Light Pink'],
  [/हल्का सफेद|हल्की सफेद/g, 'Off White'],
  [/रक्षा रंग/g, 'Protection Color'],
  [/राशि योग/g, 'Zodiac Harmony'],
  [/शुभ रंग/g, 'Lucky Color'],
  [/स्लेटी/g, 'Slate'],
  [/जामुनी/g, 'Purple'],
  [/सिंदूरी/g, 'Vermilion'],
  [/तोतिया/g, 'Parrot Green'],
  [/पिस्ता/g, 'Pistachio'],
  [/दूधिया/g, 'Milky White'],
  [/मैरून/g, 'Maroon'],
  [/समुद्री हरा/g, 'Sea Green'],
  [/समुद्री/g, 'Sea'],
  [/मटमैला/g, 'Earth Brown'],
  [/फिरोजी/g, 'Turquoise'],
  [/खाकी/g, 'Khaki'],
  [/भूरा/g, 'Brown'],
  [/क्रीम/g, 'Cream'],
  [/(?<![\u0900-\u097F])गहरा(?![\u0900-\u097F])/g, 'Deep'],
  [/(?<![\u0900-\u097F])हल्का(?![\u0900-\u097F])/g, 'Light'],
  [/(?<![\u0900-\u097F])(?:नीला|नीली|नीले)(?![\u0900-\u097F])/g, 'Blue'],
  [/(?<![\u0900-\u097F])लाल(?![\u0900-\u097F])/g, 'Red'],
  [/(?<![\u0900-\u097F])(?:हरा|हरी|हरे)(?![\u0900-\u097F])/g, 'Green'],
  [/(?<![\u0900-\u097F])(?:पीला|पीली|पीले)(?![\u0900-\u097F])/g, 'Yellow'],
  [/(?<![\u0900-\u097F])(?:सफेद|सफ़ेद|श्वेत)(?![\u0900-\u097F])/g, 'White'],
  [/(?<![\u0900-\u097F])(?:केसरिया|भगवा)(?![\u0900-\u097F])/g, 'Saffron'],
  [/(?<![\u0900-\u097F])गुलाबी(?![\u0900-\u097F])/g, 'Pink'],
  [/(?<![\u0900-\u097F])बैंगनी(?![\u0900-\u097F])/g, 'Purple'],
  [/(?<![\u0900-\u097F])(?:काला|काली|काले)(?![\u0900-\u097F])/g, 'Black'],
  [/(?<![\u0900-\u097F])(?:सुनहरा|स्वर्णिम)(?![\u0900-\u097F])/g, 'Golden'],
  [/(?<![\u0900-\u097F])नारंगी(?![\u0900-\u097F])/g, 'Orange'],
  [/(?<![\u0900-\u097F])(?:चांदी|सिल्वर)(?![\u0900-\u097F])/g, 'Silver'],
  [/(?<![\u0900-\u097F])(?:एवं|तथा|और|व)(?![\u0900-\u097F])/g, '&'],
  [/(?<![\u0900-\u097F])रंग(?![\u0900-\u097F])/g, 'Color']
];

const TIME_LABEL_HI_TO_EN: [RegExp, string][] = [
  [/अति सतर्कता/g, 'High Caution'],
  [/सामान्य सतर्कता/g, 'Normal Caution'],
  [/शुभ लाभ वेला|लाभ वेला/g, 'Labh Vela'],
  [/अभिजित मुहूर्त में/g, 'During Abhijit Muhurat'],
  [/अभिजित मुहूर्त/g, 'Abhijit Muhurat'],
  [/प्रातः अथवा दोपहर पूर्व/g, 'Morning or before noon'],
  [/पूरे दिन प्रभावी/g, 'Effective all day'],
  [/दोपहर भोजन से पूर्व/g, 'Before lunch'],
  [/संध्या काल/g, 'Evening'],
  [/प्रातःकाल/g, 'Morning'],
  [/प्रातः/g, 'Morning'],
  [/दोपहर/g, 'Afternoon'],
  [/(?<![\u0900-\u097F])से(?![\u0900-\u097F])/g, 'to'],
  [/बजे/g, '']
];

export const NAKSHATRA_HI_TO_EN: Record<string, string> = {
  'अश्विनी': 'Ashwini', 'भरणी': 'Bharani', 'कृत्तिका': 'Krittika',
  'रोहिणी': 'Rohini', 'मृगशिरा': 'Mrigashira', 'आर्द्रा': 'Ardra',
  'पुनर्वसु': 'Punarvasu', 'पुष्य': 'Pushya', 'अश्लेषा': 'Ashlesha',
  'मघा': 'Magha', 'पूर्वाफाल्गुनी': 'Purva Phalguni', 'उत्तराफाल्गुनी': 'Uttara Phalguni',
  'हस्त': 'Hasta', 'चित्रा': 'Chitra', 'स्वाती': 'Swati',
  'विशाखा': 'Vishakha', 'अनुराधा': 'Anuradha', 'ज्येष्ठा': 'Jyeshtha',
  'मूल': 'Mula', 'पूर्वाषाढ़ा': 'Purva Ashadha', 'उत्तराषाढ़ा': 'Uttara Ashadha',
  'श्रवण': 'Shravana', 'धनिष्ठा': 'Dhanishta', 'शतभिषा': 'Shatabhisha',
  'पूर्वाभाद्रपद': 'Purva Bhadrapada', 'उत्तराभाद्रपद': 'Uttara Bhadrapada', 'रेवती': 'Revati'
};

export function getLocalizedNakshatraName(raw: string | undefined, isEn: boolean): string {
  if (!raw) return '';
  if (!isEn) return raw;
  const trimmed = raw.trim().replace(/स्वाति/g, 'स्वाती');
  for (const [hi, en] of Object.entries(NAKSHATRA_HI_TO_EN)) {
    if (trimmed.includes(hi)) {
      const charanMatch = trimmed.match(/चरण\s*(\d+)/);
      return charanMatch ? `${en} (Pada ${charanMatch[1]})` : en;
    }
  }
  return trimmed;
}

export function getLocalizedDishaShool(raw: string | undefined, isEn: boolean): string {
  if (!raw) return '';
  if (!isEn) return raw;
  if (raw.includes('पूर्व')) return 'East Direction';
  if (raw.includes('पश्चिम')) return 'West Direction';
  if (raw.includes('उत्तर')) return 'North Direction';
  if (raw.includes('दक्षिण')) return 'South Direction';
  return raw;
}

export function getLocalizedDishaShoolRemedy(raw: string | undefined, isEn: boolean): string {
  if (!raw) return '';
  if (!isEn) return raw;
  if (raw.includes('गुड़') || raw.includes('धनिया')) return 'Have a small piece of jaggery or coriander seeds before departing.';
  if (raw.includes('सौंफ')) return 'Have a pinch of fennel seeds (saunf) before departing.';
  if (raw.includes('दर्पण') || raw.includes('दूध')) return 'Look in a mirror or sip a little milk before departing.';
  if (raw.includes('सरसों') || (raw.includes('दही') && raw.includes('पीली'))) return 'Have curd or yellow mustard seeds before departing.';
  if (raw.includes('शक्कर') || raw.includes('दही')) return 'Have a spoonful of sweet curd before departing.';
  if (raw.includes('अदरक') || raw.includes('तिल')) return 'Have a bit of ginger or sesame seeds before departing.';
  if (raw.includes('घी') || raw.includes('पान')) return 'Have a little ghee or betel leaf before departing.';
  return 'Pause briefly with a calm prayer before starting important travel.';
}

export function getLocalizedHealthSummary(
  isPersonalized: boolean,
  navataraEn: string,
  isEn: boolean,
  fallbackHi: string
): string {
  if (!isEn) return fallbackHi;
  if (!isPersonalized) {
    return 'Fresh morning air, hydration, and 10 minutes of quiet breathing or meditation support steady well-being today.';
  }
  const tara = navataraEn || 'today’s transit';
  return `Guided by ${tara}, keep your routine balanced, stay hydrated, avoid unnecessary stress, and take 10 minutes in the morning for quiet meditation.`;
}

export function getLocalizedCareerSummary(
  isPersonalized: boolean,
  luckyNumber: number | undefined,
  secondaryLuckyNumber: number | undefined,
  luckyTimeEn: string,
  isEn: boolean,
  fallbackHi: string
): string {
  if (!isEn) return fallbackHi;
  if (!isPersonalized) {
    return 'Patience and steady focus bring good progress at work. Seek trusted advice before making major financial decisions.';
  }
  const numNote = luckyNumber
    ? ` Favorable numbers for planning today are ${luckyNumber}${secondaryLuckyNumber ? ` and ${secondaryLuckyNumber}` : ''}.`
    : '';
  const timeNote = luckyTimeEn ? ` Key auspicious window: ${luckyTimeEn}.` : '';
  return `Prioritize steady execution, clear communication, and disciplined budgeting.${timeNote}${numNote}`;
}

export function getLocalizedForecastSummary(
  isPersonalized: boolean,
  userName: string,
  displayRashi: string,
  displayLagna: string,
  moolank: number | undefined,
  bhagyank: number | undefined,
  dayScorePercent: number | undefined,
  displayDay: string,
  displayRahuKaal: string,
  isEn: boolean,
  fallbackHi: string
): string {
  if (!isEn) return fallbackHi;
  if (!isPersonalized) {
    return `Today (${displayDay || 'Today'}) carries traditional spiritual focus. Add your birth details (name, date, time & place) to unlock personalized horoscope insights based on your Birth Moon Sign, Ascendant, and Numerology.`;
  }
  const scoreNote = dayScorePercent ? ` Today carries a ${dayScorePercent}% auspicious score.` : '';
  return `${userName}, based on your traditional birth chart, your Birth Moon Sign is ${displayRashi || '—'}, Ascendant is ${displayLagna || '—'}, and Birth/Destiny numbers are ${moolank ?? '—'}/${bhagyank ?? '—'}.${scoreNote} Focus on calm planning, steady work, and avoid rushing major decisions during Rahu Kaal (${displayRahuKaal || '—'}).`;
}

export function getLocalizedCharity(
  isPersonalized: boolean,
  rawHi: string | undefined,
  dayNameEn: string | undefined,
  isEn: boolean
): string {
  if (!isEn) return rawHi || '';
  if (!isPersonalized) {
    return `Offer food, clean water, or kind assistance to someone in need today (${dayNameEn || 'Today'}).`;
  }
  return `Traditional ${dayNameEn || 'daily'} charity: share food, clean water, or modest help with someone in need according to your capacity.`;
}

export function getLocalizedMagicPalm(
  rawHand: string | undefined,
  rawProcedure: string | undefined,
  rawEffect: string | undefined,
  isEn: boolean
): { hand: string; procedure: string; effect: string } {
  if (!isEn) {
    return {
      hand: rawHand || '',
      procedure: rawProcedure || '',
      effect: rawEffect || ''
    };
  }
  const hand = rawHand?.includes('बाईं') ? 'Left Palm' : rawHand?.includes('दाईं') ? 'Right Palm' : 'Left Palm';
  return {
    hand,
    procedure: 'Traditional symbolic practice: gently write your personal lucky number or sacred seed syllable on your palm with a non-toxic gel pen and focus quietly for 1 minute.',
    effect: 'Used traditionally as a mindfulness focus aid. Results vary by personal belief and effort.'
  };
}

export function getLocalizedWhatToDo(
  isPersonalized: boolean,
  displayShortColor: string,
  luckyTimeEn: string,
  isEn: boolean,
  rawList: { title: string; description: string; timing: string }[] | undefined
): { title: string; description: string; timing: string }[] {
  if (!isEn) return rawList || [];
  if (!isPersonalized) {
    return [
      {
        title: 'Begin the day with calm prayer',
        description: 'Spend 5–10 minutes in quiet gratitude or mantra repetition before checking messages.',
        timing: 'Morning'
      },
      {
        title: `Focus on steady priorities${luckyTimeEn ? ` (${luckyTimeEn})` : ''}`,
        description: 'Complete one meaningful pending task during your most alert window.',
        timing: luckyTimeEn || 'Morning or before noon'
      },
      {
        title: 'Offer a small act of kindness',
        description: 'Help someone in need or share water/food with birds as a traditional practice.',
        timing: 'Effective all day'
      }
    ];
  }
  return [
    {
      title: 'Follow calm, structured priorities',
      description: 'Use today’s traditional Navatara guidance as a gentle focus tool for steady progress.',
      timing: 'Morning or before noon'
    },
    {
      title: `Include auspicious color${displayShortColor ? `: ${displayShortColor}` : ''}`,
      description: 'Wearing or keeping a touch of your favorable color is traditionally believed to support balance.',
      timing: 'Effective all day'
    },
    {
      title: `Begin key tasks in the auspicious window`,
      description: 'Schedule important discussions or planning thoughtfully and stay grounded.',
      timing: luckyTimeEn || 'Before afternoon'
    }
  ];
}

export function getLocalizedWhatToAvoid(
  displayRahuKaal: string,
  displayDishaShool: string,
  isEn: boolean,
  rawList: { title: string; reason: string }[] | undefined
): { title: string; reason: string }[] {
  if (!isEn) return rawList || [];
  return [
    {
      title: 'Avoid rushing major decisions',
      reason: 'Haste or impatience can create avoidable mistakes during sensitive windows.'
    },
    {
      title: `Avoid heated arguments${displayRahuKaal ? ` during Rahu Kaal (${displayRahuKaal})` : ''}`,
      reason: 'Keep communication calm and postpone high-stakes commitments until after Rahu Kaal.'
    },
    {
      title: displayDishaShool ? `Be mindful for unnecessary travel (${displayDishaShool})` : 'Avoid unnecessary fatigue',
      reason: 'Plan travel and rest thoughtfully; traditional guidance is supportive, not restrictive.'
    }
  ];
}

export function getLocalizedDeityName(
  deityId: string | undefined,
  nameHi: string,
  titleEn: string | undefined,
  isEn: boolean
): string {
  if (!isEn) return nameHi;
  if (deityId && DEITY_EN_NAMES[deityId]) return DEITY_EN_NAMES[deityId];
  if (titleEn && titleEn.trim()) return titleEn.trim();
  return nameHi;
}

export function getLocalizedWeekday(
  dayNameHi: string | undefined,
  dayNameEn: string | undefined,
  isEn: boolean
): string {
  if (!isEn) return dayNameHi || '';
  if (dayNameEn && dayNameEn.trim()) return dayNameEn.trim();
  if (!dayNameHi) return '';
  const cleaned = dayNameHi.split('(')[0].trim();
  return WEEKDAY_HI_TO_EN[cleaned] || dayNameHi;
}

export function getLocalizedRashiName(raw: string | undefined, isEn: boolean): string {
  if (!raw) return '';
  if (!isEn) return raw;
  const trimmed = raw.trim();
  const parenMatch = trimmed.match(/\(([^)]+)\)/);
  if (parenMatch && /^[A-Za-z\s]+$/.test(parenMatch[1].trim())) {
    return parenMatch[1].trim();
  }
  const hiPart = trimmed.split('(')[0].trim();
  return RASHI_HI_TO_EN[hiPart] || trimmed;
}

export function getLocalizedLagnaName(raw: string | undefined, isEn: boolean): string {
  if (isEn && raw?.includes('अनिश्चित')) return 'Ascendant unavailable';
  if (!raw) return '';
  if (!isEn) return raw;
  const trimmed = raw.trim();
  const base = trimmed
    .replace(/लग्न/g, '')
    .replace(/\([^)]*\)/g, '')
    .trim();
  const enSign = RASHI_HI_TO_EN[base];
  if (enSign) return `${enSign} Ascendant`;
  // Handle already-English or mixed forms like "Taurus लग्न"
  if (/^[A-Za-z\s]+$/.test(base) && base.length > 0) {
    return /ascendant/i.test(base) ? base : `${base} Ascendant`;
  }
  return trimmed;
}

export function getLocalizedPlanetName(raw: string | undefined, isEn: boolean): string {
  if (!raw) return '';
  if (!isEn) return raw;
  const trimmed = raw.trim();
  const base = trimmed.split('(')[0].trim();
  return PLANET_HI_TO_EN[base] || trimmed;
}

export function getLocalizedNavataraName(raw: string | undefined, isEn: boolean): string {
  if (!raw) return '';
  if (!isEn) return raw;
  const base = raw.split('(')[0].trim();
  if (NAVATARA_HI_TO_EN[base]) return NAVATARA_HI_TO_EN[base];
  // Check substring keys if formatted with extra words
  for (const [hiKey, enVal] of Object.entries(NAVATARA_HI_TO_EN)) {
    if (raw.includes(hiKey)) return enVal;
  }
  const parenMatch = raw.match(/\(([^)]+)\)/);
  if (parenMatch && /^[A-Za-z\s]+$/.test(parenMatch[1].trim())) {
    return parenMatch[1].trim();
  }
  return raw;
}

export function getLocalizedColorText(raw: string | undefined, isEn: boolean): string {
  if (!raw) return '';
  if (!isEn) return raw;
  let out = raw;
  // Replace known weekdays & rashi names inside parenthetical context first
  for (const [hi, en] of Object.entries(WEEKDAY_HI_TO_EN)) {
    out = out.replace(new RegExp(hi, 'g'), en);
  }
  for (const [hi, en] of Object.entries(RASHI_HI_TO_EN)) {
    out = out.replace(new RegExp(`(?<![\\u0900-\\u097F])${hi}(?![\\u0900-\\u097F])`, 'g'), en);
  }
  for (const [pattern, replacement] of COLOR_HI_TO_EN_PHRASES) {
    out = out.replace(pattern, replacement);
  }
  return out
    .replace(/,\s*&/g, ' &')
    .replace(/\s{2,}/g, ' ')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .trim();
}

export function getLocalizedTimeRange(raw: string | undefined, isEn: boolean): string {
  if (!raw) return '';
  if (!isEn) return raw;
  let out = raw;
  for (const [pattern, replacement] of TIME_LABEL_HI_TO_EN) {
    out = out.replace(pattern, replacement);
  }
  return out.replace(/\s{2,}/g, ' ').trim();
}

export function getLocalizedGuidanceDate(raw: string | undefined, isEn: boolean): string {
  if (!raw) return '';
  if (!isEn) return raw;
  let out = raw;
  for (const [pattern, replacement] of HI_MONTH_TO_EN) {
    out = out.replace(pattern, replacement);
  }
  return out.replace(/\s{2,}/g, ' ').trim();
}

export function getLocalizedVerdictSummary(
  navataraRaw: string | undefined,
  dayScorePercent: number | undefined,
  isEn: boolean,
  fallbackHi: string
): string {
  if (!isEn) return fallbackHi;
  const tara = getLocalizedNavataraName(navataraRaw, true) || 'Daily Transit';
  const score = dayScorePercent ?? 0;
  if (score >= 92) return `${tara}: Highly auspicious & supportive day`;
  if (score >= 84) return `${tara}: Balanced, steady & harmonious day`;
  return `${tara}: Day for patience, calm focus & steady routine`;
}
