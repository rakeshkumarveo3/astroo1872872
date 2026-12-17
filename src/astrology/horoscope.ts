import { NAKSHATRAS, RASHIS } from './constants.ts';
import { getSweRaw, normalizeDeg, SE, setAyanamsaMode } from './sweph.ts';
import { NAKSHATRA_HI, PLANET_HI, RASHI_SHORT_HI } from '../i18n/astrologyHindi.ts';

export type HoroscopePeriodKey = 'daily' | 'tomorrow' | 'yesterday' | 'weekly' | 'monthly' | 'yearly';

export interface HoroscopeTransitSnapshot {
  planet: string;
  siderealLongitude: number;
  signIndex: number;
  signName: string;
  signEnglish: string;
  degreeInSign: number;
  nakshatra: string;
  isRetrograde: boolean;
  houseFromSign: number;
  isFavorableFromSign: boolean;
}

export interface HoroscopeLocalizedText {
  periodLabel: string;
  keyTransitSummary: string;
  luckyColor: string;
  luckyWindow: string;
  general: string;
  love: string;
  career: string;
  finance: string;
  family: string;
  education: string;
}

export interface HoroscopeForecastEntry {
  sign: string;
  englishName: string;
  period: HoroscopePeriodKey;
  periodLabel: string;
  dateWindow: string;
  keyTransitSummary: string;
  favorabilityScore: number;
  luckyColor: string;
  luckyWindow: string;
  mantra: string;
  general: string;
  love: string;
  career: string;
  finance: string;
  family: string;
  education: string;
  transits: HoroscopeTransitSnapshot[];
  hi?: HoroscopeLocalizedText;
}

const SIGN_META: Record<
  string,
  {
    rulingPlanet: string;
    element: string;
    luckyDay: string;
    luckyColor: string;
    mantra: string;
    tone: string;
  }
> = {
  Mesha: {
    rulingPlanet: 'Mars (Mangala)',
    element: 'Fire',
    luckyDay: 'Tuesday',
    luckyColor: 'Saffron & Coral Red',
    mantra: 'Om Kram Krim Kraum Sah Bhaumaya Namah',
    tone: 'bold initiative and swift clarity',
  },
  Vrishabha: {
    rulingPlanet: 'Venus (Shukra)',
    element: 'Earth',
    luckyDay: 'Friday',
    luckyColor: 'Ivory White & Emerald',
    mantra: 'Om Dram Drim Draum Sah Shukraya Namah',
    tone: 'steady persistence and tangible value',
  },
  Mithuna: {
    rulingPlanet: 'Mercury (Budha)',
    element: 'Air',
    luckyDay: 'Wednesday',
    luckyColor: 'Leaf Green & Saffron',
    mantra: 'Om Bram Brim Braum Sah Budhaya Namah',
    tone: 'clear communication and agile synthesis',
  },
  Karka: {
    rulingPlanet: 'Moon (Chandra)',
    element: 'Water',
    luckyDay: 'Monday',
    luckyColor: 'Pearl White & Silver',
    mantra: 'Om Shram Shrim Shraum Sah Chandramase Namah',
    tone: 'intuitive care and emotional steadiness',
  },
  Simha: {
    rulingPlanet: 'Sun (Surya)',
    element: 'Fire',
    luckyDay: 'Sunday',
    luckyColor: 'Gold & Deep Amber',
    mantra: 'Om Hram Hrim Hraum Sah Suryaya Namah',
    tone: 'dignified leadership and creative warmth',
  },
  Kanya: {
    rulingPlanet: 'Mercury (Budha)',
    element: 'Earth',
    luckyDay: 'Wednesday',
    luckyColor: 'Forest Green & Cream',
    mantra: 'Om Bram Brim Braum Sah Budhaya Namah',
    tone: 'methodical precision and practical care',
  },
  Tula: {
    rulingPlanet: 'Venus (Shukra)',
    element: 'Air',
    luckyDay: 'Friday',
    luckyColor: 'Cream, Rose & Sky Blue',
    mantra: 'Om Dram Drim Draum Sah Shukraya Namah',
    tone: 'graceful diplomacy and fair balance',
  },
  Vrishchika: {
    rulingPlanet: 'Mars (Mangala)',
    element: 'Water',
    luckyDay: 'Tuesday',
    luckyColor: 'Maroon & Vermilion',
    mantra: 'Om Kram Krim Kraum Sah Bhaumaya Namah',
    tone: 'focused depth and quiet transformation',
  },
  Dhanu: {
    rulingPlanet: 'Jupiter (Guru)',
    element: 'Fire',
    luckyDay: 'Thursday',
    luckyColor: 'Turmeric Yellow & Gold',
    mantra: 'Om Gram Grim Graum Sah Gurave Namah',
    tone: 'philosophical vision and ethical growth',
  },
  Makara: {
    rulingPlanet: 'Saturn (Shani)',
    element: 'Earth',
    luckyDay: 'Saturday',
    luckyColor: 'Indigo & Slate',
    mantra: 'Om Pram Prim Praum Sah Shanaischaraya Namah',
    tone: 'patient discipline and enduring craft',
  },
  Kumbha: {
    rulingPlanet: 'Saturn (Shani)',
    element: 'Air',
    luckyDay: 'Saturday',
    luckyColor: 'Cobalt Blue & Silver',
    mantra: 'Om Pram Prim Praum Sah Shanaischaraya Namah',
    tone: 'inventive insight and community synergy',
  },
  Meena: {
    rulingPlanet: 'Jupiter (Guru)',
    element: 'Water',
    luckyDay: 'Thursday',
    luckyColor: 'Saffron Yellow & Sea Green',
    mantra: 'Om Gram Grim Graum Sah Gurave Namah',
    tone: 'compassionate wisdom and creative calm',
  },
};

