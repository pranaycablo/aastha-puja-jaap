/**
 * Aastha Puja Jaap - Vedic Kundali Narrative, Avakahada & Life Guidance Helper
 * Provides authentic calculations for:
 * 1. Avakahada Chakra (Paya, Varna, Yoni, Gana, Vashya, Nadi, Dasha Bhogya)
 * 2. Sade Sati / Dhaiya Lifetime Timeline Table
 * 3. User Life Status: How Life is Going, Ongoing Dasha & 2026-2027 Transit
 * 4. Critical Mistakes to Avoid (जीवन में क्या गलती नहीं करनी है)
 * 5. Strategic Decision Points (कहाँ सोच-समझ कर फैसला लें)
 * 6. Action Plan for a Better Future (भविष्य को उज्ज्वल बनाने के उपाय)
 * 7. Lal Kitab Golden Cautions & Remedies
 */

import { KundaliAnalysis } from './kundaliEngine';

export interface AvakahadaChakraResult {
  paya: string;            // तांबा / लोहा / चांदी / स्वर्ण
  varna: string;           // ब्राह्मण / क्षत्रिय / वैश्य / शूद्र
  yoni: string;            // मृग / गज / अश्व / सर्प / मूषक आदि
  gana: string;            // देव / मनुष्य / राक्षस
  vashya: string;          // कीट / चतुष्पद / द्विपद / जलचर / वनचर
  nadi: string;            // आदि / मध्य / अंत्य
  dashaBhogya: string;     // जैसे: Mer 6 Y 1 M 18 D
  lagnaSign: string;       // वृषभ आदि
  lagnaLord: string;       // शुक्र आदि
  moonSign: string;        // वृश्चिक आदि
  moonLord: string;        // मंगल आदि
  nakshatraName: string;   // ज्येष्ठा आदि
  nakshatraPada: number;   // 1 to 4
  nakshatraLord: string;   // बुध आदि
  anukoolBindu: {
    bhagyank: number;
    shubhAnk: string;
    ashubhAnk: string;
    shubhVarsh: string;
    shubhDin: string;
    shubhGraha: string;
    mitraRashi: string;
    shubhLagna: string;
    shubhDhatu: string;
    shubhRatna: string;
  };
  ghatakBindu: {
    ashubhDin: string;
    ashubhLagna: string;
    ashubhNakshatra: string;
    ashubhRashi: string;
    ashubhTithi: string;
    ashubhPrahar: string;
    ashubhGraha: string;
  };
}

export interface SadeSatiPhaseItem {
  index: number;
  type: 'साढ़े साती' | 'छोटी ढैय्या (शनि लघु चक्र) (ढैय्या)';
  shaniRashi: string;
  startDate: string;
  endDate: string;
  charan: 'उदय' | 'शिखर' | 'अस्त' | 'ढैय्या';
  isCurrent?: boolean;
}

export interface LifeGuidanceResult {
  pastLifeSummary: {
    heading: string;
    completedDashas: string;
    summary: string;
    lessonsLearned: string;
  };
  currentLifeStatus: {
    heading: string;
    summary: string;
    mentalPhysicalState: string;
    financialCareerTrend: string;
    activeDashaName: string;
    activeDashaPeriod: string;
  };
  futureLifeSummary: {
    heading: string;
    nextDashaName: string;
    nextDashaPeriod: string;
    summary: string;
    howToImproveFuture: string[];
  };
  tantraMantraYantra: {
    personalMantra: string;
    mantraVidhi: string;
    personalYantra: string;
    yantraVidhi: string;
    satvikTantra: string;
    vastuTip: string;
  };
  mistakesToAvoid: {
    title: string;
    reason: string;
    precaution: string;
  }[];
  decisionGuidance: {
    category: string;
    whenToDecide: string;
    whatToAvoid: string;
    shastricRule: string;
  }[];
  betterFutureRoadmap: {
    dailySpiritualRule: string;
    lifestyleSecret: string;
    financialMantra: string;
    socialConduct: string;
    auspiciousHabits: string[];
  };
  lalKitabCautions: {
    graha: string;
    house: number;
    caution: string;
    simpleRemedy: string;
  }[];
}

const NAKSHATRA_NAMES = [
  'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा',
  'पुनर्वसु', 'पुष्य', 'अश्लेषा', 'मघा', 'पूर्वाफाल्गुनी', 'उत्तराफाल्गुनी',
  'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
  'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा',
  'पूर्वाभाद्रपद', 'उत्तराभाद्रपद', 'रेवती'
];

const NAKSHATRA_YONIS: string[] = [
  'अश्व', 'गज', 'मेष', 'सर्प', 'सर्प', 'श्वान',
  'मार्जार', 'मेष', 'मार्जार', 'मूषक', 'मूषक', 'गौ',
  'महिष', 'व्याघ्र', 'महिष', 'व्याघ्र', 'मृग', 'मृग',
  'श्वान', 'वानर', 'नकुल', 'वानर', 'सिंह', 'अश्व',
  'सिंह', 'गौ', 'गज'
];

const NAKSHATRA_GANAS: string[] = [
  'देव', 'मनुष्य', 'राक्षस', 'मनुष्य', 'देव', 'मनुष्य',
  'देव', 'देव', 'राक्षस', 'राक्षस', 'मनुष्य', 'मनुष्य',
  'देव', 'राक्षस', 'देव', 'राक्षस', 'देव', 'राक्षस',
  'राक्षस', 'मनुष्य', 'मनुष्य', 'देव', 'राक्षस', 'राक्षस',
  'मनुष्य', 'मनुष्य', 'देव'
];

const NAKSHATRA_NADIS: string[] = [
  'आदि', 'मध्य', 'अंत्य', 'अंत्य', 'मध्य', 'आदि',
  'आदि', 'मध्य', 'अंत्य', 'अंत्य', 'मध्य', 'आदि',
  'आदि', 'मध्य', 'अंत्य', 'अंत्य', 'मध्य', 'आदि',
  'आदि', 'मध्य', 'अंत्य', 'अंत्य', 'मध्य', 'आदि',
  'आदि', 'मध्य', 'अंत्य'
];

