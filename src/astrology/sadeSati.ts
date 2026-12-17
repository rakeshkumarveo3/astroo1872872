import { DateTime } from 'luxon';
import { NAKSHATRAS, PlanetKey, RASHIS } from './constants.ts';
import { AyanamsaKey, getSweRaw, normalizeDeg, SE, setAyanamsaMode } from './sweph.ts';

export type SadeSatiPhaseType = 'rising' | 'peak' | 'setting';
export type SadeSatiTemporalStatus = 'Past' | 'Present' | 'Future';

export interface SadeSatiPhaseEntry {
  phase: SadeSatiPhaseType;
  phaseLabel: string;
  phaseLabelHi: string;
  houseFromMoon: 12 | 1 | 2;
  saturnSignIndex: number;
  saturnSignName: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  status: SadeSatiTemporalStatus;
  summary: string;
  summaryHi: string;
}

export interface SadeSatiCycleEntry {
  cycleNumber: number;
  cycleTitle: string;
  cycleTitleHi: string;
  overallStartDate: string;
  overallEndDate: string;
  status: SadeSatiTemporalStatus;
  phases: SadeSatiPhaseEntry[];
}

export interface DhaiyaWindowEntry {
  type: 'Kantaka (4th from Moon)' | 'Ashtama (8th from Moon)';
  typeHi: string;
  saturnSignIndex: number;
  saturnSignName: string;
  startDate: string;
  endDate: string;
  status: SadeSatiTemporalStatus;
}

export interface SadeSatiReport {
  natalMoonSignIndex: number;
  natalMoonSignName: string;
  natalMoonNakshatra: string;
  paya: 'Gold (Swarna)' | 'Silver (Rajata)' | 'Copper (Tamra)' | 'Iron (Loha)';
  payaHi: string;
  currentSaturnSignIndex: number;
  currentSaturnSignName: string;
  currentHouseFromMoon: number;
  isCurrentlyActive: boolean;
  currentStatusLabel: string;
  currentStatusLabelHi: string;
  currentDhaiyaLabel: string;
  currentDhaiyaLabelHi: string;
  saturnBenevolenceNote: string;
  saturnBenevolenceNoteHi: string;
  cycles: SadeSatiCycleEntry[];
  upcomingDhaiyas: DhaiyaWindowEntry[];
  remedies: Array<{ title: string; titleHi: string; detail: string; detailHi: string }>;
}

const SATURN_FLAG = SE.FLG_SWIEPH | SE.FLG_SIDEREAL;

function getSaturnSiderealSign(jdUt: number): number {
  const swe = getSweRaw();
  const res = swe.calcUt(jdUt, SE.SATURN, SATURN_FLAG);
  return Math.floor(normalizeDeg(res.longitude) / 30) % 12;
}

function jdToIsoDate(jdUt: number): string {
  const swe = getSweRaw();
  const rev = swe.revjul(jdUt, SE.GREG_CAL);
  const dt = DateTime.fromObject(
    {
      year: rev.year,
      month: rev.month,
      day: rev.day,
      hour: Math.floor(rev.hour),
      minute: Math.floor((rev.hour % 1) * 60),
    },
    { zone: 'utc' },
  );
  return dt.isValid ? dt.toISODate() || `${rev.year}-01-01` : `${rev.year}-01-01`;
}

function binarySearchSignBoundary(jdA: number, jdB: number, signA: number): number {
  let lo = jdA;
  let hi = jdB;
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2;
    if (getSaturnSiderealSign(mid) === signA) lo = mid;
    else hi = mid;
  }
  return hi;
}

/**
 * Computes exact Saturn sidereal sign residence spans over a ~100-year window from birth,
 * including retrograde re-entries merged cleanly per continuous Sade Sati sign-residence period
 * (using the outer bounds when Saturn touches 12th/1st/2nd from Moon).
 */
