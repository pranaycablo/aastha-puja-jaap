/**
 * src/utils/offlinePanchangEngine.ts
 * =========================================================================
 * LOCATION-AWARE OFFLINE PANCHANG ENGINE
 * =========================================================================
 * Powered by `offlineAstronomyEngine.ts` (MIT `astronomy-engine`).
 * Calculates actual Tithi, Paksha, Nakshatra, Yoga, Karana, Sunrise, Sunset,
 * Rahu Kaal, Gulika Kaal, Yamaganda, Abhijit Muhurta, and Brahma Muhurta
 * strictly from the selected city coordinates, date, and timezone offset.
 * ZERO hardcoded daily times!
 */

import { computeOfflineSkySnapshot } from './offlineAstronomyEngine';

const TITHI_NAMES_HI = [
  'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी',
  'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा',
  'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी',
  'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'अमावस्या'
] as const;

const YOGA_NAMES_HI = [
  'विष्कुम्भ', 'प्रीति', 'आयुष्मान', 'सौभाग्य', 'शोभन', 'अतिगण्ड', 'सुकर्मा', 'धृति', 'शूल',
  'गण्ड', 'वृद्धि', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि', 'व्यतीपात', 'वरीयान',
  'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म', 'इन्द्र', 'वैधृति'
] as const;

const KARANA_ROTATING_HI = ['बव', 'बालव', 'कौलव', 'तैतिल', 'गर', 'वणिज', 'विष्टि (भद्रा)'] as const;

// Classical 8-part daytime slot indices (0..7) by weekday (0=Sun..6=Sat)
const RAHU_SLOT = [7, 1, 6, 4, 5, 3, 2];
const GULIKA_SLOT = [6, 5, 4, 3, 2, 1, 0];
const YAMA_SLOT = [4, 3, 2, 1, 0, 6, 5];

export interface TimeWindow {
  startIsoUtc: string;
  endIsoUtc: string;
  startLocal: string;
  endLocal: string;
}

export interface OfflinePanchangResult {
  dateIso: string;
  latitude: number;
  longitude: number;
  timezoneOffsetHours: number;
  convention: string;
  sunriseLocal: string | null;
  sunsetLocal: string | null;
  tithiNumber: number; // 1..30
  tithiName: string;
  paksha: 'शुक्ल पक्ष' | 'कृष्ण पक्ष';
  nakshatraName: string;
  nakshatraPada: number;
  yogaName: string;
  karanaName: string;
  rahuKaal: TimeWindow | null;
  gulikaKaal: TimeWindow | null;
  yamaganda: TimeWindow | null;
  abhijitMuhurta: TimeWindow | null;
  brahmaMuhurta: TimeWindow | null;
}

