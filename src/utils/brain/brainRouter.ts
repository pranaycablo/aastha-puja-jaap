/**
 * Aastha Smart Question Router (Phase 3)
 * Routes Hindi, Hinglish, and English queries to one or multiple domain engines,
 * extracts structured parameters, and flags ambiguous or missing-data queries.
 */

import { BrainDomain } from './brainKnowledgeBase';

export type QueryLanguageStyle = 'hi' | 'hinglish' | 'en';

export interface ExtractedQueryEntities {
  dob?: string; // YYYY-MM-DD
  birthTime?: string; // HH:MM
  unknownBirthTime?: boolean;
  vastuDirection?: 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';
  vastuRoom?: 'main_door' | 'pooja' | 'kitchen' | 'master_bedroom' | 'toilet' | 'cash_locker' | 'study';
  numerologySystem?: 'chaldean' | 'pythagorean';
  astrologySystem?: 'vedic' | 'western';
  hasPalmPhoto?: boolean;
  targetName?: string;
}

export interface RoutedIntent {
  primaryDomain: BrainDomain;
  domains: BrainDomain[];
  confidence: number; // 0..1
  queryStyle: QueryLanguageStyle;
  isAmbiguous: boolean;
  clarificationPromptHi?: string;
  clarificationPromptEn?: string;
  entities: ExtractedQueryEntities;
}

const DOMAIN_PATTERNS: Record<BrainDomain, RegExp[]> = {
  kundali: [
    /कुंडली|कुण्डली|लग्न|जन्मपत्रिका|नवग्रह|महादशा|अंतर्दशा|दशा|साढ़ेसाती|साढेसाती|मांगलिक|कालसर्प|गोचर|नक्षत्र|बिजनेस|व्यापार|करियर|नौकरी|सफलता|विवाह|शादी/i,
    /\b(kundali|kundli|lagna|janam\s*patri|mahadasha|antardasha|dasha|shani\s*dasha|sade\s*sati|manglik|kaal\s*sarp|nakshatra|transit|horoscope|birth\s*chart|business|career|marriage|shaadi|vivah|vyapar|naukri|safalta|success)\b/i
  ],
  astrology: [
    /western\s*astrology|tropical|sun\s*sign|zodiac|compatibility|synastry|सायन|निरयण|वैदिक\s*और\s*western/i
  ],
  numerology: [
    /मूलांक|भाग्यांक|नामांक|जन्मांक|अंक\s*शास्त्र|अंक\s*ज्योतिष|लकी\s*नंबर|शुभ\s*अंक/i,
    /\b(moolank|mulank|bhagyank|namank|janmank|numerology|personal\s*year|chaldean|pythagorean|lucky\s*number|ank\s*jyotish)\b/i
  ],
  vastu: [
    /वास्तु|दिशा|ईशान|आग्नेय|नैऋत्य|वायव्य|मुख्य\s*द्वार|पूजा\s*घर|रसोई|किचन|शयनकक्ष|बेडरूम|शौचालय|तिजोरी|प्लॉट/i,
    /\b(vastu|vaastu|direction|ishaan|agneya|nairitya|vayavya|floor\s*plan|kitchen|bedroom|pooja\s*room|entrance|main\s*door|office\s*vastu|shop\s*vastu|plot)\b/i
  ],
  hast_rekha: [
    /हस्तरेखा|हस्त\s*ज्ञान|हथेली|जीवन\s*रेखा|मस्तिष्क\s*रेखा|हृदय\s*रेखा|भाग्य\s*रेखा|सूर्य\s*रेखा|पर्वत|सामुद्रिक/i,
    /\b(hast\s*rekha|hast\s*gyan|palmistry|palm\s*reading|palm\s*mounts?|samudrika|hand\s*reading|hatheli|hath\s*dekho|life\s*line|head\s*line|heart\s*line|fate\s*line|sun\s*line)\b/i
  ],
  panchang: [
    /पंचांग|मुहूर्त|शुभ\s*समय|राहु\s*काल|राहुकाल|तिथि|आज\s*का\s*दिन|शुभ\s*रंग/i,
    /\b(panchang|muhurat|shubh\s*samay|rahu\s*kaal|rahukal|rahu\s*kal|tithi|aaj\s*ka\s*din|lucky\s*colou?r|auspicious\s*time)\b/i
  ],
  dharmik: [
    /शिव|महादेव|विष्णु|कृष्ण|राम|हनुमान|गणेश|दुर्गा|लक्ष्मी|सरस्वती|पूजा|व्रत|एकादशी|त्योहार|गीता|रामायण|उपनिषद|पुराण|मंत्र|जाप|माला|ध्यान|संस्कार|भक्ति|सनातन|धर्म|आरती|चालीसा|श्लोक/i,
    /\b(shiva?|mahadev|vishnu|krishna|ram|hanuman|ganesh|durga|lakshmi|puja|pooja|vidhi|vrat|ekadashi|festival|gita|geeta|ramayan|upanishad|puran|mantra|jaap|jap|mala|dhyan|meditation|sanskaras?|sanatan|dharma|aarti|chalisa|shloka)\b/i
  ]
};

