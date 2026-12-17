import { DateTime } from 'luxon';
import { NAKSHATRAS, PlanetKey, VIMSHOTTARI_ORDER, VIMSHOTTARI_YEARS } from './constants.ts';
import { normalizeDeg } from './sweph.ts';

export type DashaYearConvention = 'gregorian_365_2425' | 'julian_365_25' | 'savana_360';

export const DASHA_YEAR_DAYS: Record<DashaYearConvention, { days: number; label: string }> = {
  gregorian_365_2425: { days: 365.2425, label: 'Gregorian Solar Year (365.2425 days)' },
  julian_365_25: { days: 365.25, label: 'Julian Year (365.25 days)' },
  savana_360: { days: 360.0, label: 'Traditional Savana Year (360.0 days)' },
};

export interface DashaNode {
  level: 'Mahadasha' | 'Antardasha' | 'Pratyantardasha' | 'Sookshma';
  planet: PlanetKey;
  startIso: string;
  endIso: string;
  startMs: number;
  endMs: number;
  durationDays: number;
  isCurrent: boolean;
  children?: DashaNode[];
}

export interface VimshottariResult {
  convention: DashaYearConvention;
  conventionLabel: string;
  birthNakshatra: string;
  nakshatraLord: PlanetKey;
  balanceYearsAtBirth: number;
  balanceFormatted: string;
  mahadashas: DashaNode[];
  currentChain: {
    mahadasha: PlanetKey;
    antardasha: PlanetKey;
    pratyantardasha: PlanetKey;
    sookshma: PlanetKey;
  } | null;
}

function formatYearsYMD(years: number): string {
  const y = Math.floor(years);
  const remMonths = (years - y) * 12;
  const m = Math.floor(remMonths);
  const d = Math.round((remMonths - m) * 30.436875);
  return `${y}y ${m}m ${d}d`;
}

function buildSubPeriods(
  level: 'Antardasha' | 'Pratyantardasha' | 'Sookshma',
  parentPlanet: PlanetKey,
  parentStartMs: number,
  parentEndMs: number,
  nowMs: number,
  depthRemaining: number,
): DashaNode[] {
  const startIdx = VIMSHOTTARI_ORDER.indexOf(parentPlanet);
  const totalMs = parentEndMs - parentStartMs;
  const nodes: DashaNode[] = [];
  let cursor = parentStartMs;

  for (let i = 0; i < 9; i++) {
    const p = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
    const spanMs = totalMs * (VIMSHOTTARI_YEARS[p] / 120);
    const end = i === 8 ? parentEndMs : cursor + spanMs;
    const isCurrent = nowMs >= cursor && nowMs < end;

    let children: DashaNode[] | undefined;
    if (depthRemaining > 0 && (isCurrent || level === 'Antardasha')) {
      const nextLevel = level === 'Antardasha' ? 'Pratyantardasha' : 'Sookshma';
      // Compute Pratyantardasha for all Antardashas of the current Mahadasha (or current Antardasha), and Sookshma for current Pratyantardasha
      if (level === 'Antardasha' || isCurrent) {
        children = buildSubPeriods(nextLevel, p, cursor, end, nowMs, depthRemaining - 1);
      }
    }

    nodes.push({
      level,
      planet: p,
      startIso: DateTime.fromMillis(cursor, { zone: 'utc' }).toISODate() ?? '',
      endIso: DateTime.fromMillis(end, { zone: 'utc' }).toISODate() ?? '',
      startMs: cursor,
      endMs: end,
      durationDays: spanMs / 86400000,
      isCurrent,
      children,
    });
    cursor = end;
  }
  return nodes;
}