function formatLocalHHMM(utcMs: number, tzOffsetHours: number): string {
  const local = new Date(utcMs + tzOffsetHours * 3600000);
  const hh = String(local.getUTCHours()).padStart(2, '0');
  const mm = String(local.getUTCMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function makeWindow(startMs: number, endMs: number, tzOffsetHours: number): TimeWindow {
  return {
    startIsoUtc: new Date(startMs).toISOString(),
    endIsoUtc: new Date(endMs).toISOString(),
    startLocal: formatLocalHHMM(startMs, tzOffsetHours),
    endLocal: formatLocalHHMM(endMs, tzOffsetHours)
  };
}

function norm360(deg: number): number {
  let d = deg % 360;
  if (d < 0) d += 360;
  return d;
}

export function computeOfflinePanchang(params: {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  latitude: number;
  longitude: number;
  timezoneOffsetHours: number; // e.g. 5.5 for IST
}): OfflinePanchangResult {
  const { year, month, day, latitude, longitude, timezoneOffsetHours } = params;
  // Evaluate astronomical snapshot at local sunrise approximation (06:00 local time -> UTC)
  const localMidnightUtc = new Date(Date.UTC(year, month - 1, day, 0, 0, 0) - timezoneOffsetHours * 3600000);
  const sampleUtc = new Date(Date.UTC(year, month - 1, day, 6, 0, 0) - timezoneOffsetHours * 3600000);
  const sky = computeOfflineSkySnapshot({ utcDate: sampleUtc, latitude, longitude, dayStartUtc: localMidnightUtc });

  const sun = sky.planets.find((p) => p.body === 'Sun')!;
  const moon = sky.planets.find((p) => p.body === 'Moon')!;

  const elong = norm360(moon.siderealLongitudeDeg - sun.siderealLongitudeDeg);
  const tithiIndex = Math.floor(elong / 12); // 0..29
  const paksha = tithiIndex < 15 ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष';

  const yogaIndex = Math.floor(norm360(sun.siderealLongitudeDeg + moon.siderealLongitudeDeg) / (360 / 27));
  const karanaIndex = Math.floor(elong / 6); // 0..59
  let karanaName: string;
  if (karanaIndex === 0) karanaName = 'किंस्तुघ्न';
  else if (karanaIndex >= 57) karanaName = ['शकुनि', 'चतुष्पाद', 'नाग'][karanaIndex - 57];
  else karanaName = KARANA_ROTATING_HI[(karanaIndex - 1) % 7];

  const riseMs = sky.sunriseUtc ? Date.parse(sky.sunriseUtc) : null;
  const setMs = sky.sunsetUtc ? Date.parse(sky.sunsetUtc) : null;
  const weekdayLocal = new Date(Date.UTC(year, month - 1, day)).getUTCDay();

  let rahuKaal: TimeWindow | null = null;
  let gulikaKaal: TimeWindow | null = null;
  let yamaganda: TimeWindow | null = null;
  let abhijitMuhurta: TimeWindow | null = null;
  let brahmaMuhurta: TimeWindow | null = null;

  if (riseMs !== null && setMs !== null && setMs > riseMs) {
    const slotMs = (setMs - riseMs) / 8;
    const rs = RAHU_SLOT[weekdayLocal];
    const gs = GULIKA_SLOT[weekdayLocal];
    const ys = YAMA_SLOT[weekdayLocal];
    rahuKaal = makeWindow(riseMs + rs * slotMs, riseMs + (rs + 1) * slotMs, timezoneOffsetHours);
    gulikaKaal = makeWindow(riseMs + gs * slotMs, riseMs + (gs + 1) * slotMs, timezoneOffsetHours);
    yamaganda = makeWindow(riseMs + ys * slotMs, riseMs + (ys + 1) * slotMs, timezoneOffsetHours);

    const solarNoon = (riseMs + setMs) / 2;
    const muhurtaHalf = (setMs - riseMs) / 30; // half of 1/15 daytime = 1/30 daytime
    abhijitMuhurta = makeWindow(solarNoon - muhurtaHalf, solarNoon + muhurtaHalf, timezoneOffsetHours);
    // Classical Brahma Muhurta: 96 min to 48 min before local sunrise
    brahmaMuhurta = makeWindow(riseMs - 96 * 60000, riseMs - 48 * 60000, timezoneOffsetHours);
  }

  return {
    dateIso: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    latitude,
    longitude,
    timezoneOffsetHours,
    convention: 'Drik Siddhanta / Lahiri (Chitrapaksha) / MIT astronomy-engine',
    sunriseLocal: riseMs !== null ? formatLocalHHMM(riseMs, timezoneOffsetHours) : null,
    sunsetLocal: setMs !== null ? formatLocalHHMM(setMs, timezoneOffsetHours) : null,
    tithiNumber: tithiIndex + 1,
    tithiName: TITHI_NAMES_HI[tithiIndex],
    paksha,
    nakshatraName: moon.nakshatraName,
    nakshatraPada: moon.pada,
    yogaName: YOGA_NAMES_HI[yogaIndex],
    karanaName,
    rahuKaal,
    gulikaKaal,
    yamaganda,
    abhijitMuhurta,
    brahmaMuhurta
  };
}