export function calculateAvakahadaDetails(kundali: KundaliAnalysis, dob: string): AvakahadaChakraResult {
  const nakIndex = NAKSHATRA_NAMES.findIndex(n => kundali.nakshatra.includes(n)) >= 0
    ? NAKSHATRA_NAMES.findIndex(n => kundali.nakshatra.includes(n))
    : 17; // Default: ज्येष्ठा

  const yoni = NAKSHATRA_YONIS[nakIndex] || 'मृग';
  const gana = NAKSHATRA_GANAS[nakIndex] || 'राक्षस';
  const nadi = NAKSHATRA_NADIS[nakIndex] || 'आदि';

  // Moon house from lagna
  const moonHouse = kundali.planets.find(p => p.name === 'Moon' || p.hindiName.includes('चन्द्र'))?.house || 7;

  // Paya calculation
  let paya = 'तांबा (ताम्र)';
  if ([1, 6, 11].includes(moonHouse)) paya = 'स्वर्ण (सोना)';
  else if ([2, 5, 9].includes(moonHouse)) paya = 'चांदी (रजत)';
  else if ([3, 7, 10].includes(moonHouse)) paya = 'तांबा (ताम्र)';
  else paya = 'लोहा (लौह)';

  // Varna calculation by Moon sign
  const scSign = kundali.moonSign;
  let varna = 'ब्राह्मण';
  let vashya = 'कीट';
  if (scSign.includes('कर्क') || scSign.includes('वृश्चिक') || scSign.includes('मीन')) {
    varna = 'ब्राह्मण';
    vashya = scSign.includes('वृश्चिक') ? 'कीट' : 'जलचर';
  } else if (scSign.includes('मेष') || scSign.includes('सिंह') || scSign.includes('धनु')) {
    varna = 'क्षत्रिय';
    vashya = scSign.includes('सिंह') ? 'वनचर' : 'चतुष्पद';
  } else if (scSign.includes('वृषभ') || scSign.includes('कन्या') || scSign.includes('मकर')) {
    varna = 'वैश्य';
    vashya = scSign.includes('कन्या') ? 'द्विपद (मनुष्य)' : 'चतुष्पद';
  } else {
    varna = 'शूद्र';
    vashya = 'द्विपद (मनुष्य)';
  }

  // Dasha Bhogya calculation (clean years, months, days with rollover — no '30 दिन' or 0->6 bug)
  const rawBal = kundali.vimshottariDasha.balanceYearsAtBirth;
  const remTotalYears = Number.isFinite(Number(rawBal)) ? Math.max(0, Number(rawBal)) : 0;
  let remY = Math.floor(remTotalYears);
  const remTotalMonths = (remTotalYears - remY) * 12;
  let remM = Math.floor(remTotalMonths);
  let remD = Math.round((remTotalMonths - remM) * 30);
  if (remD >= 30) {
    remD = 0;
    remM += 1;
  }
  if (remM >= 12) {
    remM = 0;
    remY += 1;
  }
  const dashaLord = kundali.nakshatraLordHi || 'बुध';
  const dashaBhogya = `${dashaLord} ${remY} वर्ष ${remM} माह ${remD} दिन`;

  // Compute Bhagyank from DOB safely
  const dobDigits = (dob || '').replace(/\D/g, '');
  let bhagyank = 1;
  if (dobDigits.length > 0) {
    let sum = dobDigits.split('').reduce((acc, ch) => acc + parseInt(ch, 10), 0);
    while (sum > 9) {
      sum = sum.toString().split('').reduce((acc, ch) => acc + parseInt(ch, 10), 0);
    }
    bhagyank = sum || 1;
  }

  const RASHI_NAMES_ORDER = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];
  const moonClean = kundali.moonSign.split('(')[0].trim().replace(/कुम्भ/g, 'कुंभ');
  const mIdx = Math.max(0, RASHI_NAMES_ORDER.findIndex((r) => moonClean.includes(r)));

  const RASHI_AVAKAHADA_TABLE: Record<number, {
    shubhAnk: string; ashubhAnk: string; shubhDin: string; mitraRashi: string;
    shubhLagna: string; shubhDhatu: string; shubhRatna: string;
    ghatakDin: string; ghatakLagna: string; ghatakNakshatra: string; ghatakRashi: string; ghatakTithi: string;
  }> = {
    0: { shubhAnk: '1, 3, 9', ashubhAnk: '4, 8', shubhDin: 'मंगलवार, रविवार, गुरुवार', mitraRashi: 'सिंह, धनु, कर्क', shubhLagna: 'मेष, सिंह, धनु', shubhDhatu: 'तांबा व सुवर्ण', shubhRatna: 'लाल मूंगा, माणिक्य', ghatakDin: 'शनिवार (सायंकाल सावधानी)', ghatakLagna: 'कन्या / मकर', ghatakNakshatra: 'मघा', ghatakRashi: 'कन्या', ghatakTithi: '1, 6, 11' },
    1: { shubhAnk: '2, 6, 7', ashubhAnk: '3, 9', shubhDin: 'शुक्रवार, बुधवार, शनिवार', mitraRashi: 'मकर, तुला, कुंभ', shubhLagna: 'वृषभ, कन्या, मकर', shubhDhatu: 'चांदी व प्लैटिनम', shubhRatna: 'ओपल/हीरा, पन्ना', ghatakDin: 'मंगलवार (धैर्य रखें)', ghatakLagna: 'वृश्चिक / धनु', ghatakNakshatra: 'हस्त', ghatakRashi: 'धनु', ghatakTithi: '5, 10, 15' },
    2: { shubhAnk: '3, 5, 6', ashubhAnk: '2, 8', shubhDin: 'बुधवार, शुक्रवार', mitraRashi: 'तुला, कुंभ, कन्या', shubhLagna: 'मिथुन, तुला, कुंभ', shubhDhatu: 'कांसा व चांदी', shubhRatna: 'पन्ना, हीरा', ghatakDin: 'सोमवार', ghatakLagna: 'वृश्चिक / मकर', ghatakNakshatra: 'स्वाती', ghatakRashi: 'कुंभ', ghatakTithi: '2, 7, 12' },
    3: { shubhAnk: '2, 4, 7', ashubhAnk: '6, 8', shubhDin: 'सोमवार, मंगलवार, गुरुवार', mitraRashi: 'वृश्चिक, मीन, मेष', shubhLagna: 'कर्क, वृश्चिक, मीन', shubhDhatu: 'चांदी व मोती-स्वर्ण', shubhRatna: 'सफेद मोती, पुखराज', ghatakDin: 'बुधवार', ghatakLagna: 'मकर / कुंभ', ghatakNakshatra: 'अनुराधा', ghatakRashi: 'मकर', ghatakTithi: '2, 7, 12' },
    4: { shubhAnk: '1, 4, 5', ashubhAnk: '6, 8', shubhDin: 'रविवार, मंगलवार, गुरुवार', mitraRashi: 'मेष, धनु, वृश्चिक', shubhLagna: 'सिंह, मेष, धनु', shubhDhatu: 'सुवर्ण व तांबा', shubhRatna: 'माणिक्य, मूंगा', ghatakDin: 'शनिवार', ghatakLagna: 'कुंभ / मकर', ghatakNakshatra: 'मूल', ghatakRashi: 'मकर / कुंभ', ghatakTithi: '3, 8, 13' },
    5: { shubhAnk: '5, 6, 3', ashubhAnk: '1, 9', shubhDin: 'बुधवार, शुक्रवार', mitraRashi: 'वृषभ, मकर, मिथुन', shubhLagna: 'कन्या, वृषभ, मकर', shubhDhatu: 'चांदी व पीतल', shubhRatna: 'पन्ना, ओपल', ghatakDin: 'शनिवार', ghatakLagna: 'मीन / मेष', ghatakNakshatra: 'श्रवण', ghatakRashi: 'मीन', ghatakTithi: '5, 10, 15' },
    6: { shubhAnk: '6, 5, 8', ashubhAnk: '1, 9', shubhDin: 'शुक्रवार, शनिवार, बुधवार', mitraRashi: 'मिथुन, कुंभ, वृषभ', shubhLagna: 'तुला, मिथुन, कुंभ', shubhDhatu: 'चांदी व स्टील', shubhRatna: 'हीरा/ओपल, नीलम', ghatakDin: 'गुरुवार', ghatakLagna: 'मेष / मीन', ghatakNakshatra: 'शतभिषा', ghatakRashi: 'मीन / मेष', ghatakTithi: '4, 9, 14' },
    7: { shubhAnk: '1, 2, 9', ashubhAnk: '5, 6', shubhDin: 'मंगलवार, सोमवार, गुरुवार', mitraRashi: 'कर्क, मीन, मेष', shubhLagna: 'वृश्चिक, कर्क, मीन', shubhDhatu: 'तांबा व सुवर्ण', shubhRatna: 'लाल मूंगा, पुखराज', ghatakDin: 'शुक्रवार', ghatakLagna: 'वृषभ / तुला', ghatakNakshatra: 'रेवती', ghatakRashi: 'वृषभ / कुंभ', ghatakTithi: '1, 6, 11' },
    8: { shubhAnk: '3, 9, 1', ashubhAnk: '6, 8', shubhDin: 'गुरुवार, रविवार, मंगलवार', mitraRashi: 'मेष, सिंह, मीन', shubhLagna: 'धनु, मेष, सिंह', shubhDhatu: 'सुवर्ण व पीतल', shubhRatna: 'पीला पुखराज, मूंगा', ghatakDin: 'शुक्रवार', ghatakLagna: 'मिथुन / कन्या', ghatakNakshatra: 'भरणी', ghatakRashi: 'कन्या / तुला', ghatakTithi: '3, 8, 13' },
    9: { shubhAnk: '8, 4, 6', ashubhAnk: '1, 2', shubhDin: 'शनिवार, शुक्रवार, बुधवार', mitraRashi: 'वृषभ, कन्या, कुंभ', shubhLagna: 'मकर, वृषभ, कन्या', shubhDhatu: 'लोहा, चांदी व पंचधातु', shubhRatna: 'नीलम/जमुनिया, पन्ना', ghatakDin: 'मंगलवार', ghatakLagna: 'कर्क / सिंह', ghatakNakshatra: 'रोहिणी', ghatakRashi: 'सिंह', ghatakTithi: '4, 9, 14' },
    10: { shubhAnk: '8, 5, 6', ashubhAnk: '1, 9', shubhDin: 'शनिवार, शुक्रवार, बुधवार', mitraRashi: 'मिथुन, तुला, मकर', shubhLagna: 'कुंभ, मिथुन, तुला', shubhDhatu: 'पंचधातु व चांदी', shubhRatna: 'नीलम/नीली, ओपल', ghatakDin: 'गुरुवार', ghatakLagna: 'सिंह / कर्क', ghatakNakshatra: 'आर्द्रा', ghatakRashi: 'कर्क', ghatakTithi: '4, 9, 14' },
    11: { shubhAnk: '3, 7, 2', ashubhAnk: '4, 8', shubhDin: 'गुरुवार, सोमवार, मंगलवार', mitraRashi: 'कर्क, वृश्चिक, धनु', shubhLagna: 'मीन, कर्क, वृश्चिक', shubhDhatu: 'सुवर्ण व पीतल', shubhRatna: 'पीला पुखराज, मोती', ghatakDin: 'शुक्रवार', ghatakLagna: 'कन्या / कुंभ', ghatakNakshatra: 'आश्लेषा', ghatakRashi: 'सिंह / कुंभ', ghatakTithi: '5, 10, 15' },
  };
  const rMeta = RASHI_AVAKAHADA_TABLE[mIdx] || RASHI_AVAKAHADA_TABLE[0];
  const shubhYears = [bhagyank, bhagyank + 9, bhagyank + 18, bhagyank + 27, bhagyank + 36, bhagyank + 45]
    .filter((y) => y >= 18)
    .slice(0, 5)
    .join(', ');

  return {
    paya,
    varna,
    yoni,
    gana,
    vashya,
    nadi,
    dashaBhogya,
    lagnaSign: kundali.lagnaSign.split('(')[0].trim(),
    lagnaLord: kundali.lagnaLord,
    moonSign: moonClean,
    moonLord: kundali.moonSignLord,
    nakshatraName: kundali.nakshatra,
    nakshatraPada: kundali.charan || 3,
    nakshatraLord: kundali.nakshatraLordHi,
    anukoolBindu: {
      bhagyank,
      shubhAnk: rMeta.shubhAnk,
      ashubhAnk: rMeta.ashubhAnk,
      shubhVarsh: shubhYears || '21, 28, 35, 42, 49',
      shubhDin: rMeta.shubhDin,
      shubhGraha: `${kundali.lagnaLord}, ${kundali.moonSignLord}`,
      mitraRashi: rMeta.mitraRashi,
      shubhLagna: rMeta.shubhLagna,
      shubhDhatu: rMeta.shubhDhatu,
      shubhRatna: rMeta.shubhRatna
    },
    ghatakBindu: {
      ashubhDin: rMeta.ghatakDin,
      ashubhLagna: rMeta.ghatakLagna,
      ashubhNakshatra: rMeta.ghatakNakshatra,
      ashubhRashi: rMeta.ghatakRashi,
      ashubhTithi: `${rMeta.ghatakTithi} (घातक तिथियां)`,
      ashubhPrahar: 'प्रथम / संधिकाल प्रहर',
      ashubhGraha: kundali.doshAnalysis.challengingPlanet
    }
  };
}

