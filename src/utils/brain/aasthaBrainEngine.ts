import { parseValidatedBirthDate, parseValidatedBirthTime } from '../birthInputValidator';
/**
 * Aastha Multi-Domain Brain Intelligence Engine (v2.6.0-brain)
 * Coordinates Smart Intent Routing, Verified Knowledge Retrieval,
 * Real Offline Astronomical/Numerological Calculations, Contradiction Detection,
 * and Structured 8-Part Responses with Honest Accuracy & Limitation Reporting.
 */

import { UserProfile } from '../../types';
import { generateOfflineKundali, isCityInDatabase } from '../kundaliEngine';
import {
  calculateMoolank,
  calculateBhagyank,
  analyzeNameNumerology,
  PLANET_RULERS
} from '../ankaJyotishEngine';
import { getUserDailySolution } from '../userDailySolutionEngine';

import {
  BRAIN_KNOWLEDGE_BASE,
  BrainDomain,
  KNOWLEDGE_VERSION,
  retrieveKnowledge
} from './brainKnowledgeBase';
import { RoutedIntent, routeUserQuery } from './brainRouter';

export interface BrainQueryInput {
  query: string;
  userProfile?: Partial<UserProfile>;
  preferredLanguage?: 'hi' | 'en' | 'hinglish';
  hasPalmPhoto?: boolean;
  preferredAstrologySystem?: 'vedic' | 'western';
  preferredNumerologySystem?: 'chaldean' | 'pythagorean';
}

export interface BrainResponse {
  query: string;
  intent: RoutedIntent;
  executionMode: 'offline_verified_engine';
  knowledgeVersion: string;
  usedUserProfile: boolean;
  clarificationNeeded: boolean;
  contradictions: string[];
  // 8-Part Quality Standard
  directAnswer: string;
  detailedAnalysis: string;
  calculationAndLogic: string;
  traditionalInterpretation: string;
  practicalSuggestions: string[];
  sourcesAndMethod: string[];
  limitations: string;
  nextStep: string;
  // Metadata for audit & UI
  domainsExecuted: BrainDomain[];
  offlineCapabilities: string[];
  onlineOnlyCapabilities: string[];
}

const PYTHAGOREAN_MAP: Record<string, number> = {
  A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, I: 9,
  J: 1, K: 2, L: 3, M: 4, N: 5, O: 6, P: 7, Q: 8, R: 9,
  S: 1, T: 2, U: 3, V: 4, W: 5, X: 6, Y: 7, Z: 8
};

function reduceToSingleDigit(n: number): number {
  let v = Math.abs(Math.floor(n));
  while (v > 9) {
    v = String(v)
      .split('')
      .reduce((acc, d) => acc + Number(d), 0);
  }
  return v || 1;
}

function calculatePythagoreanNameNumber(name: string): { total: number; single: number } {
  const clean = (name || '').toUpperCase().replace(/[^A-Z]/g, '');
  let total = 0;
  for (const ch of clean) {
    total += PYTHAGOREAN_MAP[ch] || 0;
  }
  return { total, single: total > 0 ? reduceToSingleDigit(total) : 0 };
}

function getWesternTropicalSunSign(dobIso: string): { signEn: string; signHi: string } | null {
  const m = dobIso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const month = parseInt(m[2], 10);
  const day = parseInt(m[3], 10);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const ranges: { m: number; d: number; en: string; hi: string }[] = [
    { m: 1, d: 19, en: 'Capricorn', hi: 'मकर (Tropical Capricorn)' },
    { m: 2, d: 18, en: 'Aquarius', hi: 'कुंभ (Tropical Aquarius)' },
    { m: 3, d: 20, en: 'Pisces', hi: 'मीन (Tropical Pisces)' },
    { m: 4, d: 19, en: 'Aries', hi: 'मेष (Tropical Aries)' },
    { m: 5, d: 20, en: 'Taurus', hi: 'वृषभ (Tropical Taurus)' },
    { m: 6, d: 20, en: 'Gemini', hi: 'मिथुन (Tropical Gemini)' },
    { m: 7, d: 22, en: 'Cancer', hi: 'कर्क (Tropical Cancer)' },
    { m: 8, d: 22, en: 'Leo', hi: 'सिंह (Tropical Leo)' },
    { m: 9, d: 22, en: 'Virgo', hi: 'कन्या (Tropical Virgo)' },
    { m: 10, d: 22, en: 'Libra', hi: 'तुला (Tropical Libra)' },
    { m: 11, d: 21, en: 'Scorpio', hi: 'वृश्चिक (Tropical Scorpio)' },
    { m: 12, d: 21, en: 'Sagittarius', hi: 'धनु (Tropical Sagittarius)' }
  ];
  const current = ranges[month - 1];
  if (day <= current.d) return { signEn: current.en, signHi: current.hi };
  const next = ranges[month % 12];
  return { signEn: next.en, signHi: next.hi };
}