export function detectQueryLanguageStyle(query: string): QueryLanguageStyle {
  const hasDevanagari = /[\u0900-\u097F]/.test(query);
  if (hasDevanagari) return 'hi';
  const hinglishMarkers = /\b(mera|meri|mere|kya|hai|kaise|kare|batao|dekho|kundali|moolank|bhagyank|vastu|hatheli|puja|shubh|rahu|samay|aaj|ghar|ka|ki|ke|milegi|hoga)\b/i;
  if (hinglishMarkers.test(query)) return 'hinglish';
  return 'en';
}

export function extractQueryEntities(query: string, hasPalmPhoto = false): ExtractedQueryEntities {
  const entities: ExtractedQueryEntities = { hasPalmPhoto };

  // DOB: YYYY-MM-DD or DD/MM/YYYY or DD-MM-YYYY
  const isoDob = query.match(/\b(19\d{2}|20\d{2})[-/](0?[1-9]|1[0-2])[-/](0?[1-9]|[12]\d|3[01])\b/);
  if (isoDob) {
    entities.dob = `${isoDob[1]}-${isoDob[2].padStart(2, '0')}-${isoDob[3].padStart(2, '0')}`;
  } else {
    const dmyDob = query.match(/\b(0?[1-9]|[12]\d|3[01])[-/](0?[1-9]|1[0-2])[-/](19\d{2}|20\d{2})\b/);
    if (dmyDob) {
      entities.dob = `${dmyDob[3]}-${dmyDob[2].padStart(2, '0')}-${dmyDob[1].padStart(2, '0')}`;
    }
  }

  // Birth time
  if (/unknown\s*time|no\s*birth\s*time|समय\s*नहीं\s*पता|जन्म\s*समय\s*नहीं|time\s*nahi\s*pata/i.test(query)) {
    entities.unknownBirthTime = true;
  } else {
    const timeMatch = query.match(/\b([01]?\d|2[0-3]):([0-5]\d)\s*(am|pm)?\b/i);
    if (timeMatch) {
      let hh = parseInt(timeMatch[1], 10);
      const mm = timeMatch[2];
      const mer = (timeMatch[3] || '').toLowerCase();
      if (mer === 'pm' && hh < 12) hh += 12;
      if (mer === 'am' && hh === 12) hh = 0;
      entities.birthTime = `${String(hh).padStart(2, '0')}:${mm}`;
    }
  }

  // Vastu direction (check compound directions before cardinal ones)
  if (/ईशान|उत्तर[-\s]*पूर्व|north[-\s]*east|\bne\b/i.test(query)) entities.vastuDirection = 'NE';
  else if (/आग्नेय|दक्षिण[-\s]*पूर्व|south[-\s]*east|\bse\b/i.test(query)) entities.vastuDirection = 'SE';
  else if (/नैऋत्य|दक्षिण[-\s]*पश्चिम|south[-\s]*west|\bsw\b/i.test(query)) entities.vastuDirection = 'SW';
  else if (/वायव्य|उत्तर[-\s]*पश्चिम|north[-\s]*west|\bnw\b/i.test(query)) entities.vastuDirection = 'NW';
  else if (/उत्तर|\bnorth\b/i.test(query)) entities.vastuDirection = 'N';
  else if (/पूर्व|\beast\b/i.test(query)) entities.vastuDirection = 'E';
  else if (/दक्षिण|\bsouth\b/i.test(query)) entities.vastuDirection = 'S';
  else if (/पश्चिम|\bwest\b/i.test(query)) entities.vastuDirection = 'W';

  // Vastu room
  if (/पूजा\s*घर|मंदिर|\bpooja\b|\btemple\b/i.test(query)) entities.vastuRoom = 'pooja';
  else if (/रसोई|किचन|\bkitchen\b/i.test(query)) entities.vastuRoom = 'kitchen';
  else if (/मुख्य\s*द्वार|दरवाजा|\bentrance\b|\bmain\s*door\b/i.test(query)) entities.vastuRoom = 'main_door';
  else if (/शयनकक्ष|बेडरूम|\bbedroom\b/i.test(query)) entities.vastuRoom = 'master_bedroom';
  else if (/शौचालय|बाथरूम|\btoilet\b|\bbathroom\b/i.test(query)) entities.vastuRoom = 'toilet';
  else if (/तिजोरी|\blocker\b|\bcash\b/i.test(query)) entities.vastuRoom = 'cash_locker';
  else if (/ऑफिस|दुकान|अध्ययन|\boffice\b|\bshop\b|\bstudy\b/i.test(query)) entities.vastuRoom = 'study';

  // Numerology system
  if (/pythagorean|पाइथागोरियन/i.test(query)) entities.numerologySystem = 'pythagorean';
  else if (/chaldean|चालडियन/i.test(query)) entities.numerologySystem = 'chaldean';

  // Astrology system
  if (/western|tropical|सायन/i.test(query)) entities.astrologySystem = 'western';
  else if (/vedic|वैदिक|sidereal|निरयण|lahiri/i.test(query)) entities.astrologySystem = 'vedic';

  return entities;
}

