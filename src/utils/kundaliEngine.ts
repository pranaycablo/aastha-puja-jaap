export interface PlanetPosition {
  name: string;
  hindiName: string;
  symbol: string;
  signIndex: number; // 0 to 11 (Aries to Pisces)
  signName: string;
  house: number; // 1 to 12
  degree: number; // 0.0 to 29.99
  isRetrograde?: boolean;
}

export interface DashaPeriod {
  planetHi: string;
  planetEn: string;
  startYear: number;
  endYear: number;
  durationYears: number;
  isCurrent?: boolean;
}

export interface VedicYogaItem {
  nameHi: string;
  type: 'auspicious' | 'in-auspicious';
  descriptionHi: string;
  effectsHi: string;
}

export interface KundaliAnalysis {
  name: string;
  dob: string;
  birthTime: string;
  birthPlace: string;
  coordinates: { lat: number; lng: number };
  lagnaSign: string;
  lagnaLord: string;
  lagnaNumber: number; // 1 to 12
  lagnaDegree: number;
  moonSign: string;
  moonSignLord: string;
  sunSign: string;
  nakshatra: string;
  charan: number;
  nakshatraLordHi: string;
  ayanamsaDegree: number;
  houses: { houseNumber: number; signNumber: number; planets: string[] }[];
  planets: PlanetPosition[];
  vimshottariDasha: {
    birthOpeningDasha: string;
    balanceYearsAtBirth: number;
    currentMahadasha: string;
    currentAntardasha: string;
    dashaTimeline: DashaPeriod[];
  };
  yogas: VedicYogaItem[];
  doshAnalysis: {
    isManglik: boolean;
    manglikSeverity: string;
    hasKaalSarp: boolean;
    kaalSarpType: string;
    sadeSatiStatus: string;
    hasGuruChandal: boolean;
    hasPitraDosh: boolean;
    favorablePlanet: string;
    challengingPlanet: string;
  };
  remedies: {
    title: string;
    deity: string;
    timing: string;
    vessel: string;
    ingredients: string;
    procedure: string;
    timeframe: string;
    benefits: string;
  }[];
}

export const ZODIAC_SIGNS = [
  { num: 1, nameHi: 'मेष (Aries)', lordHi: 'मंगल', element: 'अग्नि', color: '#DC2626' },
  { num: 2, nameHi: 'वृषभ (Taurus)', lordHi: 'शुक्र', element: 'पृथ्वी', color: '#F59E0B' },
  { num: 3, nameHi: 'मिथुन (Gemini)', lordHi: 'बुध', element: 'वायु', color: '#10B981' },
  { num: 4, nameHi: 'कर्क (Cancer)', lordHi: 'चन्द्रमा', element: 'जल', color: '#0EA5E9' },
  { num: 5, nameHi: 'सिंह (Leo)', lordHi: 'सूर्य', element: 'अग्नि', color: '#EA580C' },
  { num: 6, nameHi: 'कन्या (Virgo)', lordHi: 'बुध', element: 'पृथ्वी', color: '#059669' },
  { num: 7, nameHi: 'तुला (Libra)', lordHi: 'शुक्र', element: 'वायु', color: '#8B5CF6' },
  { num: 8, nameHi: 'वृश्चिक (Scorpio)', lordHi: 'मंगल', element: 'जल', color: '#B91C1C' },
  { num: 9, nameHi: 'धनु (Sagittarius)', lordHi: 'बृहस्पति', element: 'अग्नि', color: '#D97706' },
  { num: 10, nameHi: 'मकर (Capricorn)', lordHi: 'शनि', element: 'पृथ्वी', color: '#4B5563' },
  { num: 11, nameHi: 'कुंभ (Aquarius)', lordHi: 'शनि', element: 'वायु', color: '#2563EB' },
  { num: 12, nameHi: 'मीन (Pisces)', lordHi: 'बृहस्पति', element: 'जल', color: '#F59E0B' }
];

