/**
 * src/utils/offlinePanchangEngine.ts
 * =========================================================================
 * LOCATION-AWARE OFFLINE PANCHANG ENGINE (ACTUAL SUNRISE SAMPLING)
 * =========================================================================
 * Powered by `offlineAstronomyEngine.ts` (MIT `astronomy-engine`).
 *
 * Key accuracy guarantees:
 * 1. Computes ACTUAL local sunrise FIRST (searching from local midnight 00:00).
 * 2. Evaluates sunrise-based Tithi, Paksha, Nakshatra, Yoga, and Karana at that
 *    EXACT local sunrise instant (NOT fixed 06:00 local time).
 * 3. Computes exact start/end timestamps (bisection to <= 15s accuracy) for
 *    Tithi, Nakshatra, Yoga, and Karana.
 * 4. Separately reports instantaneous Panchang at `atUtcDate` (default = now).
 * 5. Detects skipped (Kshaya) and repeated (Vriddhi/Adhika) sunrise Tithis
 *    by comparing yesterday, today, and tomorrow sunrise Tithis.
 * 6. ZERO hardcoded daily times. ZERO paid APIs.
 */

import { Body, Ecliptic, GeoVector, MakeTime, SunPosition } from 'astronomy-engine';
import { computeLahiriAyanamsaDeg, computeOfflineSkySnapshot, dateToJulianDay } from './offlineAstronomyEngine';

const TITHI_NAMES_HI = [
  'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी',
  'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा',
  'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी',
  'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'अमावस्या'
] as const;

