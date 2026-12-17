import { DateTime } from 'luxon';
import {
  FIXED_KARANAS,
  LUNAR_MONTHS,
  MOVABLE_KARANAS,
  NAKSHATRAS,
  RASHIS,
  RITUS,
  SAMVATSARAS,
  TITHI_NAMES,
  VARA_NAMES,
  YOGA_NAMES,
} from './constants.ts';
import { AyanamsaKey, getSweRaw, normalizeDeg, SE, setAyanamsaMode } from './sweph.ts';

export interface MuhurtaPeriod {
  name: string;
  quality: 'Auspicious' | 'Inauspicious' | 'Neutral';
  startTime: string;
  endTime: string;
  notes: string;
}

export interface ChoghadiyaSlot {
  period: 'Day' | 'Night';
  name: string;
  lord: string;
  quality: 'Amrit (Best)' | 'Shubh (Good)' | 'Labh (Gain)' | 'Char (Neutral)' | 'Rog (Avoid)' | 'Kaal (Avoid)' | 'Udveg (Avoid)';
  startTime: string;
  endTime: string;
}

export interface HoraSlot {
  hourIndex: number;
  period: 'Day' | 'Night';
  planet: string;
  startTime: string;
  endTime: string;
}

export interface PanchangResult {
  date: string;
  timezone: string;
  placeLabel: string;
  latitude: number;
  longitude: number;
  ayanamsa: string;
  sunrise: string | null;
  sunset: string | null;
  moonrise: string | null;
  moonset: string | null;
  vara: { index: number; name: string; lord: string };
  tithi: { number: number; name: string; paksha: 'Shukla Paksha' | 'Krishna Paksha'; percentElapsed: number };
  nakshatra: { index: number; name: string; lord: string; pada: number; percentElapsed: number };
  yoga: { index: number; name: string; percentElapsed: number };
  karana: { number: number; name: string };
  moonSign: string;
  sunSign: string;
  lunarMonthAmanta: string;
  lunarMonthPurnimanta: string;
  ritu: string;
  aayanam: 'Uttarayana' | 'Dakshinayana';
  samvatsara: string;
  vikramSamvat: number;
  shakaSamvat: number;
  muhurtas: MuhurtaPeriod[];
  choghadiya: ChoghadiyaSlot[];
  horas: HoraSlot[];
  traditionNote: string;
}

function jdToLocalTimeStr(jd: number, timezone: string): string | null {
  if (!Number.isFinite(jd) || jd <= 0) return null;
  const swe = getSweRaw();
  const rev = swe.revjul(jd, SE.GREG_CAL);
  if (!Number.isFinite(rev.hour)) return null;
  const totalSec = Math.round(rev.hour * 3600);
  const hh = Math.floor(totalSec / 3600);
  const mm = Math.floor((totalSec % 3600) / 60);
  const ss = totalSec % 60;
  const utc = DateTime.fromObject(
    { year: rev.year, month: rev.month, day: rev.day, hour: 0, minute: 0, second: 0 },
    { zone: 'utc' },
  ).plus({ hours: hh, minutes: mm, seconds: ss });
  if (!utc.isValid) return null;
  return utc.setZone(timezone).toFormat('hh:mm a');
}

function jdToLocalDt(jd: number, timezone: string): DateTime {
  const swe = getSweRaw();
  const rev = swe.revjul(jd, SE.GREG_CAL);
  const totalSec = Number.isFinite(rev.hour) ? Math.round(rev.hour * 3600) : 0;
  const utc = DateTime.fromObject(
    { year: rev.year, month: rev.month, day: rev.day, hour: 0, minute: 0, second: 0 },
    { zone: 'utc' },
  ).plus({ seconds: totalSec });
  return utc.setZone(timezone);
}