export const NAKSHATRAS = [
  { name: 'अश्विनी', lordHi: 'केतु', spanDeg: 13.333, dashaYears: 7 },
  { name: 'भरणी', lordHi: 'शुक्र', spanDeg: 13.333, dashaYears: 20 },
  { name: 'कृत्तिका', lordHi: 'सूर्य', spanDeg: 13.333, dashaYears: 6 },
  { name: 'रोहिणी', lordHi: 'चन्द्रमा', spanDeg: 13.333, dashaYears: 10 },
  { name: 'मृगशिरा', lordHi: 'मंगल', spanDeg: 13.333, dashaYears: 7 },
  { name: 'आर्द्रा', lordHi: 'राहु', spanDeg: 13.333, dashaYears: 18 },
  { name: 'पुनर्वसु', lordHi: 'बृहस्पति', spanDeg: 13.333, dashaYears: 16 },
  { name: 'पुष्य', lordHi: 'शनि', spanDeg: 13.333, dashaYears: 19 },
  { name: 'अश्लेषा', lordHi: 'बुध', spanDeg: 13.333, dashaYears: 17 },
  { name: 'मघा', lordHi: 'केतु', spanDeg: 13.333, dashaYears: 7 },
  { name: 'पूर्वाफाल्गुनी', lordHi: 'शुक्र', spanDeg: 13.333, dashaYears: 20 },
  { name: 'उत्तराफाल्गुनी', lordHi: 'सूर्य', spanDeg: 13.333, dashaYears: 6 },
  { name: 'हस्त', lordHi: 'चन्द्रमा', spanDeg: 13.333, dashaYears: 10 },
  { name: 'चित्रा', lordHi: 'मंगल', spanDeg: 13.333, dashaYears: 7 },
  { name: 'स्वाती', lordHi: 'राहु', spanDeg: 13.333, dashaYears: 18 },
  { name: 'विशाखा', lordHi: 'बृहस्पति', spanDeg: 13.333, dashaYears: 16 },
  { name: 'अनुराधा', lordHi: 'शनि', spanDeg: 13.333, dashaYears: 19 },
  { name: 'ज्येष्ठा', lordHi: 'बुध', spanDeg: 13.333, dashaYears: 17 },
  { name: 'मूल', lordHi: 'केतु', spanDeg: 13.333, dashaYears: 7 },
  { name: 'पूर्वाषाढ़ा', lordHi: 'शुक्र', spanDeg: 13.333, dashaYears: 20 },
  { name: 'उत्तराषाढ़ा', lordHi: 'सूर्य', spanDeg: 13.333, dashaYears: 6 },
  { name: 'श्रवण', lordHi: 'चन्द्रमा', spanDeg: 13.333, dashaYears: 10 },
  { name: 'धनिष्ठा', lordHi: 'मंगल', spanDeg: 13.333, dashaYears: 7 },
  { name: 'शतभिषा', lordHi: 'राहु', spanDeg: 13.333, dashaYears: 18 },
  { name: 'पूर्वाभाद्रपद', lordHi: 'बृहस्पति', spanDeg: 13.333, dashaYears: 16 },
  { name: 'उत्तराभाद्रपद', lordHi: 'शनि', spanDeg: 13.333, dashaYears: 19 },
  { name: 'रेवती', lordHi: 'बुध', spanDeg: 13.333, dashaYears: 17 }
];

export const VIMSHOTTARI_CYCLE: { planetHi: string; planetEn: string; years: number }[] = [
  { planetHi: 'केतु', planetEn: 'Ketu', years: 7 },
  { planetHi: 'शुक्र', planetEn: 'Venus', years: 20 },
  { planetHi: 'सूर्य', planetEn: 'Sun', years: 6 },
  { planetHi: 'चन्द्र', planetEn: 'Moon', years: 10 },
  { planetHi: 'मंगल', planetEn: 'Mars', years: 7 },
  { planetHi: 'राहु', planetEn: 'Rahu', years: 18 },
  { planetHi: 'गुरु', planetEn: 'Jupiter', years: 16 },
  { planetHi: 'शनि', planetEn: 'Saturn', years: 19 },
  { planetHi: 'बुध', planetEn: 'Mercury', years: 17 }
];

// Major Indian & Global Cities Geographic Coordinates database
export const KNOWN_CITIES: Record<string, { lat: number; lng: number }> = {
  'वाराणसी': { lat: 25.3176, lng: 82.9739 },
  'काशी': { lat: 25.3176, lng: 82.9739 },
  'varanasi': { lat: 25.3176, lng: 82.9739 },
  'अयोध्या': { lat: 26.7922, lng: 82.1998 },
  'ayodhya': { lat: 26.7922, lng: 82.1998 },
  'दिल्ली': { lat: 28.6139, lng: 77.2090 },
  'नई दिल्ली': { lat: 28.6139, lng: 77.2090 },
  'delhi': { lat: 28.6139, lng: 77.2090 },
  'new delhi': { lat: 28.6139, lng: 77.2090 },
  'मुंबई': { lat: 19.0760, lng: 72.8777 },
  'mumbai': { lat: 19.0760, lng: 72.8777 },
  'कोलकाता': { lat: 22.5726, lng: 88.3639 },
  'kolkata': { lat: 22.5726, lng: 88.3639 },
  'चेन्नई': { lat: 13.0827, lng: 80.2707 },
  'chennai': { lat: 13.0827, lng: 80.2707 },
  'पटना': { lat: 25.5941, lng: 85.1376 },
  'patna': { lat: 25.5941, lng: 85.1376 },
  'लखनऊ': { lat: 26.8467, lng: 80.9462 },
  'lucknow': { lat: 26.8467, lng: 80.9462 },
  'जयपुर': { lat: 26.9124, lng: 75.7873 },
  'jaipur': { lat: 26.9124, lng: 75.7873 },
  'अहमदाबाद': { lat: 23.0225, lng: 72.5714 },
  'ahmedabad': { lat: 23.0225, lng: 72.5714 },
  'बेंगलुरु': { lat: 12.9716, lng: 77.5946 },
  'bangalore': { lat: 12.9716, lng: 77.5946 },
  'bengaluru': { lat: 12.9716, lng: 77.5946 },
  'हैदराबाद': { lat: 17.3850, lng: 78.4867 },
  'hyderabad': { lat: 17.3850, lng: 78.4867 },
  'पुणे': { lat: 18.5204, lng: 73.8567 },
  'pune': { lat: 18.5204, lng: 73.8567 },
  'उज्जैन': { lat: 23.1765, lng: 75.7885 },
  'ujjain': { lat: 23.1765, lng: 75.7885 },
  'हरिद्वार': { lat: 29.9457, lng: 78.1642 },
  'haridwar': { lat: 29.9457, lng: 78.1642 },
  'ऋषिकेश': { lat: 30.0869, lng: 78.2676 },
  'rishikesh': { lat: 30.0869, lng: 78.2676 },
  'मथुरा': { lat: 27.4924, lng: 77.6737 },
  'mathura': { lat: 27.4924, lng: 77.6737 },
  'प्रयागराज': { lat: 25.4358, lng: 81.8463 },
  'इलाहाबाद': { lat: 25.4358, lng: 81.8463 },
  'prayagraj': { lat: 25.4358, lng: 81.8463 },
  'भोपाल': { lat: 23.2599, lng: 77.4126 },
  'bhopal': { lat: 23.2599, lng: 77.4126 },
  'इंदौर': { lat: 22.7196, lng: 75.8577 },
  'indore': { lat: 22.7196, lng: 75.8577 },
  'रांची': { lat: 23.3441, lng: 85.3096 },
  'ranchi': { lat: 23.3441, lng: 85.3096 },
  'चंडीगढ़': { lat: 30.7333, lng: 76.7794 },
  'chandigarh': { lat: 30.7333, lng: 76.7794 }
};