export function calculateVimshottariDasha(
  moonSiderealLongitude: number,
  birthUtcIso: string,
  convention: DashaYearConvention = 'gregorian_365_2425',
  referenceUtcMs: number = Date.now(),
): VimshottariResult {
  const moonLon = normalizeDeg(moonSiderealLongitude);
  const nakSpan = 360 / 27; // 13.3333333333°
  const nakIndex = Math.min(26, Math.floor(moonLon / nakSpan));
  const degInNak = moonLon - nakIndex * nakSpan;
  const elapsedFraction = degInNak / nakSpan;
  const remainingFraction = 1 - elapsedFraction;

  const nakMeta = NAKSHATRAS[nakIndex];
  const startLord = nakMeta.lord;
  const totalLordYears = VIMSHOTTARI_YEARS[startLord];
  const balanceYears = totalLordYears * remainingFraction;

  const daysPerYear = DASHA_YEAR_DAYS[convention].days;
  const msPerYear = daysPerYear * 86400000;

  const birthMs = DateTime.fromISO(birthUtcIso, { zone: 'utc' }).toMillis();
  const startOrderIdx = VIMSHOTTARI_ORDER.indexOf(startLord);

  // Full 120-year cycle starting from birth (plus first Mahadasha theoretical start prior to birth)
  const firstMahaElapsedMs = totalLordYears * elapsedFraction * msPerYear;
  const firstMahaTheoreticalStart = birthMs - firstMahaElapsedMs;
  const firstMahaEnd = firstMahaTheoreticalStart + totalLordYears * msPerYear;

  const mahadashas: DashaNode[] = [];
  let cursor = firstMahaTheoreticalStart;

  for (let i = 0; i < 9; i++) {
    const p = VIMSHOTTARI_ORDER[(startOrderIdx + i) % 9];
    const yrs = VIMSHOTTARI_YEARS[p];
    const mStart = cursor;
    const mEnd = i === 0 ? firstMahaEnd : mStart + yrs * msPerYear;
    const clampedStart = i === 0 ? birthMs : mStart;
    const isCurrent = referenceUtcMs >= clampedStart && referenceUtcMs < mEnd;

    // Build full Antardasha tree (with Pratyantardasha for current Mahadasha and Sookshma for current Pratyantardasha)
    const fullAntars = buildSubPeriods(
      'Antardasha',
      p,
      mStart,
      mEnd,
      referenceUtcMs,
      isCurrent ? 2 : 0,
    );

    // Filter Antardashas that ended completely before birth
    const validAntars = fullAntars
      .filter((a) => a.endMs > birthMs)
      .map((a) => (a.startMs < birthMs ? { ...a, startMs: birthMs, startIso: DateTime.fromMillis(birthMs, { zone: 'utc' }).toISODate() ?? a.startIso } : a));

    mahadashas.push({
      level: 'Mahadasha',
      planet: p,
      startIso: DateTime.fromMillis(clampedStart, { zone: 'utc' }).toISODate() ?? '',
      endIso: DateTime.fromMillis(mEnd, { zone: 'utc' }).toISODate() ?? '',
      startMs: clampedStart,
      endMs: mEnd,
      durationDays: (mEnd - clampedStart) / 86400000,
      isCurrent,
      children: validAntars,
    });

    cursor = mEnd;
  }

  let currentChain: VimshottariResult['currentChain'] = null;
  const curM = mahadashas.find((m) => m.isCurrent);
  const curA = curM?.children?.find((a) => a.isCurrent);
  const curP = curA?.children?.find((pr) => pr.isCurrent);
  const curS = curP?.children?.find((s) => s.isCurrent);

  if (curM && curA && curP && curS) {
    currentChain = {
      mahadasha: curM.planet,
      antardasha: curA.planet,
      pratyantardasha: curP.planet,
      sookshma: curS.planet,
    };
  }

  return {
    convention,
    conventionLabel: DASHA_YEAR_DAYS[convention].label,
    birthNakshatra: nakMeta.name,
    nakshatraLord: startLord,
    balanceYearsAtBirth: balanceYears,
    balanceFormatted: formatYearsYMD(balanceYears),
    mahadashas,
    currentChain,
  };
}

export type YoginiName =
  | 'Mangala'
  | 'Pingala'
  | 'Dhanya'
  | 'Bhramari'
  | 'Bhadrika'
  | 'Ulka'
  | 'Siddha'
  | 'Sankata';

export const YOGINI_META: ReadonlyArray<{
  name: YoginiName;
  lord: PlanetKey;
  years: number;
  nature: string;
}> = [
  { name: 'Mangala', lord: 'Moon', years: 1, nature: 'Auspicious, peaceful & devotional progress' },
  { name: 'Pingala', lord: 'Sun', years: 2, nature: 'Active vitality, authority & fiery drive' },
  { name: 'Dhanya', lord: 'Jupiter', years: 3, nature: 'Prosperity, wisdom & household expansion' },
  { name: 'Bhramari', lord: 'Mars', years: 4, nature: 'Travel, relocation & dynamic effort' },
  { name: 'Bhadrika', lord: 'Mercury', years: 5, nature: 'Education, commerce & social skill' },
  { name: 'Ulka', lord: 'Saturn', years: 6, nature: 'Discipline, endurance & restructuring' },
  { name: 'Siddha', lord: 'Venus', years: 7, nature: 'Accomplishment, comfort & creative fulfillment' },
  { name: 'Sankata', lord: 'Rahu', years: 8, nature: 'Karmic turning points & deep transformation' },
];

export interface YoginiDashaNode {
  level: 'Mahadasha' | 'Antardasha';
  yogini: YoginiName;
  lord: PlanetKey;
  years: number;
  nature: string;
  startIso: string;
  endIso: string;
  startMs: number;
  endMs: number;
  isCurrent: boolean;
  children?: YoginiDashaNode[];
}

