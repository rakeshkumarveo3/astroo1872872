import { DateTime } from 'luxon';
import { NAKSHATRAS, PlanetKey, RASHIS, VIMSHOTTARI_ORDER, VIMSHOTTARI_YEARS } from './constants.ts';
import {
  AyanamsaKey,
  getSweRaw,
  NodeModeKey,
  normalizeDeg,
  SE,
  setAyanamsaMode,
} from './sweph.ts';

export interface KpSubLordChain {
  signIndex: number;
  signName: string;
  signLord: PlanetKey;
  nakshatraIndex: number;
  nakshatraName: string;
  pada: number;
  starLord: PlanetKey;
  subLord: PlanetKey;
  subSubLord: PlanetKey;
}

export interface KpPlanetRow extends KpSubLordChain {
  planet: PlanetKey;
  kpLongitude: number;
  degreeInSign: number;
  dmsFormatted: string;
  isRetrograde: boolean;
  houseOccupied: number;
  signifiesHouses: number[];
}

export interface KpHouseCuspRow extends KpSubLordChain {
  houseNumber: number;
  cuspLongitude: number;
  degreeInSign: number;
  dmsFormatted: string;
}

export interface KpHouseSignificatorRow {
  houseNumber: number;
  cuspLord: PlanetKey;
  occupants: PlanetKey[];
  levelA: PlanetKey[]; // Planets in star of occupants
  levelB: PlanetKey[]; // Occupants of the house
  levelC: PlanetKey[]; // Planets in star of house lord
  levelD: PlanetKey[]; // House sign lord
  allSignificators: PlanetKey[];
}

export interface KpRulingPlanets {
  calculatedAtIso: string;
  dayLord: PlanetKey;
  moonSignLord: PlanetKey;
  moonStarLord: PlanetKey;
  moonSubLord: PlanetKey;
  lagnaSignLord: PlanetKey;
  lagnaStarLord: PlanetKey;
  lagnaSubLord: PlanetKey;
  combined: PlanetKey[];
}

export interface KpSystemResult {
  ayanamsaValue: number;
  ayanamsaDms: string;
  houseSystemLabel: string;
  fallbackApplied: boolean;
  ascendantLongitude: number;
  planets: KpPlanetRow[];
  cusps: KpHouseCuspRow[];
  houseSignificators: KpHouseSignificatorRow[];
  rulingPlanets: KpRulingPlanets;
}

function formatDmsLocal(deg: number): string {
  const totalSec = Math.round(deg * 3600);
  const d = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(d).padStart(2, '0')}°${String(m).padStart(2, '0')}'${String(s).padStart(2, '0')}"`;
}

export function computeKpSubLordChain(siderealLongitude: number): KpSubLordChain {
  const lon = normalizeDeg(siderealLongitude);
  const signIndex = Math.floor(lon / 30) % 12;
  const rashi = RASHIS[signIndex];

  const nakSpan = 360 / 27; // 13.3333333333°
  const nakshatraIndex = Math.min(26, Math.floor(lon / nakSpan));
  const nakMeta = NAKSHATRAS[nakshatraIndex];
  const degInNak = lon - nakshatraIndex * nakSpan;
  const pada = Math.min(4, Math.floor(degInNak / (nakSpan / 4)) + 1);

  const starLord = nakMeta.lord;
  const starStartIdx = VIMSHOTTARI_ORDER.indexOf(starLord);
  const fracInNak = Math.min(0.999999999, Math.max(0, degInNak / nakSpan));

  let subLord: PlanetKey = starLord;
  let subStartFrac = 0;
  let subWidthFrac = VIMSHOTTARI_YEARS[starLord] / 120;

  let cursor = 0;
  for (let i = 0; i < 9; i++) {
    const candidate = VIMSHOTTARI_ORDER[(starStartIdx + i) % 9];
    const width = VIMSHOTTARI_YEARS[candidate] / 120;
    if (fracInNak < cursor + width || i === 8) {
      subLord = candidate;
      subStartFrac = cursor;
      subWidthFrac = width;
      break;
    }
    cursor += width;
  }

  const fracInSub = Math.min(0.999999999, Math.max(0, (fracInNak - subStartFrac) / subWidthFrac));
  const subStartIdx = VIMSHOTTARI_ORDER.indexOf(subLord);
  let subSubLord: PlanetKey = subLord;

  let ssCursor = 0;
  for (let j = 0; j < 9; j++) {
    const candidate = VIMSHOTTARI_ORDER[(subStartIdx + j) % 9];
    const width = VIMSHOTTARI_YEARS[candidate] / 120;
    if (fracInSub < ssCursor + width || j === 8) {
      subSubLord = candidate;
      break;
    }
    ssCursor += width;
  }

  return {
    signIndex,
    signName: rashi.name,
    signLord: rashi.lord,
    nakshatraIndex,
    nakshatraName: nakMeta.name,
    pada,
    starLord,
    subLord,
    subSubLord,
  };
}

