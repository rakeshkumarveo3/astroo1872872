import { DateTime } from 'luxon';
import { NAKSHATRAS, OWN_SIGNS, PlanetKey, RASHIS, VIMSHOTTARI_ORDER, VIMSHOTTARI_YEARS } from './constants.ts';
import { AyanamsaKey, getSweRaw, normalizeDeg, SE, setAyanamsaMode } from './sweph.ts';

export interface VarshaphalPlanetPosition {
  planet: PlanetKey;
  siderealLongitude: number;
  signIndex: number;
  signName: string;
  degreeInSign: number;
  dmsFormatted: string;
  house: number;
  nakshatraName: string;
  pada: number;
  isRetrograde: boolean;
}

export interface TajikaYogaItem {
  name: string;
  nameHi: string;
  planets: [PlanetKey, PlanetKey];
  aspectType: string;
  nature: 'Favorable' | 'Challenging' | 'Mixed';
  interpretation: string;
  interpretationHi: string;
}

export interface MuddaDashaEntry {
  planet: PlanetKey;
  startDate: string;
  endDate: string;
  durationDays: number;
  isCurrent: boolean;
  theme: string;
  themeHi: string;
}

export interface VarshaphalReport {
  targetYear: number;
  completedYears: number;
  varshaPraveshUtcIso: string;
  varshaPraveshLocalFormatted: string;
  timezone: string;
  placeName: string;
  varshaLagnaSignIndex: number;
  varshaLagnaSignName: string;
  varshaLagnaDegree: number;
  varshaLagnaLord: PlanetKey;
  munthaSignIndex: number;
  munthaSignName: string;
  munthaHouse: number;
  munthaLord: PlanetKey;
  munthaInterpretation: string;
  munthaInterpretationHi: string;
  varsheshwara: PlanetKey;
  varsheshwaraReason: string;
  varsheshwaraReasonHi: string;
  planets: VarshaphalPlanetPosition[];
  tajikaYogas: TajikaYogaItem[];
  muddaDasha: MuddaDashaEntry[];
  annualSummary: string;
  annualSummaryHi: string;
}

function formatDms(deg: number): string {
  const d = Math.floor(deg);
  const remM = (deg - d) * 60;
  const m = Math.floor(remM);
  const s = Math.floor((remM - m) * 60);
  return `${String(d).padStart(2, '0')}°${String(m).padStart(2, '0')}′${String(s).padStart(2, '0')}″`;
}

function signedAngleDiff(a: number, b: number): number {
  let diff = normalizeDeg(a - b);
  if (diff > 180) diff -= 360;
  return diff;
}

/**
 * Finds the exact Julian Day UT when transiting sidereal Sun equals natalSunSiderealLon
 * for the solar return in `targetYear`.
 */
function findExactSolarReturnJd(
  natalBirthJdUt: number,
  natalSunSiderealLon: number,
  completedYears: number,
): number {
  const swe = getSweRaw();
  const flag = SE.FLG_SWIEPH | SE.FLG_SIDEREAL;
  // Mean sidereal tropical/sidereal year is ~365.256363 days
  let jd = natalBirthJdUt + completedYears * 365.256363;

  // Newton-Raphson / secant refinement (Sun moves ~0.9856°/day)
  for (let i = 0; i < 12; i++) {
    const sunRes = swe.calcUt(jd, SE.SUN, flag);
    const diff = signedAngleDiff(natalSunSiderealLon, normalizeDeg(sunRes.longitude));
    if (Math.abs(diff) < 0.00001) break;
    const speed = sunRes.speedLong > 0.5 ? sunRes.speedLong : 0.985647;
    jd += diff / speed;
  }
  return jd;
}

