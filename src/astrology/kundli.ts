import crypto from 'crypto';
import { calculateAshtakvarga, AshtakvargaResult } from './ashtakvarga.ts';
import {
  AvakhadaChakraData,
  COMBUSTION_ORBS,
  computeAvakhadaChakra,
  DEBILITATION,
  EXALTATION,
  MOOLATRIKONA,
  NAKSHATRAS,
  NATURAL_FRIENDS,
  OWN_SIGNS,
  PlanetKey,
  RASHIS,
} from './constants.ts';
import {
  calculateVimshottariDasha,
  calculateYoginiDasha,
  DashaYearConvention,
  VimshottariResult,
  YoginiDashaResult,
} from './dasha.ts';
import { calculateDivisionalSign, DivisionalCode, DIVISIONAL_CHARTS_META } from './divisional.ts';
import { calculateKpSystem, KpSystemResult } from './kp.ts';
import { calculatePanchang, PanchangResult } from './panchang.ts';
import {
  AYANAMSA_MAP,
  AyanamsaKey,
  getSweRaw,
  getSwephVersion,
  HOUSE_SYSTEM_MAP,
  HouseSystemKey,
  NodeModeKey,
  normalizeDeg,
  SE,
  setAyanamsaMode,
} from './sweph.ts';
import { resolveBirthDateTime, TimeConversionResult } from './timezone.ts';
import { calculateSadeSatiReport, type SadeSatiReport } from './sadeSati.ts';
import { calculateVarshaphal, type VarshaphalReport } from './varshaphal.ts';
import { calculateLalKitabReport, type LalKitabReport } from './lalKitab.ts';

export interface KundliRequest {
  name: string;
  gender?: 'male' | 'female' | 'other' | 'unspecified';
  birthDate: string; // YYYY-MM-DD
  birthTime: string; // HH:mm or HH:mm:ss
  placeName: string;
  country?: string;
  state?: string;
  city?: string;
  latitude: number;
  longitude: number;
  timezone: string;
  timeUncertain?: boolean;
  coordinatesApproximate?: boolean;
  ayanamsa?: AyanamsaKey;
  houseSystem?: HouseSystemKey;
  nodeMode?: NodeModeKey;
  dashaConvention?: DashaYearConvention;
  varshaphalYear?: number;
}

export interface PlanetPosition {
  planet: PlanetKey;
  tropicalLongitude: number;
  siderealLongitude: number;
  latitude: number;
  speedLong: number;
  isRetrograde: boolean;
  isCombust: boolean;
  signIndex: number;
  signName: string;
  signEnglish: string;
  signLord: PlanetKey;
  degreeInSign: number;
  dmsFormatted: string;
  nakshatraIndex: number;
  nakshatraName: string;
  nakshatraLord: PlanetKey;
  pada: number;
  house: number;
  bhavaHouse: number;
  dignity: 'Exalted' | 'Moolatrikona' | 'Own Sign' | 'Great Friend' | 'Friend' | 'Neutral' | 'Enemy' | 'Great Enemy' | 'Debilitated';
  aspectsHouses: number[];
}

export interface HouseCusp {
  houseNumber: number;
  cuspLongitude: number;
  signIndex: number;
  signName: string;
  signEnglish: string;
  degreeInSign: number;
  dmsFormatted: string;
  lord: PlanetKey;
  planetsInHouse: PlanetKey[];
}

export interface ShadbalaEntry {
  planet: Exclude<PlanetKey, 'Rahu' | 'Ketu'>;
  sthanaBala: number;
  digBala: number;
  kaalaBala: number;
  cheshtaBala: number;
  naisargikaBala: number;
  drigBala: number;
  totalShashtiamsa: number;
  totalRupas: number;
  requiredRupas: number;
  meetsThreshold: boolean;
}

export interface YogaOrDoshaItem {
  name: string;
  category: 'Yoga' | 'Dosha';
  present: boolean;
  severityOrStrength: string;
  conditionsTriggered: string[];
  traditionNote: string;
}

export interface TransitEntry {
  planet: PlanetKey;
  currentSignIndex: number;
  currentSignName: string;
  currentNakshatra: string;
  degreeInSign: number;
  isRetrograde: boolean;
  houseFromNatalMoon: number;
  houseFromLagna: number;
}

export interface KundliReportData {
  cacheKey: string;
  ephemerisVersion: string;
  generatedAtIso: string;
  input: KundliRequest;
  warnings: string[];
  timeInfo: TimeConversionResult;
  ayanamsa: { key: AyanamsaKey; label: string; valueDegrees: number; dmsFormatted: string };
  houseSystem: { key: HouseSystemKey; label: string; fallbackApplied: boolean };
  nodeMode: NodeModeKey;
  ascendant: {
    tropicalLongitude: number;
    siderealLongitude: number;
    signIndex: number;
    signName: string;
    signEnglish: string;
    signLord: PlanetKey;
    degreeInSign: number;
    dmsFormatted: string;
    nakshatraName: string;
    nakshatraLord: PlanetKey;
    pada: number;
  };
  mcLongitude: number;
  armc: number;
  planets: PlanetPosition[];
  houses: HouseCusp[];
  divisionalCharts: Record<DivisionalCode, {
    meta: (typeof DIVISIONAL_CHARTS_META)[number];
    ascendantSignIndex: number;
    ascendantSignName: string;
    placements: Record<PlanetKey, { signIndex: number; signName: string; houseFromDivLagna: number }>;
  }>;
  dasha: VimshottariResult;
  yoginiDasha: YoginiDashaResult;
  avakhada: AvakhadaChakraData;
  kp: KpSystemResult;
  ashtakvarga: AshtakvargaResult;
  birthPanchang: PanchangResult;
  shadbala: ShadbalaEntry[];
  yogas: YogaOrDoshaItem[];
  doshas: YogaOrDoshaItem[];
  jaimini: {
    atmakaraka: PlanetKey;
    amatyakaraka: PlanetKey;
    darakaraka: PlanetKey;
    karakamshaSign: string;
    ishtaDevataSign: string;
    traditionNote: string;
  };
  transits: {
    calculatedAtIso: string;
    planets: TransitEntry[];
    sadeSatiStatus: string;
    dhaiyaStatus: string;
  };
  sadeSatiReport: SadeSatiReport;
  varshaphal: VarshaphalReport;
  lalKitab: LalKitabReport;
}

