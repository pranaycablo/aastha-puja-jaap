/**
 * src/utils/offlineAstronomyEngine.ts
 * =========================================================================
 * AASTHA INDEPENDENT OFFLINE ASTRONOMY & SIDEREAL (NIRAYANA) ENGINE
 * =========================================================================
 * Powered by MIT-licensed `astronomy-engine` (https://github.com/cosinekitty/astronomy).
 * - 100% on-device offline computation (ZERO network calls, ZERO owner API cost).
 * - Separates astronomical tropical (Sayana) calculations from traditional
 *   Vedic Lahiri (Chitrapaksha) Nirayana conventions.
 */

import {
  Body,
  Ecliptic,
  GeoVector,
  MoonPhase,
  Observer,
  SearchRiseSet,
  SiderealTime,
  SunPosition,
  MakeTime
} from 'astronomy-engine';

export const RASHI_NAMES_HI = [
  'मेष (Aries)', 'वृषभ (Taurus)', 'मिथुन (Gemini)', 'कर्क (Cancer)',
  'सिंह (Leo)', 'कन्या (Virgo)', 'तुला (Libra)', 'वृश्चिक (Scorpio)',
  'धनु (Sagittarius)', 'मकर (Capricorn)', 'कुम्भ (Aquarius)', 'मीन (Pisces)'
] as const;

export const NAKSHATRA_NAMES_HI = [
  'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा',
  'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वफाल्गुनी', 'उत्तरफाल्गुनी',
  'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
  'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा',
  'पूर्वभाद्रपद', 'उत्तरभाद्रपद', 'रेवती'
] as const;

export interface SiderealPosition {
  body: string;
  tropicalLongitudeDeg: number;
  lahiriAyanamsaDeg: number;
  siderealLongitudeDeg: number;
  rashiNumber: number; // 1..12
  rashiName: string;
  degreeInRashi: number;
  nakshatraNumber: number; // 1..27
  nakshatraName: string;
  pada: number; // 1..4
}

export interface OfflineSkySnapshot {
  utcIso: string;
  julianDay: number;
  greenwichSiderealHours: number;
  localSiderealHours: number;
  lahiriAyanamsaDeg: number;
  moonPhaseAngleDeg: number;
  convention: 'Lahiri (Chitrapaksha) Nirayana / Geocentric Apparent';
  planets: SiderealPosition[];
  sunriseUtc: string | null;
  sunsetUtc: string | null;
}

function norm360(deg: number): number {
  let d = deg % 360;
  if (d < 0) d += 360;
  return d;
}

/**
 * Standard Julian Day from UTC Date.
 */