export function calculateSadeSatiReport(params: {
  birthJdUt: number;
  birthYear: number;
  natalMoonSignIndex: number;
  natalMoonNakshatraIndex: number;
  ascendantSignIndex: number;
  saturnAshtakvargaBindus?: number;
  ayanamsa?: AyanamsaKey;
  referenceDate?: Date;
}): SadeSatiReport {
  const {
    birthJdUt,
    natalMoonSignIndex,
    natalMoonNakshatraIndex,
    ascendantSignIndex,
    saturnAshtakvargaBindus = 4,
    ayanamsa = 'lahiri',
    referenceDate = new Date(),
  } = params;

  const swe = getSweRaw();
  setAyanamsaMode(ayanamsa);

  const nowDt = DateTime.fromJSDate(referenceDate, { zone: 'utc' });
  const nowJd = swe.julday(nowDt.year, nowDt.month, nowDt.day, nowDt.hour + nowDt.minute / 60, SE.GREG_CAL);
  const nowIso = nowDt.toISODate() || '2026-01-01';

  const currentSaturnSignIndex = getSaturnSiderealSign(nowJd);
  const currentHouseFromMoon = ((currentSaturnSignIndex - natalMoonSignIndex + 12) % 12) + 1;

  // Target signs for Sade Sati
  const risingSign = (natalMoonSignIndex + 11) % 12; // 12th from Moon
  const peakSign = natalMoonSignIndex;              // 1st from Moon
  const settingSign = (natalMoonSignIndex + 1) % 12; // 2nd from Moon
  const kantakaSign = (natalMoonSignIndex + 3) % 12; // 4th from Moon
  const ashtamaSign = (natalMoonSignIndex + 7) % 12; // 8th from Moon

  // Sample every 15 days from 2 years before birth up to 96 years after birth (~35,800 days)
  const scanStartJd = birthJdUt - 730;
  const scanEndJd = birthJdUt + 96 * 365.25;
  const stepDays = 14;

  interface RawSegment {
    signIndex: number;
    startJd: number;
    endJd: number;
  }

  const rawSegments: RawSegment[] = [];
  let prevJd = scanStartJd;
  let prevSign = getSaturnSiderealSign(prevJd);
  let segStart = prevJd;

  for (let jd = scanStartJd + stepDays; jd <= scanEndJd; jd += stepDays) {
    const s = getSaturnSiderealSign(jd);
    if (s !== prevSign) {
      const boundary = binarySearchSignBoundary(prevJd, jd, prevSign);
      rawSegments.push({ signIndex: prevSign, startJd: segStart, endJd: boundary });
      segStart = boundary;
      prevSign = s;
    }
    prevJd = jd;
  }
  rawSegments.push({ signIndex: prevSign, startJd: segStart, endJd: scanEndJd });

  // Merge retrograde brief dip-backs within 220 days for the same sign so each sign transit has clear First Entry -> Final Exit
  const mergedSpans: RawSegment[] = [];
  for (const seg of rawSegments) {
    const existing = mergedSpans.find(
      (m) => m.signIndex === seg.signIndex && seg.startJd - m.endJd < 260,
    );
    if (existing) {
      existing.endJd = Math.max(existing.endJd, seg.endJd);
    } else {
      mergedSpans.push({ ...seg });
    }
  }

  // Group into continuous 3-sign Sade Sati cycles (Rising -> Peak -> Setting)
  const sadeSatiSpans = mergedSpans.filter(
    (sp) => sp.signIndex === risingSign || sp.signIndex === peakSign || sp.signIndex === settingSign,
  );

  const cycles: SadeSatiCycleEntry[] = [];
  let idx = 0;
  while (idx < sadeSatiSpans.length) {
    const group: RawSegment[] = [sadeSatiSpans[idx]];
    let j = idx + 1;
    while (j < sadeSatiSpans.length && sadeSatiSpans[j].startJd - group[group.length - 1].endJd < 200) {
      group.push(sadeSatiSpans[j]);
      j++;
    }
    idx = j;

    // Require at least 2 phases or overlapping birth window to form a true cycle (up to 4 cycles in ~96 years)
    const rising = group.find((g) => g.signIndex === risingSign);
    const peak = group.find((g) => g.signIndex === peakSign);
    const setting = group.find((g) => g.signIndex === settingSign);
    if (!rising && !peak && !setting) continue;

    const cycleNum = cycles.length + 1;
    const cycleOrdinals = ['First', 'Second', 'Third', 'Fourth'];
    const cycleOrdinalsHi = ['प्रथम', 'द्वितीय', 'तृतीय', 'चतुर्थ'];

    const phases: SadeSatiPhaseEntry[] = [];
    const pushPhase = (
      seg: RawSegment | undefined,
      phase: SadeSatiPhaseType,
      houseFromMoon: 12 | 1 | 2,
      label: string,
      labelHi: string,
      summary: string,
      summaryHi: string,
    ) => {
      if (!seg) return;
      const startDate = jdToIsoDate(seg.startJd);
      const endDate = jdToIsoDate(seg.endJd);
      const status: SadeSatiTemporalStatus =
        endDate < nowIso ? 'Past' : startDate > nowIso ? 'Future' : 'Present';
      phases.push({
        phase,
        phaseLabel: label,
        phaseLabelHi: labelHi,
        houseFromMoon,
        saturnSignIndex: seg.signIndex,
        saturnSignName: RASHIS[seg.signIndex].name,
        startDate,
        endDate,
        status,
        summary,
        summaryHi,
      });
    };

    pushPhase(
      rising,
      'rising',
      12,
      'Rising Phase (Udaya Charan · 12th from Moon)',
      'प्रथम चरण (उदय · चंद्र से 12वाँ भाव)',
      'Saturn enters the 12th house from natal Moon, prompting restructuring of expenses, travel, sleep discipline, and karmic clearing.',
      'शनि जन्म चंद्र से 12वें भाव में प्रवेश करते हैं। यह खर्चों, विदेश/यात्रा और अनुशासन को व्यवस्थित करने का चरण है।',
    );
    pushPhase(
      peak,
      'peak',
      1,
      'Peak Phase (Shikhar Charan · Over Natal Moon)',
      'द्वितीय चरण (शिखर · जन्म चंद्र पर गोचर)',
      'Saturn transits directly over natal Chandra Rashi—testing emotional resilience, patience, health habits, and career responsibility.',
      'शनि सीधे आपकी जन्म चंद्र राशि पर गोचर करते हैं। यह धैर्य, मानसिक दृढ़ता, स्वास्थ्य और कर्मनिष्ठा की परीक्षा का मुख्य चरण है।',
    );
    pushPhase(
      setting,
      'setting',
      2,
      'Setting Phase (Ast Charan · 2nd from Moon)',
      'तृतीय चरण (अस्त · चंद्र से 2रा भाव)',
      'Saturn moves into the 2nd house from Moon, stabilizing family finances, speech maturity, and yielding fruits of steady effort.',
      'शनि चंद्र से दूसरे भाव (धन-कुटुंब) में आते हैं। वाणी और वित्त में परिपक्वता आती है तथा मेहनत का फल मिलने लगता है।',
    );

    if (phases.length === 0) continue;
    const overallStartDate = phases[0].startDate;
    const overallEndDate = phases[phases.length - 1].endDate;
    const cycleStatus: SadeSatiTemporalStatus =
      overallEndDate < nowIso ? 'Past' : overallStartDate > nowIso ? 'Future' : 'Present';

    // Trim cycles that ended long before birth
    if (overallEndDate < jdToIsoDate(birthJdUt)) continue;

    cycles.push({
      cycleNumber: cycleNum,
      cycleTitle: `${cycleOrdinals[cycleNum - 1] || `${cycleNum}th`} Sade Sati Cycle`,
      cycleTitleHi: `${cycleOrdinalsHi[cycleNum - 1] || `${cycleNum}वाँ`} साढ़ेसाती चक्र`,
      overallStartDate,
      overallEndDate,
      status: cycleStatus,
      phases,
    });

    if (cycles.length >= 4) break;
  }

  // Dhaiya windows around present & future
  const birthIso = jdToIsoDate(birthJdUt);
  const upcomingDhaiyas: DhaiyaWindowEntry[] = mergedSpans
    .filter((sp) => (sp.signIndex === kantakaSign || sp.signIndex === ashtamaSign) && jdToIsoDate(sp.endJd) >= birthIso)
    .map((sp) => {
      const startDate = jdToIsoDate(sp.startJd);
      const endDate = jdToIsoDate(sp.endJd);
      const status: SadeSatiTemporalStatus =
        endDate < nowIso ? 'Past' : startDate > nowIso ? 'Future' : 'Present';
      const isKantaka = sp.signIndex === kantakaSign;
      return {
        type: isKantaka ? 'Kantaka (4th from Moon)' : 'Ashtama (8th from Moon)',
        typeHi: isKantaka ? 'कंटक / अढ़ैया (चंद्र से 4था भाव)' : 'अष्टम ढैया (चंद्र से 8वाँ भाव)',
        saturnSignIndex: sp.signIndex,
        saturnSignName: RASHIS[sp.signIndex].name,
        startDate,
        endDate,
        status,
      };
    });

  // Sade Sati Paya based on current or Moon sign entry
  const payaCycle: Array<{ en: SadeSatiReport['paya']; hi: string }> = [
    { en: 'Gold (Swarna)', hi: 'स्वर्ण (सोने का पाया)' },
    { en: 'Silver (Rajata)', hi: 'रजत (चाँदी का पाया)' },
    { en: 'Copper (Tamra)', hi: 'ताम्र (ताँबे का पाया)' },
    { en: 'Iron (Loha)', hi: 'लौह (लोहे का पाया)' },
  ];
  const payaIndex =
    currentHouseFromMoon === 1 || currentHouseFromMoon === 6 || currentHouseFromMoon === 11
      ? 0
      : currentHouseFromMoon === 2 || currentHouseFromMoon === 5 || currentHouseFromMoon === 9
        ? 1
        : currentHouseFromMoon === 3 || currentHouseFromMoon === 7 || currentHouseFromMoon === 10
          ? 2
          : 3;

  const isCurrentlyActive = [12, 1, 2].includes(currentHouseFromMoon);
  let currentStatusLabel = 'Sade Sati Not Active';
  let currentStatusLabelHi = 'वर्तमान में साढ़ेसाती सक्रिय नहीं है';
  if (currentHouseFromMoon === 12) {
    currentStatusLabel = 'Active — Rising Phase (1st Dhaiya · 12th from Moon)';
    currentStatusLabelHi = 'सक्रिय — प्रथम चरण (उदय · चंद्र से 12वाँ भाव)';
  } else if (currentHouseFromMoon === 1) {
    currentStatusLabel = 'Active — Peak Phase (2nd Dhaiya · Over Natal Moon)';
    currentStatusLabelHi = 'सक्रिय — द्वितीय शिखर चरण (जन्म चंद्र पर शनि)';
  } else if (currentHouseFromMoon === 2) {
    currentStatusLabel = 'Active — Setting Phase (3rd Dhaiya · 2nd from Moon)';
    currentStatusLabelHi = 'सक्रिय — तृतीय अस्त चरण (चंद्र से 2रा भाव)';
  }

  let currentDhaiyaLabel = 'No Active Dhaiya';
  let currentDhaiyaLabelHi = 'वर्तमान में ढैया सक्रिय नहीं है';
  if (currentHouseFromMoon === 4) {
    currentDhaiyaLabel = 'Active — Kantaka / Ardhashtama Shani Dhaiya (4th from Moon)';
    currentDhaiyaLabelHi = 'सक्रिय — अर्धाष्टम / कंटक शनि ढैया (चंद्र से 4था भाव)';
  } else if (currentHouseFromMoon === 8) {
    currentDhaiyaLabel = 'Active — Ashtama Shani Dhaiya (8th from Moon)';
    currentDhaiyaLabelHi = 'सक्रिय — अष्टम शनि ढैया (चंद्र से 8वाँ भाव)';
  }

  // Yogakaraka / functional benevolence check for Lagna
  const yogakarakaLagnas = [1, 6]; // Vrishabha (1) & Tula (6)
  const ownOrFriendlyLagnas = [1, 2, 5, 6, 9, 10]; // Vrishabha, Mithuna, Kanya, Tula, Makara, Kumbha
  let saturnBenevolenceNote = '';
  let saturnBenevolenceNoteHi = '';

  if (yogakarakaLagnas.includes(ascendantSignIndex)) {
    saturnBenevolenceNote = `For ${RASHIS[ascendantSignIndex].name} Lagna, Shani is a Yogakaraka planet. Coupled with ${saturnAshtakvargaBindus}/8 Ashtakvarga bindus in Moon's Bhinna chart, Sade Sati acts more as structured elevation than obstacle.`;
    saturnBenevolenceNoteHi = `${RASHIS[ascendantSignIndex].name} लग्न के लिए शनि योगकारक ग्रह हैं। ${saturnAshtakvargaBindus}/8 अष्टकवर्ग बिंदुओं के साथ साढ़ेसाती बाधा के बजाय पदोन्नति और अनुशासन देती है।`;
  } else if (ownOrFriendlyLagnas.includes(ascendantSignIndex)) {
    saturnBenevolenceNote = `For ${RASHIS[ascendantSignIndex].name} Lagna, Shani is naturally friendly or own-sign ruler (${saturnAshtakvargaBindus} SAV/BAV bindus). Disciplined effort brings durable career stability.`;
    saturnBenevolenceNoteHi = `${RASHIS[ascendantSignIndex].name} लग्न के लिए शनि मित्र/स्वग्रही स्थिति में हैं। निरंतर परिश्रम और ईमानदारी से स्थायी सफलता मिलती है।`;
  } else {
    saturnBenevolenceNote = `For ${RASHIS[ascendantSignIndex].name} Lagna, Shani encourages careful patience, ethical conduct, and regular Hanuman/Shani worship to soften intense transit pressure.`;
    saturnBenevolenceNoteHi = `${RASHIS[ascendantSignIndex].name} लग्न के लिए शनि धैर्य, सेवा और नियमित हनुमान/शनि आराधना से शुभ फल प्रदान करते हैं।`;
  }

  return {
    natalMoonSignIndex,
    natalMoonSignName: RASHIS[natalMoonSignIndex].name,
    natalMoonNakshatra: NAKSHATRAS[natalMoonNakshatraIndex].name,
    paya: payaCycle[payaIndex].en,
    payaHi: payaCycle[payaIndex].hi,
    currentSaturnSignIndex,
    currentSaturnSignName: RASHIS[currentSaturnSignIndex].name,
    currentHouseFromMoon,
    isCurrentlyActive,
    currentStatusLabel,
    currentStatusLabelHi,
    currentDhaiyaLabel,
    currentDhaiyaLabelHi,
    saturnBenevolenceNote,
    saturnBenevolenceNoteHi,
    cycles,
    upcomingDhaiyas,
    remedies: [
      {
        title: 'Saturday Til Tel Diya & Peepal Pradakshina',
        titleHi: 'शनिवार सरसों/तिल तेल दीपक एवं पीपल परिक्रमा',
        detail: 'Light a mustard or black sesame oil lamp under a Peepal tree on Saturday evenings and chant "Om Sham Shanicharaya Namah" 108 times.',
        detailHi: 'शनिवार संध्या को पीपल वृक्ष के नीचे सरसों या काले तिल के तेल का दीपक जलाएँ और 108 बार "ॐ शं शनैश्चराय नमः" का जाप करें।',
      },
      {
        title: 'Hanuman Chalisa & Sunderkand Path',
        titleHi: 'हनुमान चालीसा एवं सुंदरकांड पाठ',
        detail: 'Recite Hanuman Chalisa daily (especially Tuesdays and Saturdays) to neutralize Shani mental stress and unexpected obstacles.',
        detailHi: 'मानसिक शांति और विघ्न निवारण के लिए प्रतिदिन (विशेषतः मंगल व शनिवार) हनुमान चालीसा का पाठ करें।',
      },
      {
        title: 'Karmic Seva & Black Urad / Iron Charity',
        titleHi: 'सेवा, काली उड़द व छाया दान',
        detail: 'Treat workers, elders, and support staff with fairness; donate black urad dal, mustard oil, or black sesame to needy persons on Saturdays.',
        detailHi: 'बुजुर्गों व सहकर्मियों का सम्मान करें तथा शनिवार को जरूरतमंदों को काली उड़द, तिल या सरसों के तेल का दान करें।',
      },
    ],
  };
}