// Classical Gochara favorable houses counted from Janam Rashi (1..12)
const SHUBHA_GOCHARA: Record<string, Set<number>> = {
  Sun: new Set([3, 6, 10, 11]),
  Moon: new Set([1, 3, 6, 7, 10, 11]),
  Mars: new Set([3, 6, 11]),
  Mercury: new Set([2, 4, 6, 8, 10, 11]),
  Jupiter: new Set([2, 5, 7, 9, 11]),
  Venus: new Set([1, 2, 3, 4, 5, 8, 9, 11, 12]),
  Saturn: new Set([3, 6, 11]),
  Rahu: new Set([3, 6, 11]),
  Ketu: new Set([3, 6, 11]),
};

const HOUSE_THEMES_HI: Record<number, string> = {
  1: 'व्यक्तित्व, स्वास्थ्य और आत्मविश्वास',
  2: 'वाणी, कुटुंब और संचित धन',
  3: 'साहस, संवाद और लघु यात्राएँ',
  4: 'गृह शांति, भूमि-वाहन और माता का सुख',
  5: 'बुद्धि, शिक्षा, प्रेम और संतान',
  6: 'दैनिक दिनचर्या, सेवा और रोग-शत्रु विजय',
  7: 'दांपत्य, साझेदारी और व्यापारिक अनुबंध',
  8: 'गहन शोध, संयुक्त वित्त और आत्म-मंथन',
  9: 'भाग्य, धर्म, गुरु कृपा और उच्च अध्ययन',
  10: 'करियर, पदोन्नति और सामाजिक प्रतिष्ठा',
  11: 'आय वृद्धि, मित्र सहयोग और मनोकामना पूर्ति',
  12: 'विश्राम, ध्यान, विदेश संपर्क और व्यय संतुलन',
};

const PERIOD_LABEL_HI: Record<HoroscopePeriodKey, string> = {
  daily: 'आज',
  tomorrow: 'कल',
  yesterday: 'बीता कल',
  weekly: 'साप्ताहिक',
  monthly: 'मासिक',
  yearly: 'वार्षिक',
};

const SIGN_META_HI: Record<string, { rulingPlanet: string; luckyDay: string; luckyColor: string }> = {
  Mesha: { rulingPlanet: 'मंगल', luckyDay: 'मंगलवार', luckyColor: 'केसरिया व मूंगा लाल' },
  Vrishabha: { rulingPlanet: 'शुक्र', luckyDay: 'शुक्रवार', luckyColor: 'श्वेत व पन्ना हरा' },
  Mithuna: { rulingPlanet: 'बुध', luckyDay: 'बुधवार', luckyColor: 'हरा व हल्का केसरिया' },
  Karka: { rulingPlanet: 'चंद्रमा', luckyDay: 'सोमवार', luckyColor: 'मोती सफेद व चाँदी' },
  Simha: { rulingPlanet: 'सूर्य', luckyDay: 'रविवार', luckyColor: 'सुनहरा व गहरा नारंगी' },
  Kanya: { rulingPlanet: 'बुध', luckyDay: 'बुधवार', luckyColor: 'हरा व क्रीम' },
  Tula: { rulingPlanet: 'शुक्र', luckyDay: 'शुक्रवार', luckyColor: 'क्रीम, गुलाबी व आसमानी' },
  Vrishchika: { rulingPlanet: 'मंगल', luckyDay: 'मंगलवार', luckyColor: 'मैरून व सिंदूरी लाल' },
  Dhanu: { rulingPlanet: 'गुरु (बृहस्पति)', luckyDay: 'गुरुवार', luckyColor: 'हल्दी पीला व सुनहरा' },
  Makara: { rulingPlanet: 'शनि', luckyDay: 'शनिवार', luckyColor: 'नीला व स्लेटी' },
  Kumbha: { rulingPlanet: 'शनि', luckyDay: 'शनिवार', luckyColor: 'गहरा नीला व चाँदी' },
  Meena: { rulingPlanet: 'गुरु (बृहस्पति)', luckyDay: 'गुरुवार', luckyColor: 'पीला व समुद्री हरा' },
};

const HOUSE_THEMES: Record<number, string> = {
  1: 'vitality, confidence, and personal presence',
  2: 'speech, family cohesion, and accumulated savings',
  3: 'courage, communication, short journeys, and sibling ties',
  4: 'home peace, emotional grounding, property, and parents',
  5: 'creative intuition, study, romance, and children',
  6: 'daily routine, overcoming hurdles, wellness, and service',
  7: 'partnerships, marriage harmony, and client agreements',
  8: 'deep research, shared finances, and inner renewal',
  9: 'dharma, mentors, higher education, and long-distance plans',
  10: 'career authority, public reputation, and key duties',
  11: 'gains, supportive friendships, and long-held aspirations',
  12: 'rest, meditation, overseas links, and mindful expenses',
};

const ORDINALS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];

function ordinal(h: number): string {
  return ORDINALS[Math.max(0, Math.min(11, h - 1))] || `${h}th`;
}

function formatDateReadable(d: Date): string {
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

function formatShortDate(d: Date): string {
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Kolkata',
  });
}