export function lookupCityCoordinates(placeName: string): { lat: number; lng: number } {
  if (!placeName) return { lat: 25.3176, lng: 82.9739 }; // Default: Varanasi Kashi (Meridian of India)
  const norm = placeName.toLowerCase().trim();
  for (const [key, coords] of Object.entries(KNOWN_CITIES)) {
    if (norm.includes(key)) {
      return coords;
    }
  }
  return { lat: 25.3176, lng: 82.9739 };
}

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;
const posMod = (n: number, m: number) => ((n % m) + m) % m;

function toJulianDay(year: number, month: number, day: number, utHours: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + utHours / 24 + B - 1524.5;
}

function getLahiriAyanamsa(T: number): number {
  return 23.85472 + T * 1.396971;
}

function getSunTropicalLong(T: number): number {
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * RAD;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
    0.000289 * Math.sin(3 * M);
  return posMod(L0 + C, 360);
}

function getMoonTropicalLong(T: number): number {
  const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T;
  const D = (297.8501921 + 445267.1114034 * T) * RAD;
  const M = (357.5291092 + 35999.0502909 * T) * RAD;
  const Mp = (134.9633964 + 477198.8675055 * T) * RAD;
  const F = (93.272095 + 483202.0175233 * T) * RAD;
  const corr =
    6.288774 * Math.sin(Mp) +
    1.274027 * Math.sin(2 * D - Mp) +
    0.658314 * Math.sin(2 * D) +
    0.213618 * Math.sin(2 * Mp) -
    0.185116 * Math.sin(M) -
    0.114332 * Math.sin(2 * F) +
    0.058793 * Math.sin(2 * D - 2 * Mp) +
    0.057066 * Math.sin(2 * D - M - Mp) +
    0.053322 * Math.sin(2 * D + Mp) +
    0.045758 * Math.sin(2 * D - M) -
    0.040923 * Math.sin(M - Mp) -
    0.03472 * Math.sin(D);
  return posMod(Lp + corr, 360);
}

interface OrbitalElements {
  N0: number; Ndot: number;
  i0: number;
  w0: number; wdot: number;
  a: number;
  e0: number; edot: number;
  M0: number; Mdot: number;
}

const PLANET_ELEMENTS: Record<'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn', OrbitalElements> = {
  Mercury: { N0: 48.3313, Ndot: 3.24587e-5, i0: 7.0047, w0: 29.1241, wdot: 1.01444e-5, a: 0.387098, e0: 0.205635, edot: 5.59e-10, M0: 168.6562, Mdot: 4.0923344368 },
  Venus:   { N0: 76.6799, Ndot: 2.4659e-5,  i0: 3.3946, w0: 54.891,  wdot: 1.38374e-5, a: 0.72333,  e0: 0.006773, edot: -1.302e-9, M0: 48.0052,  Mdot: 1.6021302244 },
  Mars:    { N0: 49.5574, Ndot: 2.11081e-5, i0: 1.8497, w0: 286.5016,wdot: 2.92961e-5, a: 1.523688, e0: 0.093405, edot: 2.516e-9,  M0: 18.6021,  Mdot: 0.5240207766 },
  Jupiter: { N0: 100.4542,Ndot: 2.76854e-5, i0: 1.303,  w0: 273.8777,wdot: 1.64505e-5, a: 5.20256,  e0: 0.048498, edot: 4.469e-9,  M0: 19.895,   Mdot: 0.0830853001 },
  Saturn:  { N0: 113.6634,Ndot: 2.3898e-5,  i0: 2.4886, w0: 339.3939,wdot: 2.97661e-5, a: 9.55475,  e0: 0.055546, edot: -9.499e-9, M0: 316.967,  Mdot: 0.0334442282 }
};