export function dateToJulianDay(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

/**
 * Standard Lahiri (Chitrapaksha) Ayanamsa approximation anchored to J2000.0 (23.8530°).
 * Mean precession rate ≈ 50.290966" / Julian year.
 */
export function computeLahiriAyanamsaDeg(jd: number): number {
  const centuriesSinceJ2000 = (jd - 2451545.0) / 36525.0;
  return 23.85305556 + centuriesSinceJ2000 * (5029.0966 / 3600.0);
}

function toSiderealPosition(body: string, tropicalLonDeg: number, ayanamsaDeg: number): SiderealPosition {
  const trop = norm360(tropicalLonDeg);
  const sid = norm360(trop - ayanamsaDeg);
  const rashiIndex = Math.floor(sid / 30); // 0..11
  const nakSpan = 360 / 27; // 13.333333...
  const nakIndex = Math.floor(sid / nakSpan); // 0..26
  const degInNak = sid - nakIndex * nakSpan;
  const pada = Math.floor(degInNak / (nakSpan / 4)) + 1;

  return {
    body,
    tropicalLongitudeDeg: Number(trop.toFixed(4)),
    lahiriAyanamsaDeg: Number(ayanamsaDeg.toFixed(4)),
    siderealLongitudeDeg: Number(sid.toFixed(4)),
    rashiNumber: rashiIndex + 1,
    rashiName: RASHI_NAMES_HI[rashiIndex],
    degreeInRashi: Number((sid - rashiIndex * 30).toFixed(4)),
    nakshatraNumber: nakIndex + 1,
    nakshatraName: NAKSHATRA_NAMES_HI[nakIndex],
    pada
  };
}

/**
 * Compute full high-precision geocentric apparent sky snapshot using MIT `astronomy-engine`.
 */
export function computeOfflineSkySnapshot(params: {
  utcDate: Date;
  latitude: number;
  longitude: number;
  elevationMeters?: number;
  dayStartUtc?: Date;
}): OfflineSkySnapshot {
  const { utcDate, latitude, longitude, elevationMeters = 0, dayStartUtc } = params;
  const astroTime = MakeTime(utcDate);
  const jd = dateToJulianDay(utcDate);
  const ayanamsa = computeLahiriAyanamsaDeg(jd);
  const gst = SiderealTime(astroTime);
  let lst = (gst + longitude / 15.0) % 24;
  if (lst < 0) lst += 24;

  const sunEcl = SunPosition(astroTime);
  const moonEcl = Ecliptic(GeoVector(Body.Moon, astroTime, true));
  const mercuryEcl = Ecliptic(GeoVector(Body.Mercury, astroTime, true));
  const venusEcl = Ecliptic(GeoVector(Body.Venus, astroTime, true));
  const marsEcl = Ecliptic(GeoVector(Body.Mars, astroTime, true));
  const jupiterEcl = Ecliptic(GeoVector(Body.Jupiter, astroTime, true));
  const saturnEcl = Ecliptic(GeoVector(Body.Saturn, astroTime, true));
  // Mean ascending lunar node (Rahu) per Meeus Ch. 47 — J2000.0 polynomial
  const T = (jd - 2451545.0) / 36525.0;
  const meanNodeTropDeg = norm360(
    125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000
  );
  const ketuTropDeg = norm360(meanNodeTropDeg + 180);

  const planets: SiderealPosition[] = [
    toSiderealPosition('Sun', sunEcl.elon, ayanamsa),
    toSiderealPosition('Moon', moonEcl.elon, ayanamsa),
    toSiderealPosition('Mercury', mercuryEcl.elon, ayanamsa),
    toSiderealPosition('Venus', venusEcl.elon, ayanamsa),
    toSiderealPosition('Mars', marsEcl.elon, ayanamsa),
    toSiderealPosition('Jupiter', jupiterEcl.elon, ayanamsa),
    toSiderealPosition('Saturn', saturnEcl.elon, ayanamsa),
    toSiderealPosition('Rahu', meanNodeTropDeg, ayanamsa),
    toSiderealPosition('Ketu', ketuTropDeg, ayanamsa)
  ];

  // Search sunrise/sunset from local midnight (when supplied) or start of UTC day
  const observer = new Observer(latitude, longitude, elevationMeters);
  const dayStart = dayStartUtc ?? new Date(Date.UTC(utcDate.getUTCFullYear(), utcDate.getUTCMonth(), utcDate.getUTCDate(), 0, 0, 0));
  const rise = SearchRiseSet(Body.Sun, observer, +1, dayStart, 1.5);
  const set = SearchRiseSet(Body.Sun, observer, -1, dayStart, 1.5);

  return {
    utcIso: utcDate.toISOString(),
    julianDay: Number(jd.toFixed(6)),
    greenwichSiderealHours: Number(gst.toFixed(4)),
    localSiderealHours: Number(lst.toFixed(4)),
    lahiriAyanamsaDeg: Number(ayanamsa.toFixed(4)),
    moonPhaseAngleDeg: Number(norm360(MoonPhase(astroTime)).toFixed(4)),
    convention: 'Lahiri (Chitrapaksha) Nirayana / Geocentric Apparent',
    planets,
    sunriseUtc: rise ? rise.date.toISOString() : null,
    sunsetUtc: set ? set.date.toISOString() : null
  };
}