function isValidIsoDob(dob?: string): boolean {
  if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) return false;
  const [y, m, d] = dob.split('-').map(Number);
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

const VASTU_MATRIX: Record<
  string,
  {
    nameHi: string;
    nameEn: string;
    elementHi: string;
    idealRooms: string[];
    avoidRooms: string[];
    remedyHi: string;
    remedyEn: string;
  }
> = {
  NE: {
    nameHi: 'ईशान कोण (North-East)',
    nameEn: 'North-East (Ishaan)',
    elementHi: 'जल + आकाश',
    idealRooms: ['pooja', 'main_door', 'study'],
    avoidRooms: ['toilet', 'kitchen', 'master_bedroom'],
    remedyHi: 'बिना तोड़-फोड़: स्थान को स्वच्छ व हल्का रखें, पीला/क्रीम प्रकाश बढ़ाएं और तांबे/पीतल का वास्तु पिरामिड रखें।',
    remedyEn: 'Non-demolition: Keep clutter-free, use warm/yellow lighting, and place a small brass/copper pyramid.'
  },
  SE: {
    nameHi: 'आग्नेय कोण (South-East)',
    nameEn: 'South-East (Agneya)',
    elementHi: 'अग्नि तत्व',
    idealRooms: ['kitchen'],
    avoidRooms: ['pooja', 'toilet', 'cash_locker'],
    remedyHi: 'बिना तोड़-फोड़: लाल/नारंगी या कॉपर रंग का संतुलन उपयोग करें; जल और अग्नि तत्व के बीच स्पष्ट दूरी रखें।',
    remedyEn: 'Non-demolition: Balance with warm copper/terracotta accents and avoid water-fire clashes.'
  },
  SW: {
    nameHi: 'नैऋत्य कोण (South-West)',
    nameEn: 'South-West (Nairitya)',
    elementHi: 'पृथ्वी तत्व',
    idealRooms: ['master_bedroom', 'cash_locker'],
    avoidRooms: ['pooja', 'toilet', 'main_door'],
    remedyHi: 'बिना तोड़-फोड़: पृथ्वी रंग (पीला/मिट्टी/गोल्डन) उपयोग करें और भारी फर्नीचर दक्षिण-पश्चिम में रखें।',
    remedyEn: 'Non-demolition: Use earthy yellow/ochre tones and keep heavier storage toward South-West.'
  },
  NW: {
    nameHi: 'वायव्य कोण (North-West)',
    nameEn: 'North-West (Vayavya)',
    elementHi: 'वायु तत्व',
    idealRooms: ['toilet', 'study'],
    avoidRooms: ['master_bedroom'],
    remedyHi: 'बिना तोड़-फोड़: हवा का प्रवाह (ventilation) अच्छा रखें और सफेद/क्रीम रंग का उपयोग करें।',
    remedyEn: 'Non-demolition: Ensure good cross-ventilation and use clean white/cream tones.'
  },
  N: {
    nameHi: 'उत्तर दिशा (North)',
    nameEn: 'North (Kubera)',
    elementHi: 'जल तत्व',
    idealRooms: ['cash_locker', 'main_door', 'study'],
    avoidRooms: ['kitchen', 'toilet'],
    remedyHi: 'बिना तोड़-फोड़: हल्का हरा या नीला रंग रखें और उत्तर दिशा में प्राकृतिक प्रकाश आने दें।',
    remedyEn: 'Non-demolition: Use soft green/blue accents and keep North open to natural daylight.'
  },
  E: {
    nameHi: 'पूर्व दिशा (East)',
    nameEn: 'East (Surya)',
    elementHi: 'वायु / सूर्य',
    idealRooms: ['main_door', 'pooja', 'study'],
    avoidRooms: ['toilet'],
    remedyHi: 'बिना तोड़-फोड़: प्रातः सूर्य प्रकाश आने दें, हल्का सफेद/नारंगी रंग रखें।',
    remedyEn: 'Non-demolition: Allow morning sunlight and keep the East zone bright and tidy.'
  },
  S: {
    nameHi: 'दक्षिण दिशा (South)',
    nameEn: 'South (Yama)',
    elementHi: 'अग्नि + पृथ्वी',
    idealRooms: ['master_bedroom'],
    avoidRooms: ['pooja', 'main_door'],
    remedyHi: 'बिना तोड़-फोड़: लाल/भूरा संतुलन रंग और पर्याप्त रोशनी रखें।',
    remedyEn: 'Non-demolition: Use warm terracotta/earthy accents and steady lighting.'
  },
  W: {
    nameHi: 'पश्चिम दिशा (West)',
    nameEn: 'West (Varuna)',
    elementHi: 'आकाश तत्व',
    idealRooms: ['study', 'cash_locker', 'master_bedroom'],
    avoidRooms: ['kitchen'],
    remedyHi: 'बिना तोड़-फोड़: सफेद या हल्का नीला रंग और व्यवस्थित अलमारी रखें।',
    remedyEn: 'Non-demolition: Keep organized storage and use clean white or slate-blue tones.'
  }
};