const MUNTHA_HOUSE_MEANINGS: Record<number, { en: string; hi: string }> = {
  1: {
    en: 'Muntha in the 1st house brings personal confidence, vitality, fresh leadership roles, and public visibility.',
    hi: 'मुंथा 1ले भाव (लग्न) में आत्मविश्वास, उत्तम स्वास्थ्य, नई शुरुआत और सम्मान दिलाती है।',
  },
  2: {
    en: 'Muntha in the 2nd house favors accumulated wealth, family harmony, and stronger speech influence.',
    hi: 'मुंथा 2रे भाव (धन) में संचित धन वृद्धि, पारिवारिक सुख और वाणी में प्रभाव लाती है।',
  },
  3: {
    en: 'Muntha in the 3rd house activates courage, short journeys, sibling support, and initiative in ventures.',
    hi: 'मुंथा 3रे भाव (पराक्रम) में साहस, लघु यात्राएँ, भाई-बहनों का सहयोग और नए प्रयासों में सफलता देती है।',
  },
  4: {
    en: 'Muntha in the 4th house indicates home peace, property/vehicle comfort, though mother’s health warrants mild care.',
    hi: 'मुंथा 4थे भाव (सुख) में वाहन/भवन सुख व पारिवारिक शांति देती है; माता के स्वास्थ्य का ध्यान रखें।',
  },
  5: {
    en: 'Muntha in the 5th house blesses education, creativity, children’s progress, and wise speculative decisions.',
    hi: 'मुंथा 5वें भाव (विद्या-संतान) में शिक्षा, रचनात्मकता, संतान प्रगति और बुद्धिमानी भरे निर्णय लाती है।',
  },
  6: {
    en: 'Muntha in the 6th house demands digestive/routine discipline and caution against workplace rivalry or debts.',
    hi: 'मुंथा 6ठे भाव (रोग-शत्रु) में दिनचर्या व स्वास्थ्य के प्रति सजग रहने तथा अनावश्यक विवाद/ऋण से बचने का संकेत है।',
  },
  7: {
    en: 'Muntha in the 7th house highlights marriage, partnerships, client contracts, and travel—patience keeps harmony.',
    hi: 'मुंथा 7वें भाव (साझेदारी) में व्यापारिक अनुबंध, दांपत्य व यात्रा के योग बनाती है; धैर्य से संबंध मधुर रहेंगे।',
  },
  8: {
    en: 'Muntha in the 8th house advises conservative financial planning, calm driving, and deep research or spiritual focus.',
    hi: 'मुंथा 8वें भाव में सतर्क वित्तीय योजना, सुरक्षित यात्रा और आध्यात्मिक/शोध कार्यों पर ध्यान देने की सलाह देती है।',
  },
  9: {
    en: 'Muntha in the 9th house is highly auspicious—opening pilgrimage, higher learning, mentor grace, and fortune.',
    hi: 'मुंथा 9वें भाव (भाग्य) में अत्यंत शुभ होती है—तीर्थयात्रा, उच्च शिक्षा, गुरु कृपा और भाग्योदय के योग बनाती है।',
  },
  10: {
    en: 'Muntha in the 10th house elevates career authority, promotion, recognition, and fulfillment of key duties.',
    hi: 'मुंथा 10वें भाव (कर्म) में कार्यक्षेत्र में पदोन्नति, प्रतिष्ठा और महत्वपूर्ण जिम्मेदारियों में सफलता दिलाती है।',
  },
  11: {
    en: 'Muntha in the 11th house delivers financial gains, fulfillment of ambitions, social network growth, and honors.',
    hi: 'मुंथा 11वें भाव (लाभ) में आय वृद्धि, मनोकामना पूर्ति, मित्रों से लाभ और मान-सम्मान प्रदान करती है।',
  },
  12: {
    en: 'Muntha in the 12th house brings foreign connections or higher expenditures—budget wisely and prioritize rest.',
    hi: 'मुंथा 12वें भाव (व्यय) में विदेश संबंध व खर्च बढ़ाती है; बजट संतुलित रखें और विश्राम को प्राथमिकता दें।',
  },
};

const MUDDA_THEME: Record<PlanetKey, { en: string; hi: string }> = {
  Sun: { en: 'Authority, health vitality, recognition & senior mentorship', hi: 'अधिकार, आत्मबल, प्रतिष्ठा एवं उच्चाधिकारियों का सहयोग' },
  Moon: { en: 'Emotional peace, domestic comfort, travel & intuitive focus', hi: 'मानसिक शांति, गृह सुख, यात्रा एवं अंतर्ज्ञान' },
  Mars: { en: 'Drive, property decisions, execution energy & courage', hi: 'ऊर्जा, भूमि/संपत्ति निर्णय, साहस एवं कार्य निष्पादन' },
  Mercury: { en: 'Business deals, learning, writing, speech & calculation', hi: 'व्यापार, शिक्षा, संवाद, लेखन एवं बौद्धिक प्रगति' },
  Jupiter: { en: 'Expansion, dharma, auspicious milestones & wisdom gains', hi: 'ज्ञान, धन वृद्धि, शुभ कार्य एवं गुरु कृपा' },
  Venus: { en: 'Relationships, comfort, arts, luxury & harmonious partnerships', hi: 'संबंध मधुरता, सुख-सुविधा, कला एवं साझेदारी लाभ' },
  Saturn: { en: 'Steady discipline, long-term foundations & karmic accountability', hi: 'अनुशासन, दीर्घकालिक निर्माण, धैर्य एवं कर्मफल' },
  Rahu: { en: 'Sudden shifts, innovation, ambition & foreign outreach', hi: 'नवीन अवसर, महत्वाकांक्षा, तकनीक एवं अप्रत्याशित मोड़' },
  Ketu: { en: 'Detachment, inner clarity, spiritual insight & quiet focus', hi: 'आध्यात्मिक स्पष्टता, शोध एवं मानसिक वैराग्य' },
};