const kundliCache = new Map<string, KundliReportData>();

export function formatDms(degInSign: number): string {
  const totalSec = Math.round(degInSign * 3600);
  const d = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(d).padStart(2, '0')}°${String(m).padStart(2, '0')}'${String(s).padStart(2, '0')}"`;
}

function getGrahaAspects(planet: PlanetKey, house: number): number[] {
  const addH = (offset: number) => ((house - 1 + offset) % 12) + 1;
  const base = [addH(6)]; // 7th aspect for all
  if (planet === 'Mars') base.push(addH(3), addH(7)); // 4th, 8th
  if (planet === 'Jupiter' || planet === 'Rahu' || planet === 'Ketu') base.push(addH(4), addH(8)); // 5th, 9th
  if (planet === 'Saturn') base.push(addH(2), addH(9)); // 3rd, 10th
  return Array.from(new Set(base)).sort((a, b) => a - b);
}

function computeDignity(
  planet: PlanetKey,
  signIndex: number,
  degInSign: number,
  allSignIndices: Record<PlanetKey, number>,
): PlanetPosition['dignity'] {
  if (EXALTATION[planet].sign === signIndex) return 'Exalted';
  if (DEBILITATION[planet].sign === signIndex) return 'Debilitated';
  const mt = MOOLATRIKONA[planet];
  if (mt && mt.sign === signIndex && degInSign >= mt.startDeg && degInSign <= mt.endDeg) {
    return 'Moolatrikona';
  }
  if (OWN_SIGNS[planet].includes(signIndex)) return 'Own Sign';

  const signLord = RASHIS[signIndex].lord;
  if (signLord === planet) return 'Own Sign';

  const nat = NATURAL_FRIENDS[planet];
  const natScore = nat.friends.includes(signLord) ? 1 : nat.enemies.includes(signLord) ? -1 : 0;

  // Tatkalika Maitri (planets in 2,3,4,10,11,12 from planet are temporary friends)
  const lordSign = allSignIndices[signLord];
  const dist = ((lordSign - signIndex + 12) % 12) + 1;
  const tempScore = [2, 3, 4, 10, 11, 12].includes(dist) ? 1 : -1;

  const total = natScore + tempScore;
  if (total === 2) return 'Great Friend';
  if (total === 1) return 'Friend';
  if (total === 0) return 'Neutral';
  if (total === -1) return 'Enemy';
  return 'Great Enemy';
}