export function runAasthaBrain(input: BrainQueryInput): BrainResponse {
  const query = (input.query || '').trim();
  const profile = input.userProfile || {};
  const intent = routeUserQuery(query, Boolean(input.hasPalmPhoto));
  const isEn = input.preferredLanguage === 'en' || (intent.queryStyle === 'en' && !input.preferredLanguage);

  const effectiveDob = intent.entities.dob || (isValidIsoDob(profile.dob) ? profile.dob : undefined);
  const effectiveTime = intent.entities.unknownBirthTime ? '' : (intent.entities.birthTime || profile.birthTime);
  const effectivePlace = (profile.birthPlace || '').trim();
  const effectiveName = (profile.name || '').trim();
  const unknownTime = !parseValidatedBirthTime(effectiveTime).known;

  const contradictions: string[] = [];
  if (intent.entities.dob && isValidIsoDob(profile.dob) && intent.entities.dob !== profile.dob) {
    contradictions.push(
      isEn
        ? `Query DOB (${intent.entities.dob}) differs from saved profile DOB (${profile.dob}). Using query DOB for this calculation.`
        : `प्रश्न में दी गई जन्म तिथि (${intent.entities.dob}) प्रोफ़ाइल की जन्म तिथि (${profile.dob}) से अलग है; इस गणना में प्रश्न की तिथि उपयोग की गई है।`
    );
  }
  if (intent.entities.dob && !isValidIsoDob(intent.entities.dob)) {
    contradictions.push(
      isEn
        ? `Invalid date format/value (${intent.entities.dob}) detected.`
        : `अमान्य जन्म तिथि (${intent.entities.dob}) पाई गई है; कृपया सही YYYY-MM-DD या DD/MM/YYYY तिथि दें।`
    );
  }

  const sources = new Set<string>();
  const suggestions: string[] = [];
  const calcParts: string[] = [];
  const detailParts: string[] = [];
  const tradParts: string[] = [];
  const limitParts: string[] = [];

  // 1. Ambiguous query early clarification
  if (intent.isAmbiguous) {
    return {
      query,
      intent,
      executionMode: 'offline_verified_engine',
      knowledgeVersion: KNOWLEDGE_VERSION,
      usedUserProfile: false,
      clarificationNeeded: true,
      contradictions,
      directAnswer: isEn
        ? intent.clarificationPromptEn || 'Please share a clear question.'
        : intent.clarificationPromptHi || 'कृपया अपना प्रश्न स्पष्ट करें।',
      detailedAnalysis: isEn
        ? 'Aastha Brain covers Vedic Kundali, Astrology, Numerology, 16-Zone Vastu, Palmistry (Samudrika), Panchang, and Sanatan Dharmik Gyan.'
        : 'आस्था ब्रेन वैदिक कुण्डली, ज्योतिष, अंकशास्त्र, 16-ज़ोन वास्तु, हस्तज्ञान, पंचांग और सनातन धार्मिक ज्ञान के क्षेत्र में उत्तर देता है।',
      calculationAndLogic: isEn
        ? 'No calculation executed yet because the domain or inputs were not specified.'
        : 'अभी कोई गणना नहीं की गई क्योंकि विषय या आवश्यक विवरण स्पष्ट नहीं था।',
      traditionalInterpretation: isEn
        ? 'Specify your topic (e.g., Kundali, Moolank, Kitchen Vastu, Shiva Puja, Shani Dasha) to get a structured answer.'
        : 'सही विश्लेषण के लिए अपना विषय लिखें — जैसे "शिव पूजा कैसे करें?", "मेरा मूलांक क्या है?", या "ईशान कोण में पूजा घर"।',
      practicalSuggestions: [
        isEn ? 'Ask a specific question in Hindi, Hinglish, or English.' : 'हिन्दी, Hinglish या English में स्पष्ट प्रश्न पूछें।'
      ],
      sourcesAndMethod: [`Aastha Smart Router (${KNOWLEDGE_VERSION})`],
      limitations: isEn
        ? 'Unclear queries cannot be answered with fabricated predictions.'
        : 'अस्पष्ट प्रश्न पर काल्पनिक या अनुमानित उत्तर नहीं दिया जाता।',
      nextStep: isEn
        ? 'Type your topic along with DOB/direction if applicable.'
        : 'अपना विषय और आवश्यकतानुसार जन्म तिथि या दिशा लिखकर पूछें।',
      domainsExecuted: [],
      offlineCapabilities: ['Dharmik KB', 'Lahiri Kundali', 'Chaldean/Pythagorean Numerology', 'Vastu Matrix', 'Panchang'],
      onlineOnlyCapabilities: ['Live Palm Photo Vision', 'Cloud LLM Natural Chat']
    };
  }

  const retrieved = retrieveKnowledge(query, intent.domains, 3);
  for (const r of retrieved) {
    sources.add(`${r.source.sourceName} (${r.source.referenceDetails})`);
    tradParts.push(isEn ? r.summaryEn : r.summaryHi);
    suggestions.push(...(isEn ? r.stepsOrRulesEn : r.stepsOrRulesHi).slice(0, 2));
  }

  let directAnswer = '';
  let clarificationNeeded = false;
  let usedProfile = false;

  // 2. KUNDALI / VEDIC JYOTISH
  if (intent.domains.includes('kundali')) {
    if (!parseValidatedBirthDate(effectiveDob) || !effectiveDob || !isCityInDatabase(effectivePlace) || unknownTime) {
      clarificationNeeded = true;
      const missingFields = [
        !parseValidatedBirthDate(effectiveDob) ? (isEn ? 'Date of Birth' : 'जन्म तारीख (DOB)') : '',
        unknownTime ? (isEn ? 'Birth time' : 'जन्म समय') : '',
        !isCityInDatabase(effectivePlace) ? (isEn ? 'Birth Place (City)' : 'जन्म स्थान (शहर)') : ''
      ].filter(Boolean);
      directAnswer = isEn
        ? `For accurate Vedic Kundali analysis, please provide: ${missingFields.join(' and ')}.`
        : `सटीक वैदिक कुण्डली गणना के लिए कृपया ${missingFields.join(' और ')} दर्ज करें।`;
      calcParts.push(
        isEn
          ? 'Kundali engine requires valid DOB and Birth Place; Lagna degree also requires Birth Time.'
          : 'कुण्डली इंजन बिना मान्य जन्म तिथि और स्थान के लग्न/ग्रह स्थिति की गणना नहीं करता।'
      );
      if (unknownTime) {
        limitParts.push(isEn
          ? 'Birth time is unknown. The ascendant and houses cannot be determined reliably.'
          : 'जन्म समय अज्ञात है। लग्न और भावों की सटीक गणना नहीं हो सकती।');
      }
      limitParts.push(
        isEn
          ? 'Without birth data, personalized predictions cannot be claimed.'
          : 'बिना जन्म विवरण के व्यक्तिगत कुण्डली परिणाम नहीं दिखाए जा सकते।'
      );
    } else {
      usedProfile = true;
      const chart = generateOfflineKundali(
        effectiveName || (isEn ? 'Seeker' : 'साधक'),
        effectiveDob,
        effectiveTime || '',
        effectivePlace
      );
      directAnswer = isEn
        ? `Vedic Sidereal (Lahiri) Chart: Moon Sign ${chart.moonSign}, Nakshatra ${chart.nakshatra} (Charan ${chart.charan}), Active Mahadasha: ${chart.vimshottariDasha.currentMahadasha}.`
        : `वैदिक निरयण (Lahiri) कुण्डली: चन्द्र राशि ${chart.moonSign}, नक्षत्र ${chart.nakshatra} (चरण ${chart.charan}), वर्तमान महादशा: ${chart.vimshottariDasha.currentMahadasha}।`;

      calcParts.push(
        isEn
          ? `System: Sidereal Lahiri (Ayanamsa ${chart.ayanamsaDegree.toFixed(2)}°), Whole-Sign Houses. Lagna: ${unknownTime ? 'Unknown birth time' : `${chart.lagnaSign} (${chart.lagnaDegree.toFixed(2)}°)`}.`
          : `प्रणाली: निरयण लाहिड़ी अयनांश (${chart.ayanamsaDegree.toFixed(2)}°), Whole-Sign भाव। लग्न: ${unknownTime ? 'जन्म समय अज्ञात' : `${chart.lagnaSign} (${chart.lagnaDegree.toFixed(2)}°)`}।`
      );
      detailParts.push(
        isEn
          ? `Favorable Planet: ${chart.doshAnalysis.favorablePlanet}; Challenging: ${chart.doshAnalysis.challengingPlanet}; Manglik: ${chart.doshAnalysis.isManglik ? 'Yes' : 'No'}.`
          : `अनुकूल ग्रह: ${chart.doshAnalysis.favorablePlanet}; चुनौतीपूर्ण: ${chart.doshAnalysis.challengingPlanet}; मांगलिक स्थिति: ${chart.doshAnalysis.manglikSeverity}।`
      );
      if (unknownTime) {
        limitParts.push(
          isEn
            ? 'Birth time is unknown/unverified, so Lagna and House-based predictions carry high uncertainty; Moon Sign & Nakshatra are more reliable.'
            : 'जन्म समय अज्ञात होने से लग्न और भाव (House) आधारित फल अनिश्चित हैं; चन्द्र राशि व नक्षत्र अधिक विश्वसनीय हैं।'
        );
      } else {
        limitParts.push(
          isEn
            ? 'Offline ephemeris uses analytical planetary series (not full Swiss Ephemeris); charts show traditional tendencies, never guaranteed future events.'
            : 'यह ऑफ़लाइन विश्लेषणात्मक पंचांग गणना है (पूर्ण Swiss Ephemeris नहीं); ज्योतिष केवल पारंपरिक संकेत देता है, भविष्य की निश्चित गारंटी नहीं।'
        );
      }
      sources.add('लाहिड़ी निरयण पंचांग गणना एवं बृहत् पाराशर होरा शास्त्र');
    }
  }

  // 3. ASTROLOGY (WESTERN vs VEDIC SEPARATION)
  if (intent.domains.includes('astrology')) {
    const useWestern = intent.entities.astrologySystem === 'western' || input.preferredAstrologySystem === 'western';
    if (useWestern && effectiveDob && isValidIsoDob(effectiveDob)) {
      usedProfile = true;
      const western = getWesternTropicalSunSign(effectiveDob);
      if (western) {
        const wLine = isEn
          ? `Western Tropical Sun Sign: ${western.signEn} (kept strictly separate from Vedic Sidereal Moon/Lagna).`
          : `Western सायन (Tropical) सूर्य राशि: ${western.signHi} (इसे वैदिक निरयण प्रणाली से अलग रखा गया है)।`;
        directAnswer = directAnswer ? `${directAnswer} | ${wLine}` : wLine;
        calcParts.push(
          isEn
            ? `Western System: Tropical Zodiac (Vernal Equinox 0° Aries), calculated from birth month/day (${effectiveDob}).`
            : `Western प्रणाली: सायन राशि चक्र (Tropical Zodiac), जन्म तिथि (${effectiveDob}) के अनुसार गणना।`
        );
      }
    } else if (!directAnswer) {
      directAnswer = isEn
        ? 'Vedic Jyotish (Sidereal/Lahiri) and Western Astrology (Tropical) are separate systems. Share your DOB and preferred system for a chart calculation.'
        : 'वैदिक ज्योतिष (निरयण/Lahiri) और Western Astrology (सायन/Tropical) दो अलग प्रणालियां हैं। गणना के लिए जन्म तिथि और पसंदीदा प्रणाली बताएं।';
      clarificationNeeded = !effectiveDob;
    }
    sources.add('Tropical vs Sidereal Astronomical Standard');
  }

  // 4. NUMEROLOGY
  if (intent.domains.includes('numerology')) {
    const sys = intent.entities.numerologySystem || input.preferredNumerologySystem || 'chaldean';
    if (!effectiveDob || !isValidIsoDob(effectiveDob)) {
      if (!directAnswer) {
        clarificationNeeded = true;
        directAnswer = isEn
          ? 'Please provide your valid Date of Birth (DOB) to calculate Moolank, Bhagyank, and Personal Year.'
          : 'मूलांक, भाग्यांक और Personal Year की सटीक गणना के लिए कृपया अपनी मान्य जन्म तिथि (DOB) दें।';
      }
    } else {
      usedProfile = true;
      const moolank = calculateMoolank(effectiveDob);
      const bhagyank = calculateBhagyank(effectiveDob);
      const [, mmStr, ddStr] = effectiveDob.split('-');
      const currentYear = new Date().getFullYear();
      const personalYear = reduceToSingleDigit(Number(ddStr) + Number(mmStr) + currentYear);
      const ruler = PLANET_RULERS[moolank] || PLANET_RULERS[1];

      let namankText = '';
      if (effectiveName && /[A-Za-z]/.test(effectiveName)) {
        if (sys === 'pythagorean') {
          const py = calculatePythagoreanNameNumber(effectiveName);
          namankText = isEn
            ? `Pythagorean Name Number: ${py.single} (compound ${py.total}).`
            : `Pythagorean नामांक: ${py.single} (योग ${py.total})।`;
        } else {
          const ch = analyzeNameNumerology(effectiveName, effectiveDob);
          namankText = isEn
            ? `Chaldean Name Number: ${ch.singleRoot} (compound ${ch.compoundTotal}).`
            : `Chaldean नामांक: ${ch.singleRoot} (योग ${ch.compoundTotal})।`;
        }
      }

      const numSummary = isEn
        ? `Numerology (${sys === 'pythagorean' ? 'Pythagorean' : 'Chaldean'}): Moolank ${moolank} (${ruler.planetEn}), Bhagyank ${bhagyank}, Personal Year (${currentYear}) = ${personalYear}. ${namankText}`
        : `अंकशास्त्र (${sys === 'pythagorean' ? 'Pythagorean' : 'Chaldean'} पद्धति): मूलांक ${moolank} (${ruler.planetHi}), भाग्यांक ${bhagyank}, Personal Year (${currentYear}) = ${personalYear}। ${namankText}`;

      directAnswer = directAnswer ? `${directAnswer}\n${numSummary}` : numSummary;
      calcParts.push(
        isEn
          ? `Formulas: Moolank = digit sum of Day (${ddStr}) -> ${moolank}; Bhagyank = digit sum of ${effectiveDob} -> ${bhagyank}; Personal Year = ${ddStr}+${mmStr}+${currentYear} -> ${personalYear}.`
          : `गणना सूत्र: मूलांक = दिन (${ddStr}) का एकल योग = ${moolank}; भाग्यांक = पूरी तिथि (${effectiveDob}) का योग = ${bhagyank}; Personal Year = ${ddStr}+${mmStr}+${currentYear} = ${personalYear}।`
      );
      detailParts.push(isEn ? `Ruling Planet: ${ruler.planetEn}` : `मूलांक स्वामी व स्वभाव: ${ruler.planetHi} — ${ruler.natureHi}`);
      sources.add(
        sys === 'pythagorean'
          ? 'Pythagorean (1-9) व वैदिक जन्म-तिथि सूत्र'
          : 'Chaldean (1-8) व वैदिक जन्म-तिथि सूत्र'
      );
    }
  }

  // 5. VASTU
  if (intent.domains.includes('vastu')) {
    const dir = intent.entities.vastuDirection;
    const room = intent.entities.vastuRoom;
    if (!dir) {
      if (!directAnswer) {
        clarificationNeeded = true;
        directAnswer = isEn
          ? 'Please mention the direction (e.g., North-East, South-East, North) and room/entrance type for accurate Vastu analysis.'
          : 'सटीक वास्तु विश्लेषण के लिए कृपया दिशा (जैसे ईशान/North-East, आग्नेय/South-East, उत्तर) और कक्ष (पूजा घर, रसोई, मुख्य द्वार) बताएं।';
      }
      calcParts.push(
        isEn
          ? 'Vastu direction was not provided; avoiding blind assumptions.'
          : 'दिशा का उल्लेख न होने से अनुमानित वास्तु दोष नहीं बताया गया।'
      );
    } else {
      const z = VASTU_MATRIX[dir];
      const status = room
        ? z.idealRooms.includes(room)
          ? isEn ? 'Highly Auspicious' : 'अति उत्तम (शास्त्र सम्मत)'
          : z.avoidRooms.includes(room)
          ? isEn ? 'Imbalanced (Use non-demolition remedy)' : 'वास्तु असंतुलन (बिना तोड़-फोड़ सुधार करें)'
          : isEn ? 'Moderate / Neutral' : 'सामान्य (संतुलन उपाय करें)'
        : isEn ? 'Zone Overview' : 'दिशा विवरण';

      const roomLabels: Record<string, { hi: string; en: string }> = {
        main_door: { hi: 'मुख्य द्वार', en: 'Main Entrance' },
        pooja: { hi: 'पूजा घर', en: 'Pooja Room' },
        kitchen: { hi: 'रसोई घर', en: 'Kitchen' },
        master_bedroom: { hi: 'शयनकक्ष', en: 'Bedroom' },
        toilet: { hi: 'शौचालय', en: 'Toilet' },
        cash_locker: { hi: 'तिजोरी', en: 'Cash Locker' },
        study: { hi: 'अध्ययन/ऑफिस', en: 'Study/Office' }
      };
      const roomLabel = room ? (isEn ? roomLabels[room]?.en : roomLabels[room]?.hi) || room : '';
      const vRemedy = room === 'toilet' && dir === 'NE'
        ? (isEn
            ? 'Non-demolition: Keep the toilet dry, spotless, well-ventilated, and use light cream/pastel tones (avoid burning camphor/incense inside a toilet).'
            : 'बिना तोड़-फोड़: स्थान को सूखा, स्वच्छ व हवादार रखें, हल्का क्रीम रंग उपयोग करें (शौचालय में धूप/कपूर न जलाएं)।')
        : (isEn ? z.remedyEn : z.remedyHi);
      const vText = isEn
        ? `Vastu (${z.nameEn}${roomLabel ? ` • ${roomLabel}` : ''}): ${status}. ${vRemedy}`
        : `वास्तु विश्लेषण (${z.nameHi}${roomLabel ? ` • ${roomLabel}` : ''}): ${status}। ${vRemedy}`;

      directAnswer = directAnswer ? `${directAnswer}\n${vText}` : vText;
      calcParts.push(
        isEn
          ? `16-Zone Vastu Matrix evaluation for ${dir} (${z.elementHi}). Traditional Vastu separated from practical architecture (light, ventilation).`
          : `16-ज़ोन वास्तु मैट्रिक्स (${dir}, ${z.elementHi})। पारंपरिक वास्तु व व्यावहारिक वास्तुकला (रोशनी/हवा) को अलग रखकर बिना तोड़-फोड़ उपाय दिए गए हैं।`
      );
      sources.add('16-ज़ोन वैदिक वास्तु शास्त्र (विश्वकर्मा प्रकाश परंपरा)');
    }
  }

  // 6. HAST REKHA
  if (intent.domains.includes('hast_rekha')) {
    const visionUnavailableNote = isEn
      ? 'Note: Live camera/Vision palm-line recognition is NOT active offline; this is traditional Vedic-anchored Samudrika interpretation, never medical or lifespan prediction.'
      : 'ध्यान दें: वर्तमान ऑफ़लाइन मोड में फोटो/कैमरा से वास्तविक रेखा-पहचान (Vision AI) उपलब्ध नहीं है; यह केवल पारंपरिक सांस्कृतिक सामुद्रिक व्याख्या है।';
    limitParts.push(visionUnavailableNote);

    if (!directAnswer) {
      directAnswer = isEn
        ? 'Samudrika Shastra studies Life, Head, Heart, and Fate lines as cultural tradition. For photo-based inspection, a Vision model is required.'
        : 'सामुद्रिक शास्त्र में जीवन, मस्तिष्क, हृदय व भाग्य रेखा का पारंपरिक अध्ययन किया जाता है। वास्तविक फोटो रेखा जांच के लिए Vision AI आवश्यक होता है।';
    }

  }

  // 7. PANCHANG
  if (intent.domains.includes('panchang')) {
    const daily = getUserDailySolution({
      name: effectiveName || 'साधक',
      dob: effectiveDob || '',
      birthTime: effectiveTime || '',
      birthPlace: effectivePlace || '',
      panchangCity: profile.panchangCity,
      phone: '',
      gender: profile.gender || 'male',
      gotra: profile.gotra || '',
      kulDevta: profile.kulDevta || '',
      ishtDevta: profile.ishtDevta || 'shiva',
      language: isEn ? 'en' : 'hi',
      dailyTargetMalas: 1,
      totalBeadsAllTime: 0,
      totalMalasCompletedAllTime: 0,
      isProfileSet: Boolean(effectiveDob),
      dailyStreak: 0
    });
    const pText = isEn
      ? `Today (${daily.weekdayNameEn}): Tithi ${daily.tithiHi}, Shubh Samay ${daily.luckyTimeHi}, Rahu Kaal ${daily.rahuKaalHi}, Lucky Colour ${daily.shortColorName}, Lucky Number ${daily.luckyNumber}.`
      : `आज (${daily.weekdayNameHi}): तिथि ${daily.tithiHi}, शुभ समय ${daily.luckyTimeHi}, राहुकाल ${daily.rahuKaalHi}, शुभ रंग ${daily.shortColorName}, शुभ अंक ${daily.luckyNumber}।`;
    directAnswer = directAnswer ? `${directAnswer}\n${pText}` : pText;
    calcParts.push(
      isEn
        ? 'Calculated from current date, weekday planetary ruler, and user Rashi/Moolank synergy.'
        : 'आज की तिथि, वार स्वामी और आपकी राशि/मूलांक संयोग से गणना की गई।'
    );
    sources.add('ऑफ़लाइन पंचांग एवं दिन-राशि गणना');
  }

  // 8. DHARMIK GYAN FALLBACK / PRIMARY
  if (intent.domains.includes('dharmik') && !directAnswer) {
    const top = retrieved[0] || BRAIN_KNOWLEDGE_BASE[0];
    directAnswer = isEn ? top.summaryEn : top.summaryHi;
    if (top.traditionNoteHi) {
      detailParts.push(isEn ? (top.traditionNoteEn || '') : top.traditionNoteHi);
    }
  }

  if (sources.size === 0) {
    sources.add(`Aastha Verified Knowledge Base (${KNOWLEDGE_VERSION})`);
  }

  return {
    query,
    intent,
    executionMode: 'offline_verified_engine',
    knowledgeVersion: KNOWLEDGE_VERSION,
    usedUserProfile: usedProfile,
    clarificationNeeded,
    contradictions,
    directAnswer,
    detailedAnalysis:
      detailParts.join(' ') ||
      (isEn
        ? 'Analysis is grounded in verified local engines and canonical Sanatan references.'
        : 'यह विश्लेषण प्रमाणित ऑफ़लाइन गणना और शास्त्रीय संदर्भों पर आधारित है।'),
    calculationAndLogic:
      calcParts.join(' ') ||
      (isEn
        ? 'Retrieved from verified domain knowledge rules without unverified extrapolation.'
        : 'प्रमाणित विषय-ज्ञान और नियमों के आधार पर उत्तर तैयार किया गया है।'),
    traditionalInterpretation:
      tradParts.slice(0, 2).join(' ') ||
      (isEn
        ? 'Traditional teachings serve as reflective spiritual guidance.'
        : 'पारंपरिक व्याख्या आध्यात्मिक मार्गदर्शन और सकारात्मक आचरण के लिए है।'),
    practicalSuggestions:
      Array.from(new Set(suggestions)).slice(0, 4).length > 0
        ? Array.from(new Set(suggestions)).slice(0, 4)
        : [isEn ? 'Follow calm, practical steps without superstition.' : 'धैर्य, स्वच्छता और व्यावहारिक विवेक के साथ आगे बढ़ें।'],
    sourcesAndMethod: Array.from(sources),
    limitations:
      limitParts.join(' ') ||
      (isEn
        ? 'Offline deterministic mode: provides traditional guidance and verified math; no external LLM or live camera vision is active.'
        : 'ऑफ़लाइन मोड: यह वास्तविक गणना और प्रमाणित ज्ञान पर आधारित है; बाहरी AI/Vision सर्वर सक्रिय नहीं है और न ही भविष्य की निश्चित गारंटी दी जाती है।'),
    nextStep: clarificationNeeded
      ? (isEn ? 'Provide the requested details above for a personalized calculation.' : 'व्यक्तिगत गणना के लिए ऊपर मांगा गया विवरण दर्ज करें।')
      : (isEn ? 'Ask a follow-up question or open the relevant section from Home.' : 'संबंधित अनुभाग खोलें या अगला प्रश्न पूछें।'),
    domainsExecuted: intent.domains,
    offlineCapabilities: ['Dharmik KB', 'Lahiri Kundali', 'Chaldean/Pythagorean Numerology', '16-Zone Vastu', 'Panchang'],
    onlineOnlyCapabilities: ['Live Palm Photo Vision', 'Cloud LLM Natural Chat']
  };
}