const NAKSHATRA_NAMES_HI = [
  'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा',
  'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वफाल्गुनी', 'उत्तरफाल्गुनी',
  'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
  'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा',
  'पूर्वभाद्रपद', 'उत्तरभाद्रपद', 'रेवती'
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

export interface PanchangInstantValues {
  evaluatedAtUtc: string;
  evaluatedAtLocal: string;
  tithiNumber: number; // 1..30
  tithiName: string;
  paksha: 'शुक्ल पक्ष' | 'कृष्ण पक्ष';
  nakshatraNumber: number; // 1..27
  nakshatraName: string;
  nakshatraPada: number; // 1..4
  yogaNumber: number; // 1..27
  yogaName: string;
  karanaNumber: number; // 1..60
  karanaName: string;
}

export interface SunriseTithiContinuity {
  previousDayTithiNumber: number;
  currentDayTithiNumber: number;
  nextDayTithiNumber: number;
  status: 'NORMAL' | 'REPEATED_FROM_YESTERDAY' | 'REPEATED_TOMORROW' | 'SKIPPED_BEFORE_TODAY' | 'SKIPPED_AFTER_TODAY';
  noteHi: string;
  noteEn: string;
}

export interface OfflinePanchangResult {
  dateIso: string;
  latitude: number;
  longitude: number;
  timezoneOffsetHours: number;
  convention: string;
  sunriseUtc: string | null;
  sunsetUtc: string | null;
  sunriseLocal: string | null;
  sunsetLocal: string | null;
  sampledAtActualSunrise: boolean;
  // Sunrise-based values (top-level convenience fields)
  tithiNumber: number; // 1..30
  tithiName: string;
  paksha: 'शुक्ल पक्ष' | 'कृष्ण पक्ष';
  nakshatraName: string;
  nakshatraPada: number;
  yogaName: string;
  karanaName: string;
  // Start/End windows for sunrise-active Panchang limbs
  tithiWindow: TimeWindow | null;
  nakshatraWindow: TimeWindow | null;
  yogaWindow: TimeWindow | null;
  karanaWindow: TimeWindow | null;
  // Distinct instant snapshots
  atSunrise: PanchangInstantValues;
  atCurrentTime: PanchangInstantValues;
  sunriseTithiContinuity: SunriseTithiContinuity | null;
  // Daytime muhurta windows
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

function formatLocalDateTime(utcMs: number, tzOffsetHours: number): string {
  const local = new Date(utcMs + tzOffsetHours * 3600000);
  const y = local.getUTCFullYear();
  const m = String(local.getUTCMonth() + 1).padStart(2, '0');
  const d = String(local.getUTCDate()).padStart(2, '0');
  const hh = String(local.getUTCHours()).padStart(2, '0');
  const mm = String(local.getUTCMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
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

function getKaranaName(karanaIndex: number): string {
  if (karanaIndex === 0) return 'किंस्तुघ्न';
  if (karanaIndex >= 57) return ['शकुनि', 'चतुष्पाद', 'नाग'][karanaIndex - 57];
  return KARANA_ROTATING_HI[(karanaIndex - 1) % 7];
}

function getSunMoonSiderealAtMs(utcMs: number): { sunSid: number; moonSid: number; elong: number; yogaSum: number } {
  const dt = new Date(utcMs);
  const t = MakeTime(dt);
  const ayan = computeLahiriAyanamsaDeg(dateToJulianDay(dt));
  const sunTrop = SunPosition(t).elon;
  const moonTrop = Ecliptic(GeoVector(Body.Moon, t, true)).elon;
  const sunSid = norm360(sunTrop - ayan);
  const moonSid = norm360(moonTrop - ayan);
  return {
    sunSid,
    moonSid,
    elong: norm360(moonSid - sunSid),
    yogaSum: norm360(sunSid + moonSid)
  };
}

function computeInstantValues(utcMs: number, tzOffsetHours: number): PanchangInstantValues {
  const { moonSid, elong, yogaSum } = getSunMoonSiderealAtMs(utcMs);
  const tithiIndex = Math.floor(elong / 12); // 0..29
  const nakSpan = 360 / 27;
  const nakIndex = Math.floor(moonSid / nakSpan); // 0..26
  const pada = Math.floor((moonSid - nakIndex * nakSpan) / (nakSpan / 4)) + 1;
  const yogaIndex = Math.floor(yogaSum / nakSpan); // 0..26
  const karanaIndex = Math.floor(elong / 6); // 0..59

  return {
    evaluatedAtUtc: new Date(utcMs).toISOString(),
    evaluatedAtLocal: formatLocalDateTime(utcMs, tzOffsetHours),
    tithiNumber: tithiIndex + 1,
    tithiName: TITHI_NAMES_HI[tithiIndex],
    paksha: tithiIndex < 15 ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष',
    nakshatraNumber: nakIndex + 1,
    nakshatraName: NAKSHATRA_NAMES_HI[nakIndex],
    nakshatraPada: pada,
    yogaNumber: yogaIndex + 1,
    yogaName: YOGA_NAMES_HI[yogaIndex],
    karanaNumber: karanaIndex + 1,
    karanaName: getKaranaName(karanaIndex)
  };
}

/**
 * Find exact start and end timestamps (UTC ms) of the monotonic angular bucket
 * containing `refMs`, using coarse stepping + binary search to <= 15s accuracy.
 */
function findLimbWindow(
  refMs: number,
  tzOffsetHours: number,
  bucketIndexFn: (utcMs: number) => number,
  maxHoursSearch: number
): TimeWindow | null {
  const targetBucket = bucketIndexFn(refMs);
  const stepMs = 15 * 60 * 1000; // 15 min coarse step
  const maxMs = maxHoursSearch * 3600 * 1000;

  // Search backward for start
  let lo = refMs - stepMs;
  while (refMs - lo <= maxMs && bucketIndexFn(lo) === targetBucket) {
    lo -= stepMs;
  }
  let startMs: number | null = null;
  if (bucketIndexFn(lo) !== targetBucket) {
    let a = lo;
    let b = lo + stepMs;
    while (b - a > 15000) {
      const mid = Math.floor((a + b) / 2);
      if (bucketIndexFn(mid) === targetBucket) b = mid;
      else a = mid;
    }
    startMs = b;
  }

  // Search forward for end
  let hi = refMs + stepMs;
  while (hi - refMs <= maxMs && bucketIndexFn(hi) === targetBucket) {
    hi += stepMs;
  }
  let endMs: number | null = null;
  if (bucketIndexFn(hi) !== targetBucket) {
    let a = hi - stepMs;
    let b = hi;
    while (b - a > 15000) {
      const mid = Math.floor((a + b) / 2);
      if (bucketIndexFn(mid) === targetBucket) a = mid;
      else b = mid;
    }
    endMs = b;
  }

  if (startMs === null || endMs === null) return null;
  return makeWindow(startMs, endMs, tzOffsetHours);
}

function getSunriseTithiForDateOffset(
  year: number,
  month: number,
  day: number,
  dayOffset: number,
  latitude: number,
  longitude: number,
  timezoneOffsetHours: number
): number | null {
  const baseUtc = new Date(Date.UTC(year, month - 1, day + dayOffset, 0, 0, 0) - timezoneOffsetHours * 3600000);
  const approxNoon = new Date(baseUtc.getTime() + 12 * 3600000);
  const sky = computeOfflineSkySnapshot({ utcDate: approxNoon, latitude, longitude, dayStartUtc: baseUtc });
  if (!sky.sunriseUtc) return null;
  const riseMs = Date.parse(sky.sunriseUtc);
  const { elong } = getSunMoonSiderealAtMs(riseMs);
  return Math.floor(elong / 12) + 1;
}

export function computeOfflinePanchang(params: {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  latitude: number;
  longitude: number;
  timezoneOffsetHours: number; // e.g. 5.5 for IST
  atUtcDate?: Date; // optional instant for "current time" Panchang
  includeContinuity?: boolean; // default true
  includeWindows?: boolean; // default true
}): OfflinePanchangResult {
  const {
    year,
    month,
    day,
    latitude,
    longitude,
    timezoneOffsetHours,
    atUtcDate = new Date(),
    includeContinuity = true,
    includeWindows = true
  } = params;

  // Step 1: Compute ACTUAL local sunrise/sunset first (searching from local midnight 00:00)
  const localMidnightUtc = new Date(Date.UTC(year, month - 1, day, 0, 0, 0) - timezoneOffsetHours * 3600000);
  const approxLocalNoonUtc = new Date(localMidnightUtc.getTime() + 12 * 3600000);
  const skyForRiseSet = computeOfflineSkySnapshot({
    utcDate: approxLocalNoonUtc,
    latitude,
    longitude,
    dayStartUtc: localMidnightUtc
  });

  const riseMs = skyForRiseSet.sunriseUtc ? Date.parse(skyForRiseSet.sunriseUtc) : null;
  const setMs = skyForRiseSet.sunsetUtc ? Date.parse(skyForRiseSet.sunsetUtc) : null;

  // Step 2: Evaluate Panchang at ACTUAL local sunrise (NOT fixed 06:00!)
  const sunriseEvalMs = riseMs !== null ? riseMs : localMidnightUtc.getTime() + 6 * 3600000;
  const atSunrise = computeInstantValues(sunriseEvalMs, timezoneOffsetHours);
  const atCurrentTime = computeInstantValues(atUtcDate.getTime(), timezoneOffsetHours);

  // Step 3: Exact start/end windows for Tithi, Nakshatra, Yoga, Karana
  let tithiWindow: TimeWindow | null = null;
  let nakshatraWindow: TimeWindow | null = null;
  let yogaWindow: TimeWindow | null = null;
  let karanaWindow: TimeWindow | null = null;
  if (includeWindows) {
    tithiWindow = findLimbWindow(sunriseEvalMs, timezoneOffsetHours, (ms) => Math.floor(getSunMoonSiderealAtMs(ms).elong / 12), 32);
    nakshatraWindow = findLimbWindow(sunriseEvalMs, timezoneOffsetHours, (ms) => Math.floor(getSunMoonSiderealAtMs(ms).moonSid / (360 / 27)), 32);
    yogaWindow = findLimbWindow(sunriseEvalMs, timezoneOffsetHours, (ms) => Math.floor(getSunMoonSiderealAtMs(ms).yogaSum / (360 / 27)), 32);
    karanaWindow = findLimbWindow(sunriseEvalMs, timezoneOffsetHours, (ms) => Math.floor(getSunMoonSiderealAtMs(ms).elong / 6), 20);
  }

  // Step 4: Detect skipped (Kshaya) and repeated (Vriddhi) sunrise Tithis
  let sunriseTithiContinuity: SunriseTithiContinuity | null = null;
  if (includeContinuity) {
    const prevT = getSunriseTithiForDateOffset(year, month, day, -1, latitude, longitude, timezoneOffsetHours);
    const nextT = getSunriseTithiForDateOffset(year, month, day, +1, latitude, longitude, timezoneOffsetHours);
    const curT = atSunrise.tithiNumber;
    if (prevT !== null && nextT !== null) {
      const diffPrev = (curT - prevT + 30) % 30;
      const diffNext = (nextT - curT + 30) % 30;
      let status: SunriseTithiContinuity['status'] = 'NORMAL';
      let noteHi = 'सामान्य सूर्योदय तिथि क्रम।';
      let noteEn = 'Normal sunrise Tithi progression.';
      if (diffPrev === 0) {
        status = 'REPEATED_FROM_YESTERDAY';
        noteHi = 'वृद्धि तिथि: कल और आज दोनों सूर्योदय पर यही तिथि है।';
        noteEn = 'Repeated (Vriddhi) Tithi: same Tithi at yesterday and today sunrise.';
      } else if (diffNext === 0) {
        status = 'REPEATED_TOMORROW';
        noteHi = 'वृद्धि तिथि: आज और कल दोनों सूर्योदय पर यही तिथि रहेगी।';
        noteEn = 'Repeated (Vriddhi) Tithi: same Tithi at today and tomorrow sunrise.';
      } else if (diffPrev >= 2) {
        status = 'SKIPPED_BEFORE_TODAY';
        noteHi = 'क्षय तिथि: दो सूर्योदयों के बीच एक तिथि पूर्ण होकर समाप्त हुई।';
        noteEn = 'Skipped (Kshaya) Tithi occurred between yesterday and today sunrise.';
      } else if (diffNext >= 2) {
        status = 'SKIPPED_AFTER_TODAY';
        noteHi = 'क्षय तिथि: आज और कल के सूर्योदय के बीच अगली तिथि क्षय होगी।';
        noteEn = 'Skipped (Kshaya) Tithi occurs between today and tomorrow sunrise.';
      }
      sunriseTithiContinuity = {
        previousDayTithiNumber: prevT,
        currentDayTithiNumber: curT,
        nextDayTithiNumber: nextT,
        status,
        noteHi,
        noteEn
      };
    }
  }

  // Step 5: Compute daytime Muhurtas strictly from actual sunrise & sunset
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
    const muhurtaHalf = (setMs - riseMs) / 30;
    abhijitMuhurta = makeWindow(solarNoon - muhurtaHalf, solarNoon + muhurtaHalf, timezoneOffsetHours);
    brahmaMuhurta = makeWindow(riseMs - 96 * 60000, riseMs - 48 * 60000, timezoneOffsetHours);
  }

  return {
    dateIso: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    latitude,
    longitude,
    timezoneOffsetHours,
    convention: 'Drik Siddhanta / Lahiri (Chitrapaksha) / Actual Local Sunrise / MIT astronomy-engine',
    sunriseUtc: skyForRiseSet.sunriseUtc,
    sunsetUtc: skyForRiseSet.sunsetUtc,
    sunriseLocal: riseMs !== null ? formatLocalHHMM(riseMs, timezoneOffsetHours) : null,
    sunsetLocal: setMs !== null ? formatLocalHHMM(setMs, timezoneOffsetHours) : null,
    sampledAtActualSunrise: riseMs !== null,
    tithiNumber: atSunrise.tithiNumber,
    tithiName: atSunrise.tithiName,
    paksha: atSunrise.paksha,
    nakshatraName: atSunrise.nakshatraName,
    nakshatraPada: atSunrise.nakshatraPada,
    yogaName: atSunrise.yogaName,
    karanaName: atSunrise.karanaName,
    tithiWindow,
    nakshatraWindow,
    yogaWindow,
    karanaWindow,
    atSunrise,
    atCurrentTime,
    sunriseTithiContinuity,
    rahuKaal,
    gulikaKaal,
    yamaganda,
    abhijitMuhurta,
    brahmaMuhurta
  };
}
