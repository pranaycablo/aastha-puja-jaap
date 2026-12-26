/**
 * src/utils/birthInputValidator.ts
 * =========================================================================
 * SINGLE SHARED VALIDATED BIRTH INPUT SERVICE
 * =========================================================================
 * Used across Kundali, Numerology (Anka Jyotish), Daily Solution, and Hast Rekha.
 * - Rejects empty, malformed, impossible (2025-02-31), and future (2099-01-01) DOBs.
 * - Distinguishes unknown/missing birth time from actual 12:00 noon.
 * - Never substitutes an arbitrary city (e.g. Varanasi) for unknown birthplaces.
 */

export interface ValidatedBirthDate {
  year: number;
  month: number;
  day: number;
  iso: string;
}

export interface ValidatedBirthTime {
  known: boolean;
  hour: number | null;
  minute: number | null;
  raw: string;
}

export function parseValidatedBirthDate(
  dobString?: string | null,
  referenceNow: Date = new Date()
): ValidatedBirthDate | null {
  if (!dobString || typeof dobString !== 'string') return null;
  const s = dobString.trim();
  if (!s) return null;

  let year = 0;
  let month = 0;
  let day = 0;

  let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (m) {
    year = parseInt(m[1], 10);
    month = parseInt(m[2], 10);
    day = parseInt(m[3], 10);
  } else {
    m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (!m) return null;
    day = parseInt(m[1], 10);
    month = parseInt(m[2], 10);
    year = parseInt(m[3], 10);
  }

  if (year < 1900 || month < 1 || month > 12 || day < 1 || day > 31) return null;

  const checkDate = new Date(Date.UTC(year, month - 1, day));
  if (
    checkDate.getUTCFullYear() !== year ||
    checkDate.getUTCMonth() !== month - 1 ||
    checkDate.getUTCDate() !== day
  ) {
    return null;
  }

  // Strictly reject future birth dates
  const todayUtc = Date.UTC(
    referenceNow.getUTCFullYear(),
    referenceNow.getUTCMonth(),
    referenceNow.getUTCDate()
  );
  if (checkDate.getTime() > todayUtc) {
    return null;
  }

  return {
    year,
    month,
    day,
    iso: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  };
}

export function parseValidatedBirthTime(timeString?: string | null): ValidatedBirthTime {
  const raw = (timeString || '').trim();
  if (!raw) return { known: false, hour: null, minute: null, raw: '' };
  const m = raw.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return { known: false, hour: null, minute: null, raw };
  const hour = parseInt(m[1], 10);
  const minute = parseInt(m[2], 10);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    return { known: false, hour: null, minute: null, raw };
  }
  return { known: true, hour, minute, raw };
}