function findKpHouse(lon: number, cusps: number[]): number {
  const norm = normalizeDeg(lon);
  for (let i = 0; i < 12; i++) {
    const start = normalizeDeg(cusps[i]);
    const end = normalizeDeg(cusps[(i + 1) % 12]);
    if (start < end) {
      if (norm >= start && norm < end) return i + 1;
    } else {
      if (norm >= start || norm < end) return i + 1;
    }
  }
  return 1;
}

const WEEKDAY_LORDS: PlanetKey[] = [
  'Moon',    // 1 = Monday (Luxon weekday 1..7)
  'Mars',    // 2 = Tuesday
  'Mercury', // 3 = Wednesday
  'Jupiter', // 4 = Thursday
  'Venus',   // 5 = Friday
  'Saturn',  // 6 = Saturday
  'Sun',     // 7 = Sunday
];

export function calculateKpSystem(params: {
  jdUt: number;
  latitude: number;
  longitude: number;
  timezone: string;
  nodeMode: NodeModeKey;
  restoreAyanamsa: AyanamsaKey;
}): KpSystemResult {
  const { jdUt, latitude, longitude, timezone, nodeMode, restoreAyanamsa } = params;
  const swe = getSweRaw();

  try {
    // Switch Swiss Ephemeris to Krishnamurti (KP) Ayanamsa for authentic KP cusps & sub-lords
    setAyanamsaMode('krishnamurti');
    const kpAya = swe.getAyanamsaExUt(jdUt, SE.FLG_SWIEPH).ayanamsa;

    const fallbackApplied = Math.abs(latitude) >= 66.5;
    const hCode = fallbackApplied ? 'O' : 'P';
    const houseSystemLabel = fallbackApplied
      ? 'Sripati (High-latitude fallback for Placidus)'
      : 'Placidus (KP Nirayana Bhava Cusps)';

    const sidFlag = SE.FLG_SWIEPH | SE.FLG_SIDEREAL;
    const housesRes = swe.housesEx(jdUt, sidFlag, latitude, longitude, hCode);
    const cuspLongitudes = housesRes.cusps.slice(0, 12).map((c) => normalizeDeg(c));

    const cusps: KpHouseCuspRow[] = cuspLongitudes.map((cuspLon, idx) => {
      const chain = computeKpSubLordChain(cuspLon);
      const degInSign = cuspLon - chain.signIndex * 30;
      return {
        houseNumber: idx + 1,
        cuspLongitude: cuspLon,
        degreeInSign: degInSign,
        dmsFormatted: formatDmsLocal(degInSign),
        ...chain,
      };
    });

    const bodySpecs: Array<{ key: PlanetKey; ipl: number }> = [
      { key: 'Sun', ipl: SE.SUN },
      { key: 'Moon', ipl: SE.MOON },
      { key: 'Mars', ipl: SE.MARS },
      { key: 'Mercury', ipl: SE.MERCURY },
      { key: 'Jupiter', ipl: SE.JUPITER },
      { key: 'Venus', ipl: SE.VENUS },
      { key: 'Saturn', ipl: SE.SATURN },
      { key: 'Rahu', ipl: nodeMode === 'true' ? SE.TRUE_NODE : SE.MEAN_NODE },
    ];

    const tempPlanets: Array<Omit<KpPlanetRow, 'signifiesHouses'>> = [];
    let rahuLon = 0;
    let rahuSpeed = -0.05;

    for (const spec of bodySpecs) {
      const res = swe.calcUt(jdUt, spec.ipl, SE.FLG_SWIEPH | SE.FLG_SPEED | SE.FLG_SIDEREAL);
      const lon = normalizeDeg(res.longitude);
      if (spec.key === 'Rahu') {
        rahuLon = lon;
        rahuSpeed = res.speedLong;
      }
      const chain = computeKpSubLordChain(lon);
      const degInSign = lon - chain.signIndex * 30;
      tempPlanets.push({
        planet: spec.key,
        kpLongitude: lon,
        degreeInSign: degInSign,
        dmsFormatted: formatDmsLocal(degInSign),
        isRetrograde: spec.key === 'Rahu' ? true : res.speedLong < 0,
        houseOccupied: findKpHouse(lon, cuspLongitudes),
        ...chain,
      });
    }

    const ketuLon = normalizeDeg(rahuLon + 180);
    const ketuChain = computeKpSubLordChain(ketuLon);
    const ketuDeg = ketuLon - ketuChain.signIndex * 30;
    tempPlanets.push({
      planet: 'Ketu',
      kpLongitude: ketuLon,
      degreeInSign: ketuDeg,
      dmsFormatted: formatDmsLocal(ketuDeg),
      isRetrograde: rahuSpeed <= 0 || true,
      houseOccupied: findKpHouse(ketuLon, cuspLongitudes),
      ...ketuChain,
    });

    // Build KP 4-Step House Significators (A -> B -> C -> D)
    const planetToHouses = new Map<PlanetKey, number[]>();
    for (const p of tempPlanets) planetToHouses.set(p.planet, []);

    const houseSignificators: KpHouseSignificatorRow[] = cusps.map((cusp) => {
      const hNum = cusp.houseNumber;
      const occupants = tempPlanets.filter((p) => p.houseOccupied === hNum).map((p) => p.planet);
      const occupantSet = new Set(occupants);

      // Level A: Planets whose Star Lord is an occupant of house hNum
      const levelA = tempPlanets.filter((p) => occupantSet.has(p.starLord)).map((p) => p.planet);
      // Level B: Occupants of house hNum
      const levelB = [...occupants];
      // Level C: Planets whose Star Lord is the cusp's Sign Lord
      const levelC = tempPlanets.filter((p) => p.starLord === cusp.signLord).map((p) => p.planet);
      // Level D: Cusp's Sign Lord
      const levelD: PlanetKey[] = [cusp.signLord];

      const allSignificators = Array.from(new Set([...levelA, ...levelB, ...levelC, ...levelD]));
      for (const sigP of allSignificators) {
        planetToHouses.get(sigP)?.push(hNum);
      }

      return {
        houseNumber: hNum,
        cuspLord: cusp.signLord,
        occupants,
        levelA,
        levelB,
        levelC,
        levelD,
        allSignificators,
      };
    });

    const planets: KpPlanetRow[] = tempPlanets.map((p) => ({
      ...p,
      signifiesHouses: (planetToHouses.get(p.planet) ?? []).sort((a, b) => a - b),
    }));

    // KP Ruling Planets at current moment for chart coordinates
    const nowDt = DateTime.now().setZone(timezone || 'Asia/Kolkata');
    const nowUtc = nowDt.toUTC();
    const jdNow = swe.julday(
      nowUtc.year,
      nowUtc.month,
      nowUtc.day,
      nowUtc.hour + nowUtc.minute / 60 + nowUtc.second / 3600,
      SE.GREG_CAL,
    );
    const nowMoonLon = normalizeDeg(swe.calcUt(jdNow, SE.MOON, SE.FLG_SWIEPH | SE.FLG_SIDEREAL).longitude);
    const nowLagnaLon = normalizeDeg(swe.housesEx(jdNow, sidFlag, latitude, longitude, hCode).ascendant);
    const nowMoonChain = computeKpSubLordChain(nowMoonLon);
    const nowLagnaChain = computeKpSubLordChain(nowLagnaLon);
    const dayLord = WEEKDAY_LORDS[(nowDt.weekday - 1) % 7] ?? 'Sun';

    const combined = Array.from(
      new Set<PlanetKey>([
        nowLagnaChain.signLord,
        nowLagnaChain.starLord,
        nowLagnaChain.subLord,
        nowMoonChain.signLord,
        nowMoonChain.starLord,
        nowMoonChain.subLord,
        dayLord,
      ]),
    );

    return {
      ayanamsaValue: kpAya,
      ayanamsaDms: formatDmsLocal(kpAya),
      houseSystemLabel,
      fallbackApplied,
      ascendantLongitude: normalizeDeg(housesRes.ascendant),
      planets,
      cusps,
      houseSignificators,
      rulingPlanets: {
        calculatedAtIso: nowUtc.toISO() ?? new Date().toISOString(),
        dayLord,
        moonSignLord: nowMoonChain.signLord,
        moonStarLord: nowMoonChain.starLord,
        moonSubLord: nowMoonChain.subLord,
        lagnaSignLord: nowLagnaChain.signLord,
        lagnaStarLord: nowLagnaChain.starLord,
        lagnaSubLord: nowLagnaChain.subLord,
        combined,
      },
    };
  } finally {
    // Always restore requested Ayanamsa mode
    setAyanamsaMode(restoreAyanamsa);
  }
}