export function computeTransitsAtDate(targetDate: Date): Array<Omit<HoroscopeTransitSnapshot, 'houseFromSign' | 'isFavorableFromSign'>> {
  const swe = getSweRaw();
  setAyanamsaMode('lahiri');

  const jd = swe.julday(
    targetDate.getUTCFullYear(),
    targetDate.getUTCMonth() + 1,
    targetDate.getUTCDate(),
    targetDate.getUTCHours() + targetDate.getUTCMinutes() / 60,
    SE.GREG_CAL,
  );

  const flags = SE.FLG_SWIEPH | SE.FLG_SPEED | SE.FLG_SIDEREAL;
  const bodies = [
    { name: 'Sun', id: SE.SUN },
    { name: 'Moon', id: SE.MOON },
    { name: 'Mars', id: SE.MARS },
    { name: 'Mercury', id: SE.MERCURY },
    { name: 'Jupiter', id: SE.JUPITER },
    { name: 'Venus', id: SE.VENUS },
    { name: 'Saturn', id: SE.SATURN },
    { name: 'Rahu', id: SE.MEAN_NODE },
  ];

  const raw = bodies.map((b) => {
    const c = swe.calcUt(jd, b.id, flags);
    const lon = normalizeDeg(c.longitude);
    const signIdx = Math.floor(lon / 30) % 12;
    const nakIdx = Math.min(26, Math.floor(lon / (360 / 27)));
    return {
      planet: b.name,
      siderealLongitude: Number(lon.toFixed(4)),
      signIndex: signIdx,
      signName: RASHIS[signIdx].name,
      signEnglish: RASHIS[signIdx].english,
      degreeInSign: Number((lon - signIdx * 30).toFixed(2)),
      nakshatra: NAKSHATRAS[nakIdx].name,
      isRetrograde: b.name === 'Rahu' ? true : c.speedLong < 0,
    };
  });

  const rahu = raw.find((p) => p.planet === 'Rahu')!;
  const ketuLon = normalizeDeg(rahu.siderealLongitude + 180);
  const ketuSignIdx = Math.floor(ketuLon / 30) % 12;
  const ketuNakIdx = Math.min(26, Math.floor(ketuLon / (360 / 27)));
  raw.push({
    planet: 'Ketu',
    siderealLongitude: Number(ketuLon.toFixed(4)),
    signIndex: ketuSignIdx,
    signName: RASHIS[ketuSignIdx].name,
    signEnglish: RASHIS[ketuSignIdx].english,
    degreeInSign: Number((ketuLon - ketuSignIdx * 30).toFixed(2)),
    nakshatra: NAKSHATRAS[ketuNakIdx].name,
    isRetrograde: true,
  });

  return raw;
}

function getTargetDateAndWindow(period: HoroscopePeriodKey, baseDate: Date): {
  anchorDate: Date;
  endDate?: Date;
  periodLabel: string;
  dateWindow: string;
} {
  // Use 06:30 UTC (12:00 PM IST) for stable calendar-day Moon Nakshatra/sign representation
  const baseIstNoon = new Date(
    Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth(), baseDate.getUTCDate(), 6, 30, 0),
  );

  if (period === 'yesterday') {
    const d = new Date(baseIstNoon.getTime() - 86_400_000);
    return {
      anchorDate: d,
      periodLabel: 'Yesterday',
      dateWindow: formatDateReadable(d),
    };
  }
  if (period === 'tomorrow') {
    const d = new Date(baseIstNoon.getTime() + 86_400_000);
    return {
      anchorDate: d,
      periodLabel: 'Tomorrow',
      dateWindow: formatDateReadable(d),
    };
  }
  if (period === 'weekly') {
    const mid = new Date(baseIstNoon.getTime() + 3 * 86_400_000);
    const end = new Date(baseIstNoon.getTime() + 6 * 86_400_000);
    return {
      anchorDate: mid,
      endDate: end,
      periodLabel: 'Weekly',
      dateWindow: `${formatShortDate(baseIstNoon)} – ${formatShortDate(end)}`,
    };
  }
  if (period === 'monthly') {
    const mid = new Date(Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth(), 15, 6, 30, 0));
    const monthLabel = mid.toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    });
    return {
      anchorDate: mid,
      periodLabel: 'Monthly',
      dateWindow: monthLabel,
    };
  }
  if (period === 'yearly') {
    const mid = new Date(Date.UTC(baseDate.getUTCFullYear(), 5, 15, 6, 30, 0));
    const yr = baseDate.getUTCFullYear();
    return {
      anchorDate: mid,
      periodLabel: 'Yearly',
      dateWindow: `${yr} Annual Gochar`,
    };
  }
  // 'daily' (Today) — use exact current moment
  return {
    anchorDate: baseDate,
    periodLabel: 'Today',
    dateWindow: formatDateReadable(baseDate),
  };
}

function getHouse(planetSignIdx: number, rashiIdx: number): number {
  return ((planetSignIdx - rashiIdx + 12) % 12) + 1;
}

function saturnContextNote(saturnHouse: number): string {
  if (saturnHouse === 12) {
    return 'Saturn in your 12th Bhava marks the rising phase of Sade Sati—steady pacing, clear accounting, and restful sleep protect energy.';
  }
  if (saturnHouse === 1) {
    return 'Saturn transiting your Janma Rashi (1st Bhava) brings peak Sade Sati maturity—humility and structured discipline turn effort into lasting rank.';
  }
  if (saturnHouse === 2) {
    return 'Saturn in your 2nd Bhava marks the concluding phase of Sade Sati—measured speech and conservative savings safeguard family stability.';
  }
  if (saturnHouse === 4 || saturnHouse === 8) {
    return `Saturn in your ${ordinal(saturnHouse)} Bhava (Shani Dhaiya) calls for patience in ${HOUSE_THEMES[saturnHouse]} without rushing big structural moves.`;
  }
  if (SHUBHA_GOCHARA.Saturn.has(saturnHouse)) {
    return `Saturn in your ${ordinal(saturnHouse)} Bhava delivers auspicious Shubha Gochara—perseverance yields solid authority and dependable results.`;
  }
  return `Saturn in your ${ordinal(saturnHouse)} Bhava emphasizes steady work in ${HOUSE_THEMES[saturnHouse]}.`;
}