export interface YoginiDashaResult {
  birthNakshatra: string;
  startingYogini: YoginiName;
  balanceYearsAtBirth: number;
  balanceFormatted: string;
  cycleYears: 36;
  mahadashas: YoginiDashaNode[];
  currentChain: {
    mahadasha: YoginiName;
    mahadashaLord: PlanetKey;
    antardasha: YoginiName;
    antardashaLord: PlanetKey;
  } | null;
}

export function calculateYoginiDasha(
  moonSiderealLongitude: number,
  birthUtcIso: string,
  convention: DashaYearConvention = 'gregorian_365_2425',
  referenceUtcMs: number = Date.now(),
): YoginiDashaResult {
  const moonLon = normalizeDeg(moonSiderealLongitude);
  const nakSpan = 360 / 27;
  const nakIndex = Math.min(26, Math.floor(moonLon / nakSpan));
  const degInNak = moonLon - nakIndex * nakSpan;
  const elapsedFraction = degInNak / nakSpan;
  const remainingFraction = 1 - elapsedFraction;

  // Classical Yogini formula: (Nakshatra #1..27 + 3) mod 8; remainder 1..7,0 -> index 0..7
  const nakNum = nakIndex + 1;
  const rem = (nakNum + 3) % 8;
  const startIdx = rem === 0 ? 7 : rem - 1;
  const startMeta = YOGINI_META[startIdx];

  const daysPerYear = DASHA_YEAR_DAYS[convention].days;
  const msPerYear = daysPerYear * 86400000;
  const birthMs = DateTime.fromISO(birthUtcIso, { zone: 'utc' }).toMillis();

  const balanceYears = startMeta.years * remainingFraction;
  const firstTheoreticalStart = birthMs - startMeta.years * elapsedFraction * msPerYear;
  const firstEnd = firstTheoreticalStart + startMeta.years * msPerYear;

  const mahadashas: YoginiDashaNode[] = [];
  let cursor = firstTheoreticalStart;

  // Generate 3 cycles of 8 Yoginis (24 Mahadashas = 108 years)
  for (let i = 0; i < 24; i++) {
    const meta = YOGINI_META[(startIdx + i) % 8];
    const mStart = cursor;
    const mEnd = i === 0 ? firstEnd : mStart + meta.years * msPerYear;
    const clampedStart = i === 0 ? birthMs : mStart;
    const isCurrent = referenceUtcMs >= clampedStart && referenceUtcMs < mEnd;

    // Build 8 Antardashas within this Mahadasha
    const totalMs = mEnd - mStart;
    const parentOrderIdx = YOGINI_META.findIndex((y) => y.name === meta.name);
    const antars: YoginiDashaNode[] = [];
    let aCursor = mStart;

    for (let j = 0; j < 8; j++) {
      const subMeta = YOGINI_META[(parentOrderIdx + j) % 8];
      const aSpanMs = totalMs * (subMeta.years / 36);
      const aEnd = j === 7 ? mEnd : aCursor + aSpanMs;
      if (aEnd > birthMs) {
        const clampedAStart = aCursor < birthMs ? birthMs : aCursor;
        antars.push({
          level: 'Antardasha',
          yogini: subMeta.name,
          lord: subMeta.lord,
          years: Number(((aEnd - clampedAStart) / msPerYear).toFixed(3)),
          nature: subMeta.nature,
          startIso: DateTime.fromMillis(clampedAStart, { zone: 'utc' }).toISODate() ?? '',
          endIso: DateTime.fromMillis(aEnd, { zone: 'utc' }).toISODate() ?? '',
          startMs: clampedAStart,
          endMs: aEnd,
          isCurrent: referenceUtcMs >= clampedAStart && referenceUtcMs < aEnd,
        });
      }
      aCursor = aEnd;
    }

    mahadashas.push({
      level: 'Mahadasha',
      yogini: meta.name,
      lord: meta.lord,
      years: meta.years,
      nature: meta.nature,
      startIso: DateTime.fromMillis(clampedStart, { zone: 'utc' }).toISODate() ?? '',
      endIso: DateTime.fromMillis(mEnd, { zone: 'utc' }).toISODate() ?? '',
      startMs: clampedStart,
      endMs: mEnd,
      isCurrent,
      children: antars,
    });

    cursor = mEnd;
  }

  const curM = mahadashas.find((m) => m.isCurrent);
  const curA = curM?.children?.find((a) => a.isCurrent);

  return {
    birthNakshatra: NAKSHATRAS[nakIndex].name,
    startingYogini: startMeta.name,
    balanceYearsAtBirth: balanceYears,
    balanceFormatted: formatYearsYMD(balanceYears),
    cycleYears: 36,
    mahadashas,
    currentChain:
      curM && curA
        ? {
            mahadasha: curM.yogini,
            mahadashaLord: curM.lord,
            antardasha: curA.yogini,
            antardashaLord: curA.lord,
          }
        : null,
  };
}