export function calculateSadeSatiTimeline(moonSign: string, dobString: string): SadeSatiPhaseItem[] {
  const RASHI_NAMES_ORDER = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];
  const cleanMoon = (moonSign || '').split('(')[0].trim().replace(/कुम्भ/g, 'कुंभ');
  const moonIdx = Math.max(0, RASHI_NAMES_ORDER.findIndex((r) => cleanMoon.includes(r)));

  let birthYear = 1995;
  try {
    const cleanDob = (dobString || '').trim();
    const parts = cleanDob.split(cleanDob.includes('/') ? '/' : '-').map((n) => parseInt(n, 10));
    if (parts.length === 3) {
      const y = parts[0] > 1000 ? parts[0] : parts[2];
      if (!isNaN(y) && y > 1900 && y < 2100) birthYear = y;
    }
  } catch {
    // ignore
  }

  const MEEN_INGRESS_YEAR = 2025.25;
  const SATURN_SIGN_YEARS = 29.46 / 12;
  const nowYear = new Date().getFullYear() + new Date().getMonth() / 12;

  const formatApproxDate = (decimalYr: number) => {
    const yr = Math.floor(decimalYr);
    const mo = Math.min(12, Math.max(1, Math.floor((decimalYr - yr) * 12) + 1));
    return `01/${String(mo).padStart(2, '0')}/${yr}`;
  };

  const targetOffsets: Array<{ offset: number; type: 'साढ़े साती' | 'छोटी ढैय्या (शनि लघु चक्र) (ढैय्या)'; charan: 'ढैय्या' | 'उदय' | 'शिखर' | 'अस्त'; labelSuffix: string }> = [
    { offset: 11, type: 'साढ़े साती', charan: 'उदय', labelSuffix: '(12वां भाव)' },
    { offset: 0, type: 'साढ़े साती', charan: 'शिखर', labelSuffix: '(चन्द्र राशि)' },
    { offset: 1, type: 'साढ़े साती', charan: 'अस्त', labelSuffix: '(द्वितीय भाव)' },
    { offset: 3, type: 'छोटी ढैय्या (शनि लघु चक्र) (ढैय्या)', charan: 'ढैय्या', labelSuffix: '(चतुर्थ भाव)' },
    { offset: 7, type: 'छोटी ढैय्या (शनि लघु चक्र) (ढैय्या)', charan: 'ढैय्या', labelSuffix: '(अष्टम भाव)' },
  ];

  const phases: Array<{ start: number; end: number; type: 'साढ़े साती' | 'छोटी ढैय्या (शनि लघु चक्र) (ढैय्या)'; shaniRashi: string; charan: 'ढैय्या' | 'उदय' | 'शिखर' | 'अस्त' }> = [];
  for (let cycle = -2; cycle <= 3; cycle++) {
    for (const t of targetOffsets) {
      const satSignIdx = (moonIdx + t.offset) % 12;
      const stepsFromMeen = satSignIdx - 11 + cycle * 12;
      const start = MEEN_INGRESS_YEAR + stepsFromMeen * SATURN_SIGN_YEARS;
      const end = start + SATURN_SIGN_YEARS;
      if (end >= birthYear && start <= birthYear + 85) {
        phases.push({
          start,
          end,
          type: t.type,
          shaniRashi: `${RASHI_NAMES_ORDER[satSignIdx]} ${t.labelSuffix}`,
          charan: t.charan,
        });
      }
    }
  }

  phases.sort((a, b) => a.start - b.start);

  return phases.slice(0, 10).map((p, idx) => ({
    index: idx + 1,
    type: p.type,
    shaniRashi: p.shaniRashi,
    startDate: formatApproxDate(p.start),
    endDate: formatApproxDate(p.end),
    charan: p.charan,
    isCurrent: nowYear >= p.start && nowYear < p.end,
  }));
}