export function routeUserQuery(query: string, hasPalmPhoto = false): RoutedIntent {
  const clean = (query || '').trim();
  const queryStyle = detectQueryLanguageStyle(clean);
  const entities = extractQueryEntities(clean, hasPalmPhoto);

  const scores: Record<BrainDomain, number> = {
    kundali: 0,
    astrology: 0,
    numerology: 0,
    vastu: 0,
    hast_rekha: 0,
    panchang: 0,
    dharmik: 0
  };

  (Object.keys(DOMAIN_PATTERNS) as BrainDomain[]).forEach((domain) => {
    for (const rx of DOMAIN_PATTERNS[domain]) {
      const m = clean.match(new RegExp(rx.source, 'gi'));
      if (m) {
        scores[domain] += m.length * 2;
      }
    }
  });

  if (hasPalmPhoto) scores.hast_rekha += 4;
  if (entities.astrologySystem === 'western') scores.astrology += 3;
  if (entities.vastuDirection || entities.vastuRoom) scores.vastu += 3;
  if (entities.numerologySystem) scores.numerology += 3;

  const ranked = (Object.entries(scores) as [BrainDomain, number][])
    .filter(([, s]) => s > 0)
    .sort((a, b) => b[1] - a[1]);

  if (ranked.length === 0 || clean.length < 3) {
    return {
      primaryDomain: 'dharmik',
      domains: ['dharmik'],
      confidence: 0.2,
      queryStyle,
      isAmbiguous: true,
      clarificationPromptHi:
        'कृपया अपना प्रश्न थोड़ा स्पष्ट लिखें — जैसे: कुण्डली/दशा, मूलांक/अंकशास्त्र, घर का वास्तु, हस्तरेखा, आज का शुभ मुहूर्त या पूजा विधि।',
      clarificationPromptEn:
        'Please clarify what you would like to know — e.g., Kundali/Dasha, Numerology (Moolank/Bhagyank), Home Vastu, Palmistry, Today’s Muhurat, or Puja Vidhi.',
      entities
    };
  }

  const topScore = ranked[0][1];
  const activeDomains = ranked
    .filter(([, s]) => s >= Math.max(2, topScore * 0.45))
    .map(([d]) => d);

  const confidence = Math.min(0.98, 0.55 + topScore * 0.08);

  return {
    primaryDomain: ranked[0][0],
    domains: activeDomains,
    confidence,
    queryStyle,
    isAmbiguous: false,
    entities
  };
}