function getHouseFromCusps(lon: number, cusps: number[]): number {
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

export function buildKundliCacheKey(req: KundliRequest, epheVer: string): string {
  const payload = JSON.stringify({
    d: req.birthDate,
    t: req.birthTime,
    lat: Number(req.latitude.toFixed(5)),
    lon: Number(req.longitude.toFixed(5)),
    tz: req.timezone,
    ay: req.ayanamsa ?? 'lahiri',
    hs: req.houseSystem ?? 'whole_sign',
    nm: req.nodeMode ?? 'mean',
    dc: req.dashaConvention ?? 'gregorian_365_2425',
    vy: req.varshaphalYear ?? new Date().getUTCFullYear(),
    v: epheVer,
  });
  return crypto.createHash('sha256').update(payload).digest('hex').slice(0, 24);
}

export function calculateKundli(rawReq: KundliRequest): KundliReportData {
  const ayanamsaKey: AyanamsaKey = rawReq.ayanamsa ?? 'lahiri';
  let houseKey: HouseSystemKey = rawReq.houseSystem ?? 'whole_sign';
  const nodeMode: NodeModeKey = rawReq.nodeMode ?? 'mean';
  const dashaConv: DashaYearConvention = rawReq.dashaConvention ?? 'gregorian_365_2425';

  const epheVer = getSwephVersion();
  const cacheKey = buildKundliCacheKey(rawReq, epheVer);
  const cached = kundliCache.get(cacheKey);
  if (cached) return cached;

  const warnings: string[] = [];
  if (rawReq.timeUncertain) {
    warnings.push('Birth time marked uncertain: Ascendant (Lagna), Bhava cusps, and higher divisional charts (D9–D60) are sensitive to minute-level changes.');
  }
  if (rawReq.coordinatesApproximate) {
    warnings.push('Birth coordinates are approximate: exact birthplace latitude/longitude improves Lagna and Sunrise precision.');
  }

  const timeInfo = resolveBirthDateTime(rawReq.birthDate, rawReq.birthTime, rawReq.timezone);
  if (timeInfo.warning) warnings.push(timeInfo.warning);

  const swe = getSweRaw();
  setAyanamsaMode(ayanamsaKey);

  const jdUt = timeInfo.julianDayUt;
  const ayaEx = swe.getAyanamsaExUt(jdUt, SE.FLG_SWIEPH);
  const ayanamsaVal = ayaEx.ayanamsa;

  // High-latitude fallback check for quadrant house systems (Placidus / Koch)
  let fallbackApplied = false;
  if (Math.abs(rawReq.latitude) >= 66.5 && (houseKey === 'placidus' || houseKey === 'koch')) {
    warnings.push(`High-latitude location (${rawReq.latitude.toFixed(2)}°): ${HOUSE_SYSTEM_MAP[houseKey].label} is undefined near polar circles. Falling back to Sripati (Porphyry) house cusps.`);
    houseKey = 'sripati';
    fallbackApplied = true;
  }

  const hCode = HOUSE_SYSTEM_MAP[houseKey].code;
  const houseSidFlag = SE.FLG_SWIEPH | SE.FLG_SIDEREAL;
  const housesRes = swe.housesEx(jdUt, houseSidFlag, rawReq.latitude, rawReq.longitude, hCode);
  const tropHouses = swe.housesEx(jdUt, SE.FLG_SWIEPH, rawReq.latitude, rawReq.longitude, hCode);

  const ascSid = normalizeDeg(housesRes.ascendant);
  const ascSignIdx = Math.floor(ascSid / 30) % 12;
  const ascDegInSign = ascSid - ascSignIdx * 30;
  const nakSpan = 360 / 27;
  const ascNakIdx = Math.min(26, Math.floor(ascSid / nakSpan));
  const ascPada = Math.min(4, Math.floor((ascSid - ascNakIdx * nakSpan) / (nakSpan / 4)) + 1);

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

  const rawBodies: Record<string, { tropLon: number; sidLon: number; lat: number; speed: number }> = {};
  const signMap = {} as Record<PlanetKey, number>;

  for (const b of bodySpecs) {
    const trop = swe.calcUt(jdUt, b.ipl, SE.FLG_SWIEPH | SE.FLG_SPEED);
    const sid = swe.calcUt(jdUt, b.ipl, SE.FLG_SWIEPH | SE.FLG_SPEED | SE.FLG_SIDEREAL);
    const sidLon = normalizeDeg(sid.longitude);
    rawBodies[b.key] = {
      tropLon: normalizeDeg(trop.longitude),
      sidLon,
      lat: sid.latitude,
      speed: sid.speedLong,
    };
    signMap[b.key] = Math.floor(sidLon / 30) % 12;
  }

  // Ketu is exact 180° opposite Rahu
  const rahuData = rawBodies['Rahu'];
  const ketuSid = normalizeDeg(rahuData.sidLon + 180);
  rawBodies['Ketu'] = {
    tropLon: normalizeDeg(rahuData.tropLon + 180),
    sidLon: ketuSid,
    lat: -rahuData.lat,
    speed: rahuData.speed,
  };
  signMap['Ketu'] = Math.floor(ketuSid / 30) % 12;

  const sunSidLon = rawBodies['Sun'].sidLon;

  // Build Sripati Bhava cusps independently for Bhava placement comparison
  const sripatiRes = swe.housesEx(jdUt, houseSidFlag, rawReq.latitude, rawReq.longitude, 'O');

  const planets: PlanetPosition[] = (['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'] as PlanetKey[]).map((key) => {
    const rb = rawBodies[key];
    const signIndex = Math.floor(rb.sidLon / 30) % 12;
    const degInSign = rb.sidLon - signIndex * 30;
    const nakIdx = Math.min(26, Math.floor(rb.sidLon / nakSpan));
    const pada = Math.min(4, Math.floor((rb.sidLon - nakIdx * nakSpan) / (nakSpan / 4)) + 1);
    const isRetro = key === 'Rahu' || key === 'Ketu' ? true : rb.speed < 0;

    let isCombust = false;
    const orbCfg = COMBUSTION_ORBS[key];
    if (orbCfg) {
      const angDiff = Math.abs(rb.sidLon - sunSidLon);
      const sep = angDiff > 180 ? 360 - angDiff : angDiff;
      const orb = isRetro && orbCfg.retro ? orbCfg.retro : orbCfg.direct;
      isCombust = sep <= orb;
    }

    // Whole Sign house vs selected cusp house
    const wholeSignHouse = ((signIndex - ascSignIdx + 12) % 12) + 1;
    const selectedHouse = houseKey === 'whole_sign' ? wholeSignHouse : getHouseFromCusps(rb.sidLon, housesRes.cusps);
    const bhavaHouse = getHouseFromCusps(rb.sidLon, sripatiRes.cusps);

    return {
      planet: key,
      tropicalLongitude: rb.tropLon,
      siderealLongitude: rb.sidLon,
      latitude: rb.lat,
      speedLong: rb.speed,
      isRetrograde: isRetro,
      isCombust,
      signIndex,
      signName: RASHIS[signIndex].name,
      signEnglish: RASHIS[signIndex].english,
      signLord: RASHIS[signIndex].lord,
      degreeInSign: degInSign,
      dmsFormatted: formatDms(degInSign),
      nakshatraIndex: nakIdx,
      nakshatraName: NAKSHATRAS[nakIdx].name,
      nakshatraLord: NAKSHATRAS[nakIdx].lord,
      pada,
      house: selectedHouse,
      bhavaHouse,
      dignity: computeDignity(key, signIndex, degInSign, signMap),
      aspectsHouses: getGrahaAspects(key, selectedHouse),
    };
  });

  const houses: HouseCusp[] = Array.from({ length: 12 }, (_, idx) => {
    const hNum = idx + 1;
    const cuspLon =
      houseKey === 'whole_sign'
        ? normalizeDeg((ascSignIdx + idx) * 30)
        : normalizeDeg(housesRes.cusps[idx]);
    const signIndex = Math.floor(cuspLon / 30) % 12;
    const degInSign = cuspLon - signIndex * 30;
    return {
      houseNumber: hNum,
      cuspLongitude: cuspLon,
      signIndex,
      signName: RASHIS[signIndex].name,
      signEnglish: RASHIS[signIndex].english,
      degreeInSign: degInSign,
      dmsFormatted: formatDms(degInSign),
      lord: RASHIS[signIndex].lord,
      planetsInHouse: planets.filter((p) => p.house === hNum).map((p) => p.planet),
    };
  });

  // Compute all 20 Divisional Charts
  const divisionalCharts = {} as KundliReportData['divisionalCharts'];
  for (const meta of DIVISIONAL_CHARTS_META) {
    const ascDiv = calculateDivisionalSign(ascSid, meta.code);
    const placements = {} as Record<PlanetKey, { signIndex: number; signName: string; houseFromDivLagna: number }>;
    for (const p of planets) {
      const pDiv = calculateDivisionalSign(p.siderealLongitude, meta.code);
      placements[p.planet] = {
        signIndex: pDiv.signIndex,
        signName: pDiv.signName,
        houseFromDivLagna: ((pDiv.signIndex - ascDiv.signIndex + 12) % 12) + 1,
      };
    }
    divisionalCharts[meta.code] = {
      meta,
      ascendantSignIndex: ascDiv.signIndex,
      ascendantSignName: ascDiv.signName,
      placements,
    };
  }

  const moonPlanet = planets.find((p) => p.planet === 'Moon')!;
  const dasha = calculateVimshottariDasha(moonPlanet.siderealLongitude, timeInfo.utcIso, dashaConv);
  const yoginiDasha = calculateYoginiDasha(moonPlanet.siderealLongitude, timeInfo.utcIso, dashaConv);
  const avakhada = computeAvakhadaChakra(
    moonPlanet.signIndex,
    moonPlanet.degreeInSign,
    moonPlanet.nakshatraIndex,
    moonPlanet.pada,
  );
  const ashtakvarga = calculateAshtakvarga(
    {
      Sun: signMap.Sun,
      Moon: signMap.Moon,
      Mars: signMap.Mars,
      Mercury: signMap.Mercury,
      Jupiter: signMap.Jupiter,
      Venus: signMap.Venus,
      Saturn: signMap.Saturn,
    },
    ascSignIdx,
  );
  const kp = calculateKpSystem({
    jdUt,
    latitude: rawReq.latitude,
    longitude: rawReq.longitude,
    timezone: rawReq.timezone,
    nodeMode,
    restoreAyanamsa: ayanamsaKey,
  });
  const birthPanchang = calculatePanchang({
    date: rawReq.birthDate,
    time: rawReq.birthTime,
    latitude: rawReq.latitude,
    longitude: rawReq.longitude,
    timezone: rawReq.timezone,
    placeLabel: rawReq.placeName,
    ayanamsa: ayanamsaKey,
  });

  // Shadbala (7 classical planets)
  const shadbala = calculateShadbala(planets, houses, sunSidLon, moonPlanet.siderealLongitude, timeInfo);

  // Yogas & Doshas
  const { yogas, doshas } = evaluateYogasAndDoshas(planets, houses, ascSignIdx, moonPlanet);

  // Jaimini Charakarakas (7-planet scheme excluding Rahu/Ketu)
  const sevenPlanets = planets
    .filter((p) => p.planet !== 'Rahu' && p.planet !== 'Ketu')
    .sort((a, b) => b.degreeInSign - a.degreeInSign);
  const ak = sevenPlanets[0];
  const amk = sevenPlanets[1];
  const dk = sevenPlanets[sevenPlanets.length - 1];
  const akNavamsaSignIdx = divisionalCharts.D9.placements[ak.planet].signIndex;
  const ishtaSignIdx = (akNavamsaSignIdx + 11) % 12; // 12th from Karakamsha

  // Current Gochar / Transits via local Swiss Ephemeris
  const nowUtc = new Date();
  const nowHour =
    nowUtc.getUTCHours() + nowUtc.getUTCMinutes() / 60 + nowUtc.getUTCSeconds() / 3600;
  const jdNow = swe.julday(
    nowUtc.getUTCFullYear(),
    nowUtc.getUTCMonth() + 1,
    nowUtc.getUTCDate(),
    nowHour,
    SE.GREG_CAL,
  );
  setAyanamsaMode(ayanamsaKey);

  const transitEntries: TransitEntry[] = [];
  for (const b of bodySpecs) {
    const sid = swe.calcUt(jdNow, b.ipl, SE.FLG_SWIEPH | SE.FLG_SPEED | SE.FLG_SIDEREAL);
    const lon = normalizeDeg(sid.longitude);
    const sIdx = Math.floor(lon / 30) % 12;
    const nIdx = Math.min(26, Math.floor(lon / nakSpan));
    transitEntries.push({
      planet: b.key,
      currentSignIndex: sIdx,
      currentSignName: RASHIS[sIdx].name,
      currentNakshatra: NAKSHATRAS[nIdx].name,
      degreeInSign: lon - sIdx * 30,
      isRetrograde: b.key === 'Rahu' ? true : sid.speedLong < 0,
      houseFromNatalMoon: ((sIdx - moonPlanet.signIndex + 12) % 12) + 1,
      houseFromLagna: ((sIdx - ascSignIdx + 12) % 12) + 1,
    });
  }
  const rahuT = transitEntries.find((t) => t.planet === 'Rahu')!;
  const ketuSignIdx = (rahuT.currentSignIndex + 6) % 12;
  transitEntries.push({
    planet: 'Ketu',
    currentSignIndex: ketuSignIdx,
    currentSignName: RASHIS[ketuSignIdx].name,
    currentNakshatra: NAKSHATRAS[Math.min(26, Math.floor(((ketuSignIdx * 30 + (30 - rahuT.degreeInSign)) % 360) / nakSpan))].name,
    degreeInSign: rahuT.degreeInSign,
    isRetrograde: true,
    houseFromNatalMoon: ((ketuSignIdx - moonPlanet.signIndex + 12) % 12) + 1,
    houseFromLagna: ((ketuSignIdx - ascSignIdx + 12) % 12) + 1,
  });

  const saturnT = transitEntries.find((t) => t.planet === 'Saturn')!;
  let sadeSatiStatus = 'Not currently in Sade Sati';
  if (saturnT.houseFromNatalMoon === 12) sadeSatiStatus = 'Active — 1st Phase (Rising / 12th from Moon)';
  else if (saturnT.houseFromNatalMoon === 1) sadeSatiStatus = 'Active — 2nd Peak Phase (Saturn over natal Moon)';
  else if (saturnT.houseFromNatalMoon === 2) sadeSatiStatus = 'Active — 3rd Setting Phase (2nd from Moon)';

  let dhaiyaStatus = 'Not in Saturn Dhaiya';
  if (saturnT.houseFromNatalMoon === 4) dhaiyaStatus = 'Active — Kantaka Shani (4th from Moon)';
  else if (saturnT.houseFromNatalMoon === 8) dhaiyaStatus = 'Active — Ashtama Shani (8th from Moon)';

  const saturnBavRow = ashtakvarga.bhinnaAshtakvarga.find((r) => r.planet === 'Saturn');
  const saturnBindusInMoon = saturnBavRow?.bindusBySign[moonPlanet.signIndex] ?? 4;
  const birthYear = Number(rawReq.birthDate.slice(0, 4)) || 1995;
  const targetVarshaphalYear = rawReq.varshaphalYear ?? new Date().getUTCFullYear();
  const sunPlanet = planets.find((p) => p.planet === 'Sun')!;

  const sadeSatiReport = calculateSadeSatiReport({
    birthJdUt: jdUt,
    birthYear,
    natalMoonSignIndex: moonPlanet.signIndex,
    natalMoonNakshatraIndex: moonPlanet.nakshatraIndex,
    ascendantSignIndex: ascSignIdx,
    saturnAshtakvargaBindus: saturnBindusInMoon,
    ayanamsa: ayanamsaKey,
  });

  const varshaphal = calculateVarshaphal({
    birthYear,
    birthJdUt: jdUt,
    natalAscSignIndex: ascSignIdx,
    natalSunSiderealLon: sunPlanet.siderealLongitude,
    latitude: rawReq.latitude,
    longitude: rawReq.longitude,
    timezone: timeInfo.timezone,
    placeName: rawReq.placeName,
    targetYear: targetVarshaphalYear,
    ayanamsa: ayanamsaKey,
  });

  const lalKitab = calculateLalKitabReport(planets);

  const report: KundliReportData = {
    cacheKey,
    ephemerisVersion: epheVer,
    generatedAtIso: new Date().toISOString(),
    input: { ...rawReq, ayanamsa: ayanamsaKey, houseSystem: houseKey, nodeMode, dashaConvention: dashaConv },
    warnings,
    timeInfo,
    ayanamsa: {
      key: ayanamsaKey,
      label: AYANAMSA_MAP[ayanamsaKey].label,
      valueDegrees: ayanamsaVal,
      dmsFormatted: formatDms(ayanamsaVal),
    },
    houseSystem: {
      key: houseKey,
      label: HOUSE_SYSTEM_MAP[houseKey].label,
      fallbackApplied,
    },
    nodeMode,
    ascendant: {
      tropicalLongitude: normalizeDeg(tropHouses.ascendant),
      siderealLongitude: ascSid,
      signIndex: ascSignIdx,
      signName: RASHIS[ascSignIdx].name,
      signEnglish: RASHIS[ascSignIdx].english,
      signLord: RASHIS[ascSignIdx].lord,
      degreeInSign: ascDegInSign,
      dmsFormatted: formatDms(ascDegInSign),
      nakshatraName: NAKSHATRAS[ascNakIdx].name,
      nakshatraLord: NAKSHATRAS[ascNakIdx].lord,
      pada: ascPada,
    },
    mcLongitude: normalizeDeg(housesRes.mc),
    armc: housesRes.armc,
    planets,
    houses,
    divisionalCharts,
    dasha,
    yoginiDasha,
    avakhada,
    kp,
    ashtakvarga,
    birthPanchang,
    shadbala,
    yogas,
    doshas,
    jaimini: {
      atmakaraka: ak.planet,
      amatyakaraka: amk.planet,
      darakaraka: dk.planet,
      karakamshaSign: RASHIS[akNavamsaSignIdx].name,
      ishtaDevataSign: RASHIS[ishtaSignIdx].name,
      traditionNote: '7-Charakaraka scheme (excluding Rahu/Ketu) with Ishta Devata signified by planets occupying or aspecting the 12th from Karakamsha in D9.',
    },
    transits: {
      calculatedAtIso: nowUtc.toISOString(),
      planets: transitEntries,
      sadeSatiStatus,
      dhaiyaStatus,
    },
    sadeSatiReport,
    varshaphal,
    lalKitab,
  };

  kundliCache.set(cacheKey, report);
  return report;
}

function calculateShadbala(
  planets: PlanetPosition[],
  houses: HouseCusp[],
  sunLon: number,
  moonLon: number,
  timeInfo: TimeConversionResult,
): ShadbalaEntry[] {
  const naisargika: Record<Exclude<PlanetKey, 'Rahu' | 'Ketu'>, number> = {
    Sun: 60.0,
    Moon: 51.43,
    Venus: 42.86,
    Jupiter: 34.29,
    Mercury: 25.71,
    Mars: 17.14,
    Saturn: 8.57,
  };
  const requiredRupas: Record<Exclude<PlanetKey, 'Rahu' | 'Ketu'>, number> = {
    Sun: 6.5,
    Moon: 6.0,
    Mars: 5.0,
    Mercury: 7.0,
    Jupiter: 6.5,
    Venus: 5.5,
    Saturn: 5.0,
  };

  const seven: Array<Exclude<PlanetKey, 'Rahu' | 'Ketu'>> = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const lagnaLon = houses[0].cuspLongitude;
  const mcLon = houses[9].cuspLongitude;
  const descLon = houses[6].cuspLongitude;
  const icLon = houses[3].cuspLongitude;

  const angDist = (a: number, b: number) => {
    const d = Math.abs(normalizeDeg(a) - normalizeDeg(b));
    return d > 180 ? 360 - d : d;
  };

  return seven.map((key) => {
    const p = planets.find((x) => x.planet === key)!;
    // 1. Uchcha Bala (0..60) + Kendradi Bala + Ojayugma
    const debilLon = DEBILITATION[key].exactDeg;
    const uchcha = (angDist(p.siderealLongitude, debilLon) / 180) * 60;
    const kendradi = [1, 4, 7, 10].includes(p.house) ? 60 : [2, 5, 8, 11].includes(p.house) ? 30 : 15;
    const dignityBonus =
      p.dignity === 'Exalted' ? 45 : p.dignity === 'Moolatrikona' ? 40 : p.dignity === 'Own Sign' ? 30 : p.dignity === 'Friend' || p.dignity === 'Great Friend' ? 20 : 10;
    const sthanaBala = Number((uchcha + kendradi * 0.5 + dignityBonus * 1.5).toFixed(2));

    // 2. Dig Bala (max 60 at best directional cusp)
    const zeroPoint =
      key === 'Sun' || key === 'Mars' ? icLon :
      key === 'Moon' || key === 'Venus' ? mcLon :
      key === 'Jupiter' || key === 'Mercury' ? descLon :
      lagnaLon;
    const digBala = Number(((angDist(p.siderealLongitude, zeroPoint) / 180) * 60).toFixed(2));

    // 3. Kaala Bala (Paksha + Diurnal/Nocturnal approximation)
    const moonSunSep = angDist(moonLon, sunLon);
    const pakshaBase = (moonSunSep / 180) * 60;
    const paksha = ['Moon', 'Jupiter', 'Venus', 'Mercury'].includes(key) ? pakshaBase : 60 - pakshaBase;
    const localHour = Number(timeInfo.localIso.slice(11, 13)) || 12;
    const isDay = localHour >= 6 && localHour < 18;
    const natonnata = key === 'Mercury' ? 60 : (isDay && ['Sun', 'Jupiter', 'Venus'].includes(key)) || (!isDay && ['Moon', 'Mars', 'Saturn'].includes(key)) ? 60 : 15;
    const kaalaBala = Number((paksha + natonnata + 30).toFixed(2));

    // 4. Cheshta Bala
    let cheshtaBala = 30;
    if (key === 'Sun') cheshtaBala = Number(((Math.abs(sunLon) % 180) / 180 * 40 + 15).toFixed(2));
    else if (key === 'Moon') cheshtaBala = Number(pakshaBase.toFixed(2));
    else cheshtaBala = p.isRetrograde ? 60 : Number((Math.min(45, Math.abs(p.speedLong) * 30 + 15)).toFixed(2));

    // 5. Naisargika Bala
    const nais = naisargika[key];

    // 6. Drig Bala (net benefic vs malefic aspectual contribution)
    let drig = 0;
    for (const other of planets) {
      if (other.planet === key || other.planet === 'Rahu' || other.planet === 'Ketu') continue;
      if (other.aspectsHouses.includes(p.house)) {
        const isBenefic = ['Jupiter', 'Venus', 'Moon', 'Mercury'].includes(other.planet);
        drig += isBenefic ? 15 : -10;
      }
    }
    const drigBala = Number(drig.toFixed(2));

    const totalShashtiamsa = Number((sthanaBala + digBala + kaalaBala + cheshtaBala + nais + drigBala).toFixed(2));
    const totalRupas = Number((totalShashtiamsa / 60).toFixed(2));

    return {
      planet: key,
      sthanaBala,
      digBala,
      kaalaBala,
      cheshtaBala,
      naisargikaBala: nais,
      drigBala,
      totalShashtiamsa,
      totalRupas,
      requiredRupas: requiredRupas[key],
      meetsThreshold: totalRupas >= requiredRupas[key],
    };
  });
}

function evaluateYogasAndDoshas(
  planets: PlanetPosition[],
  houses: HouseCusp[],
  ascSignIdx: number,
  moon: PlanetPosition,
): { yogas: YogaOrDoshaItem[]; doshas: YogaOrDoshaItem[] } {
  const byKey = Object.fromEntries(planets.map((p) => [p.planet, p])) as Record<PlanetKey, PlanetPosition>;
  const yogas: YogaOrDoshaItem[] = [];
  const doshas: YogaOrDoshaItem[] = [];

  // 1. Gaja Kesari Yoga: Jupiter in Kendra (1,4,7,10) from Moon
  const jupFromMoon = ((byKey.Jupiter.signIndex - moon.signIndex + 12) % 12) + 1;
  const gajaPresent = [1, 4, 7, 10].includes(jupFromMoon);
  yogas.push({
    name: 'Gaja Kesari Yoga',
    category: 'Yoga',
    present: gajaPresent,
    severityOrStrength: gajaPresent ? (byKey.Jupiter.dignity === 'Exalted' || byKey.Jupiter.dignity === 'Own Sign' ? 'Strong' : 'Active') : 'Absent',
    conditionsTriggered: gajaPresent
      ? [`Jupiter in ${byKey.Jupiter.signName} is in Kendra (house ${jupFromMoon}) from Moon in ${moon.signName}.`]
      : [`Jupiter is in house ${jupFromMoon} from Moon (requires 1, 4, 7, or 10).`],
    traditionNote: 'Brihat Parashara Hora Shastra: Jupiter in angular relation to natal Moon bestows wisdom, reputation, and resilience.',
  });

  // 2. Budhaditya Yoga: Sun & Mercury in same sign
  const budhaSame = byKey.Sun.signIndex === byKey.Mercury.signIndex;
  yogas.push({
    name: 'Budhaditya Yoga',
    category: 'Yoga',
    present: budhaSame,
    severityOrStrength: budhaSame ? (byKey.Mercury.isCombust ? 'Mild (Mercury Combust)' : 'Strong') : 'Absent',
    conditionsTriggered: budhaSame
      ? [`Sun and Mercury occupy ${byKey.Sun.signName} (House ${byKey.Sun.house}).${byKey.Mercury.isCombust ? ' Mercury is within combustion orb of Sun.' : ''}`]
      : [`Sun in ${byKey.Sun.signName} and Mercury in ${byKey.Mercury.signName} are in separate signs.`],
    traditionNote: 'Conjunction of Sun and Mercury enhances analytical intellect and communication when Mercury is not deeply combust.',
  });

  // 3. Panch Mahapurusha Yogas (Mars, Mercury, Jupiter, Venus, Saturn in Own/Exalted sign in Kendra 1,4,7,10 from Lagna)
  const pmpSpecs: Array<{ planet: PlanetKey; title: string }> = [
    { planet: 'Mars', title: 'Ruchaka Mahapurusha Yoga' },
    { planet: 'Mercury', title: 'Bhadra Mahapurusha Yoga' },
    { planet: 'Jupiter', title: 'Hamsa Mahapurusha Yoga' },
    { planet: 'Venus', title: 'Malavya Mahapurusha Yoga' },
    { planet: 'Saturn', title: 'Sasa Mahapurusha Yoga' },
  ];
  const pmpTriggered: string[] = [];
  for (const spec of pmpSpecs) {
    const pl = byKey[spec.planet];
    const isKendra = [1, 4, 7, 10].includes(pl.house);
    const isStrongDignity = pl.dignity === 'Exalted' || pl.dignity === 'Own Sign' || pl.dignity === 'Moolatrikona';
    if (isKendra && isStrongDignity) {
      pmpTriggered.push(`${spec.title}: ${pl.planet} in ${pl.dignity} (${pl.signName}) in Kendra house ${pl.house}.`);
    }
  }
  yogas.push({
    name: 'Panch Mahapurusha Yoga',
    category: 'Yoga',
    present: pmpTriggered.length > 0,
    severityOrStrength: pmpTriggered.length > 0 ? `${pmpTriggered.length} Active` : 'Absent',
    conditionsTriggered: pmpTriggered.length > 0 ? pmpTriggered : ['None of Mars, Mercury, Jupiter, Venus, or Saturn occupy a Kendra in Own/Exalted sign.'],
    traditionNote: 'Classical BPHS Pancha Mahapurusha rule evaluated in D1 Lagna Kendras.',
  });

  // 4. Raj Yoga (Kendra lord + Trikona lord association)
  const kendraLords = new Set([1, 4, 7, 10].map((h) => houses[h - 1].lord));
  const trikonaLords = new Set([1, 5, 9].map((h) => houses[h - 1].lord));
  const rajTriggers: string[] = [];
  for (const kl of kendraLords) {
    for (const tl of trikonaLords) {
      if (kl === tl) continue;
      if (byKey[kl].signIndex === byKey[tl].signIndex) {
        rajTriggers.push(`Kendra lord ${kl} and Trikona lord ${tl} conjoin in ${byKey[kl].signName} (House ${byKey[kl].house}).`);
      }
    }
  }
  yogas.push({
    name: 'Kendra-Trikona Raj Yoga',
    category: 'Yoga',
    present: rajTriggers.length > 0,
    severityOrStrength: rajTriggers.length > 0 ? 'Active' : 'Absent',
    conditionsTriggered: rajTriggers.length > 0 ? rajTriggers : ['No direct sign conjunction between distinct Kendra and Trikona lords in D1.'],
    traditionNote: 'Parashari Raj Yoga requires functional Kendra and Trikona lords forming sambandha.',
  });

  // 5. Dhana Yoga (2nd, 5th, 9th, 11th lords conjoined)
  const wealthLords = [houses[1].lord, houses[4].lord, houses[8].lord, houses[10].lord];
  const dhanaTriggers: string[] = [];
  for (let i = 0; i < wealthLords.length; i++) {
    for (let j = i + 1; j < wealthLords.length; j++) {
      const a = wealthLords[i];
      const b = wealthLords[j];
      if (a !== b && byKey[a].signIndex === byKey[b].signIndex) {
        dhanaTriggers.push(`Wealth house lords ${a} and ${b} conjoin in ${byKey[a].signName}.`);
      }
    }
  }
  yogas.push({
    name: 'Dhana Yoga',
    category: 'Yoga',
    present: dhanaTriggers.length > 0,
    severityOrStrength: dhanaTriggers.length > 0 ? 'Active' : 'Absent',
    conditionsTriggered: dhanaTriggers.length > 0 ? dhanaTriggers : ['No direct conjunction among 2nd, 5th, 9th, and 11th lords.'],
    traditionNote: 'Conjunction of wealth (2, 11) and fortune (5, 9) lords supports financial accumulation.',
  });

  // 6. Neecha Bhanga Raja Yoga
  const nbTriggers: string[] = [];
  for (const pl of planets) {
    if (pl.dignity === 'Debilitated') {
      const signLord = RASHIS[pl.signIndex].lord;
      const exaltLord = RASHIS[EXALTATION[pl.planet].sign].lord;
      if ([1, 4, 7, 10].includes(byKey[signLord].house) || [1, 4, 7, 10].includes(byKey[exaltLord].house)) {
        nbTriggers.push(`${pl.planet} is debilitated in ${pl.signName}, cancelled by Kendra placement of lord (${signLord}) or exaltation dispositor (${exaltLord}).`);
      }
    }
  }
  yogas.push({
    name: 'Neecha Bhanga Raja Yoga',
    category: 'Yoga',
    present: nbTriggers.length > 0,
    severityOrStrength: nbTriggers.length > 0 ? 'Active' : 'Absent',
    conditionsTriggered: nbTriggers.length > 0 ? nbTriggers : ['No debilitated planet with classical Kendra cancellation found.'],
    traditionNote: 'Cancellation of planetary debilitation via dispositor or exaltation lord strength.',
  });

  // 7. Vipareeta Raja Yoga (6th, 8th, 12th lords placed in 6th, 8th, or 12th)
  const dusthanaHouses = [6, 8, 12];
  const vryTriggers: string[] = [];
  for (const h of dusthanaHouses) {
    const lord = houses[h - 1].lord;
    if (dusthanaHouses.includes(byKey[lord].house) && byKey[lord].house !== h) {
      vryTriggers.push(`Lord of house ${h} (${lord}) occupies house ${byKey[lord].house}.`);
    }
  }
  yogas.push({
    name: 'Vipareeta Raja Yoga',
    category: 'Yoga',
    present: vryTriggers.length > 0,
    severityOrStrength: vryTriggers.length > 0 ? 'Active' : 'Absent',
    conditionsTriggered: vryTriggers.length > 0 ? vryTriggers : ['Dusthana lords (6, 8, 12) do not occupy alternate Dusthana houses.'],
    traditionNote: 'Harsha, Sarala, and Vimala yogas arise when 6th/8th/12th lords occupy other Dusthanas.',
  });

  // DOSHAS
  // 1. Mangal Dosha (Mars in 1, 2, 4, 7, 8, 12 from Lagna or Moon)
  const marsFromLagna = byKey.Mars.house;
  const marsFromMoon = ((byKey.Mars.signIndex - moon.signIndex + 12) % 12) + 1;
  const manglikHouses = [1, 2, 4, 7, 8, 12];
  const fromLagnaMatch = manglikHouses.includes(marsFromLagna);
  const fromMoonMatch = manglikHouses.includes(marsFromMoon);
  const marsOwnOrExalted = ['Own Sign', 'Exalted', 'Moolatrikona'].includes(byKey.Mars.dignity);
  const mangalPresent = fromLagnaMatch || fromMoonMatch;
  const mangalTriggers: string[] = [];
  if (fromLagnaMatch) mangalTriggers.push(`Mars is in house ${marsFromLagna} (${byKey.Mars.signName}) from Lagna.`);
  if (fromMoonMatch) mangalTriggers.push(`Mars is in house ${marsFromMoon} from natal Moon (${moon.signName}).`);
  if (mangalPresent && marsOwnOrExalted) {
    mangalTriggers.push(`Exception note: Mars is in ${byKey.Mars.dignity}, which reduces harshness in classical texts.`);
  }
  if (!mangalPresent) {
    mangalTriggers.push(`Mars is in house ${marsFromLagna} from Lagna and house ${marsFromMoon} from Moon (outside 1,2,4,7,8,12).`);
  }
  doshas.push({
    name: 'Mangal (Kuja) Dosha',
    category: 'Dosha',
    present: mangalPresent,
    severityOrStrength: !mangalPresent ? 'Absent' : fromLagnaMatch && fromMoonMatch ? (marsOwnOrExalted ? 'Mild (Cancelled by Dignity)' : 'High (Both Lagna & Moon)') : 'Moderate',
    conditionsTriggered: mangalTriggers,
    traditionNote: 'Evaluated from both D1 Lagna and Moon Rasi across houses 1, 2, 4, 7, 8, 12 with dignity exception check.',
  });

  // 2. Kaal Sarp Dosha: All 7 planets strictly within one arc from Rahu->Ketu or Ketu->Rahu
  const rahuLon = byKey.Rahu.siderealLongitude;
  const ketuLon = byKey.Ketu.siderealLongitude;
  const sevenPlanets = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as PlanetKey[];
  const allInRahuToKetu = sevenPlanets.every((k) => {
    const rel = normalizeDeg(byKey[k].siderealLongitude - rahuLon);
    const arc = normalizeDeg(ketuLon - rahuLon);
    return rel > 0 && rel < arc;
  });
  const allInKetuToRahu = sevenPlanets.every((k) => {
    const rel = normalizeDeg(byKey[k].siderealLongitude - ketuLon);
    const arc = normalizeDeg(rahuLon - ketuLon);
    return rel > 0 && rel < arc;
  });
  const ksdPresent = allInRahuToKetu || allInKetuToRahu;
  const ksdTypes = ['Anant', 'Kulik', 'Vasuki', 'Shankhpal', 'Padma', 'Mahapadma', 'Takshak', 'Karkotak', 'Shankhachood', 'Ghatak', 'Vishdhar', 'Sheshnag'];
  const ksdName = ksdPresent ? `${ksdTypes[byKey.Rahu.house - 1]} Kaal Sarp` : 'Absent';
  doshas.push({
    name: 'Kaal Sarp Dosha',
    category: 'Dosha',
    present: ksdPresent,
    severityOrStrength: ksdPresent ? `Present (${ksdName})` : 'Absent',
    conditionsTriggered: ksdPresent
      ? [`All seven classical planets lie strictly on one side of the Rahu (${byKey.Rahu.house}H)–Ketu (${byKey.Ketu.house}H) nodal axis.`]
      : ['Planets are distributed across both halves of the Rahu–Ketu nodal axis.'],
    traditionNote: 'Strict full-hemisphere check: all seven planets between Rahu and Ketu longitudes without exception.',
  });

  // 3. Pitra Dosha: Sun afflicted in 9th/1st/5th or conjoined with Rahu/Ketu/Saturn
  const pitraTriggers: string[] = [];
  if (byKey.Sun.signIndex === byKey.Rahu.signIndex || byKey.Sun.signIndex === byKey.Ketu.signIndex) {
    pitraTriggers.push(`Sun conjoins ${byKey.Sun.signIndex === byKey.Rahu.signIndex ? 'Rahu' : 'Ketu'} in ${byKey.Sun.signName} (House ${byKey.Sun.house}).`);
  }
  if (byKey.Sun.signIndex === byKey.Saturn.signIndex) {
    pitraTriggers.push(`Sun conjoins Saturn in ${byKey.Sun.signName} (House ${byKey.Sun.house}).`);
  }
  if ([byKey.Rahu.house, byKey.Ketu.house, byKey.Saturn.house].includes(9)) {
    pitraTriggers.push(`Malefic influence in the 9th house (house of Pitris/ancestors).`);
  }
  const pitraPresent = pitraTriggers.length > 0 && (byKey.Sun.signIndex === byKey.Rahu.signIndex || byKey.Sun.signIndex === byKey.Saturn.signIndex || byKey.Rahu.house === 9);
  doshas.push({
    name: 'Pitra Dosha',
    category: 'Dosha',
    present: pitraPresent,
    severityOrStrength: pitraPresent ? 'Indicative' : 'Absent',
    conditionsTriggered: pitraTriggers.length > 0 ? pitraTriggers : ['Sun and 9th house show no primary nodal or Saturnine conjunction.'],
    traditionNote: 'Checked via solar affliction by Rahu/Saturn and 9th-house malefic occupancy.',
  });

  return { yogas, doshas };
}