function getPlanetGeocentricTropicalLong(
  planet: keyof typeof PLANET_ELEMENTS,
  jd: number,
  sunTropicalLong: number
): number {
  const d = jd - 2451543.5;
  const el = PLANET_ELEMENTS[planet];
  const N = (el.N0 + el.Ndot * d) * RAD;
  const i = el.i0 * RAD;
  const w = (el.w0 + el.wdot * d) * RAD;
  const e = el.e0 + el.edot * d;
  const M = posMod(el.M0 + el.Mdot * d, 360) * RAD;

  // Solve Kepler's Equation E - e*sin(E) = M
  let E = M + e * Math.sin(M) * (1 + e * Math.cos(M));
  for (let k = 0; k < 4; k++) {
    E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  }
  const xv = el.a * (Math.cos(E) - e);
  const yv = el.a * Math.sqrt(1 - e * e) * Math.sin(E);
  const v = Math.atan2(yv, xv);
  const r = Math.hypot(xv, yv);

  const xh = r * (Math.cos(N) * Math.cos(v + w) - Math.sin(N) * Math.sin(v + w) * Math.cos(i));
  const yh = r * (Math.sin(N) * Math.cos(v + w) + Math.cos(N) * Math.sin(v + w) * Math.cos(i));

  // Earth's heliocentric position (radius ~ 1 AU, opposite Sun)
  const earthHelioLong = (sunTropicalLong + 180) * RAD;
  const xe = Math.cos(earthHelioLong);
  const ye = Math.sin(earthHelioLong);

  return posMod(Math.atan2(yh - ye, xh - xe) * DEG, 360);
}

const TITHI_NAMES_HI = [
  'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी',
  'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
  'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा',
  'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी',
  'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
  'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'अमावस्या'
];

export function computeRealPanchang(date: Date = new Date()): {
  tithiFullHi: string;
  pakshaHi: string;
  nakshatraHi: string;
  sunRashiHi: string;
  moonRashiHi: string;
} {
  const utHours = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  const jd = toJulianDay(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), utHours);
  const T = (jd - 2451545.0) / 36525.0;
  const ayanamsa = getLahiriAyanamsa(T);
  const sunTrop = getSunTropicalLong(T);
  const moonTrop = getMoonTropicalLong(T);
  const sunNir = posMod(sunTrop - ayanamsa, 360);
  const moonNir = posMod(moonTrop - ayanamsa, 360);

  const elongation = posMod(moonTrop - sunTrop, 360);
  const tithiIdx = Math.floor(elongation / 12);
  const pakshaHi = tithiIdx < 15 ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष';
  const tithiName = TITHI_NAMES_HI[tithiIdx] || 'शुभ तिथि';
  const nakIdx = Math.floor((moonNir / 360) * 27);

  return {
    tithiFullHi: `${pakshaHi} ${tithiName}`,
    pakshaHi,
    nakshatraHi: NAKSHATRAS[nakIdx]?.name || NAKSHATRAS[0].name,
    sunRashiHi: ZODIAC_SIGNS[Math.floor(sunNir / 30)]?.nameHi || ZODIAC_SIGNS[0].nameHi,
    moonRashiHi: ZODIAC_SIGNS[Math.floor(moonNir / 30)]?.nameHi || ZODIAC_SIGNS[0].nameHi
  };
}

