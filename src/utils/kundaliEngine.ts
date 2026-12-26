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

import { parseValidatedBirthTime } from './birthInputValidator';
import { resolveOfflineCity } from '../data/offlineCityDatabase';

export interface KundaliAnalysis {
  birthTimeKnown?: boolean;
  name: string;
  dob: string;
  birthTime: string;
  birthPlace: string;
  coordinates: { lat: number; lng: number };
  isBirthPlaceFallback?: boolean;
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
  'chandigarh': { lat: 30.7333, lng: 76.7794 },
  'सूरत': { lat: 21.1702, lng: 72.8311 },
  'surat': { lat: 21.1702, lng: 72.8311 },
  'नागपुर': { lat: 21.1458, lng: 79.0882 },
  'nagpur': { lat: 21.1458, lng: 79.0882 },
  'कानपुर': { lat: 26.4499, lng: 80.3319 },
  'kanpur': { lat: 26.4499, lng: 80.3319 },
  'आगरा': { lat: 27.1767, lng: 78.0081 },
  'agra': { lat: 27.1767, lng: 78.0081 },
  'नासिक': { lat: 19.9975, lng: 73.7898 },
  'nashik': { lat: 19.9975, lng: 73.7898 },
  'वडोदरा': { lat: 22.3072, lng: 73.1812 },
  'vadodara': { lat: 22.3072, lng: 73.1812 },
  'गुवाहाटी': { lat: 26.1445, lng: 91.7362 },
  'guwahati': { lat: 26.1445, lng: 91.7362 },
  'कोच्चि': { lat: 9.9312, lng: 76.2673 },
  'kochi': { lat: 9.9312, lng: 76.2673 },
  'भुवनेश्वर': { lat: 20.2961, lng: 85.8245 },
  'bhubaneswar': { lat: 20.2961, lng: 85.8245 },
  'रायपुर': { lat: 21.2514, lng: 81.6296 },
  'raipur': { lat: 21.2514, lng: 81.6296 },
  'जोधपुर': { lat: 26.2389, lng: 73.0243 },
  'jodhpur': { lat: 26.2389, lng: 73.0243 },
  'उदयपुर': { lat: 24.5854, lng: 73.7125 },
  'udaipur': { lat: 24.5854, lng: 73.7125 },
  'देहरादून': { lat: 30.3165, lng: 78.0322 },
  'dehradun': { lat: 30.3165, lng: 78.0322 },
  'लुधियाना': { lat: 30.9010, lng: 75.8573 },
  'ludhiana': { lat: 30.9010, lng: 75.8573 },
  'अमृतसर': { lat: 31.6340, lng: 74.8723 },
  'amritsar': { lat: 31.6340, lng: 74.8723 },
  'नॉएडा': { lat: 28.5355, lng: 77.3910 },
  'नोएडा': { lat: 28.5355, lng: 77.3910 },
  'noida': { lat: 28.5355, lng: 77.3910 },
  'गुरुग्राम': { lat: 28.4595, lng: 77.0266 },
  'गुड़गांव': { lat: 28.4595, lng: 77.0266 },
  'gurgaon': { lat: 28.4595, lng: 77.0266 },
  'gurugram': { lat: 28.4595, lng: 77.0266 },
  'गाजियाबाद': { lat: 28.6692, lng: 77.4538 },
  'ghaziabad': { lat: 28.6692, lng: 77.4538 },
  'फरीदाबाद': { lat: 28.4089, lng: 77.3178 },
  'faridabad': { lat: 28.4089, lng: 77.3178 },
  'मेरठ': { lat: 28.9845, lng: 77.7064 },
  'meerut': { lat: 28.9845, lng: 77.7064 },
  'गोरखपुर': { lat: 26.7606, lng: 83.3732 },
  'gorakhpur': { lat: 26.7606, lng: 83.3732 },
  'बरेली': { lat: 28.3670, lng: 79.4304 },
  'bareilly': { lat: 28.3670, lng: 79.4304 },
  'अलीगढ़': { lat: 27.8974, lng: 78.0880 },
  'aligarh': { lat: 27.8974, lng: 78.0880 },
  'झांसी': { lat: 25.4484, lng: 78.5685 },
  'jhansi': { lat: 25.4484, lng: 78.5685 },
  'ग्वालियर': { lat: 26.2183, lng: 78.1828 },
  'gwalior': { lat: 26.2183, lng: 78.1828 },
  'जबलपुर': { lat: 23.1815, lng: 79.9864 },
  'jabalpur': { lat: 23.1815, lng: 79.9864 },
  'कोटा': { lat: 25.2138, lng: 75.8648 },
  'kota': { lat: 25.2138, lng: 75.8648 },
  'अजमेर': { lat: 26.4499, lng: 74.6399 },
  'ajmer': { lat: 26.4499, lng: 74.6399 },
  'बीकानेर': { lat: 28.0229, lng: 73.3119 },
  'bikaner': { lat: 28.0229, lng: 73.3119 },
  'जमशेदपुर': { lat: 22.8046, lng: 86.2029 },
  'jamshedpur': { lat: 22.8046, lng: 86.2029 },
  'धनबाद': { lat: 23.7957, lng: 86.4304 },
  'dhanbad': { lat: 23.7957, lng: 86.4304 },
  'मुजफ्फरपुर': { lat: 26.1197, lng: 85.3910 },
  'muzaffarpur': { lat: 26.1197, lng: 85.3910 },
  'राजकोट': { lat: 22.3039, lng: 70.8022 },
  'rajkot': { lat: 22.3039, lng: 70.8022 },
  'थाणे': { lat: 19.2183, lng: 72.9781 },
  'thane': { lat: 19.2183, lng: 72.9781 },
  'तिरुपति': { lat: 13.6288, lng: 79.4192 },
  'tirupati': { lat: 13.6288, lng: 79.4192 },
  'विशाखापट्टनम': { lat: 17.6868, lng: 83.2185 },
  'visakhapatnam': { lat: 17.6868, lng: 83.2185 },
  'vizag': { lat: 17.6868, lng: 83.2185 },
  'विजयवाड़ा': { lat: 16.5062, lng: 80.6480 },
  'vijayawada': { lat: 16.5062, lng: 80.6480 },
  'कोयंबटूर': { lat: 11.0168, lng: 76.9558 },
  'coimbatore': { lat: 11.0168, lng: 76.9558 },
  'मदुरै': { lat: 9.9252, lng: 78.1198 },
  'madurai': { lat: 9.9252, lng: 78.1198 },
  'मैसूर': { lat: 12.2958, lng: 76.6394 },
  'mysuru': { lat: 12.2958, lng: 76.6394 },
  'mysore': { lat: 12.2958, lng: 76.6394 },
  'तिरुवनंतपुरम': { lat: 8.5241, lng: 76.9366 },
  'trivandrum': { lat: 8.5241, lng: 76.9366 },
  'शिमला': { lat: 31.1048, lng: 77.1734 },
  'shimla': { lat: 31.1048, lng: 77.1734 },
  'जम्मू': { lat: 32.7266, lng: 74.8570 },
  'jammu': { lat: 32.7266, lng: 74.8570 },
  'श्रीनगर': { lat: 34.0837, lng: 74.7973 },
  'srinagar': { lat: 34.0837, lng: 74.7973 },
  'लंदन': { lat: 51.5074, lng: -0.1278 },
  'london': { lat: 51.5074, lng: -0.1278 },
  'dubai': { lat: 25.2048, lng: 55.2708 },
  'दुबई': { lat: 25.2048, lng: 55.2708 },
  'singapore': { lat: 1.3521, lng: 103.8198 },
  'new york': { lat: 40.7128, lng: -74.0060 },
  'kathmandu': { lat: 27.7172, lng: 85.3240 },
  'काठमांडू': { lat: 27.7172, lng: 85.3240 }
};

