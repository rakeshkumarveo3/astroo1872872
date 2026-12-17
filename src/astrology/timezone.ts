import { DateTime } from 'luxon';
import { getSweRaw, SE } from './sweph.ts';

export interface TimeConversionResult {
  localIso: string;
  utcIso: string;
  timezone: string;
  utcOffsetMinutes: number;
  utcOffsetLabel: string;
  isDst: boolean;
  isAmbiguous: boolean;
  isNonexistent: boolean;
  warning: string | null;
  julianDayUt: number;
  deltaTDays: number;
  deltaTSeconds: number;
  julianDayTt: number;
  calendarUsed: 'Gregorian' | 'Julian';
}

/**
 * Converts local wall-clock birth date + time + IANA timezone into UTC,
 * Julian Day (UT & TT), and Delta-T using Luxon (IANA TZDB) and Swiss Ephemeris.
 */
export function resolveBirthDateTime(
  birthDate: string, // YYYY-MM-DD
  birthTime: string, // HH:mm or HH:mm:ss
  timezone: string,
): TimeConversionResult {
  const dateParts = birthDate.trim().split('-').map(Number);
  const timeParts = birthTime.trim().split(':').map(Number);

  if (dateParts.length !== 3 || dateParts.some(Number.isNaN)) {
    throw new Error(`Invalid birth date format "${birthDate}". Expected YYYY-MM-DD.`);
  }
  if (timeParts.length < 2 || timeParts.some(Number.isNaN)) {
    throw new Error(`Invalid birth time format "${birthTime}". Expected HH:mm or HH:mm:ss.`);
  }

  const [year, month, day] = dateParts;
  const hour = timeParts[0] ?? 0;
  const minute = timeParts[1] ?? 0;
  const second = timeParts[2] ?? 0;

  let local = DateTime.fromObject(
    { year, month, day, hour, minute, second, millisecond: 0 },
    { zone: timezone },
  );

  let isNonexistent = false;
  let isAmbiguous = false;
  let warning: string | null = null;

  if (!local.isValid) {
    if (local.invalidReason === 'unit out of range' || local.invalidReason === 'unsupported zone') {
      throw new Error(`Invalid timezone or date/time: ${local.invalidExplanation ?? local.invalidReason}`);
    }
    isNonexistent = true;
    warning = `Local time ${birthTime} in ${timezone} fell inside a DST gap (${local.invalidExplanation ?? 'spring forward'}). Adjusted to valid local instant.`;
    local = DateTime.fromObject(
      { year, month, day, hour: hour + 1, minute, second, millisecond: 0 },
      { zone: timezone },
    );
    if (!local.isValid) {
      throw new Error(`Unable to resolve date/time in timezone ${timezone}.`);
    }
  } else if (local.hour !== hour || local.minute !== minute) {
    isNonexistent = true;
    warning = `Local time ${birthTime} in ${timezone} does not exist due to spring-forward DST transition. Adjusted to ${local.toFormat('HH:mm')} (${local.toFormat('ZZ')}).`;
  } else {
    const possible = local.getPossibleOffsets();
    if (possible.length > 1) {
      isAmbiguous = true;
      warning = `Ambiguous local time during DST fallback in ${timezone} (${possible.map((p) => p.toFormat('ZZ')).join(' vs ')}). Using first occurrence (${local.toFormat('ZZ')}).`;
    }
  }

  const utc = local.toUTC();
  const utcDecimalHour = utc.hour + utc.minute / 60 + utc.second / 3600 + utc.millisecond / 3600000;

  // Historical calendar convention: Julian calendar prior to Oct 15, 1582
  const isGregorian =
    utc.year > 1582 ||
    (utc.year === 1582 && (utc.month > 10 || (utc.month === 10 && utc.day >= 15)));
  const gregFlag = isGregorian ? SE.GREG_CAL : SE.JUL_CAL;

  const swe = getSweRaw();
  const julianDayUt = swe.julday(utc.year, utc.month, utc.day, utcDecimalHour, gregFlag);
  const dtRes = swe.deltatEx(julianDayUt, SE.FLG_SWIEPH);
  const deltaTDays = dtRes.deltat;
  const deltaTSeconds = deltaTDays * 86400;
  const julianDayTt = julianDayUt + deltaTDays;

  const offsetMin = local.offset;
  const sign = offsetMin >= 0 ? '+' : '-';
  const absMin = Math.abs(offsetMin);
  const offH = String(Math.floor(absMin / 60)).padStart(2, '0');
  const offM = String(absMin % 60).padStart(2, '0');

  return {
    localIso: local.toISO() ?? `${birthDate}T${birthTime}`,
    utcIso: utc.toISO() ?? '',
    timezone,
    utcOffsetMinutes: offsetMin,
    utcOffsetLabel: `UTC${sign}${offH}:${offM}`,
    isDst: local.isInDST,
    isAmbiguous,
    isNonexistent,
    warning,
    julianDayUt,
    deltaTDays,
    deltaTSeconds,
    julianDayTt,
    calendarUsed: isGregorian ? 'Gregorian' : 'Julian',
  };
}
