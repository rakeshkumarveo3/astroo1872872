import { createRequire } from 'module';
import path from 'path';

const require = createRequire(import.meta.url);

export interface SwephNative {
  version(): string;
  setEphePath(ephePath: string): void;
  setSidMode(sidMode: number, t0?: number, ayanT0?: number): void;
  julday(year: number, month: number, day: number, hour: number, gregflag?: number): number;
  revjul(jd: number, gregflag?: number): { year: number; month: number; day: number; hour: number };
  deltatEx(jd: number, epheFlag: number): { deltat: number; error: string };
  calcUt(tjdUt: number, ipl: number, iflag: number): {
    longitude: number;
    latitude: number;
    distance: number;
    speedLong: number;
    speedLat: number;
    speedDist: number;
    rflag: number;
    error: string;
  };
  getAyanamsaUt(tjdUt: number): number;
  getAyanamsaExUt(tjdUt: number, epheFlag: number): { ayanamsa: number; rflag: number; error: string };
  housesEx(tjdUt: number, iflag: number, geolat: number, geolon: number, hsys: string): {
    cusps: number[];
    ascendant: number;
    mc: number;
    armc: number;
    vertex: number;
    equasc: number;
    coasc1: number;
    coasc2: number;
    polasc: number;
    rflag: number;
  };
  housePos(armc: number, geolat: number, eps: number, hsys: string, lon: number, lat: number): {
    housePos: number;
    error: string;
  };
  riseTrans(
    tjdUt: number,
    ipl: number,
    epheFlag: number,
    rsmi: number,
    geolon: number,
    geolat: number,
    geoalt: number,
    atpress?: number,
    attemp?: number,
  ): { transitJd: number; rflag: number; error: string };
  phenoUt(tjdUt: number, ipl: number, iflag: number): {
    phaseAngle: number;
    phase: number;
    elongation: number;
    apparentDiameter: number;
    apparentMagnitude: number;
    rflag: number;
    error: string;
  };
  close(): void;
}

const addonPath = path.resolve(process.cwd(), 'native', 'sweph_addon.node');
const swe: SwephNative = require(addonPath);
const epheDir = path.resolve(process.cwd(), 'ephe');
swe.setEphePath(epheDir);

// Swiss Ephemeris constants from swephexp.h (v2.10.04)
export const SE = {
  SUN: 0,
  MOON: 1,
  MERCURY: 2,
  VENUS: 3,
  MARS: 4,
  JUPITER: 5,
  SATURN: 6,
  URANUS: 7,
  NEPTUNE: 8,
  PLUTO: 9,
  MEAN_NODE: 10,
  TRUE_NODE: 11,
  ECL_NUT: -1,

  GREG_CAL: 1,
  JUL_CAL: 0,

  FLG_JPLEPH: 1,
  FLG_SWIEPH: 2,
  FLG_MOSEPH: 4,
  FLG_SPEED: 256,
  FLG_TRUEPOS: 16,
  FLG_SIDEREAL: 64 * 1024,

  SIDM_FAGAN_BRADLEY: 0,
  SIDM_LAHIRI: 1,
  SIDM_DELUCE: 2,
  SIDM_RAMAN: 3,
  SIDM_USHASHASHI: 4,
  SIDM_KRISHNAMURTI: 5,
  SIDM_DJWHAL_KHUL: 6,
  SIDM_YUKTESHWAR: 7,
  SIDM_JN_BHASIN: 8,
  SIDM_TRUE_CITRA: 27,
  SIDM_TRUE_REVATI: 28,
  SIDM_TRUE_PUSHYA: 29,
  SIDM_TRUE_MULA: 35,

  CALC_RISE: 1,
  CALC_SET: 2,
  CALC_MTRANSIT: 4,
  CALC_ITRANSIT: 8,
  BIT_DISC_CENTER: 256,
  BIT_NO_REFRACTION: 512,
  BIT_HINDU_RISING: 256 | 512 | 8192, // Center of disc, no refraction (traditional Hindu Suryodaya)
} as const;

export type AyanamsaKey = 'lahiri' | 'raman' | 'krishnamurti' | 'fagan_bradley' | 'yukteshwar' | 'true_citra';
export type HouseSystemKey = 'whole_sign' | 'sripati' | 'placidus' | 'equal' | 'koch';
export type NodeModeKey = 'mean' | 'true';

export const AYANAMSA_MAP: Record<AyanamsaKey, { sidm: number; label: string; description: string }> = {
  lahiri: { sidm: SE.SIDM_LAHIRI, label: 'Lahiri (Chitrapaksha)', description: 'Official Indian Government Rashtriya Panchang standard (Spica at 180°).' },
  raman: { sidm: SE.SIDM_RAMAN, label: 'B.V. Raman', description: 'Traditional Raman ayanamsa used in South Indian & classic texts.' },
  krishnamurti: { sidm: SE.SIDM_KRISHNAMURTI, label: 'Krishnamurti (KP)', description: 'KP Paddhati ayanamsa used in Krishnamurti stellar astrology.' },
  fagan_bradley: { sidm: SE.SIDM_FAGAN_BRADLEY, label: 'Fagan-Bradley', description: 'Sidereal western standard calibrated to Aldebaran/Antares.' },
  yukteshwar: { sidm: SE.SIDM_YUKTESHWAR, label: 'Sri Yukteshwar', description: 'Swami Sri Yukteshwar tradition.' },
  true_citra: { sidm: SE.SIDM_TRUE_CITRA, label: 'True Citra', description: 'True dynamic Citrapaksha locked to Spica 180°.' },
};

export const HOUSE_SYSTEM_MAP: Record<HouseSystemKey, { code: string; label: string; description: string }> = {
  whole_sign: { code: 'W', label: 'Whole Sign (Rasi = Bhava)', description: 'Classical Vedic Parasari Whole Sign system where Ascendant Rasi is Bhava 1.' },
  sripati: { code: 'O', label: 'Sripati (Porphyry Bhava Chalit)', description: 'Traditional Indian Sripati Bhava system dividing quadrants equally between Lagna and MC.' },
  placidus: { code: 'P', label: 'Placidus (KP Cusps)', description: 'Time-proportional quadrant house cusps used in KP Astrology.' },
  equal: { code: 'E', label: 'Equal House (30° from Lagna)', description: 'Exact 30° equal divisions starting from the Ascendant degree.' },
  koch: { code: 'K', label: 'Koch', description: 'Birthplace oblique ascension quadrant house system.' },
};

export function getSwephVersion(): string {
  return swe.version();
}

export function normalizeDeg(deg: number): number {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

export function setAyanamsaMode(ayanamsa: AyanamsaKey): void {
  const cfg = AYANAMSA_MAP[ayanamsa] ?? AYANAMSA_MAP.lahiri;
  swe.setSidMode(cfg.sidm, 0, 0);
}

export function getSweRaw(): SwephNative {
  return swe;
}