export function getLifeGuidanceNarrative(kundali: KundaliAnalysis, name: string): LifeGuidanceResult {
  const timeline = kundali.vimshottariDasha.dashaTimeline || [];
  const currentIdx = Math.max(0, timeline.findIndex((d) => d.isCurrent));
  const currentDashaObj = timeline[currentIdx];
  const pastDashaObjs = timeline.slice(0, currentIdx);
  const nextDashaObj = timeline[currentIdx + 1] || null;

  const currentDasha = kundali.vimshottariDasha.currentMahadasha || currentDashaObj?.planetHi || 'सूर्य';
  const currentAntar = kundali.vimshottariDasha.currentAntardasha || `${currentDasha} अंतरदशा`;
  const activePeriodStr = currentDashaObj
    ? `वर्ष ${currentDashaObj.startYear} से ${currentDashaObj.endYear}`
    : 'वर्तमान सक्रिय चरण';

  const lagna = kundali.lagnaSign.split('(')[0].trim();
  const moon = kundali.moonSign.split('(')[0].trim();
  const challenging = kundali.doshAnalysis.challengingPlanet || 'शनि / राहु';
  const favorable = kundali.doshAnalysis.favorablePlanet || kundali.lagnaLord;
  const avakahada = calculateAvakahadaDetails(kundali, kundali.dob);

  const PLANET_TMT_MAP: Record<string, { mantra: string; vidhi: string; yantra: string; yantraVidhi: string; tantra: string; vastu: string }> = {
    'सूर्य': {
      mantra: 'ॐ घृणि सूर्याय नमः (या आदित्य हृदय स्तोत्र)',
      vidhi: 'प्रातः सूर्योदय वेला में पूर्व मुख कर तांबे के लोटे से जल अर्पित करते हुए 108 जप करें।',
      yantra: 'श्री सूर्य यंत्र (ताम्र पत्र पर)',
      yantraVidhi: 'रविवार प्रातः लाल चन्दन लगाकर घर के पूर्व कोण में स्थापित करें।',
      tantra: 'रविवार को गुड़ व गेहूं का दान करें तथा पिता/वरिष्ठों का चरण स्पर्श कर आशीर्वाद लें।',
      vastu: 'घर की पूर्व दिशा को खुला, रोशन व स्वच्छ रखें — भारी कबाड़ पूर्व में न रखें।'
    },
    'चन्द्रमा': {
      mantra: 'ॐ सों सोमाय नमः / ॐ नमः शिवाय',
      vidhi: 'सोमवार प्रातः या रात्रि में सफेद आसन पर बैठकर रुद्राक्ष/मोती माला से 108 जप करें।',
      yantra: 'श्री चन्द्र यंत्र (चांदी या भोजपत्र पर)',
      yantraVidhi: 'सोमवार को कच्चे दूध व गंगाजल से स्नान कराकर उत्तर-पश्चिम (वायव्य) में रखें।',
      tantra: 'सोमवार को शिवलिंग पर कच्चा दूध अर्पित करें और चांदी के गिलास में जल पिएं।',
      vastu: 'घर के उत्तर-पश्चिम व ईशान कोण में जल-स्रोत स्वच्छ रखें, टपकते नल तुरंत ठीक कराएं।'
    },
    'मंगल': {
      mantra: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः / हनुमान चालीसा',
      vidhi: 'मंगलवार सायं लाल आसन पर बैठकर चमेली तेल का दीपक जलाकर 108 जप करें।',
      yantra: 'श्री मंगल (ऋणमोचक / भूमि) यंत्र',
      yantraVidhi: 'मंगलवार को सिंदूर का तिलक लगाकर पूजा स्थल की दक्षिण दिशा में स्थापित करें।',
      tantra: 'मंगलवार को बंदरों/गाय को गुड़-चना खिलाएं और सुंदरकांड का पाठ करें।',
      vastu: 'दक्षिण दिशा में लाल रंग या तांबे का पिरामिड रखें; दक्षिण में मुख्य जल टंकी न रखें।'
    },
    'बुध': {
      mantra: 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः / ॐ गं गणपतये नमः',
      vidhi: 'बुधवार प्रातः हरे वस्त्र या कुशा आसन पर बैठकर 108 बार शांत मन से जप करें।',
      yantra: 'श्री बुध यंत्र / गणेश लक्ष्मी यंत्र',
      yantraVidhi: 'बुधवार को दूर्वा अर्पित कर उत्तर दिशा के पूजा पटल या कार्य डेस्क पर रखें।',
      tantra: 'बुधवार को गौ माता को हरा चारा (पालक) खिलाएं व कन्याओं को मिश्री-इलायची दें।',
      vastu: 'घर की उत्तर दिशा व अध्ययन/व्यापार टेबल को व्यवस्थित और हरा-भरा (तुलसी/मनी प्लांट) रखें।'
    },
    'गुरु': {
      mantra: 'ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः / ॐ नमो भगवते वासुदेवाय',
      vidhi: 'गुरुवार प्रातः हल्दी/केसर का तिलक लगाकर पीले आसन पर 108 बार तुलसी माला से जप करें।',
      yantra: 'श्री बृहस्पति यंत्र / श्री यंत्र',
      yantraVidhi: 'गुरुवार को हल्दी से पूजन कर ईशान कोण (उत्तर-पूर्व) में स्थापित करें।',
      tantra: 'गुरुवार को केले के वृक्ष में हल्दी मिश्रित जल चढ़ाएं और पीली वस्तु/चने की दाल का दान करें।',
      vastu: 'ईशान कोण (उत्तर-पूर्व) में पूजा घर व भारी कीमती ग्रंथ रखें — जूते-चप्पल इस कोने में न रखें।'
    },
    'शुक्र': {
      mantra: 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः / श्री सूक्त',
      vidhi: 'शुक्रवार सायं शुद्ध इत्र लगाकर स्फटिक माला से 108 बार जप करें।',
      yantra: 'श्री शुक्र यंत्र / महा-श्री यंत्र',
      yantraVidhi: 'शुक्रवार को गुलाब पुष्प अर्पित कर तिजोरी या आग्नेय कोण में स्थापित करें।',
      tantra: 'शुक्रवार को सफेद मिठाई या खीर का कन्याओं को भोग लगाएं व जीवनसाथी का सम्मान करें।',
      vastu: 'आग्नेय कोण (दक्षिण-पूर्व) को स्वच्छ व सुगंधित रखें; बेडरूम में टूटे शीशे न रखें।'
    },
    'शनि': {
      mantra: 'ॐ शं शनैश्चराय नमः / महामृत्युंजय मंत्र',
      vidhi: 'शनिवार सूर्यास्त के बाद सरसों तेल का दीपक जलाकर नीले/काले आसन पर 108 जप करें।',
      yantra: 'श्री शनि रक्षा यंत्र / नवग्रह संतुलन यंत्र',
      yantraVidhi: 'शनिवार सायं सरसों तेल का तिलक कर पश्चिम दिशा में स्थापित करें।',
      tantra: 'शनिवार को पीपल के नीचे चौमुखी सरसों तेल का दीपक जलाएं व निर्धन को अन्न/काले तिल दान करें।',
      vastu: 'पश्चिम दिशा में अंधेरा व गंदगी न होने दें; घर में बंद घड़ियां व जंक लोहा तुरंत हटाएं।'
    },
    'राहु': {
      mantra: 'ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः / श्री कालभैरव अष्टक',
      vidhi: 'शनिवार सायं चंदन धूप जलाकर 108 बार जप करें व शिवलिंग पर जल चढ़ाएं।',
      yantra: 'श्री राहु शांति / कालसर्प निवारण यंत्र',
      yantraVidhi: 'शनिवार को गोमूत्र/गंगाजल से शुद्ध कर नैऋत्य कोण (दक्षिण-पश्चिम) में रखें।',
      tantra: 'पक्षियों को सप्तधान्य (7 अनाज) डालें व काले श्वान को रोटी दें।',
      vastu: 'नैऋत्य कोण (दक्षिण-पश्चिम) को भारी व बंद रखें; मुख्य द्वार के सामने कूड़ादान न रखें।'
    },
    'केतु': {
      mantra: 'ॐ स्रां स्रीं स्रौं सः केतवे नमः / श्री गणेश अथर्वशीर्ष',
      vidhi: 'मंगलवार या शनिवार प्रातः गणपति के सम्मुख 108 बार जप करें।',
      yantra: 'श्री केतु यंत्र / श्री गणेश कवच यंत्र',
      yantraVidhi: 'मंगलवार को केसर तिलक कर पूजा स्थल पर स्थापित करें।',
      tantra: 'दो रंग के श्वान को मीठी रोटी दें व मंदिर में तिकोना ध्वज चढ़ाएं।',
      vastu: 'घर के ब्रह्मस्थान (मध्य भाग) को खाली व स्वच्छ रखें।'
    }
  };
  const TMT_ALIASES: Record<string, string> = {
    'चन्द्र': 'चन्द्रमा',
    'चंद्र': 'चन्द्रमा',
    'चंद्रमा': 'चन्द्रमा',
    'बृहस्पति': 'गुरु',
  };
  const dashaKey = TMT_ALIASES[currentDasha] || currentDasha;
  const lagnaKey = TMT_ALIASES[kundali.lagnaLord] || kundali.lagnaLord;
  const tmt = PLANET_TMT_MAP[dashaKey] || PLANET_TMT_MAP[lagnaKey] || PLANET_TMT_MAP['गुरु'];

  const mistakes: LifeGuidanceResult['mistakesToAvoid'] = [
    {
      title: `${lagna} लग्न व ${moon} चन्द्र के अनुसार आवेग में निर्णय न लें`,
      reason: `आपकी कुण्डली में वर्तमान ${currentDasha} महादशा (${activePeriodStr}) और ${challenging} का प्रभाव जल्दबाजी में लिए गए फैसलों से हानि करा सकता है।`,
      precaution: `किसी भी बड़े आर्थिक या पारिवारिक निर्णय पर कम से कम 24 घंटे रुककर और अपने शुभ दिन (${avakahada.anukoolBindu.shubhDin}) में ही मुहर लगाएं।`
    },
    ...(kundali.doshAnalysis.isManglik
      ? [{
          title: 'क्रोध, वाणी की कठोरता व बिना कुण्डली मिलान के विवाद से बचें',
          reason: `आपकी पत्रिका में ${kundali.doshAnalysis.manglikSeverity} सक्रिय है, जो संबंधों व साझेदारी में अनावश्यक टकराव पैदा कर सकता है।`,
          precaution: 'मंगलवार को किसी से उग्र बहस न करें, और नए व्यवसाय या विवाह में लिखित व शांत संवाद को प्राथमिकता दें।'
        }]
      : []),
    ...(kundali.doshAnalysis.hasKaalSarp || kundali.doshAnalysis.hasGuruChandal
      ? [{
          title: 'शॉर्टकट, सट्टेबाजी व भ्रामक योजनाओं में पूंजी न फँसाएं',
          reason: `कुण्डली में ${kundali.doshAnalysis.hasKaalSarp ? kundali.doshAnalysis.kaalSarpType : 'गुरु चांडाल योग'} का प्रभाव आकस्मिक लोभ दिखाकर धन अटका सकता है।`,
          precaution: 'बिना जांच-पड़ताल के किसी की गारंटी न लें और केवल सुरक्षित (भूमि, सोना, एफडी) निवेश ही चुनें।'
        }]
      : [{
          title: 'दूसरों के वित्तीय संकट की गारंटी (Surety) कतई न लें',
          reason: `आपकी ${currentDasha} महादशा में ${challenging} के संतुलन हेतु अनजान/उधार लेन-देन से दूर रहना अनिवार्य है।`,
          precaution: 'मित्र या रिश्तेदार कितने भी करीबी हों, बैंक लोन या उधार के कागज़ पर व्यक्तिगत गारंटर न बनें।'
        }]),
    ...(!kundali.doshAnalysis.sadeSatiStatus.includes('मुक्त')
      ? [{
          title: `${kundali.doshAnalysis.sadeSatiStatus.split('(')[0].trim()} में आलस्य व नियमों की अनदेखी न करें`,
          reason: 'वर्तमान शनि गोचर परिश्रम की परीक्षा लेता है — शॉर्टकट या कानूनी लापरवाही से देरी होती है।',
          precaution: 'शनिवार को किसी निर्धन/श्रमिक का अपमान न करें और वाहन चलाते समय पूर्ण सतर्कता रखें।'
        }]
      : [{
          title: 'कार्यस्थल पर गुप्त योजनाएं समय से पहले उजागर न करें',
          reason: `${moon} राशि और ${kundali.nakshatra} नक्षत्र वालों को काम पूरा होने से पहले चर्चा करने पर नजर/बाधा का सामना करना पड़ता है।`,
          precaution: 'जब तक कार्य पूर्ण न हो जाए, अपनी योजनाओं को गोपनीय रखें और प्रतिदिन प्रातः इष्ट मंत्र से दिन आरंभ करें।'
        }])
  ];

  const decisions: LifeGuidanceResult['decisionGuidance'] = [
    {
      category: `करियर व आर्थिक उन्नति (${lagna} लग्न अनुसार)`,
      whenToDecide: `${avakahada.anukoolBindu.shubhDin} तथा शुक्ल पक्ष में नए अनुबंध व पद परिवर्तन करें।`,
      whatToAvoid: `${currentDasha} महादशा में बिना दूसरा पक्का विकल्प रखे वर्तमान नौकरी या व्यवसाय अचानक न छोड़ें।`,
      shastricRule: `दशम भाव व लग्नेश ${kundali.lagnaLord} को बल देने हेतु "${tmt.mantra}" का नित्य जप करें।`
    },
    {
      category: `भूमि, वाहन व बड़ा निवेश (${moon} राशि अनुसार)`,
      whenToDecide: 'अपने शुभ वार में, कागजात की पूर्ण जांच के बाद ही अग्रिम राशि दें।',
      whatToAvoid: kundali.doshAnalysis.isManglik
        ? 'मंगलवार को विवादित भूमि या बिना टाइटल जांच के प्रॉपर्टी में पैसा न फँसाएं।'
        : `राहुकाल एवं अपने घातक दिन (${avakahada.ghatakBindu.ashubhDin}) में संपत्ति का बयाना या बड़ा कर्ज लेन-देन न करें।`,
      shastricRule: `चतुर्थ भाव की स्थिरता हेतु ${tmt.vastu}`
    },
    {
      category: 'विवाह, परिवार व मानसिक शांति',
      whenToDecide: 'परिवार के बड़ों के आशीर्वाद व धैर्यपूर्वक संवाद से ही संवेदनशील विषय सुलझाएं।',
      whatToAvoid: kundali.doshAnalysis.isManglik || kundali.doshAnalysis.hasPitraDosh
        ? 'अहंकार, संदेह या पितृ-वरिष्ठों की उपेक्षा कर कोई बड़ा पारिवारिक निर्णय न लें।'
        : 'क्रोध के क्षण में कटु वचन बोलने और देर रात तक अनावश्यक तनाव लेने से बचें।',
      shastricRule: `${tmt.tantra}`
    }
  ];

  const LK_ALIASES: Record<string, string> = {
    'चन्द्र': 'चन्द्रमा',
    'चंद्र': 'चन्द्रमा',
    'चंद्रमा': 'चन्द्रमा',
    'बृहस्पति': 'गुरु',
  };
  const keyPlanetNames = Array.from(new Set([
    currentDasha,
    kundali.lagnaLord,
    ...kundali.planets.filter((p) => [6, 8, 12].includes(p.house) || p.isRetrograde).map((p) => p.hindiName),
  ].map((n) => LK_ALIASES[n] || n))).slice(0, 4);

  const LAL_KITAB_REMEDY_BY_PLANET: Record<string, { caution: string; simpleRemedy: string }> = {
    'सूर्य': { caution: 'अहंकार व पिता से मतभेद न बढ़ाएं; सरकारी नियमों का पालन करें।', simpleRemedy: 'तांबे का सिक्का बहते जल में प्रवाहित करें व गुड़ खाकर कार्य पर निकलें।' },
    'चन्द्रमा': { caution: 'माता के स्वास्थ्य व मानसिक अस्थिरता की अनदेखी न करें।', simpleRemedy: 'चांदी के गिलास में जल पिएं व चावल-दूध का दान करें।' },
    'मंगल': { caution: 'क्रोध में आकर भाई-बंधुओं या जीवनसाथी से रिश्ता न बिगाड़ें।', simpleRemedy: 'मीठी रोटी कुत्ते/गाय को खिलाएं व जेब में लाल रूमाल रखें।' },
    'बुध': { caution: 'बहन-बेटी का दिल न दुखाएं और झूठे वादे न करें।', simpleRemedy: 'फिटकरी से दांत साफ करें व कन्याओं को हरे फल दें।' },
    'गुरु': { caution: 'गुरुजनों का अपमान और स्वर्ण का लापरवाह प्रदर्शन न करें।', simpleRemedy: 'नाभि व माथे पर केसर/हल्दी का तिलक लगाएं।' },
    'शुक्र': { caution: 'फटे/गंदे वस्त्र न पहनें और चरित्र में पूर्ण शुचिता रखें।', simpleRemedy: 'गाय को हरा चारा या ज्वार खिलाएं व इत्र का प्रयोग करें।' },
    'शनि': { caution: 'श्रमिकों का सम्मान करें व सात्विक दिनचर्या अपनाएं।', simpleRemedy: 'शनिवार को कटोरी में सरसों का तेल भरकर दान करें।' },
    'राहु': { caution: 'परिवार में शांत संवाद रखें व घर को स्वच्छ और व्यवस्थित रखें।', simpleRemedy: 'शनिवार को जौ या काले तिल का दान करें।' },
    'केतु': { caution: 'संतान के प्रति स्नेहपूर्ण रहें और स्वास्थ्य का नियमित ध्यान रखें।', simpleRemedy: 'श्वान की सेवा करें व मंदिर में कंबल दान करें।' }
  };

  const lalKitabCautions = keyPlanetNames.map((pName) => {
    const cleanPName = LK_ALIASES[pName] || pName;
    const pObj = kundali.planets.find(
      (p) => p.hindiName === pName || p.hindiName === cleanPName || (LK_ALIASES[p.hindiName] || p.hindiName) === cleanPName
    );
    const meta = LAL_KITAB_REMEDY_BY_PLANET[cleanPName] || LAL_KITAB_REMEDY_BY_PLANET['गुरु'];
    return {
      graha: pObj ? `${pName} (${pObj.signName.split('(')[0].trim()})` : pName,
      house: pObj ? pObj.house : 0,
      caution: meta.caution,
      simpleRemedy: meta.simpleRemedy
    };
  });

  const pastCompletedText = pastDashaObjs.length > 0
    ? pastDashaObjs.map((d) => `${d.planetHi} (${d.startYear}–${d.endYear})`).join(', ')
    : `${kundali.nakshatraLordHi} जन्म महादशा का आरंभिक चरण`;

  return {
    pastLifeSummary: {
      heading: `भूतकाल विश्लेषण (व्यतीत समय: ${pastDashaObjs.length > 0 ? pastDashaObjs[pastDashaObjs.length - 1].planetHi + ' महादशा' : 'प्रारंभिक काल'})`,
      completedDashas: pastCompletedText,
      summary: `${name}, आपके अतीत के वर्षों में ${pastCompletedText} का प्रभाव रहा। इस कालखंड ने आपको जीवन की वास्तविक परिस्थितियों, संबंधों की परख और संघर्ष से निखरने का अनुभव दिया।`,
      lessonsLearned: `पिछले समय की सबसे बड़ी सीख यह रही कि ${lagna} लग्न और ${moon} राशि के जातकों को बिना सोचे भरोसा करने के बजाय अपने कर्म और ${favorable} की कृपा पर विश्वास रखना चाहिए।`
    },
    currentLifeStatus: {
      heading: `वर्तमान स्थिति (${activePeriodStr}): ${currentAntar}`,
      summary: `${name}, वर्तमान में आपकी कुण्डली में ${currentDasha} की महादशा (${activePeriodStr}) और ${currentAntar} सक्रिय है। यह समय आपके ${lagna} लग्न के अनुसार कर्म को स्थिर दिशा देने और ${challenging} से जुड़े अवरोधों को उपाय द्वारा शांत करने का है।`,
      mentalPhysicalState: `${moon} चन्द्र राशि व ${kundali.nakshatra} नक्षत्र के कारण संवेदनशीलता अधिक रह सकती है। नित्य 15 मिनट अनुलोम-विलोम व "${tmt.mantra}" का जप मानसिक स्पष्टता व ऊर्जा देगा।`,
      financialCareerTrend: `वर्तमान ${currentDasha} दशा में आय के स्रोत बने रहेंगे, परंतु ${challenging} के प्रभाव से अनचाहे खर्च रोकना और लिखित दस्तावेजों की जांच करना आवश्यक है।`,
      activeDashaName: currentAntar,
      activeDashaPeriod: activePeriodStr
    },
    futureLifeSummary: {
      heading: `भविष्यकाल विश्लेषण (आगामी महादशा: ${nextDashaObj ? nextDashaObj.planetHi : 'गुरु'} • ${nextDashaObj ? `${nextDashaObj.startYear}–${nextDashaObj.endYear}` : 'आगामी चरण'})`,
      nextDashaName: `${nextDashaObj?.planetHi || 'गुरु'} महादशा`,
      nextDashaPeriod: nextDashaObj ? `वर्ष ${nextDashaObj.startYear} से ${nextDashaObj.endYear}` : 'आगामी कालखंड',
      summary: `वर्तमान ${currentDasha} महादशा पूर्ण होने के पश्चात् ${nextDashaObj?.planetHi || 'गुरु'} की महादशा (${nextDashaObj?.startYear || ''}–${nextDashaObj?.endYear || ''}) आपके जीवन में नए अवसर, पद-प्रतिष्ठा और आर्थिक स्थिरता का द्वार खोलेगी।`,
      howToImproveFuture: [
        `नित्य मंत्र: "${tmt.mantra}" — ${tmt.vidhi}`,
        `यंत्र स्थापना: ${tmt.yantra} — ${tmt.yantraVidhi}`,
        `सात्विक तंत्र/दान: ${tmt.tantra}`,
        `वास्तु सुधार: ${tmt.vastu}`
      ]
    },
    tantraMantraYantra: {
      personalMantra: tmt.mantra,
      mantraVidhi: tmt.vidhi,
      personalYantra: tmt.yantra,
      yantraVidhi: tmt.yantraVidhi,
      satvikTantra: tmt.tantra,
      vastuTip: tmt.vastu
    },
    mistakesToAvoid: mistakes,
    decisionGuidance: decisions,
    betterFutureRoadmap: {
      dailySpiritualRule: `${tmt.vidhi} (आपकी ${currentDasha} महादशा व ${lagna} लग्न के अनुसार सर्वोत्तम नियम)`,
      lifestyleSecret: `${tmt.tantra}`,
      financialMantra: `अपनी शुद्ध आय का कुछ अंश गौ सेवा/अन्नदान में समर्पित करें तथा केवल अपने शुभ वार (${avakahada.anukoolBindu.shubhDin}) में बड़े निवेश करें।`,
      socialConduct: `${moon} राशि की स्वाभाविक संवेदनशीलता को संयम में बदलें — शांत वाणी और समयबद्ध कार्य ही आपकी प्रतिष्ठा बढ़ाएगा।`,
      auspiciousHabits: [
        `प्रतिदिन प्रातः "${tmt.mantra}" का न्यूनतम 11 या 108 बार स्मरण करें।`,
        tmt.vastu,
        `अपने अनुकूल दिन (${avakahada.anukoolBindu.shubhDin}) को महत्वपूर्ण कार्यों के लिए चुनें।`,
        `अशुभ/घातक दिन (${avakahada.ghatakBindu.ashubhDin}) को नए बड़े आर्थिक सौदों से बचें।`
      ]
    },
    lalKitabCautions
  };
}