export function generateOfflineKundali(
  name: string,
  dobString: string = new Date().toISOString().split('T')[0],
  timeString: string = '06:00',
  placeString: string = 'वाराणसी (काशी)'
): KundaliAnalysis {
  const parts = dobString.split('-');
  const year = parseInt(parts[0] || '2000', 10);
  const month = parseInt(parts[1] || '1', 10);
  const day = parseInt(parts[2] || '1', 10);

  const timeParts = timeString.split(':');
  const hour = parseInt(timeParts[0] || '6', 10);
  const minute = parseInt(timeParts[1] || '0', 10);

  // Geographic coordinates & IST -> UT conversion (IST = UTC + 5:30)
  const coords = lookupCityCoordinates(placeString);
  const utHours = hour + minute / 60 - 5.5;
  const jd = toJulianDay(year, month, day, utHours);
  const T = (jd - 2451545.0) / 36525.0;

  // 1. Lahiri Chitra Paksha Ayanamsa
  const ayanamsaDegree = getLahiriAyanamsa(T);

  // 2. Surya Rashi (True Geocentric Sun)
  const sunSayanaLong = getSunTropicalLong(T);
  const sunNirayanaLong = posMod(sunSayanaLong - ayanamsaDegree, 360);
  const sunSignIndex = Math.floor(sunNirayanaLong / 30);
  const sunSign = ZODIAC_SIGNS[sunSignIndex] || ZODIAC_SIGNS[0];
  const sunDegreeInSign = Number((sunNirayanaLong % 30).toFixed(2));

  // 3. True Oblique Ascension Lagna (Ascendant) via GMST & Local Sidereal Time
  const gmstDeg = posMod(280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T, 360);
  const lstRad = posMod(gmstDeg + coords.lng, 360) * RAD;
  const epsRad = (23.439291 - 0.0130042 * T) * RAD;
  const latRad = coords.lat * RAD;
  const ascTropical = posMod(
    Math.atan2(Math.cos(lstRad), -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad))) * DEG,
    360
  );
  const lagnaLongitude = posMod(ascTropical - ayanamsaDegree, 360);
  const lagnaSignIndex = Math.floor(lagnaLongitude / 30);
  const lagnaSign = ZODIAC_SIGNS[lagnaSignIndex] || ZODIAC_SIGNS[0];
  const lagnaNumber = lagnaSign.num;
  const lagnaDegree = Number((lagnaLongitude % 30).toFixed(2));

  // 4. Chandra Rashi (True Geocentric Moon), Nakshatra & Charan
  const moonTropical = getMoonTropicalLong(T);
  const moonLongitude = posMod(moonTropical - ayanamsaDegree, 360);
  const moonSignIndex = Math.floor(moonLongitude / 30);
  const moonSign = ZODIAC_SIGNS[moonSignIndex] || ZODIAC_SIGNS[0];
  const moonDegreeInSign = Number((moonLongitude % 30).toFixed(2));

  const nakshatraIndex = Math.floor((moonLongitude / 360) * 27);
  const nakshatraData = NAKSHATRAS[nakshatraIndex] || NAKSHATRAS[0];
  const nakshatra = nakshatraData.name;
  const nakshatraLordHi = nakshatraData.lordHi;
  const charan = (Math.floor((moonLongitude % (360 / 27)) / (360 / 108)) % 4) + 1;

  // 5. House Calculator relative to Lagna
  const calcHouse = (signIdx: number) => posMod(signIdx - lagnaSignIndex, 12) + 1;

  // 6. Real Heliocentric-to-Geocentric Planetary Longitudes + Retrograde Check
  const calcPlanet = (p: keyof typeof PLANET_ELEMENTS) => {
    const tropNow = getPlanetGeocentricTropicalLong(p, jd, sunSayanaLong);
    const sunNext = getSunTropicalLong((jd + 0.5 - 2451545.0) / 36525.0);
    const tropNext = getPlanetGeocentricTropicalLong(p, jd + 0.5, sunNext);
    const diff = posMod(tropNext - tropNow + 180, 360) - 180;
    const nir = posMod(tropNow - ayanamsaDegree, 360);
    return { nir, signIndex: Math.floor(nir / 30), isRetrograde: diff < 0 };
  };

  const marsData = calcPlanet('Mars');
  const mercData = calcPlanet('Mercury');
  const jupData = calcPlanet('Jupiter');
  const venData = calcPlanet('Venus');
  const satData = calcPlanet('Saturn');

  const rahuTropical = posMod(125.04452 - 1934.136261 * T, 360);
  const rahuNirayana = posMod(rahuTropical - ayanamsaDegree, 360);
  const rahuSignIndex = Math.floor(rahuNirayana / 30);
  const ketuNirayana = posMod(rahuNirayana + 180, 360);
  const ketuSignIndex = Math.floor(ketuNirayana / 30);

  const getSignName = (idx: number) => ZODIAC_SIGNS[idx]?.nameHi || ZODIAC_SIGNS[0].nameHi;

  const planets: PlanetPosition[] = [
    { name: 'Sun', hindiName: 'सूर्य', symbol: 'सू', signIndex: sunSignIndex, signName: sunSign.nameHi, house: calcHouse(sunSignIndex), degree: sunDegreeInSign },
    { name: 'Moon', hindiName: 'चन्द्र', symbol: 'चं', signIndex: moonSignIndex, signName: moonSign.nameHi, house: calcHouse(moonSignIndex), degree: moonDegreeInSign },
    { name: 'Mars', hindiName: 'मंगल', symbol: 'मं', signIndex: marsData.signIndex, signName: getSignName(marsData.signIndex), house: calcHouse(marsData.signIndex), degree: Number((marsData.nir % 30).toFixed(2)), isRetrograde: marsData.isRetrograde },
    { name: 'Mercury', hindiName: 'बुध', symbol: 'बु', signIndex: mercData.signIndex, signName: getSignName(mercData.signIndex), house: calcHouse(mercData.signIndex), degree: Number((mercData.nir % 30).toFixed(2)), isRetrograde: mercData.isRetrograde },
    { name: 'Jupiter', hindiName: 'गुरु', symbol: 'गु', signIndex: jupData.signIndex, signName: getSignName(jupData.signIndex), house: calcHouse(jupData.signIndex), degree: Number((jupData.nir % 30).toFixed(2)), isRetrograde: jupData.isRetrograde },
    { name: 'Venus', hindiName: 'शुक्र', symbol: 'शु', signIndex: venData.signIndex, signName: getSignName(venData.signIndex), house: calcHouse(venData.signIndex), degree: Number((venData.nir % 30).toFixed(2)), isRetrograde: venData.isRetrograde },
    { name: 'Saturn', hindiName: 'शनि', symbol: 'श', signIndex: satData.signIndex, signName: getSignName(satData.signIndex), house: calcHouse(satData.signIndex), degree: Number((satData.nir % 30).toFixed(2)), isRetrograde: satData.isRetrograde },
    { name: 'Rahu', hindiName: 'राहु', symbol: 'रा', signIndex: rahuSignIndex, signName: getSignName(rahuSignIndex), house: calcHouse(rahuSignIndex), degree: Number((rahuNirayana % 30).toFixed(2)), isRetrograde: true },
    { name: 'Ketu', hindiName: 'केतु', symbol: 'के', signIndex: ketuSignIndex, signName: getSignName(ketuSignIndex), house: calcHouse(ketuSignIndex), degree: Number((ketuNirayana % 30).toFixed(2)), isRetrograde: true }
  ];

  // 7. Build 12 Houses
  const houses = Array.from({ length: 12 }, (_, i) => {
    const houseNumber = i + 1;
    const signNumber = ((lagnaNumber - 1 + i) % 12) + 1;
    const residentPlanets = planets
      .filter((p) => p.house === houseNumber)
      .map((p) => p.symbol);
    return { houseNumber, signNumber, planets: residentPlanets };
  });

  // 8. Vimshottari Mahadasha & Real Antardasha Calculation (120-Year System)
  const degInNakshatra = moonLongitude % (360 / 27);
  const nakshatraTotalDeg = 360 / 27;
  const fractionElapsed = degInNakshatra / nakshatraTotalDeg;
  const openingDashaTotalYears = nakshatraData.dashaYears;
  const balanceYearsAtBirth = Number((openingDashaTotalYears * (1 - fractionElapsed)).toFixed(2));

  const cycleIndex = nakshatraIndex % 9;
  const nowDate = new Date();
  const currentDecimalYear = nowDate.getFullYear() + nowDate.getMonth() / 12;
  const birthDecimalYear = year + (month - 1) / 12 + (day - 1) / 365.25;
  let cursorYear = birthDecimalYear;
  const dashaTimeline: DashaPeriod[] = [];
  let activeMdMeta = VIMSHOTTARI_CYCLE[cycleIndex];
  let activeMdStart = birthDecimalYear;

  for (let step = 0; step < 9; step++) {
    const planetMeta = VIMSHOTTARI_CYCLE[(cycleIndex + step) % 9];
    const duration = step === 0 ? balanceYearsAtBirth : planetMeta.years;
    const endYear = cursorYear + duration;
    const isCurrent = currentDecimalYear >= cursorYear && currentDecimalYear < endYear;
    if (isCurrent) {
      activeMdMeta = planetMeta;
      activeMdStart = step === 0 ? endYear - planetMeta.years : cursorYear;
    }

    dashaTimeline.push({
      planetHi: planetMeta.planetHi,
      planetEn: planetMeta.planetEn,
      startYear: Math.round(cursorYear),
      endYear: Math.round(endYear),
      durationYears: Number(duration.toFixed(1)),
      isCurrent
    });
    cursorYear = endYear;
  }

  // Compute exact Antardasha inside active Mahadasha
  const activeMdIdx = VIMSHOTTARI_CYCLE.findIndex((p) => p.planetEn === activeMdMeta.planetEn);
  let adCursor = activeMdStart;
  let currentAntardashaName = activeMdMeta.planetHi;
  for (let s = 0; s < 9; s++) {
    const adMeta = VIMSHOTTARI_CYCLE[(activeMdIdx + s) % 9];
    const adYears = (activeMdMeta.years * adMeta.years) / 120;
    if (currentDecimalYear >= adCursor && currentDecimalYear < adCursor + adYears) {
      currentAntardashaName = adMeta.planetHi;
      break;
    }
    adCursor += adYears;
  }

  const currentMahadasha = dashaTimeline.find((d) => d.isCurrent)?.planetHi || dashaTimeline[0].planetHi;
  const currentAntardasha = `${currentMahadasha} में ${currentAntardashaName} अंतरदशा`;

  // 9. Vedic Auspicious Yogas & Doshas
  const yogas: VedicYogaItem[] = [];

  const jupHouse = planets.find((p) => p.name === 'Jupiter')?.house || 1;
  const moonHouse = planets.find((p) => p.name === 'Moon')?.house || 1;
  const distMoonJup = (jupHouse - moonHouse + 12) % 12;
  if ([0, 3, 6, 9].includes(distMoonJup)) {
    yogas.push({
      nameHi: 'गजकेसरी महायोग (Gajakesari Yoga)',
      type: 'auspicious',
      descriptionHi: 'चन्द्रमा से केंद्र (1, 4, 7, 10) में देवगुरु बृहस्पति की शुभ स्थिति।',
      effectsHi: 'ज्ञान, अटूट प्रतिष्ठा, उच्च पद, विपत्तियों से स्वतः रक्षा एवं समाज में आदरणीय स्थान।'
    });
  }

  const sunHouse = planets.find((p) => p.name === 'Sun')?.house || 1;
  const mercHouse = planets.find((p) => p.name === 'Mercury')?.house || 1;
  if (sunHouse === mercHouse) {
    yogas.push({
      nameHi: 'बुधादित्य राजयोग (Budhaditya Yoga)',
      type: 'auspicious',
      descriptionHi: 'सूर्य व बुध की युति एक ही भाव में होने से निर्मित होता है।',
      effectsHi: 'तीक्ष्ण बौद्धिक प्रतिभा, प्रशासनिक क्षमता, वाकपटुता, व्यापारिक सफलता व प्रखर मान-सम्मान।'
    });
  }

  const marsH = planets.find((p) => p.name === 'Mars')?.house || 1;
  if ([1, 4, 7, 10].includes(marsH) && (marsData.signIndex === 0 || marsData.signIndex === 7 || marsData.signIndex === 9)) {
    yogas.push({
      nameHi: 'रुचक महापुरुष योग (Ruchaka Yoga)',
      type: 'auspicious',
      descriptionHi: 'मंगल केंद्र भाव में स्वराशि (मेष/वृश्चिक) अथवा उच्च राशि (मकर) में स्थित।',
      effectsHi: 'अदम्य साहस, भूमि-भवन लाभ, सेना/पुलिस/प्रशासन में विजय एवं प्रभावशाली व्यक्तित्व।'
    });
  }

  const isManglik = [1, 4, 7, 8, 12].includes(marsH);
  const manglikSeverity = isManglik
    ? marsH === 7 || marsH === 8
      ? 'पूर्ण मांगलिक (प्रबल प्रभाव)'
      : 'आंशिक मांगलिक (सौम्य प्रभाव)'
    : 'मांगलिक दोष मुक्त (पूर्ण शुभ)';

  // Real Kaal Sarp Check: ALL 7 planets (Sun..Saturn) strictly on one side of Rahu-Ketu axis
  const sevenLongs = [sunNirayanaLong, moonLongitude, marsData.nir, mercData.nir, jupData.nir, venData.nir, satData.nir];
  const allBetweenRahuAndKetu = sevenLongs.every((l) => posMod(l - rahuNirayana, 360) <= 180);
  const allBetweenKetuAndRahu = sevenLongs.every((l) => posMod(l - ketuNirayana, 360) <= 180);
  const rahuH = planets.find((p) => p.name === 'Rahu')?.house || 1;
  const hasKaalSarp = allBetweenRahuAndKetu || allBetweenKetuAndRahu;
  const kaalSarpNames = [
    'अनंत', 'कुलिक', 'वासुकी', 'शंखपाल', 'पद्म', 'महापद्म',
    'तक्षक', 'कर्कोटक', 'शंखचूड़', 'घातक', 'विषधर', 'शेषनाग'
  ];
  const kaalSarpType = hasKaalSarp
    ? `${kaalSarpNames[(rahuH - 1) % 12]} कालसर्प योग`
    : 'कालसर्प दोष मुक्त';

  const saturnH = planets.find((p) => p.name === 'Saturn')?.house || 1;
  const diffSatMoon = (saturnH - moonHouse + 12) % 12;
  const sadeSatiStatus =
    diffSatMoon === 11 || diffSatMoon === 0 || diffSatMoon === 1
      ? 'शनि साढ़ेसाती का प्रभाव (सचेत व नित्य जप आवश्यक)'
      : diffSatMoon === 3 || diffSatMoon === 9
      ? 'शनि ढैय्या का प्रभाव'
      : 'शनि अनुकूल (साढ़ेसाती मुक्त)';

  const hasGuruChandal = jupHouse === rahuH;
  if (hasGuruChandal) {
    yogas.push({
      nameHi: 'गुरु चांडाल योग',
      type: 'in-auspicious',
      descriptionHi: 'गुरु व राहु की एक ही भाव में युति।',
      effectsHi: 'निर्णय लेने में भटकाव व गुरुजनों से मतभेद की संभावना। भगवान विष्णु की आराधना से शांति।'
    });
  }

  const hasPitraDosh = sunHouse === rahuH || sunHouse === saturnH;
  if (hasPitraDosh) {
    yogas.push({
      nameHi: 'सूर्य-राहु पितृ प्रभाव',
      type: 'in-auspicious',
      descriptionHi: 'सूर्य पर राहु अथवा शनि की छाया।',
      effectsHi: 'पिता से वैचारिक दूरी व सरकारी कार्यों में विलंब। सूर्य अर्घ्य व पीपल सेवा से निवृत्ति।'
    });
  }

  // 10. Shastric Remedies
  const remedies = [
    {
      title: 'भगवान सूर्य को प्रातः पावन अर्घ्य विधान',
      deity: 'भगवान सूर्य नारायण',
      timing: 'प्रातः सूर्योदय वेला से लेकर पूर्वाह्न 11:00 बजे से पहले',
      vessel: 'तांबे का पात्र (अथवा कांच का पात्र - शुक्र-सूर्य योग हेतु / स्टील पात्र - मंगल शांति हेतु)',
      ingredients: 'शुद्ध जल, रोली/लाल चन्दन, अक्षत (अखंड चावल), सुवासित इत्र व लाल पुष्प',
      procedure:
        'अर्घ्य सदा पूर्व दिशा में दोनों हाथों को सिर से ऊपर उठाकर दें ताकि जल की धार से सूर्य की किरणें शरीर पर पड़ें। कांच के पात्र में जल, चन्दन, चावल व इत्र मिलाकर अर्घ्य देने से तेज व दांपत्य शांति मिलती है। स्टील के पात्र में जल व लाल पुष्प से मंगल दोष शांत होता है। तांबे का पात्र सूर्य को सर्वाधिक प्रिय है।',
      timeframe: 'नित्य 41 दिन निरंतर',
      benefits: 'आत्मविश्वास, तेज, पिता का सुख, सरकारी कार्यों में सफलता, नेत्र व हृदय रोग निवारण।'
    },
    {
      title: 'शनिवार पीपल वृक्ष त्रि-तत्व अर्पण साधना',
      deity: 'न्यायाधीश शनिदेव व पिप्पलाद मुनि',
      timing: 'प्रत्येक शनिवार सूर्योदय के 1 घंटे के भीतर अथवा सूर्यास्त के समय',
      vessel: 'लोहे, कांसे अथवा तांबे का लोटा',
      ingredients: 'शुद्ध जल, काले तिल, कच्चा गाय का दूध, गुड़ की डली व सरसों के तेल का दीपक',
      procedure:
        'शनिवार को पीपल की जड़ में काले तिल और कच्चा दूध मिश्रित जल अर्पित करें। ॐ शं शनैश्चराय नमः का 108 बार जप करें। 7 बार परिक्रमा कर शाम को चौमुखा सरसों के तेल का दीपक जलाएं।',
      timeframe: '7 शनिवार अथवा 21 शनिवार',
      benefits: 'शनि साढ़ेसाती, ढैय्या, दुर्घटना भय, असाध्य रोग, दरिद्रता व कोर्ट-कचहरी बाधा से तत्काल मुक्ति।'
    },
    {
      title: 'चन्द्रमा व मन की स्थिरता हेतु शिव दुग्धाभिषेक',
      deity: 'देवाधिदेव महादेव',
      timing: 'सोमवार प्रातःकाल अथवा प्रदोष काल',
      vessel: 'चांदी अथवा पीतल का पात्र',
      ingredients: 'कच्चा दूध, गंगाजल, सफेद चन्दन, मिश्री व बिल्वपत्र',
      procedure:
        'शिवलिंग पर "ॐ नमः शिवाय" जपते हुए दूध व गंगाजल की पतली धार अर्पित करें। सफेद चन्दन का लेप लगाएं। माता का चरण स्पर्श कर आशीर्वाद लें।',
      timeframe: '11 सोमवार',
      benefits: 'मानसिक तनाव, अनिद्रा, डिप्रेशन, चित्त की चंचलता व माता के कष्टों का शमन।'
    },
    {
      title: 'मंगल व ऋण मुक्ति हेतु सुंदरकांड / हनुमान साधना',
      deity: 'संकटमोचन श्री हनुमान जी',
      timing: 'मंगलवार सायं काल (संध्या वेला)',
      vessel: 'मिट्टी अथवा तांबे का दीपक',
      ingredients: 'चमेली का तेल, सिंदूर, गुड़-चना, तुलसी पत्र व लाल पुष्प',
      procedure:
        'हनुमान जी के सम्मुख चमेली के तेल का सिंदूरी दीपक प्रज्वलित कर हनुमान चालीसा के 7 पाठ अथवा कवन सो काज संपुट चौपाई का 108 जप करें।',
      timeframe: '21 मंगलवार',
      benefits: 'भूमि-भवन लाभ, रक्त विकार निवारण, भयंकर कर्ज (ऋण) से मुक्ति व शत्रुओं पर विजय।'
    },
    {
      title: 'गुरु बृहस्पति व भाग्य वृद्धि हेतु पीत पूजन',
      deity: 'देवगुरु बृहस्पति व श्री हरि विष्णु',
      timing: 'गुरुवार प्रातःकाल',
      vessel: 'पीतल का पात्र',
      ingredients: 'चने की दाल, गुड़, हल्दी की गांठ, पीले पुष्प व केले का फल',
      procedure:
        'केले के वृक्ष की जड़ में जल व हल्दी अर्पित करें। माथे पर केसर या हल्दी का तिलक लगाएं। गुरुजनों व संतों का आदर करें।',
      timeframe: '16 गुरुवार',
      benefits: 'विद्या, उच्च पद, विवाह में आ रही अड़चनों का नाश, ज्ञान व संतान सुख।'
    }
  ];

  return {
    name: name.trim() || 'जातक',
    dob: dobString,
    birthTime: timeString,
    birthPlace: placeString,
    coordinates: coords,
    lagnaSign: lagnaSign.nameHi,
    lagnaLord: lagnaSign.lordHi,
    lagnaNumber,
    lagnaDegree,
    moonSign: moonSign.nameHi,
    moonSignLord: moonSign.lordHi,
    sunSign: sunSign.nameHi,
    nakshatra,
    charan,
    nakshatraLordHi,
    ayanamsaDegree: Number(ayanamsaDegree.toFixed(2)),
    houses,
    planets,
    vimshottariDasha: {
      birthOpeningDasha: `${nakshatraLordHi} महादशा`,
      balanceYearsAtBirth,
      currentMahadasha,
      currentAntardasha,
      dashaTimeline
    },
    yogas,
    doshAnalysis: {
      isManglik,
      manglikSeverity,
      hasKaalSarp,
      kaalSarpType,
      sadeSatiStatus,
      hasGuruChandal,
      hasPitraDosh,
      favorablePlanet: 'गुरु (बृहस्पति) व इष्टदेव',
      challengingPlanet: isManglik ? 'मंगल' : 'शनि / राहु'
    },
    remedies
  };
}