export function computeHoroscopeForSignAndPeriod(
  signName: string,
  period: HoroscopePeriodKey,
  referenceDate: Date = new Date(),
): HoroscopeForecastEntry {
  const rashiIdx = Math.max(
    0,
    RASHIS.findIndex((r) => r.name.toLowerCase() === signName.toLowerCase() || r.english.toLowerCase() === signName.toLowerCase()),
  );
  const rashi = RASHIS[rashiIdx];
  const meta = SIGN_META[rashi.name] || SIGN_META.Mesha;
  const { anchorDate, endDate, periodLabel, dateWindow } = getTargetDateAndWindow(period, referenceDate);

  const rawTransits = computeTransitsAtDate(anchorDate);
  const transits: HoroscopeTransitSnapshot[] = rawTransits.map((p) => {
    const house = getHouse(p.signIndex, rashiIdx);
    return {
      ...p,
      houseFromSign: house,
      isFavorableFromSign: SHUBHA_GOCHARA[p.planet]?.has(house) ?? false,
    };
  });

  const byPlanet = Object.fromEntries(transits.map((t) => [t.planet, t])) as Record<string, HoroscopeTransitSnapshot>;
  const sun = byPlanet.Sun;
  const moon = byPlanet.Moon;
  const mars = byPlanet.Mars;
  const mercury = byPlanet.Mercury;
  const jupiter = byPlanet.Jupiter;
  const venus = byPlanet.Venus;
  const saturn = byPlanet.Saturn;
  const rahu = byPlanet.Rahu;

  // Deterministic favorability score (58..94) based on live Gochara placements
  let favorableWeight = 0;
  let totalWeight = 0;
  const weights: Record<string, number> =
    period === 'yearly'
      ? { Jupiter: 35, Saturn: 30, Rahu: 15, Sun: 10, Venus: 10 }
      : period === 'monthly'
      ? { Sun: 25, Jupiter: 20, Mars: 15, Venus: 15, Mercury: 15, Saturn: 10 }
      : period === 'weekly'
      ? { Moon: 25, Sun: 20, Mars: 15, Mercury: 15, Venus: 15, Jupiter: 10 }
      : { Moon: 40, Venus: 15, Mercury: 15, Sun: 15, Mars: 10, Jupiter: 5 };

  for (const [planet, w] of Object.entries(weights)) {
    totalWeight += w;
    if (byPlanet[planet]?.isFavorableFromSign) favorableWeight += w;
  }
  const favorabilityScore = Math.round(58 + (favorableWeight / Math.max(1, totalWeight)) * 34);

  if (period === 'yesterday' || period === 'daily' || period === 'tomorrow') {
    const dayPrefix =
      period === 'yesterday'
        ? `Yesterday (${dateWindow}), Chandra moved through ${moon.signName} (${ordinal(moon.houseFromSign)} Bhava) in ${moon.nakshatra} Nakshatra`
        : period === 'tomorrow'
        ? `Tomorrow (${dateWindow}), Chandra enters ${moon.signName} (${ordinal(moon.houseFromSign)} Bhava) in ${moon.nakshatra} Nakshatra`
        : `Today (${dateWindow}), Chandra transits ${moon.signName} (${ordinal(moon.houseFromSign)} Bhava, ${moon.degreeInSign.toFixed(1)}°) in ${moon.nakshatra} Nakshatra`;

    const moonTone = moon.isFavorableFromSign
      ? `creating a supportive Shubha Gochara flow for ${HOUSE_THEMES[moon.houseFromSign]}.`
      : `inviting mindful composure around ${HOUSE_THEMES[moon.houseFromSign]} rather than rushing outcomes.`;

    const luckyWindow =
      period === 'yesterday'
        ? `Morning reflection · Moon in ${moon.nakshatra}`
        : period === 'tomorrow'
        ? `${meta.luckyDay} alignment · Plan prior to Rahu Kalam`
        : `Abhijit Muhurat (midday) · ${meta.rulingPlanet} focus`;

    const frameVerb =
      period === 'yesterday'
        ? `On ${dateWindow},`
        : period === 'tomorrow'
        ? `On ${dateWindow},`
        : `Today (${dateWindow}),`;

    const hiRashi = (s: string) => RASHI_SHORT_HI[s] || s;
    const hiNak = (n: string) => NAKSHATRA_HI[n] || n;
    const metaHi = SIGN_META_HI[rashi.name] || SIGN_META_HI.Mesha;
    const hiTimeLead = period === 'yesterday' ? 'बीते कल' : period === 'tomorrow' ? 'कल' : 'आज';

    return {
      sign: rashi.name,
      englishName: rashi.english,
      period,
      periodLabel,
      dateWindow,
      keyTransitSummary: `${periodLabel}: Moon in ${ordinal(moon.houseFromSign)} Bhava (${moon.signName} ${moon.degreeInSign.toFixed(1)}° · ${moon.nakshatra})`,
      favorabilityScore,
      luckyColor: meta.luckyColor,
      luckyWindow,
      mantra: meta.mantra,
      general: `${dayPrefix}, ${moonTone} With ${meta.rulingPlanet} guiding your ${meta.element} Rashi nature, leaning into ${meta.tone} sets the right rhythm${sun.isRetrograde ? ' while staying patient' : ''}.`,
      love: `${frameVerb} Venus in ${venus.signName} (${ordinal(venus.houseFromSign)} Bhava)${venus.isRetrograde ? ' (Retrograde)' : ''} blends with Moon in ${moon.nakshatra} (${ordinal(moon.houseFromSign)} Bhava). ${
        venus.isFavorableFromSign
          ? period === 'yesterday'
            ? `Sincere conversations and shared appreciation set a gentle emotional tone.`
            : period === 'tomorrow'
            ? `Thoughtful gestures and unhurried dialogue strengthen trust in close ties.`
            : `Warmth and mutual appreciation come easily when you express intentions plainly.`
          : `Listen without assuming tone; tender patience prevents minor misunderstandings.`
      }`,
      career: `${frameVerb} Sun in ${sun.signName} (${ordinal(sun.houseFromSign)} Bhava) and Mars in ${mars.signName} (${ordinal(mars.houseFromSign)} Bhava) pair with ${moon.signName} lunar pacing. ${
        sun.isFavorableFromSign || mars.isFavorableFromSign
          ? period === 'yesterday'
            ? `Structured follow-through helped consolidate progress in ${HOUSE_THEMES[sun.houseFromSign]}.`
            : period === 'tomorrow'
            ? `Prepare key notes early so decisive execution shines in ${HOUSE_THEMES[sun.houseFromSign]}.`
            : `Decisive execution and clean follow-through earn recognition in ${HOUSE_THEMES[sun.houseFromSign]}.`
          : `Double-check written approvals and prioritize core deliverables over side debates.`
      }`,
      finance: `${frameVerb} Jupiter in ${jupiter.signName} (${ordinal(jupiter.houseFromSign)} Bhava) and Chandra in the ${ordinal(moon.houseFromSign)} Bhava shape spending choices. ${
        jupiter.isFavorableFromSign
          ? `Balanced planning around ${HOUSE_THEMES[jupiter.houseFromSign]} supports steady resource growth.`
          : `Hold speculative impulses and keep everyday budgets documented.`
      }`,
      family: `${frameVerb} the ${moon.nakshatra} lunar rhythm in ${moon.signName} highlights ${HOUSE_THEMES[moon.houseFromSign]} at home. ${
        moon.isFavorableFromSign
          ? `A calm shared conversation uplifts elders and younger family members alike.`
          : `Quiet domestic routines and warm meals bring grounding before evening.`
      }`,
      education: `${frameVerb} Mercury in ${mercury.signName} (${ordinal(mercury.houseFromSign)} Bhava)${mercury.isRetrograde ? ' (Retrograde)' : ''} combines with Moon in ${moon.nakshatra} to guide study. ${
        mercury.isRetrograde
          ? `Revise existing notes, formulas, and mock tests rather than cramming unfamiliar topics.`
          : period === 'yesterday'
          ? `Reviewing notes and consolidating recent concepts reinforces recall.`
          : period === 'tomorrow'
          ? `Schedule focused morning study blocks for clear retention in ${HOUSE_THEMES[mercury.houseFromSign]}.`
          : `Structured reading and concise note-taking sharpen retention across ${HOUSE_THEMES[mercury.houseFromSign]}.`
      }`,
      transits,
      hi: {
        periodLabel: PERIOD_LABEL_HI[period],
        keyTransitSummary: `${PERIOD_LABEL_HI[period]}: चंद्रमा ${moon.houseFromSign}वें भाव (${hiRashi(moon.signName)} · ${hiNak(moon.nakshatra)} नक्षत्र) में`,
        luckyColor: metaHi.luckyColor,
        luckyWindow: `अभिजीत मुहूर्त एवं ${metaHi.luckyDay} शुभ समय`,
        general: `${hiTimeLead} (${dateWindow}) चंद्रमा आपकी राशि से ${moon.houseFromSign}वें भाव (${hiRashi(moon.signName)}, ${hiNak(moon.nakshatra)} नक्षत्र) में गोचर कर रहे हैं। ${
          moon.isFavorableFromSign
            ? `यह शुभ गोचर ${HOUSE_THEMES_HI[moon.houseFromSign]} में सकारात्मक प्रगति और स्पष्टता प्रदान करेगा।`
            : `यह स्थिति ${HOUSE_THEMES_HI[moon.houseFromSign]} में जल्दबाज़ी से बचकर धैर्य रखने का संकेत देती है।`
        } राशि स्वामी ${metaHi.rulingPlanet} के प्रभाव से संतुलित प्रयास लाभदायी रहेंगे।`,
        love: `शुक्र ${hiRashi(venus.signName)} (${venus.houseFromSign}वें भाव)${venus.isRetrograde ? ' (वक्री)' : ''} और ${hiNak(moon.nakshatra)} नक्षत्र के चंद्रमा का योग प्रेम व पारिवारिक संवाद को दिशा दे रहा है। ${
          venus.isFavorableFromSign
            ? 'आपसी स्नेह, मधुर संवाद और विश्वास में वृद्धि होगी।'
            : 'छोटी बातों पर प्रतिक्रिया देने के बजाय शांत रहकर सुनना संबंधों को मजबूत रखेगा।'
        }`,
        career: `सूर्य ${hiRashi(sun.signName)} (${sun.houseFromSign}वें भाव) व मंगल ${hiRashi(mars.signName)} (${mars.houseFromSign}वें भाव) कार्यक्षेत्र को सक्रिय कर रहे हैं। ${
          sun.isFavorableFromSign || mars.isFavorableFromSign
            ? `${HOUSE_THEMES_HI[sun.houseFromSign]} से जुड़े कार्यों में निर्णायक सफलता और मान-सम्मान के योग हैं।`
            : 'दस्तावेजों व ईमेल की दोहरी जाँच करें और मुख्य लक्ष्यों पर केंद्रित रहें।'
        }`,
        finance: `गुरु (बृहस्पति) ${hiRashi(jupiter.signName)} (${jupiter.houseFromSign}वें भाव) और चंद्रमा की स्थिति आर्थिक निर्णयों को प्रभावित कर रही है। ${
          jupiter.isFavorableFromSign
            ? `${HOUSE_THEMES_HI[jupiter.houseFromSign]} में संतुलित योजना से धन वृद्धि होगी।`
            : 'आकस्मिक निवेश या जोखिम से बचें और नियमित बचत पर ध्यान दें।'
        }`,
        family: `${hiRashi(moon.signName)} के ${hiNak(moon.nakshatra)} नक्षत्र में चंद्र गोचर से घर-परिवार में ${HOUSE_THEMES_HI[moon.houseFromSign]} मुख्य रहेगा। बड़े-बुजुर्गों के साथ सौहार्दपूर्ण संवाद शांति देगा।`,
        education: `बुध ${hiRashi(mercury.signName)} (${mercury.houseFromSign}वें भाव)${mercury.isRetrograde ? ' (वक्री)' : ''} विद्यार्थियों का मार्गदर्शन कर रहे हैं। ${
          mercury.isRetrograde
            ? 'नए विषय शुरू करने के बजाय पुराने नोट्स और अभ्यास प्रश्नों का पुनरावलोकन करें।'
            : `${HOUSE_THEMES_HI[mercury.houseFromSign]} में नियमित अध्ययन व लेखन से उत्तम परिणाम मिलेंगे।`
        }`,
      },
    };
  }

  if (period === 'weekly') {
    const startTransits = computeTransitsAtDate(new Date(anchorDate.getTime() - 3 * 86_400_000));
    const endTransits = endDate ? computeTransitsAtDate(endDate) : rawTransits;
    const startMoon = startTransits.find((p) => p.planet === 'Moon')!;
    const endMoon = endTransits.find((p) => p.planet === 'Moon')!;
    const startMoonHouse = getHouse(startMoon.signIndex, rashiIdx);
    const endMoonHouse = getHouse(endMoon.signIndex, rashiIdx);
    const hiRashi = (s: string) => RASHI_SHORT_HI[s] || s;
    const metaHi = SIGN_META_HI[rashi.name] || SIGN_META_HI.Mesha;

    return {
      sign: rashi.name,
      englishName: rashi.english,
      period,
      periodLabel,
      dateWindow,
      keyTransitSummary: `Chandra ${ordinal(startMoonHouse)} → ${ordinal(endMoonHouse)} Bhava · Mars in ${ordinal(mars.houseFromSign)} Bhava`,
      favorabilityScore,
      luckyColor: meta.luckyColor,
      luckyWindow: `Best momentum on ${meta.luckyDay} & mid-week`,
      mantra: meta.mantra,
      general: `Across this week (${dateWindow}), Chandra travels from ${startMoon.signName} (${ordinal(startMoonHouse)} Bhava) to ${endMoon.signName} (${ordinal(endMoonHouse)} Bhava), shifting weekly focus from ${HOUSE_THEMES[startMoonHouse]} toward ${HOUSE_THEMES[endMoonHouse]}. Sun in ${sun.signName} anchors your overarching direction.`,
      love: `Venus in ${ordinal(venus.houseFromSign)} Bhava (${venus.signName}) governs weekly partnership dynamics. ${
        venus.isFavorableFromSign
          ? `Mid-week plans, shared outings, or honest future conversations bring couples closer.`
          : `Give loved ones breathing room early in the week; clarity settles naturally by the weekend.`
      }`,
      career: `Mars in ${mars.signName} (${ordinal(mars.houseFromSign)} Bhava) drives weekly action while Mercury in ${mercury.signName} handles meetings. ${
        mars.isFavorableFromSign
          ? `High energy favors tackling overdue projects, client pitches, and operational targets.`
          : `Pace physical workload and keep written checklists to prevent mid-week friction.`
      }`,
      finance: `Weekly cashflow revolves around Jupiter in ${ordinal(jupiter.houseFromSign)} Bhava and Mercury in ${ordinal(mercury.houseFromSign)} Bhava. Review recurring commitments before Thursday and prioritize measured savings.`,
      family: `As the Moon completes its arc toward ${endMoon.signName} (${ordinal(endMoonHouse)} Bhava), domestic responsibilities in ${HOUSE_THEMES[endMoonHouse]} move smoothly when scheduled ahead.`,
      education: `Mercury in ${ordinal(mercury.houseFromSign)} Bhava supports ${
        mercury.isRetrograde ? 'deep revision of past papers and concept consolidation' : 'new skill modules, coding practice, and mentor feedback'
      } throughout the week.`,
      transits,
      hi: {
        periodLabel: PERIOD_LABEL_HI.weekly,
        keyTransitSummary: `चंद्रमा ${startMoonHouse}वें से ${endMoonHouse}वें भाव · मंगल ${mars.houseFromSign}वें भाव में`,
        luckyColor: metaHi.luckyColor,
        luckyWindow: `${metaHi.luckyDay} व मध्य सप्ताह सर्वोत्तम`,
        general: `इस सप्ताह (${dateWindow}) चंद्रमा ${hiRashi(startMoon.signName)} (${startMoonHouse}वें भाव) से ${hiRashi(endMoon.signName)} (${endMoonHouse}वें भाव) तक संचरण करेंगे, जिससे ध्यान ${HOUSE_THEMES_HI[startMoonHouse]} से ${HOUSE_THEMES_HI[endMoonHouse]} की ओर केंद्रित होगा।`,
        love: `${venus.houseFromSign}वें भाव (${hiRashi(venus.signName)}) में स्थित शुक्र साप्ताहिक संबंधों का संचालन कर रहे हैं। ${venus.isFavorableFromSign ? 'मध्य सप्ताह में साथ समय बिताना और खुली बातचीत रिश्ते मजबूत करेगी।' : 'सप्ताह के प्रारंभ में धैर्य रखें; सप्ताहांत तक मधुरता लौट आएगी।'}`,
        career: `मंगल ${hiRashi(mars.signName)} (${mars.houseFromSign}वें भाव) व बुध ${hiRashi(mercury.signName)} कार्यक्षेत्र को गति देंगे। ${mars.isFavorableFromSign ? 'रुके प्रोजेक्ट और व्यावसायिक लक्ष्य पूर्ण करने का उत्तम समय है।' : 'कार्यभार को योजनाबद्ध रखें व अनावश्यक बहस से बचें।'}`,
        finance: `बृहस्पति (${jupiter.houseFromSign}वें भाव) व बुध (${mercury.houseFromSign}वें भाव) साप्ताहिक आय-व्यय को प्रभावित करेंगे। नियमित बचत व संतुलित बजट लाभदायक रहेगा।`,
        family: `सप्ताहांत तक चंद्रमा के ${hiRashi(endMoon.signName)} (${endMoonHouse}वें भाव) में जाने से पारिवारिक दायित्व सहजता से पूरे होंगे।`,
        education: `${mercury.houseFromSign}वें भाव के बुध ${mercury.isRetrograde ? 'पुराने विषयों के दोहराव व अभ्यास' : 'नए कौशल सीखने व परीक्षा तैयारी'} में सहायक रहेंगे।`,
      },
    };
  }

  if (period === 'monthly') {
    const hiRashi = (s: string) => RASHI_SHORT_HI[s] || s;
    const metaHi = SIGN_META_HI[rashi.name] || SIGN_META_HI.Mesha;
    return {
      sign: rashi.name,
      englishName: rashi.english,
      period,
      periodLabel,
      dateWindow,
      keyTransitSummary: `Surya in ${ordinal(sun.houseFromSign)} Bhava (${sun.signName}) · Guru in ${ordinal(jupiter.houseFromSign)} Bhava`,
      favorabilityScore,
      luckyColor: meta.luckyColor,
      luckyWindow: `Peak days around Shukla Paksha & ${meta.luckyDay}`,
      mantra: meta.mantra,
      general: `For ${dateWindow}, Surya illuminates ${sun.signName} (${ordinal(sun.houseFromSign)} Bhava) while Jupiter occupies ${jupiter.signName} (${ordinal(jupiter.houseFromSign)} Bhava). Monthly themes center on ${HOUSE_THEMES[sun.houseFromSign]}, rewarding ${meta.tone}.`,
      love: `Venus in ${venus.signName} (${ordinal(venus.houseFromSign)} Bhava) sets the emotional climate for ${dateWindow}. ${
        venus.isFavorableFromSign
          ? `Favorable grace surrounds relationship commitments, celebrations, and heartfelt reconciliation.`
          : `Balancing work schedules with deliberate quality time nurtures domestic peace.`
      }`,
      career: `Surya in the ${ordinal(sun.houseFromSign)} Bhava works alongside Saturn in ${saturn.signName} (${ordinal(saturn.houseFromSign)} Bhava). ${
        sun.isFavorableFromSign
          ? `Leadership, promotions, and visible recognition flow when deadlines stay crisp.`
          : `Behind-the-scenes skill building and respectful stakeholder alignment pay off cleanly.`
      }`,
      finance: `Jupiter in ${ordinal(jupiter.houseFromSign)} Bhava and Venus in ${ordinal(venus.houseFromSign)} Bhava frame monthly wealth decisions. Prioritize debt discipline and documented long-term allocations over impulsive spending.`,
      family: `${saturnContextNote(saturn.houseFromSign)} Monthly family gatherings flourish when elders are consulted early.`,
      education: `Mercury in ${mercury.signName} (${ordinal(mercury.houseFromSign)} Bhava) pairs with Jupiter in ${ordinal(jupiter.houseFromSign)} Bhava to favor disciplined exam prep, research writing, and certification milestones.`,
      transits,
      hi: {
        periodLabel: PERIOD_LABEL_HI.monthly,
        keyTransitSummary: `सूर्य ${sun.houseFromSign}वें भाव (${hiRashi(sun.signName)}) · गुरु ${jupiter.houseFromSign}वें भाव में`,
        luckyColor: metaHi.luckyColor,
        luckyWindow: `शुक्ल पक्ष एवं ${metaHi.luckyDay} शुभ दिवस`,
        general: `${dateWindow} माह में सूर्य ${hiRashi(sun.signName)} (${sun.houseFromSign}वें भाव) तथा गुरु ${hiRashi(jupiter.signName)} (${jupiter.houseFromSign}वें भाव) में गोचर कर रहे हैं। इस माह ${HOUSE_THEMES_HI[sun.houseFromSign]} मुख्य केंद्र रहेगा।`,
        love: `शुक्र ${hiRashi(venus.signName)} (${venus.houseFromSign}वें भाव) दांपत्य व प्रेम जीवन को प्रभावित कर रहे हैं। ${venus.isFavorableFromSign ? 'मांगलिक प्रसंग, मेल-मिलाप और भावनात्मक सुख के उत्तम योग हैं।' : 'कार्य व परिवार के बीच समय का संतुलन बनाए रखें।'}`,
        career: `सूर्य (${sun.houseFromSign}वें भाव) व शनि (${hiRashi(saturn.signName)}, ${saturn.houseFromSign}वें भाव) के प्रभाव से ${sun.isFavorableFromSign ? 'नेतृत्व, पदोन्नति और मान-प्रतिष्ठा में वृद्धि संभव है।' : 'निरंतर परिश्रम और शांत रणनीति से दीर्घकालिक लाभ मिलेगा।'}`,
        finance: `गुरु (${jupiter.houseFromSign}वें भाव) व शुक्र (${venus.houseFromSign}वें भाव) के अनुसार अनावश्यक खर्च टालकर सुरक्षित व दीर्घकालिक बचत पर जोर दें।`,
        family: `शनि ${saturn.houseFromSign}वें भाव में पारिवारिक अनुशासन और बड़ों के परामर्श से सुख-शांति बनाए रखने की प्रेरणा दे रहे हैं।`,
        education: `बुध (${hiRashi(mercury.signName)}) और गुरु की युति प्रतियोगी परीक्षा, शोध और उच्च अध्ययन में सफलता दिलाने में सहायक होगी।`,
      },
    };
  }

  // 'yearly'
  const saturnNote = saturnContextNote(saturn.houseFromSign);
  const hiRashi = (s: string) => RASHI_SHORT_HI[s] || s;
  const metaHi = SIGN_META_HI[rashi.name] || SIGN_META_HI.Mesha;
  return {
    sign: rashi.name,
    englishName: rashi.english,
    period,
    periodLabel,
    dateWindow,
    keyTransitSummary: `Guru in ${ordinal(jupiter.houseFromSign)} Bhava (${jupiter.signName}) · Shani in ${ordinal(saturn.houseFromSign)} Bhava (${saturn.signName})`,
    favorabilityScore,
    luckyColor: meta.luckyColor,
    luckyWindow: `Guruvara (Thursday) & Pushya/Purnima anchors`,
    mantra: meta.mantra,
    general: `In ${dateWindow}, the major slow-moving pillars—Jupiter in ${jupiter.signName} (${ordinal(jupiter.houseFromSign)} Bhava), Saturn in ${saturn.signName} (${ordinal(saturn.houseFromSign)} Bhava), and Rahu in ${rahu.signName} (${ordinal(rahu.houseFromSign)} Bhava)—define long-arc transformation in ${HOUSE_THEMES[jupiter.houseFromSign]}.`,
    love: `Jupiter in the ${ordinal(jupiter.houseFromSign)} Bhava governs marriage, family harmony, and enduring grace this year. ${
      jupiter.isFavorableFromSign
        ? `An auspicious annual window for committed vows, mutual trust, and joyful family growth.`
        : `Patience, honest emotional check-ins, and mutual respect deepen existing partnerships.`
    }`,
    career: `${saturnNote} Rahu in ${ordinal(rahu.houseFromSign)} Bhava encourages strategic innovation in ${HOUSE_THEMES[rahu.houseFromSign]} without abandoning proven foundations.`,
    finance: `Annual wealth prospects rest on Jupiter in ${ordinal(jupiter.houseFromSign)} Bhava (${jupiter.isFavorableFromSign ? 'Shubha Gochara expansion' : 'steady consolidation'}) balanced against Saturn in ${ordinal(saturn.houseFromSign)} Bhava. Systematic investing beats short-term speculation.`,
    family: `With Rahu–Ketu bridging your ${ordinal(rahu.houseFromSign)} and ${ordinal(byPlanet.Ketu.houseFromSign)} Bhavas, honoring ancestral traditions and calm household dialogue keeps domestic peace intact year-round.`,
    education: `Jupiter's aspect from ${jupiter.signName} (${ordinal(jupiter.houseFromSign)} Bhava) supports long-horizon degrees, specialized mastery, teaching, and competitive breakthroughs for dedicated students.`,
    transits,
    hi: {
      periodLabel: PERIOD_LABEL_HI.yearly,
      keyTransitSummary: `गुरु ${jupiter.houseFromSign}वें भाव (${hiRashi(jupiter.signName)}) · शनि ${saturn.houseFromSign}वें भाव (${hiRashi(saturn.signName)})`,
      luckyColor: metaHi.luckyColor,
      luckyWindow: `गुरुवार, पुष्य नक्षत्र एवं पूर्णिमा तिथि`,
      general: `${dateWindow} में प्रमुख मंद-गामी ग्रह—गुरु ${hiRashi(jupiter.signName)} (${jupiter.houseFromSign}वें भाव), शनि ${hiRashi(saturn.signName)} (${saturn.houseFromSign}वें भाव) एवं राहु ${hiRashi(rahu.signName)} (${rahu.houseFromSign}वें भाव)—आपके जीवन में ${HOUSE_THEMES_HI[jupiter.houseFromSign]} से जुड़ा महत्वपूर्ण परिवर्तन लाएंगे।`,
      love: `${jupiter.houseFromSign}वें भाव में स्थित बृहस्पति इस वर्ष विवाह, परिवार और सौहार्द का मार्गदर्शन करेंगे। ${jupiter.isFavorableFromSign ? 'विवाह, मांगलिक उत्सव और संबंध प्रगाढ़ होने के अत्यंत शुभ योग हैं।' : 'धैर्य, पारस्परिक सम्मान और मधुर संवाद रिश्तों को संभाले रखेगा।'}`,
      career: `${saturn.houseFromSign}वें भाव में शनि स्थिर परिश्रम का फल दे रहे हैं, जबकि ${rahu.houseFromSign}वें भाव में राहु ${HOUSE_THEMES_HI[rahu.houseFromSign]} में नवीन अवसर व तकनीक अपनाने की प्रेरणा देते हैं।`,
      finance: `वार्षिक आर्थिक स्थिति ${jupiter.houseFromSign}वें भाव के गुरु (${jupiter.isFavorableFromSign ? 'शुभ विस्तार' : 'संतुलित संचय'}) और ${saturn.houseFromSign}वें भाव के शनि पर आधारित रहेगी। सट्टेबाजी की तुलना में नियमबद्ध निवेश उत्तम रहेगा।`,
      family: `${rahu.houseFromSign}वें–${byPlanet.Ketu.houseFromSign}वें भाव में राहु-केतु अक्ष के कारण पारिवारिक परंपराओं व कुल-मर्यादा का सम्मान पूरे वर्ष घर में सुख-शांति बनाए रखेगा।`,
      education: `${hiRashi(jupiter.signName)} से गुरु की शुभ दृष्टि उच्च शिक्षा, विशेष प्रशिक्षण, शोध और प्रतियोगी परीक्षाओं में सफलता दिलाने में सहायक होगी।`,
    },
  };
}

export function computeAllHoroscopePeriodsForSign(
  signName: string,
  referenceDate: Date = new Date(),
): Record<HoroscopePeriodKey, HoroscopeForecastEntry> {
  return {
    daily: computeHoroscopeForSignAndPeriod(signName, 'daily', referenceDate),
    tomorrow: computeHoroscopeForSignAndPeriod(signName, 'tomorrow', referenceDate),
    yesterday: computeHoroscopeForSignAndPeriod(signName, 'yesterday', referenceDate),
    weekly: computeHoroscopeForSignAndPeriod(signName, 'weekly', referenceDate),
    monthly: computeHoroscopeForSignAndPeriod(signName, 'monthly', referenceDate),
    yearly: computeHoroscopeForSignAndPeriod(signName, 'yearly', referenceDate),
  };
}

export function computeDailyOverviewAllSigns(referenceDate: Date = new Date()): Record<string, HoroscopeForecastEntry> {
  const out: Record<string, HoroscopeForecastEntry> = {};
  for (const r of RASHIS) {
    out[r.name] = computeHoroscopeForSignAndPeriod(r.name, 'daily', referenceDate);
  }
  return out;
}