function matchCityKey(placeName: string): string | null {
  if (!placeName) return null;
  const norm = placeName.toLowerCase().trim();
  const keys = Object.keys(KNOWN_CITIES).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    // Match exact string or full word boundary so 'patna' never matches inside 'visakhapatnam'
    if (norm === key) return key;
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?:^|[\\s,./()\\-])${escaped}(?:$|[\\s,./()\\-])`, 'i');
    if (re.test(norm)) return key;
  }
  return null;
}

export function isCityInDatabase(placeName: string): boolean {
  return matchCityKey(placeName) !== null;
}

export function lookupCityCoordinates(placeName: string): { lat: number; lng: number } {
  const key = matchCityKey(placeName);
  if (key && KNOWN_CITIES[key]) {
    return KNOWN_CITIES[key];
  }
  return { lat: 25.3176, lng: 82.9739 }; // Default: Varanasi Kashi (Meridian of India)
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

const TITHI_NAMES_EN = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya'
];

const MASA_NAMES_HI = [
  'चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्रपद',
  'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'
];

const MASA_NAMES_EN = [
  'Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada',
  'Ashwin', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'
];

const WEEKDAY_NAMES_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
const WEEKDAY_NAMES_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function computeRealPanchang(date: Date = new Date()): {
  vikramSamvat: number;
  masaHi: string;
  masaEn: string;
  pakshaHi: string;
  pakshaEn: string;
  tithiNameHi: string;
  tithiNameEn: string;
  tithiFullHi: string;
  tithiFullEn: string;
  weekdayHi: string;
  weekdayEn: string;
  nakshatraHi: string;
  sunRashiHi: string;
  moonRashiHi: string;
  sanatanDateHi: string;
  sanatanDateEn: string;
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
  const isShukla = tithiIdx < 15;
  const pakshaHi = isShukla ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष';
  const pakshaEn = isShukla ? 'Shukla Paksha' : 'Krishna Paksha';
  const tithiNameHi = TITHI_NAMES_HI[tithiIdx] || 'प्रतिपदा';
  const tithiNameEn = TITHI_NAMES_EN[tithiIdx] || 'Pratipada';
  const nakIdx = Math.floor((moonNir / 360) * 27);

  // Estimate preceding Amavasya JD (synodic month ≈ 29.530588853 days)
  const daysSinceAmavasya = (elongation / 360) * 29.530588853;
  const T_amavasya = (jd - daysSinceAmavasya - 2451545.0) / 36525.0;
  const sunNirAmavasya = posMod(getSunTropicalLong(T_amavasya) - getLahiriAyanamsa(T_amavasya), 360);
  // Amanta month index: Meena (11) Amavasya starts Chaitra (0)
  const amantaIdx = (Math.floor(sunNirAmavasya / 30) + 1) % 12;
  // Purnimanta (North Indian) advances by +1 month during Krishna Paksha
  const masaIdx = isShukla ? amantaIdx : (amantaIdx + 1) % 12;
  const masaHi = MASA_NAMES_HI[masaIdx] || 'पौष';
  const masaEn = MASA_NAMES_EN[masaIdx] || 'Pausha';

  // Vikram Samvat transitions on Chaitra Shukla Pratipada (approx late March / early April)
  const gYear = date.getFullYear();
  const gMonth = date.getMonth() + 1;
  const vikramSamvat = gMonth <= 3 && masaIdx >= 9 ? gYear + 56 : gYear + 57;

  // IST weekday for authentic Indian civil day
  const istDate = new Date(date.getTime() + 5.5 * 3600 * 1000);
  const dow = istDate.getUTCDay();
  const weekdayHi = WEEKDAY_NAMES_HI[dow] || 'रविवार';
  const weekdayEn = WEEKDAY_NAMES_EN[dow] || 'Sunday';

  const tithiFullHi = `${pakshaHi} ${tithiNameHi}`;
  const tithiFullEn = `${pakshaEn} ${tithiNameEn}`;

  return {
    vikramSamvat,
    masaHi,
    masaEn,
    pakshaHi,
    pakshaEn,
    tithiNameHi,
    tithiNameEn,
    tithiFullHi,
    tithiFullEn,
    weekdayHi,
    weekdayEn,
    nakshatraHi: NAKSHATRAS[nakIdx]?.name || NAKSHATRAS[0].name,
    sunRashiHi: ZODIAC_SIGNS[Math.floor(sunNir / 30)]?.nameHi || ZODIAC_SIGNS[0].nameHi,
    moonRashiHi: ZODIAC_SIGNS[Math.floor(moonNir / 30)]?.nameHi || ZODIAC_SIGNS[0].nameHi,
    sanatanDateHi: `विक्रम संवत् ${vikramSamvat} • ${masaHi} मास • ${tithiFullHi} • दिन ${weekdayHi}`,
    sanatanDateEn: `Vikram Samvat ${vikramSamvat} • ${masaEn} Masa • ${tithiFullEn} • ${weekdayEn}`
  };
}

function parseDobYMD(dobString: string): { year: number; month: number; day: number } {
  const clean = (dobString || '').trim();
  const sep = clean.includes('/') ? '/' : '-';
  const parts = clean.split(sep).map((p) => parseInt(p, 10));
  if (parts.length === 3 && !parts.some((n) => Number.isNaN(n))) {
    const parsed =
      parts[0] > 1000
        ? { year: parts[0], month: parts[1], day: parts[2] }
        : { year: parts[2], month: parts[1], day: parts[0] };
    if (
      parsed.year >= 1900 &&
      parsed.year <= 2100 &&
      parsed.month >= 1 &&
      parsed.month <= 12 &&
      parsed.day >= 1 &&
      parsed.day <= 31
    ) {
      // Calendar-exact date check + reject future birth dates (e.g. 2099-01-01)
      const checkDate = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day));
      const nowUtc = new Date();
      const todayUtc = Date.UTC(nowUtc.getUTCFullYear(), nowUtc.getUTCMonth(), nowUtc.getUTCDate());
      if (
        checkDate.getUTCFullYear() === parsed.year &&
        checkDate.getUTCMonth() === parsed.month - 1 &&
        checkDate.getUTCDate() === parsed.day
      ) {
        if (checkDate.getTime() > todayUtc) {
          throw new Error('भविष्य की जन्म तिथि मान्य नहीं है (Future DOB is invalid).');
        }
        return parsed;
      }
    }
  }
  throw new Error('अमान्य जन्म तिथि (Invalid DOB format) — कृपया सही YYYY-MM-DD दर्ज करें।');
}

export function generateOfflineKundali(
  name: string,
  dobString: string,
  timeString: string,
  placeString: string
): KundaliAnalysis {
  if (!dobString || !dobString.trim()) {
    throw new Error('जन्म तिथि (DOB) आवश्यक है — कृपया सही जन्म तिथि दर्ज करें।');
  }
  if (!placeString || !placeString.trim()) {
    throw new Error('जन्म स्थान (Birth Place) आवश्यक है — कृपया सही जन्म स्थान दर्ज करें।');
  }
  const parsedTime = parseValidatedBirthTime(timeString);
  const birthTimeKnown = parsedTime.known;
  const safeTime = parsedTime.known ? parsedTime.raw : '12:00';
  const { year, month, day } = parseDobYMD(dobString);

  const timeParts = safeTime.split(':');
  const rawHour = parseInt(timeParts[0] ?? '12', 10);
  const rawMinute = parseInt(timeParts[1] ?? '0', 10);
  const hour = Number.isNaN(rawHour) || rawHour < 0 || rawHour > 23 ? 12 : rawHour;
  const minute = Number.isNaN(rawMinute) || rawMinute < 0 || rawMinute > 59 ? 0 : rawMinute;

  // Geographic coordinates & dynamic timezone offset via offlineCityDatabase
  const resolvedCity = resolveOfflineCity(placeString);
  const coords = resolvedCity
    ? { lat: resolvedCity.latitude, lng: resolvedCity.longitude }
    : lookupCityCoordinates(placeString);
  const isBirthPlaceFallback = !resolvedCity && !isCityInDatabase(placeString);
  const normPlace = placeString.toLowerCase();
  let tzOffsetHours: number;
  if (resolvedCity) {
    tzOffsetHours = resolvedCity.standardOffsetHours;
  } else if (normPlace.includes('kathmandu') || normPlace.includes('nepal') || normPlace.includes('pokhara')) {
    tzOffsetHours = 5.75;
  } else if (normPlace.includes('singapore')) {
    tzOffsetHours = 8.0;
  } else if (normPlace.includes('dubai') || normPlace.includes('uae') || normPlace.includes('abu dhabi')) {
    tzOffsetHours = 4.0;
  } else if (coords.lng >= 68.0 && coords.lng <= 97.5 && coords.lat >= 6.0 && coords.lat <= 37.5) {
    tzOffsetHours = 5.5;
  } else {
    tzOffsetHours = Math.round((coords.lng / 15) * 2) / 2;
  }
  const utHours = hour + minute / 60 - tzOffsetHours;
  const jd = toJulianDay(year, month, day, utHours);
  const T = (jd - 2451545.0) / 36525.0;

  // 1. Lahiri Chitra Paksha Ayanamsa
  const ayanamsaDegree = getLahiriAyanamsa(T);

  // 2. Surya Rashi (True Geocentric Sun)
  const sunSayanaLong = getSunTropicalLong(T);
  const sunNirayanaLong = posMod(sunSayanaLong - ayanamsaDegree, 360);
  const sunSignIndex = Math.floor(sunNirayanaLong / 30) % 12;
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
  const lagnaSignIndex = Math.floor(lagnaLongitude / 30) % 12;
  const lagnaSign = ZODIAC_SIGNS[lagnaSignIndex] || ZODIAC_SIGNS[0];
  const lagnaNumber = lagnaSign.num;
  const lagnaDegree = Number((lagnaLongitude % 30).toFixed(2));

  // 4. Chandra Rashi (True Geocentric Moon), Nakshatra & Charan
  const moonTropical = getMoonTropicalLong(T);
  const moonLongitude = posMod(moonTropical - ayanamsaDegree, 360);
  const moonSignIndex = Math.floor(moonLongitude / 30) % 12;
  const moonSign = ZODIAC_SIGNS[moonSignIndex] || ZODIAC_SIGNS[0];
  const moonDegreeInSign = Number((moonLongitude % 30).toFixed(2));

  const nakshatraIndex = Math.floor((moonLongitude / 360) * 27) % 27;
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
  // Real-time Transit Saturn calculation for current Sade Sati / Dhaiya
  const transitDate = new Date();
  const nowJd = toJulianDay(transitDate.getFullYear(), transitDate.getMonth() + 1, transitDate.getDate(), 12);
  const nowT = (nowJd - 2451545.0) / 36525.0;
  const nowAyanamsa = getLahiriAyanamsa(nowT);
  const nowSunTrop = getSunTropicalLong(nowT);
  const transitSatTrop = getPlanetGeocentricTropicalLong('Saturn', nowJd, nowSunTrop);
  const transitSatNir = posMod(transitSatTrop - nowAyanamsa, 360);
  const transitSatSignIndex = Math.floor(transitSatNir / 30) % 12;
  const diffTransitSatMoon = (transitSatSignIndex - moonSignIndex + 12) % 12;

  const sadeSatiStatus =
    diffTransitSatMoon === 11
      ? 'शनि साढ़ेसाती प्रथम चरण (उदय — सतर्कता व जप आवश्यक)'
      : diffTransitSatMoon === 0
      ? 'शनि साढ़ेसाती द्वितीय चरण (शिखर — हनुमान व शनि साधना आवश्यक)'
      : diffTransitSatMoon === 1
      ? 'शनि साढ़ेसाती तृतीय चरण (अस्त — क्रमिक राहत)'
      : diffTransitSatMoon === 3
      ? 'शनि ढैय्या (कंटक शनि — चतुर्थ भाव गोचर, उपाय आवश्यक)'
      : diffTransitSatMoon === 7
      ? 'शनि ढैय्या (अष्टम शनि — अष्टम भाव गोचर, सतर्कता व उपाय आवश्यक)'
      : 'शनि गोचर अनुकूल (साढ़ेसाती मुक्त)';

  const hasGuruChandal = jupHouse === rahuH;
  if (hasGuruChandal) {
    yogas.push({
      nameHi: 'गुरु चांडाल योग',
      type: 'in-auspicious',
      descriptionHi: 'गुरु व राहु की एक ही भाव में युति।',
      effectsHi: 'निर्णय लेने में भटकाव व गुरुजनों से मतभेद की संभावना। भगवान विष्णु की आराधना से शांति।'
    });
  }

  const hasSunRahu = sunHouse === rahuH;
  const hasSunSaturn = sunHouse === saturnH;
  const hasPitraDosh = hasSunRahu || hasSunSaturn;
  if (hasPitraDosh) {
    yogas.push({
      nameHi: hasSunRahu ? 'सूर्य-राहु पितृ प्रभाव' : 'सूर्य-शनि संघर्ष योग (पितृ प्रभाव)',
      type: 'in-auspicious',
      descriptionHi: hasSunRahu
        ? 'सूर्य व राहु की एक ही भाव में युति।'
        : 'सूर्य व शनि की एक ही भाव में युति।',
      effectsHi: 'पिता से वैचारिक दूरी व सरकारी कार्यों में विलंब। सूर्य अर्घ्य व पीपल सेवा से निवृत्ति।'
    });
  }

  // 10. Dynamic Chart-Specific Shastric Remedies (NOT generic all-9-planets dump)
  const challengingPlanetsList = planets
    .filter((p) => [6, 8, 12].includes(p.house) || p.isRetrograde)
    .map((p) => p.hindiName);

  const cleanLagnaLord = lagnaSign.lordHi.replace('बृहस्पति', 'गुरु').replace('चन्द्रमा', 'चन्द्र');
  const cleanMoonLord = moonSign.lordHi.replace('बृहस्पति', 'गुरु').replace('चन्द्रमा', 'चन्द्र');
  const favorablePlanetText =
    cleanLagnaLord === cleanMoonLord
      ? `${lagnaSign.lordHi} (लग्नेश एवं राशि स्वामी)`
      : `${lagnaSign.lordHi} (लग्नेश) व ${moonSign.lordHi} (राशि स्वामी)`;
  const challengingPlanetText = isManglik
    ? `मंगल (मांगलिक भाव ${marsH})`
    : hasKaalSarp
    ? 'राहु-केतु (कालसर्प अक्ष)'
    : challengingPlanetsList.length > 0
    ? challengingPlanetsList.slice(0, 2).join(' व ')
    : `${currentAntardashaName} (दशा-संतुलन हेतु)`;

  const PLANET_REMEDY_MAP: Record<string, {
    title: string; deity: string; timing: string; vessel: string; ingredients: string; procedure: string; timeframe: string; benefits: string;
  }> = {
    'सूर्य': {
      title: `${lagnaSign.nameHi.split('(')[0].trim()} लग्न / सूर्य बल हेतु प्रातः अर्घ्य विधान`,
      deity: 'भगवान सूर्य नारायण',
      timing: 'प्रातः सूर्योदय के 1 घंटे के भीतर',
      vessel: 'तांबे का लोटा',
      ingredients: 'शुद्ध जल, लाल चन्दन, अक्षत व लाल पुष्प',
      procedure: 'पूर्व दिशा में मुख कर "ॐ घृणि सूर्याय नमः" जपते हुए अर्घ्य दें। पिता का सम्मान करें।',
      timeframe: 'नित्य 41 दिन',
      benefits: 'आत्मविश्वास, पद-प्रतिष्ठा, सरकारी कार्य सिद्धि व नेत्र-हृदय बल।'
    },
    'चन्द्रमा': {
      title: `${moonSign.nameHi.split('(')[0].trim()} चन्द्र बल हेतु शिव दुग्धाभिषेक`,
      deity: 'देवाधिदेव महादेव',
      timing: 'सोमवार प्रातःकाल अथवा प्रदोष काल',
      vessel: 'चांदी अथवा पीतल का पात्र',
      ingredients: 'कच्चा दूध, गंगाजल, सफेद चन्दन व बिल्वपत्र',
      procedure: 'शिवलिंग पर "ॐ नमः शिवाय" जपते हुए दूध व जल अर्पित करें। माता का आशीर्वाद लें।',
      timeframe: '11 सोमवार',
      benefits: 'मानसिक शांति, निर्णय क्षमता, माता का सुख व अनिद्रा/तनाव निवारण।'
    },
    'मंगल': {
      title: isManglik ? `मांगलिक ऊर्जा संतुलन (भाव ${marsH}) व हनुमान साधना` : 'साहस, उत्साह व मंगल बल हेतु हनुमान साधना',
      deity: 'संकटमोचन श्री हनुमान जी',
      timing: 'मंगलवार सायं काल',
      vessel: 'मिट्टी अथवा तांबे का दीपक',
      ingredients: 'चमेली का तेल, सिंदूर, गुड़-चना व लाल पुष्प',
      procedure: 'हनुमान चालीसा का पाठ व "ॐ क्रां क्रीं क्रौं सः भौमाय नमः" की 1 माला जपें।',
      timeframe: '21 मंगलवार',
      benefits: isManglik
        ? 'मांगलिक ऊर्जा का सकारात्मक संतुलन, दांपत्य सामंजस्य, आत्मबल व भूमि-भवन उन्नति।'
        : 'उत्साह, साहस, आत्मविश्वास, नेतृत्व क्षमता व भूमि-भवन उन्नति।'
    },
    'बुध': {
      title: 'बुध व वाणी-व्यापार वृद्धि हेतु गणपति दूर्वा साधना',
      deity: 'श्री गणेश जी एवं भगवान विष्णु',
      timing: 'बुधवार प्रातःकाल',
      vessel: 'तांबे या कांच का पात्र',
      ingredients: '21 दूर्वा की गांठ, हरी मूंग, मोदक व तुलसी दल',
      procedure: 'गणपति को दूर्वा अर्पित कर "ॐ गं गणपतये नमः" व "ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः" जपें।',
      timeframe: '11 बुधवार',
      benefits: 'तीक्ष्ण बुद्धि, व्यापार-नौकरी में उन्नति, वाणी प्रभाव व आर्थिक स्थिरता।'
    },
    'गुरु': {
      title: 'बृहस्पति व सौभाग्य वृद्धि हेतु श्री हरि पीत पूजन',
      deity: 'देवगुरु बृहस्पति व श्री हरि विष्णु',
      timing: 'गुरुवार प्रातःकाल',
      vessel: 'पीतल का पात्र',
      ingredients: 'चने की दाल, गुड़, हल्दी, पीले पुष्प व केला',
      procedure: 'केले के वृक्ष में हल्दी मिश्रित जल अर्पित कर "ॐ नमो भगवते वासुदेवाय" 108 बार जपें।',
      timeframe: '16 गुरुवार',
      benefits: 'विवाह, संतान, उच्च ज्ञान, धन-समृद्धि व भाग्य का पूर्ण उदय।'
    },
    'शुक्र': {
      title: 'शुक्र बल व दांपत्य-ऐश्वर्य हेतु श्री महालक्ष्मी साधना',
      deity: 'माँ महालक्ष्मी',
      timing: 'शुक्रवार सायं काल',
      vessel: 'चांदी या स्फटिक पात्र',
      ingredients: 'कमलगट्टा, गुलाब इत्र, सफेद मिठाई व घी का दीपक',
      procedure: 'महालक्ष्मी के सम्मुख घी का दीपक जलाकर "ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद" जपें।',
      timeframe: '11 शुक्रवार',
      benefits: 'वैवाहिक सुख, वाहन-भवन, आकर्षण, कला व अखंड लक्ष्मी कृपा।'
    },
    'शनि': {
      title: sadeSatiStatus.includes('मुक्त') ? 'शनि अनुकूलता व कर्म सिद्धि हेतु पीपल सेवा' : `${sadeSatiStatus.split('(')[0].trim()} शांति उपाय`,
      deity: 'न्यायाधीश शनिदेव व हनुमान जी',
      timing: 'शनिवार सूर्यास्त के बाद',
      vessel: 'लोहे या मिट्टी का दीपक',
      ingredients: 'सरसों का तेल, काले तिल, काली उड़द व नीले पुष्प',
      procedure: 'पीपल के नीचे सरसों तेल का दीपक जलाएं और "ॐ शं शनैश्चराय नमः" की 1 माला जपें।',
      timeframe: '11 या 21 शनिवार',
      benefits: sadeSatiStatus.includes('मुक्त')
        ? 'कर्मक्षेत्र में धैर्य, अनुशासन, न्यायप्रियता व दीर्घकालिक स्थिरता।'
        : 'साढ़ेसाती/ढैय्या अवधि में मानसिक धैर्य, सुरक्षा, कर्मबल व स्थिर प्रगति।'
    },
    'राहु': {
      title: hasKaalSarp ? `${kaalSarpType} निवारण हेतु राहु-शिव साधना` : 'राहु छाया व भ्रम निवारण हेतु भैरव/शिव आराधना',
      deity: 'भगवान शिव एवं काल भैरव',
      timing: 'शनिवार अथवा प्रदोष काल',
      vessel: 'तांबे या चांदी का पात्र',
      ingredients: 'बिल्वपत्र, काले तिल, जौ व चन्दन',
      procedure: 'शिवलिंग पर जल में काले तिल डालकर चढ़ाएं व "ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः" जपें।',
      timeframe: '18 शनिवार',
      benefits: hasKaalSarp
        ? 'कालसर्प ऊर्जा का संतुलन, मानसिक स्पष्टता, एकाग्रता व प्रगति के नए अवसर।'
        : 'मानसिक स्पष्टता, शांत निर्णय क्षमता, एकाग्रता व सकारात्मक प्रगति।'
    },
    'केतु': {
      title: 'केतु संतुलन व आध्यात्मिक रक्षा हेतु गणपति-भैरव उपासना',
      deity: 'श्री गणेश जी एवं भैरव नाथ',
      timing: 'मंगलवार या शनिवार प्रातः',
      vessel: 'मिट्टी का दीपक',
      ingredients: 'सफेद-काला तिल, गुड़ व कुशा',
      procedure: '"ॐ स्रां स्रीं स्रौं सः केतवे नमः" का जप करें व श्वान को रोटी दें।',
      timeframe: '11 मंगलवार',
      benefits: 'आंतरिक संतुलन, मानसिक स्पष्टता, सहज ज्ञान व आध्यात्मिक उन्नति।'
    }
  };

  const remedies: KundaliAnalysis['remedies'] = [];
  const addedKeys = new Set<string>();
  const PLANET_KEY_ALIASES: Record<string, string> = {
    'बृहस्पति': 'गुरु',
    'चन्द्र': 'चन्द्रमा',
    'चंद्र': 'चन्द्रमा',
    'चंद्रमा': 'चन्द्रमा',
  };
  const pushPlanetRemedy = (planetHi: string) => {
    const raw = (planetHi || '').trim();
    const clean = PLANET_KEY_ALIASES[raw] || raw;
    if (!addedKeys.has(clean) && PLANET_REMEDY_MAP[clean]) {
      addedKeys.add(clean);
      remedies.push(PLANET_REMEDY_MAP[clean]);
    }
  };

  // Priority 1: Active Mahadasha Lord (current life phase)
  pushPlanetRemedy(currentMahadasha);
  // Priority 2: Active Antardasha Lord
  pushPlanetRemedy(currentAntardashaName);
  // Priority 3: Specific Doshas (Manglik / Kaal Sarp / Sade Sati / Guru Chandal / Pitra)
  if (isManglik) pushPlanetRemedy('मंगल');
  if (hasKaalSarp || hasGuruChandal) pushPlanetRemedy('राहु');
  if (!sadeSatiStatus.includes('मुक्त')) pushPlanetRemedy('शनि');
  if (hasPitraDosh) pushPlanetRemedy('सूर्य');
  // Priority 4: Lagna Lord for core vitality
  pushPlanetRemedy(lagnaSign.lordHi);
  // Priority 5: First challenging planet in 6/8/12 if room left
  if (remedies.length < 4 && challengingPlanetsList.length > 0) {
    pushPlanetRemedy(challengingPlanetsList[0]);
  }

  return {
    name: name.trim() || 'जातक',
    dob: dobString,
    birthTime: timeString,
    birthPlace: placeString,
    coordinates: coords,
    birthTimeKnown,
    isBirthPlaceFallback,
    lagnaSign: birthTimeKnown ? lagnaSign.nameHi : 'जन्म समय अज्ञात — लग्न अनिश्चित',
    lagnaLord: birthTimeKnown ? lagnaSign.lordHi : '—',
    lagnaNumber: birthTimeKnown ? lagnaNumber : 0,
    lagnaDegree: birthTimeKnown ? lagnaDegree : 0,
    moonSign: moonSign.nameHi,
    moonSignLord: moonSign.lordHi,
    sunSign: sunSign.nameHi,
    nakshatra,
    charan,
    nakshatraLordHi,
    ayanamsaDegree: Number(ayanamsaDegree.toFixed(2)),
    houses: birthTimeKnown ? houses : [],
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
      favorablePlanet: favorablePlanetText,
      challengingPlanet: challengingPlanetText
    },
    remedies: remedies.slice(0, 4)
  };
}