const TAJIKA_DEEPIKA_ORB: Record<PlanetKey, number> = {
  Sun: 15,
  Moon: 12,
  Mars: 8,
  Mercury: 7,
  Jupiter: 9,
  Venus: 7,
  Saturn: 9,
  Rahu: 10,
  Ketu: 10,
};

export function calculateVarshaphal(params: {
  birthYear: number;
  birthJdUt: number;
  natalAscSignIndex: number;
  natalSunSiderealLon: number;
  latitude: number;
  longitude: number;
  timezone: string;
  placeName: string;
  targetYear?: number;
  ayanamsa?: AyanamsaKey;
}): VarshaphalReport {
  const {
    birthYear,
    birthJdUt,
    natalAscSignIndex,
    natalSunSiderealLon,
    latitude,
    longitude,
    timezone,
    placeName,
    targetYear = new Date().getFullYear(),
    ayanamsa = 'lahiri',
  } = params;

  const swe = getSweRaw();
  setAyanamsaMode(ayanamsa);
  const completedYears = Math.max(0, targetYear - birthYear);

  const returnJd = findExactSolarReturnJd(birthJdUt, natalSunSiderealLon, completedYears);
  const rev = swe.revjul(returnJd, SE.GREG_CAL);
  const totalSec = Math.round(rev.hour * 3600);
  const returnUtc = DateTime.fromObject(
    { year: rev.year, month: rev.month, day: rev.day, hour: 0, minute: 0, second: 0 },
    { zone: 'utc' },
  ).plus({ seconds: totalSec });
  const returnLocal = returnUtc.setZone(timezone);

  const housesRes = swe.housesEx(returnJd, SE.FLG_SIDEREAL, latitude, longitude, 'W');
  const varshaLagnaLon = normalizeDeg(housesRes.ascendant);
  const varshaLagnaSignIndex = Math.floor(varshaLagnaLon / 30) % 12;
  const varshaLagnaDegree = varshaLagnaLon % 30;
  const varshaLagnaLord = RASHIS[varshaLagnaSignIndex].lord;

  const planetSpecs: Array<{ key: PlanetKey; ipl: number }> = [
    { key: 'Sun', ipl: SE.SUN },
    { key: 'Moon', ipl: SE.MOON },
    { key: 'Mars', ipl: SE.MARS },
    { key: 'Mercury', ipl: SE.MERCURY },
    { key: 'Jupiter', ipl: SE.JUPITER },
    { key: 'Venus', ipl: SE.VENUS },
    { key: 'Saturn', ipl: SE.SATURN },
    { key: 'Rahu', ipl: SE.MEAN_NODE },
    { key: 'Ketu', ipl: SE.MEAN_NODE },
  ];

  const flag = SE.FLG_SWIEPH | SE.FLG_SPEED | SE.FLG_SIDEREAL;
  const planets: VarshaphalPlanetPosition[] = planetSpecs.map(({ key, ipl }) => {
    const res = swe.calcUt(returnJd, ipl, flag);
    const lon = key === 'Ketu' ? normalizeDeg(res.longitude + 180) : normalizeDeg(res.longitude);
    const signIndex = Math.floor(lon / 30) % 12;
    const degreeInSign = lon % 30;
    const nakIdx = Math.floor(lon / (360 / 27)) % 27;
    const pada = (Math.floor((lon % (360 / 27)) / (360 / 108)) % 4) + 1;
    const house = ((signIndex - varshaLagnaSignIndex + 12) % 12) + 1;
    return {
      planet: key,
      siderealLongitude: lon,
      signIndex,
      signName: RASHIS[signIndex].name,
      degreeInSign,
      dmsFormatted: formatDms(degreeInSign),
      house,
      nakshatraName: NAKSHATRAS[nakIdx].name,
      pada,
      isRetrograde: key === 'Rahu' || key === 'Ketu' ? true : res.speedLong < 0,
    };
  });

  // Muntha progression: advances 1 sign per completed year from Natal Lagna
  const munthaSignIndex = (natalAscSignIndex + completedYears) % 12;
  const munthaHouse = ((munthaSignIndex - varshaLagnaSignIndex + 12) % 12) + 1;
  const munthaLord = RASHIS[munthaSignIndex].lord;

  // Varsheshwara (Year Lord) selection using classical Tajika officeholders
  const natalLagnaLord = RASHIS[natalAscSignIndex].lord;
  const sunPos = planets.find((p) => p.planet === 'Sun')!;
  const isDayBirth = sunPos.house >= 7 && sunPos.house <= 12;
  const triRashiSign = isDayBirth ? sunPos.signIndex : planets.find((p) => p.planet === 'Moon')!.signIndex;
  const triRashiLord = RASHIS[triRashiSign].lord;

  const candidates = [munthaLord, varshaLagnaLord, natalLagnaLord, triRashiLord];
  // Score which candidate has direct Tajika aspect/conjunction to Varsha Lagna & sits in Kendra/Trikona/Upachaya
  let varsheshwara: PlanetKey = munthaLord;
  let bestScore = -1;
  for (const cand of candidates) {
    const cp = planets.find((p) => p.planet === cand)!;
    let sc = 0;
    if ([1, 4, 5, 7, 9, 10, 11].includes(cp.house)) sc += 3;
    if (OWN_SIGNS[cand].includes(cp.signIndex)) sc += 2;
    if ([1, 3, 5, 7, 9, 11].includes(cp.house)) sc += 2; // Aspected by / aspecting Lagna in Tajika
    if (cand === munthaLord) sc += 1;
    if (sc > bestScore) {
      bestScore = sc;
      varsheshwara = cand;
    }
  }

  // Tajika Yogas (Ithasala / Esharapha between 7 classical planets)
  const sevenPlanets = planets.filter((p) => !['Rahu', 'Ketu'].includes(p.planet));
  const tajikaYogas: TajikaYogaItem[] = [];
  const tajikaAspects = [0, 60, 90, 120, 180];

  for (let i = 0; i < sevenPlanets.length; i++) {
    for (let j = i + 1; j < sevenPlanets.length; j++) {
      const a = sevenPlanets[i];
      const b = sevenPlanets[j];
      const houseDiff = Math.abs(a.house - b.house);
      const minHouseDist = Math.min(houseDiff, 12 - houseDiff);
      // Tajika aspects exist at houses 1(0°), 3/11(60°), 4/10(90°), 5/9(120°), 7(180°)
      if (![0, 2, 3, 4, 6].includes(minHouseDist)) continue;

      const avgOrb = (TAJIKA_DEEPIKA_ORB[a.planet] + TAJIKA_DEEPIKA_ORB[b.planet]) / 2;
      const degGap = Math.abs(a.degreeInSign - b.degreeInSign);
      if (degGap > avgOrb) continue;

      const aspectLabel =
        minHouseDist === 0 ? 'Conjunction (0°)' :
        minHouseDist === 2 ? 'Sextile (60°)' :
        minHouseDist === 3 ? 'Square (90°)' :
        minHouseDist === 4 ? 'Trine (120°)' :
        'Opposition (180°)';

      // Faster moving planet (Moon > Mercury > Venus > Sun > Mars > Jupiter > Saturn)
      const speedRank: Record<PlanetKey, number> = {
        Moon: 1, Mercury: 2, Venus: 3, Sun: 4, Mars: 5, Jupiter: 6, Saturn: 7, Rahu: 8, Ketu: 9,
      };
      const fast = speedRank[a.planet] < speedRank[b.planet] ? a : b;
      const slow = fast === a ? b : a;
      const isApplying = fast.degreeInSign <= slow.degreeInSign;
      const isHarmonious = minHouseDist === 0 || minHouseDist === 2 || minHouseDist === 4;

      if (isApplying) {
        tajikaYogas.push({
          name: `Ithasala Yoga (${fast.planet} → ${slow.planet})`,
          nameHi: `इत्थशाल योग (${fast.planet} → ${slow.planet})`,
          planets: [fast.planet, slow.planet],
          aspectType: aspectLabel,
          nature: isHarmonious ? 'Favorable' : 'Mixed',
          interpretation: `${fast.planet} applies toward ${slow.planet} within ${degGap.toFixed(1)}° orb via ${aspectLabel}, signaling upcoming fruition and active collaboration during this solar year.`,
          interpretationHi: `${fast.planet} (${degGap.toFixed(1)}° अंतर) ${slow.planet} की ओर अग्रसर होकर ${aspectLabel} से इत्थशाल योग बना रहा है—यह वर्ष में कार्य-सिद्धि का संकेत है।`,
        });
      } else {
        tajikaYogas.push({
          name: `Esharapha Yoga (${fast.planet} / ${slow.planet})`,
          nameHi: `ईशराफ योग (${fast.planet} / ${slow.planet})`,
          planets: [fast.planet, slow.planet],
          aspectType: aspectLabel,
          nature: 'Challenging',
          interpretation: `${fast.planet} has just separated from ${slow.planet} (${degGap.toFixed(1)}°), indicating an opportunity or transition whose early momentum requires deliberate follow-through.`,
          interpretationHi: `${fast.planet} अभी ${slow.planet} से आगे निकल चुका है (${degGap.toFixed(1)}°)—ईशराफ योग बताता है कि अवसर को साकार करने हेतु अतिरिक्त प्रयास आवश्यक है।`,
        });
      }
      if (tajikaYogas.length >= 8) break;
    }
    if (tajikaYogas.length >= 8) break;
  }

  // Mudda Dasha (1-year proportional Vimshottari from Varsha Pravesh Sun-Moon or Natal Moon Nakshatra + completed years)
  const varshaMoon = planets.find((p) => p.planet === 'Moon')!;
  const moonNakIdx = Math.floor(varshaMoon.siderealLongitude / (360 / 27)) % 27;
  const startPlanet = NAKSHATRAS[moonNakIdx].lord;
  const startOrderIdx = (VIMSHOTTARI_ORDER.indexOf(startPlanet) + (completedYears % 9)) % 9;
  const yearTotalDays = 365.25;
  const nowUtc = DateTime.now().toUTC();

  let cursorDt = returnUtc;
  const muddaDasha: MuddaDashaEntry[] = [];
  for (let i = 0; i < 9; i++) {
    const p = VIMSHOTTARI_ORDER[(startOrderIdx + i) % 9];
    const days = Number(((VIMSHOTTARI_YEARS[p] / 120) * yearTotalDays).toFixed(2));
    const endDt = cursorDt.plus({ hours: Math.round(days * 24) });
    const isCurrent = nowUtc >= cursorDt && nowUtc < endDt;
    muddaDasha.push({
      planet: p,
      startDate: cursorDt.setZone(timezone).toISODate() || '',
      endDate: endDt.setZone(timezone).toISODate() || '',
      durationDays: days,
      isCurrent,
      theme: MUDDA_THEME[p].en,
      themeHi: MUDDA_THEME[p].hi,
    });
    cursorDt = endDt;
  }

  const munthaText = MUNTHA_HOUSE_MEANINGS[munthaHouse] ?? MUNTHA_HOUSE_MEANINGS[1];

  return {
    targetYear,
    completedYears,
    varshaPraveshUtcIso: returnUtc.toISO() || '',
    varshaPraveshLocalFormatted: returnLocal.toFormat('dd LLL yyyy, hh:mm:ss a'),
    timezone,
    placeName,
    varshaLagnaSignIndex,
    varshaLagnaSignName: RASHIS[varshaLagnaSignIndex].name,
    varshaLagnaDegree,
    varshaLagnaLord,
    munthaSignIndex,
    munthaSignName: RASHIS[munthaSignIndex].name,
    munthaHouse,
    munthaLord,
    munthaInterpretation: munthaText.en,
    munthaInterpretationHi: munthaText.hi,
    varsheshwara,
    varsheshwaraReason: `${varsheshwara} holds leading Tajika dignity among Muntha Lord (${munthaLord}), Varsha Lagna Lord (${varshaLagnaLord}), and Tri-Rashi Pati (${triRashiLord}).`,
    varsheshwaraReasonHi: `${varsheshwara} मुंथा स्वामी (${munthaLord}), वर्ष लग्नेश (${varshaLagnaLord}) एवं त्रि-राशिपति (${triRashiLord}) में प्रमुख ताजिक बल रखता है।`,
    planets,
    tajikaYogas,
    muddaDasha,
    annualSummary: `Solar Return ${targetYear} begins on ${returnLocal.toFormat('dd LLL yyyy, hh:mm a')} with ${RASHIS[varshaLagnaSignIndex].name} Varsha Lagna, Muntha in House ${munthaHouse} (${RASHIS[munthaSignIndex].name}), and ${varsheshwara} as Varsheshwara.`,
    annualSummaryHi: `वर्षफल ${targetYear} का वर्ष-प्रवेश ${returnLocal.toFormat('dd LLL yyyy, hh:mm a')} को ${RASHIS[varshaLagnaSignIndex].name} लग्न, ${munthaHouse}वें भाव में मुंथा (${RASHIS[munthaSignIndex].name}) तथा वर्षेश ${varsheshwara} के साथ हो रहा है।`,
  };
}