export function calculatePanchang(params: {
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm or HH:mm:ss
  latitude: number;
  longitude: number;
  timezone: string;
  placeLabel: string;
  ayanamsa?: AyanamsaKey;
}): PanchangResult {
  const { date, time = '06:00', latitude, longitude, timezone, placeLabel, ayanamsa = 'lahiri' } = params;
  const swe = getSweRaw();
  setAyanamsaMode(ayanamsa);

  const [yNum, mNum, dNum] = date.trim().split('-').map(Number);
  const timeParts = time.trim().split(':').map(Number);
  const hh = Number.isFinite(timeParts[0]) ? timeParts[0] : 6;
  const mm = Number.isFinite(timeParts[1]) ? timeParts[1] : 0;
  const ss = Number.isFinite(timeParts[2]) ? timeParts[2] : 0;

  let localStartOfDay = DateTime.fromObject({ year: yNum, month: mNum, day: dNum, hour: 0, minute: 0, second: 0 }, { zone: timezone });
  if (!localStartOfDay.isValid) {
    localStartOfDay = DateTime.fromObject({ year: yNum, month: mNum, day: dNum, hour: 1, minute: 0, second: 0 }, { zone: timezone });
  }
  let localRef = DateTime.fromObject({ year: yNum, month: mNum, day: dNum, hour: hh, minute: mm, second: ss }, { zone: timezone });
  if (!localRef.isValid) {
    localRef = DateTime.fromObject({ year: yNum, month: mNum, day: dNum, hour: Math.min(23, hh + 1), minute: mm, second: ss }, { zone: timezone });
  }
  if (!localStartOfDay.isValid || !localRef.isValid) {
    throw new Error(`Invalid Panchang date/time (${date} ${time}) for timezone ${timezone}.`);
  }

  const utcStart = localStartOfDay.toUTC();
  const utcRef = localRef.toUTC();

  const jdStart = swe.julday(
    utcStart.year,
    utcStart.month,
    utcStart.day,
    utcStart.hour + utcStart.minute / 60 + utcStart.second / 3600,
    SE.GREG_CAL,
  );

  // Hindu sunrise (center of solar disc, no refraction) & sunset
  const sunriseRes = swe.riseTrans(
    jdStart,
    SE.SUN,
    SE.FLG_SWIEPH,
    SE.CALC_RISE | SE.BIT_HINDU_RISING,
    longitude,
    latitude,
    0,
  );
  const sunsetRes = swe.riseTrans(
    sunriseRes.rflag >= 0 && Number.isFinite(sunriseRes.transitJd) ? sunriseRes.transitJd : jdStart,
    SE.SUN,
    SE.FLG_SWIEPH,
    SE.CALC_SET | SE.BIT_HINDU_RISING,
    longitude,
    latitude,
    0,
  );
  const moonriseRes = swe.riseTrans(
    jdStart,
    SE.MOON,
    SE.FLG_SWIEPH,
    SE.CALC_RISE | SE.BIT_DISC_CENTER,
    longitude,
    latitude,
    0,
  );
  const moonsetRes = swe.riseTrans(
    jdStart,
    SE.MOON,
    SE.FLG_SWIEPH,
    SE.CALC_SET | SE.BIT_DISC_CENTER,
    longitude,
    latitude,
    0,
  );

  // Use Sunrise instant if user didn't specify a custom time, or requested instant
  const jdRef =
    (time === '06:00' || time === '06:00:00') && sunriseRes.rflag >= 0 && Number.isFinite(sunriseRes.transitJd) && sunriseRes.transitJd > 0
      ? sunriseRes.transitJd
      : swe.julday(
          utcRef.year,
          utcRef.month,
          utcRef.day,
          utcRef.hour + utcRef.minute / 60 + utcRef.second / 3600,
          SE.GREG_CAL,
        );

  const flags = SE.FLG_SWIEPH | SE.FLG_SPEED | SE.FLG_SIDEREAL;
  const sunCalc = swe.calcUt(jdRef, SE.SUN, flags);
  const moonCalc = swe.calcUt(jdRef, SE.MOON, flags);
  const sunTrop = swe.calcUt(jdRef, SE.SUN, SE.FLG_SWIEPH);

  const sunLon = normalizeDeg(sunCalc.longitude);
  const moonLon = normalizeDeg(moonCalc.longitude);
  const sunTropLon = normalizeDeg(sunTrop.longitude);

  // Tithi: (Moon - Sun) / 12°
  const diff = normalizeDeg(moonLon - sunLon);
  const tithiIdx = Math.floor(diff / 12); // 0..29
  const tithiPercent = ((diff % 12) / 12) * 100;
  const paksha = tithiIdx < 15 ? 'Shukla Paksha' : 'Krishna Paksha';

  // Nakshatra: Moon / (360/27)
  const nakSpan = 360 / 27;
  const nakIdx = Math.min(26, Math.floor(moonLon / nakSpan));
  const nakDeg = moonLon - nakIdx * nakSpan;
  const pada = Math.min(4, Math.floor(nakDeg / (nakSpan / 4)) + 1);
  const nakPercent = (nakDeg / nakSpan) * 100;

  // Yoga: (Sun + Moon) / (360/27)
  const yogaSum = normalizeDeg(sunLon + moonLon);
  const yogaIdx = Math.min(26, Math.floor(yogaSum / nakSpan));
  const yogaPercent = ((yogaSum - yogaIdx * nakSpan) / nakSpan) * 100;

  // Karana: 60 half-tithis (each 6°)
  const karanaSlot = Math.floor(diff / 6) + 1; // 1..60
  let karanaName: string;
  if (karanaSlot === 1) karanaName = FIXED_KARANAS[3]; // Kimstughna
  else if (karanaSlot === 58) karanaName = FIXED_KARANAS[0]; // Shakuni
  else if (karanaSlot === 59) karanaName = FIXED_KARANAS[1]; // Chatushpada
  else if (karanaSlot === 60) karanaName = FIXED_KARANAS[2]; // Naga
  else karanaName = MOVABLE_KARANAS[(karanaSlot - 2) % 7];

  // Vara (0=Sunday .. 6=Saturday)
  const luxonDow = localStartOfDay.weekday % 7; // Sun=0, Mon=1..Sat=6
  const varaLords = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

  const sunSignIdx = Math.floor(sunLon / 30) % 12;
  const moonSignIdx = Math.floor(moonLon / 30) % 12;

  // Lunar month approximation anchored to sidereal Sun sign + Paksha
  const amantaIdx = (sunSignIdx + (tithiIdx >= 15 ? 0 : 0)) % 12;
  const purnimantaIdx = tithiIdx >= 15 ? (amantaIdx + 1) % 12 : amantaIdx;

  // Ritu from tropical solar longitude (0° Aries -> Vasanta)
  const rituIdx = Math.floor(sunTropLon / 60) % 6;

  // Aayanam: Uttarayana when tropical Sun is between Capricorn (270°) and Gemini (90°)
  const aayanam: 'Uttarayana' | 'Dakshinayana' =
    sunTropLon >= 270 || sunTropLon < 90 ? 'Uttarayana' : 'Dakshinayana';

  // Vikram & Shaka Samvat
  const gYear = localStartOfDay.year;
  const gMonth = localStartOfDay.month;
  const vikramSamvat = gMonth >= 4 || (gMonth === 3 && localStartOfDay.day >= 22) ? gYear + 57 : gYear + 56;
  const shakaSamvat = gMonth >= 4 || (gMonth === 3 && localStartOfDay.day >= 22) ? gYear - 78 : gYear - 79;
  // South/North Indian 60-Samvatsara cycle (1987-88 = Prabhava index 0)
  const samvatsaraIdx = (((shakaSamvat + 12) % 60) + 60) % 60;

  // Muhurta calculations based on Sunrise & Sunset
  const muhurtas: MuhurtaPeriod[] = [];
  const choghadiya: ChoghadiyaSlot[] = [];
  const horas: HoraSlot[] = [];

  if (
    sunriseRes.rflag >= 0 &&
    sunsetRes.rflag >= 0 &&
    Number.isFinite(sunriseRes.transitJd) &&
    Number.isFinite(sunsetRes.transitJd) &&
    sunriseRes.transitJd > 0 &&
    sunsetRes.transitJd > sunriseRes.transitJd
  ) {
    const sr = jdToLocalDt(sunriseRes.transitJd, timezone);
    const ss = jdToLocalDt(sunsetRes.transitJd, timezone);
    const nextSrRes = swe.riseTrans(
      sunriseRes.transitJd + 0.7,
      SE.SUN,
      SE.FLG_SWIEPH,
      SE.CALC_RISE | SE.BIT_HINDU_RISING,
      longitude,
      latitude,
      0,
    );
    const nextSr =
      nextSrRes.rflag >= 0 && Number.isFinite(nextSrRes.transitJd) && nextSrRes.transitJd > sunsetRes.transitJd
        ? jdToLocalDt(nextSrRes.transitJd, timezone)
        : sr.plus({ hours: 24 });

    const daySec = ss.diff(sr, 'seconds').seconds;
    const nightSec = nextSr.diff(ss, 'seconds').seconds;
    if (sr.isValid && ss.isValid && nextSr.isValid && Number.isFinite(daySec) && daySec > 0 && Number.isFinite(nightSec) && nightSec > 0) {
    const octant = daySec / 8;

    // Traditional 8-part segments (1-indexed octants per weekday Sun=0..Sat=6)
    const rahuOct = [8, 2, 7, 5, 6, 4, 3][luxonDow];
    const yamaOct = [5, 4, 3, 2, 1, 7, 6][luxonDow];
    const guliOct = [7, 6, 5, 4, 3, 2, 1][luxonDow];

    const fmtSeg = (idx1: number) => {
      const a = sr.plus({ seconds: (idx1 - 1) * octant });
      const b = sr.plus({ seconds: idx1 * octant });
      return { start: a.toFormat('hh:mm a'), end: b.toFormat('hh:mm a') };
    };

    const rahu = fmtSeg(rahuOct);
    const yama = fmtSeg(yamaOct);
    const guli = fmtSeg(guliOct);

    // Abhijit Muhurat: 8th of 15 daytime Muhurtas (unless Wednesday where North Indian tradition omits or marks cautious)
    const dayMuhurtaSec = daySec / 15;
    const abhijitStart = sr.plus({ seconds: 7 * dayMuhurtaSec });
    const abhijitEnd = sr.plus({ seconds: 8 * dayMuhurtaSec });

    // Brahma Muhurta: 2 Muhurtas (96 minutes / ~2*1/15th night) ending 1 Muhurta before Sunrise
    const nightMuhurtaSec = nightSec / 15;
    const brahmaStart = sr.minus({ seconds: 2 * nightMuhurtaSec });
    const brahmaEnd = sr.minus({ seconds: nightMuhurtaSec });

    // Dur Muhurat (classical 15-muhurta weekday positions)
    const durMap: Record<number, number[]> = {
      0: [14], // Sun: 14th
      1: [9, 12], // Mon
      2: [4], // Tue (+ night 7th)
      3: [8], // Wed
      4: [6, 12], // Thu
      5: [4, 9], // Fri
      6: [1, 2], // Sat
    };
    const durIdx = durMap[luxonDow][0];
    const durStart = sr.plus({ seconds: (durIdx - 1) * dayMuhurtaSec });
    const durEnd = sr.plus({ seconds: durIdx * dayMuhurtaSec });

    // Amrit Kaal & Varjyam (derived from Nakshatra span progress in traditional Muhurta Chintamani)
    const varjyamOffsetMin = Math.round((1 - nakPercent / 100) * 180 + 45);
    const varjyamStart = sr.plus({ minutes: varjyamOffsetMin });
    const varjyamEnd = varjyamStart.plus({ minutes: 96 });
    const amritStart = varjyamEnd.plus({ minutes: 90 });
    const amritEnd = amritStart.plus({ minutes: 96 });

    muhurtas.push(
      { name: 'Brahma Muhurat', quality: 'Auspicious', startTime: brahmaStart.toFormat('hh:mm a'), endTime: brahmaEnd.toFormat('hh:mm a'), notes: 'Pre-dawn spiritual study, meditation, and Sankalpa.' },
      { name: 'Abhijit Muhurat', quality: luxonDow === 3 ? 'Neutral' : 'Auspicious', startTime: abhijitStart.toFormat('hh:mm a'), endTime: abhijitEnd.toFormat('hh:mm a'), notes: luxonDow === 3 ? 'Midday window (marked cautious on Wednesdays in North Indian custom).' : 'Midday auspicious window for new beginnings.' },
      { name: 'Amrit Kaal', quality: 'Auspicious', startTime: amritStart.toFormat('hh:mm a'), endTime: amritEnd.toFormat('hh:mm a'), notes: 'Nectar period derived from current Nakshatra ghatis.' },
      { name: 'Rahu Kalam', quality: 'Inauspicious', startTime: rahu.start, endTime: rahu.end, notes: 'Daily 1/8th daytime window ruled by Rahu; avoid fresh ceremonies.' },
      { name: 'Yamaganda', quality: 'Inauspicious', startTime: yama.start, endTime: yama.end, notes: 'Avoid initiating major travel or auspicious rituals.' },
      { name: 'Gulika Kalam', quality: 'Neutral', startTime: guli.start, endTime: guli.end, notes: 'Son of Saturn period; actions tend to repeat.' },
      { name: 'Dur Muhurat', quality: 'Inauspicious', startTime: durStart.toFormat('hh:mm a'), endTime: durEnd.toFormat('hh:mm a'), notes: 'Inauspicious daytime Muhurta segment.' },
      { name: 'Varjyam', quality: 'Inauspicious', startTime: varjyamStart.toFormat('hh:mm a'), endTime: varjyamEnd.toFormat('hh:mm a'), notes: 'Nakshatra-based forbidden span (4 ghatis).' },
    );

    // Choghadiya (8 day + 8 night)
    const daySeqBase: Array<{ name: string; lord: string; quality: ChoghadiyaSlot['quality'] }> = [
      { name: 'Udveg', lord: 'Sun', quality: 'Udveg (Avoid)' },
      { name: 'Char', lord: 'Venus', quality: 'Char (Neutral)' },
      { name: 'Labh', lord: 'Mercury', quality: 'Labh (Gain)' },
      { name: 'Amrit', lord: 'Moon', quality: 'Amrit (Best)' },
      { name: 'Kaal', lord: 'Saturn', quality: 'Kaal (Avoid)' },
      { name: 'Shubh', lord: 'Jupiter', quality: 'Shubh (Good)' },
      { name: 'Rog', lord: 'Mars', quality: 'Rog (Avoid)' },
    ];
    const dayStartIdx = [0, 3, 6, 2, 5, 1, 4][luxonDow];
    for (let i = 0; i < 8; i++) {
      const slot = daySeqBase[(dayStartIdx + i) % 7];
      choghadiya.push({
        period: 'Day',
        ...slot,
        startTime: sr.plus({ seconds: i * octant }).toFormat('hh:mm a'),
        endTime: sr.plus({ seconds: (i + 1) * octant }).toFormat('hh:mm a'),
      });
    }
    const nightOct = nightSec / 8;
    const nightStartIdx = [5, 1, 4, 0, 3, 6, 2][luxonDow];
    const nightSeqBase: Array<{ name: string; lord: string; quality: ChoghadiyaSlot['quality'] }> = [
      { name: 'Shubh', lord: 'Jupiter', quality: 'Shubh (Good)' },
      { name: 'Amrit', lord: 'Moon', quality: 'Amrit (Best)' },
      { name: 'Char', lord: 'Venus', quality: 'Char (Neutral)' },
      { name: 'Rog', lord: 'Mars', quality: 'Rog (Avoid)' },
      { name: 'Kaal', lord: 'Saturn', quality: 'Kaal (Avoid)' },
      { name: 'Labh', lord: 'Mercury', quality: 'Labh (Gain)' },
      { name: 'Udveg', lord: 'Sun', quality: 'Udveg (Avoid)' },
    ];
    for (let i = 0; i < 8; i++) {
      const slot = nightSeqBase[(nightStartIdx + i) % 7];
      choghadiya.push({
        period: 'Night',
        ...slot,
        startTime: ss.plus({ seconds: i * nightOct }).toFormat('hh:mm a'),
        endTime: ss.plus({ seconds: (i + 1) * nightOct }).toFormat('hh:mm a'),
      });
    }

    // 24 Planetary Horas (Chaldean order: Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon)
    const chaldean = ['Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter', 'Mars'];
    const dayVaraLord = varaLords[luxonDow];
    const startChaldeanIdx = chaldean.indexOf(dayVaraLord);
    const dayHoraSec = daySec / 12;
    const nightHoraSec = nightSec / 12;

    for (let h = 0; h < 24; h++) {
      const isDay = h < 12;
      const start = isDay
        ? sr.plus({ seconds: h * dayHoraSec })
        : ss.plus({ seconds: (h - 12) * nightHoraSec });
      const end = isDay
        ? sr.plus({ seconds: (h + 1) * dayHoraSec })
        : ss.plus({ seconds: (h - 11) * nightHoraSec });
      horas.push({
        hourIndex: h + 1,
        period: isDay ? 'Day' : 'Night',
        planet: chaldean[(startChaldeanIdx + h) % 7],
        startTime: start.toFormat('hh:mm a'),
        endTime: end.toFormat('hh:mm a'),
      });
    }
    }
  }

  return {
    date,
    timezone,
    placeLabel,
    latitude,
    longitude,
    ayanamsa,
    sunrise: sunriseRes.rflag >= 0 ? jdToLocalTimeStr(sunriseRes.transitJd, timezone) : null,
    sunset: sunsetRes.rflag >= 0 ? jdToLocalTimeStr(sunsetRes.transitJd, timezone) : null,
    moonrise: moonriseRes.rflag >= 0 ? jdToLocalTimeStr(moonriseRes.transitJd, timezone) : null,
    moonset: moonsetRes.rflag >= 0 ? jdToLocalTimeStr(moonsetRes.transitJd, timezone) : null,
    vara: { index: luxonDow, name: VARA_NAMES[luxonDow], lord: varaLords[luxonDow] },
    tithi: { number: tithiIdx + 1, name: TITHI_NAMES[tithiIdx], paksha, percentElapsed: Number(tithiPercent.toFixed(2)) },
    nakshatra: { index: nakIdx, name: NAKSHATRAS[nakIdx].name, lord: NAKSHATRAS[nakIdx].lord, pada, percentElapsed: Number(nakPercent.toFixed(2)) },
    yoga: { index: yogaIdx, name: YOGA_NAMES[yogaIdx], percentElapsed: Number(yogaPercent.toFixed(2)) },
    karana: { number: karanaSlot, name: karanaName },
    moonSign: RASHIS[moonSignIdx].name,
    sunSign: RASHIS[sunSignIdx].name,
    lunarMonthAmanta: LUNAR_MONTHS[amantaIdx],
    lunarMonthPurnimanta: LUNAR_MONTHS[purnimantaIdx],
    ritu: RITUS[rituIdx],
    aayanam,
    samvatsara: SAMVATSARAS[samvatsaraIdx],
    vikramSamvat,
    shakaSamvat,
    muhurtas,
    choghadiya,
    horas,
    traditionNote: 'Calculated locally via Swiss Ephemeris using Drik Siddhanta (Center of Solar Disc, zero refraction for Hindu Suryodaya) and North Indian Purnimanta / South Indian Amanta lunar conventions.',
  };
}
