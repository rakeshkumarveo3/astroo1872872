import { DateTime } from 'luxon';
import { getSweRaw, normalizeDeg, SE } from './sweph.ts';

function reduceToSingleDigit(n: number, allowMaster = false): number {
  let curr = Math.abs(Math.floor(n));
  while (curr > 9) {
    if (allowMaster && (curr === 11 || curr === 22 || curr === 33)) break;
    curr = String(curr)
      .split('')
      .reduce((a, d) => a + Number(d), 0);
  }
  return curr;
}

const CHALDEAN_MAP: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

const PYTHAGOREAN_MAP: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

const NUMBER_PLANETS: Record<number, { planet: string; traits: string }> = {
  1: { planet: 'Sun (Surya)', traits: 'Leadership, independence, vitality, originality.' },
  2: { planet: 'Moon (Chandra)', traits: 'Intuition, diplomacy, emotional depth, harmony.' },
  3: { planet: 'Jupiter (Guru)', traits: 'Wisdom, expansion, counsel, optimism.' },
  4: { planet: 'Rahu (Uranus)', traits: 'Discipline, unconventional problem-solving, structure.' },
  5: { planet: 'Mercury (Budha)', traits: 'Adaptability, commerce, wit, communication.' },
  6: { planet: 'Venus (Shukra)', traits: 'Care, aesthetics, domestic harmony, responsibility.' },
  7: { planet: 'Ketu (Neptune)', traits: 'Research, introspection, spiritual inquiry.' },
  8: { planet: 'Saturn (Shani)', traits: 'Endurance, justice, material mastery, patience.' },
  9: { planet: 'Mars (Mangal)', traits: 'Courage, humanitarian drive, determination.' },
};

export interface NumerologyReport {
  disclaimer: string;
  birthDate: string;
  name: string;
  mulank: number;
  mulankPlanet: string;
  bhagyank: number;
  bhagyankPlanet: string;
  lifePath: number;
  chaldeanNameNumber: number;
  chaldeanCompound: number;
  pythagoreanNameNumber: number;
  luckyNumbers: number[];
  loShuGrid: Record<number, number>;
  loShuPlanes: { name: string; numbers: number[]; status: 'Complete' | 'Partial' | 'Missing' }[];
}

export function calculateNumerology(birthDate: string, name: string): NumerologyReport {
  const [yStr, mStr, dStr] = birthDate.split('-');
  const day = Number(dStr) || 1;
  const month = Number(mStr) || 1;
  const year = Number(yStr) || 2000;

  const mulank = reduceToSingleDigit(day, false);
  const allDigitsSum = `${yStr}${mStr}${dStr}`
    .replace(/\D/g, '')
    .split('')
    .reduce((a, c) => a + Number(c), 0);
  const bhagyank = reduceToSingleDigit(allDigitsSum, false);
  const lifePath = reduceToSingleDigit(
    reduceToSingleDigit(year, true) + reduceToSingleDigit(month, true) + reduceToSingleDigit(day, true),
    true,
  );

  const cleanLetters = name.toUpperCase().replace(/[^A-Z]/g, '');
  let chaldeanCompound = 0;
  let pythSum = 0;
  for (const ch of cleanLetters) {
    chaldeanCompound += CHALDEAN_MAP[ch] ?? 0;
    pythSum += PYTHAGOREAN_MAP[ch] ?? 0;
  }

  const chaldeanNameNumber = cleanLetters.length ? reduceToSingleDigit(chaldeanCompound, false) : 0;
  const pythagoreanNameNumber = cleanLetters.length ? reduceToSingleDigit(pythSum, false) : 0;

  // Lo Shu Grid counts (1..9 from DOB digits)
  const loShuGrid: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  for (const ch of `${yStr}${mStr}${dStr}`.replace(/\D/g, '')) {
    const n = Number(ch);
    if (n >= 1 && n <= 9) loShuGrid[n]++;
  }

  const checkPlane = (nums: number[]) => {
    const present = nums.filter((n) => loShuGrid[n] > 0).length;
    return present === 3 ? 'Complete' : present > 0 ? 'Partial' : 'Missing';
  };

  const loShuPlanes: NumerologyReport['loShuPlanes'] = [
    { name: 'Mental Plane (4-9-2)', numbers: [4, 9, 2], status: checkPlane([4, 9, 2]) },
    { name: 'Emotional Plane (3-5-7)', numbers: [3, 5, 7], status: checkPlane([3, 5, 7]) },
    { name: 'Practical Plane (8-1-6)', numbers: [8, 1, 6], status: checkPlane([8, 1, 6]) },
    { name: 'Thought Plane (4-3-8)', numbers: [4, 3, 8], status: checkPlane([4, 3, 8]) },
    { name: 'Will Plane (9-5-1)', numbers: [9, 5, 1], status: checkPlane([9, 5, 1]) },
    { name: 'Action Plane (2-7-6)', numbers: [2, 7, 6], status: checkPlane([2, 7, 6]) },
  ];

  const luckyNumbers = Array.from(new Set([mulank, bhagyank, chaldeanNameNumber].filter((n) => n > 0)));

  return {
    disclaimer: 'Numerology uses deterministic Chaldean, Pythagorean, and Vedic Mulank/Bhagyank digit-reduction systems. It is independent of Swiss Ephemeris astronomical calculations.',
    birthDate,
    name,
    mulank,
    mulankPlanet: NUMBER_PLANETS[mulank]?.planet ?? '',
    bhagyank,
    bhagyankPlanet: NUMBER_PLANETS[bhagyank]?.planet ?? '',
    lifePath,
    chaldeanNameNumber,
    chaldeanCompound,
    pythagoreanNameNumber,
    luckyNumbers,
    loShuGrid,
    loShuPlanes,
  };
}

export function calculateMobileNumerology(mobile: string) {
  const digits = mobile.replace(/\D/g, '');
  const total = digits.split('').reduce((a, d) => a + Number(d), 0);
  const root = reduceToSingleDigit(total, false);
  return {
    digits,
    compoundTotal: total,
    rootNumber: root,
    planetInfo: NUMBER_PLANETS[root] ?? { planet: 'Unknown', traits: '' },
    disclaimer: 'Deterministic Chaldean/Vedic digit sum of mobile digits.',
  };
}

export function calculateVehicleNumerology(regNumber: string) {
  const clean = regNumber.toUpperCase().replace(/[^A-Z0-9]/g, '');
  let total = 0;
  for (const ch of clean) {
    if (/[0-9]/.test(ch)) total += Number(ch);
    else total += CHALDEAN_MAP[ch] ?? 0;
  }
  const root = reduceToSingleDigit(total, false);
  return {
    cleanedRegistration: clean,
    compoundTotal: total,
    rootNumber: root,
    planetInfo: NUMBER_PLANETS[root] ?? { planet: 'Unknown', traits: '' },
  };
}

export function calculateFlames(nameA: string, nameB: string) {
  const arrA = nameA.toLowerCase().replace(/[^a-z]/g, '').split('');
  const arrB = nameB.toLowerCase().replace(/[^a-z]/g, '').split('');
  for (let i = 0; i < arrA.length; i++) {
    const idx = arrB.indexOf(arrA[i]);
    if (idx !== -1) {
      arrA[i] = '';
      arrB[idx] = '';
    }
  }
  const remainingCount = arrA.filter(Boolean).length + arrB.filter(Boolean).length;
  const meanings: Record<string, string> = {
    F: 'Friendship — Warm companionship and shared trust',
    L: 'Love — Deep romantic affinity',
    A: 'Affection — Care and emotional closeness',
    M: 'Marriage — Long-term commitment potential',
    E: 'Engagement / Contrast — Requires patience and understanding',
    S: 'Sibling / Support — Protective bond',
  };
  const letters = ['F', 'L', 'A', 'M', 'E', 'S'];
  if (remainingCount === 0) {
    return { remainingCount: 0, letter: 'F', result: meanings.F };
  }
  let idx = 0;
  while (letters.length > 1) {
    idx = (idx + remainingCount - 1) % letters.length;
    letters.splice(idx, 1);
    if (idx === letters.length) idx = 0;
  }
  const win = letters[0];
  return { remainingCount, letter: win, result: meanings[win] };
}

export function calculateAgeDetailed(birthDate: string, referenceDate?: string) {
  const dob = DateTime.fromISO(birthDate);
  const ref = referenceDate ? DateTime.fromISO(referenceDate) : DateTime.now();
  if (!dob.isValid || !ref.isValid) throw new Error('Invalid date provided.');
  const diff = ref.diff(dob, ['years', 'months', 'days']).toObject();
  const totalDays = Math.floor(ref.diff(dob, 'days').days);
  return {
    years: Math.floor(diff.years ?? 0),
    months: Math.floor(diff.months ?? 0),
    days: Math.floor(diff.days ?? 0),
    totalDays,
    nextBirthdayDays: Math.ceil(
      dob.set({ year: ref.year }).diff(ref, 'days').days >= 0
        ? dob.set({ year: ref.year }).diff(ref, 'days').days
        : dob.set({ year: ref.year + 1 }).diff(ref, 'days').days,
    ),
  };
}

export function calculateMoonPhaseLive(dateIso?: string) {
  const dt = dateIso ? DateTime.fromISO(dateIso, { zone: 'utc' }) : DateTime.utc();
  const swe = getSweRaw();
  const jd = swe.julday(dt.year, dt.month, dt.day, dt.hour + dt.minute / 60, SE.GREG_CAL);
  const pheno = swe.phenoUt(jd, SE.MOON, SE.FLG_SWIEPH);
  const sun = swe.calcUt(jd, SE.SUN, SE.FLG_SWIEPH);
  const moon = swe.calcUt(jd, SE.MOON, SE.FLG_SWIEPH);
  const elong = normalizeDeg(moon.longitude - sun.longitude);

  let phaseName = 'Waxing Crescent';
  if (elong < 11.25 || elong >= 348.75) phaseName = 'New Moon (Amavasya)';
  else if (elong < 78.75) phaseName = 'Waxing Crescent';
  else if (elong < 101.25) phaseName = 'First Quarter';
  else if (elong < 168.75) phaseName = 'Waxing Gibbous';
  else if (elong < 191.25) phaseName = 'Full Moon (Purnima)';
  else if (elong < 258.75) phaseName = 'Waning Gibbous';
  else if (elong < 281.25) phaseName = 'Last Quarter';
  else phaseName = 'Waning Crescent';

  return {
    dateUtc: dt.toISO(),
    illuminationPercent: Number((pheno.phase * 100).toFixed(2)),
    elongationDegrees: Number(elong.toFixed(2)),
    phaseName,
    source: `Swiss Ephemeris v${swe.version()}`,
  };
}

// Chaldean friendly planet numbers (traditional Vedic/Chaldean number harmony)
const PLANET_FRIENDLY_NUMBERS: Record<number, number[]> = {
  1: [1, 2, 3, 5, 9],
  2: [1, 2, 3, 5],
  3: [1, 2, 3, 5, 9],
  4: [1, 5, 6, 8],
  5: [1, 2, 3, 5, 6],
  6: [4, 5, 6, 8],
  7: [1, 2, 3, 5],
  8: [4, 5, 6, 8],
  9: [1, 2, 3, 9],
};

const AUSPICIOUS_COMPOUND_NUMBERS: Record<number, string> = {
  10: 'Wheel of Fortune — Rise, honour, and self-mastery',
  14: 'Movement & Communication — Strong business & travel success',
  15: 'Magnetic Harmony — Eloquence, charm, and material grace',
  19: 'Prince of Heaven — Sun brilliance, recovery, and leadership',
  21: 'Crown of the Magi — Attainment after steady effort',
  23: 'Royal Star of the Lion — Protection, talent, and support from seniors',
  24: 'Venus Blessing — Affection, artistic gain, and partnership stability',
  27: 'The Sceptre — Creative authority and courageous execution',
  32: 'Communication & Diplomacy — Travel, alliance, and social influence',
  33: 'Master Teacher Vibration — Service, family prosperity, and grace',
  37: 'Royal Partnership — Fortunate friendships and harmonious union',
  41: 'Charismatic Mastery — Leadership and persuasive presence',
  45: 'Success Through Strategy — Sharp intellect and steady ascent',
  46: 'Crowned Venus — Prosperity, comfort, and creative respect',
  50: 'Mercury Expansion — Versatile expression and commerce',
};

function computeVowelSoulNumber(name: string): number {
  const vowels = name.toUpperCase().replace(/[^AEIOU]/g, '');
  let sum = 0;
  for (const v of vowels) sum += PYTHAGOREAN_MAP[v] ?? 0;
  return vowels.length ? reduceToSingleDigit(sum, false) : 0;
}

function getDobRoot(birthDate?: string): number | null {
  if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return null;
  const digits = birthDate.replace(/\D/g, '');
  const sum = digits.split('').reduce((a, d) => a + Number(d), 0);
  return reduceToSingleDigit(sum, false);
}

export function calculateNameCompatibility(nameA: string, nameB: string) {
  const cleanA = nameA.toUpperCase().replace(/[^A-Z]/g, '');
  const cleanB = nameB.toUpperCase().replace(/[^A-Z]/g, '');
  if (!cleanA || !cleanB) throw new Error('Please enter both names using alphabetic characters.');

  let chaldeanSumA = 0;
  let chaldeanSumB = 0;
  let pythSumA = 0;
  let pythSumB = 0;
  for (const ch of cleanA) {
    chaldeanSumA += CHALDEAN_MAP[ch] ?? 0;
    pythSumA += PYTHAGOREAN_MAP[ch] ?? 0;
  }
  for (const ch of cleanB) {
    chaldeanSumB += CHALDEAN_MAP[ch] ?? 0;
    pythSumB += PYTHAGOREAN_MAP[ch] ?? 0;
  }

  const rootA = reduceToSingleDigit(chaldeanSumA, false);
  const rootB = reduceToSingleDigit(chaldeanSumB, false);
  const pythA = reduceToSingleDigit(pythSumA, false);
  const pythB = reduceToSingleDigit(pythSumB, false);
  const soulA = computeVowelSoulNumber(cleanA);
  const soulB = computeVowelSoulNumber(cleanB);

  const aFriendlyB = PLANET_FRIENDLY_NUMBERS[rootA]?.includes(rootB) ?? false;
  const bFriendlyA = PLANET_FRIENDLY_NUMBERS[rootB]?.includes(rootA) ?? false;

  const setA = new Set(cleanA.split(''));
  const setB = new Set(cleanB.split(''));
  const sharedLetters = Array.from(setA).filter((ch) => setB.has(ch));

  let score = 56;
  if (aFriendlyB && bFriendlyA) score += 24;
  else if (aFriendlyB || bFriendlyA) score += 13;
  if (rootA === rootB) score += 6;
  if (PLANET_FRIENDLY_NUMBERS[pythA]?.includes(pythB)) score += 9;
  if (soulA > 0 && soulB > 0 && (soulA === soulB || PLANET_FRIENDLY_NUMBERS[soulA]?.includes(soulB))) score += 7;
  score += Math.min(8, sharedLetters.length * 2);
  score = Math.min(98, Math.max(42, score));

  const harmonyLabel =
    score >= 82
      ? 'Strong Mutual Resonance'
      : score >= 68
        ? 'Supportive & Balanced'
        : 'Complementary — Requires Conscious Communication';

  return {
    nameA: nameA.trim(),
    nameB: nameB.trim(),
    chaldeanA: { compound: chaldeanSumA, root: rootA, planet: NUMBER_PLANETS[rootA]?.planet ?? '' },
    chaldeanB: { compound: chaldeanSumB, root: rootB, planet: NUMBER_PLANETS[rootB]?.planet ?? '' },
    pythagoreanA: pythA,
    pythagoreanB: pythB,
    soulUrgeA: soulA,
    soulUrgeB: soulB,
    sharedLetters,
    compatibilityScore: score,
    harmonyLabel,
    note:
      'Computed deterministically from Chaldean compound values, Pythagorean Soul Urge vowels, and planetary number friendship matrices.',
  };
}

export function calculateLoveCompatibility(nameA: string, nameB: string, dobA?: string, dobB?: string) {
  const base = calculateNameCompatibility(nameA, nameB);
  const rootDobA = getDobRoot(dobA);
  const rootDobB = getDobRoot(dobB);

  let dobBonus = 0;
  let dobNote = 'Add both birth dates for deeper Bhagyank planetary alignment.';
  if (rootDobA && rootDobB) {
    const f1 = PLANET_FRIENDLY_NUMBERS[rootDobA]?.includes(rootDobB);
    const f2 = PLANET_FRIENDLY_NUMBERS[rootDobB]?.includes(rootDobA);
    if (f1 && f2) {
      dobBonus = 9;
      dobNote = `Birth Destiny numbers (${rootDobA} & ${rootDobB}) are mutually friendly (${NUMBER_PLANETS[rootDobA]?.planet} & ${NUMBER_PLANETS[rootDobB]?.planet}).`;
    } else if (f1 || f2) {
      dobBonus = 4;
      dobNote = `Birth Destiny numbers (${rootDobA} & ${rootDobB}) carry partial warmth.`;
    } else {
      dobBonus = -4;
      dobNote = `Birth Destiny numbers (${rootDobA} & ${rootDobB}) hold distinct rhythms — patience nurtures balance.`;
    }
  }

  const loveScore = Math.min(99, Math.max(40, base.compatibilityScore + dobBonus));
  const emotionalAffinity = Math.min(99, Math.max(45, loveScore + ((base.soulUrgeA + base.soulUrgeB) % 7) - 3));
  const intellectualSync = Math.min(99, Math.max(45, loveScore + ((base.pythagoreanA + base.pythagoreanB) % 6) - 2));
  const longTermStability = Math.min(99, Math.max(44, Math.round((loveScore + emotionalAffinity) / 2)));

  return {
    ...base,
    loveScore,
    emotionalAffinity,
    intellectualSync,
    longTermStability,
    dobNote,
    verdict:
      loveScore >= 82
        ? 'Deep Romantic Affinity — Natural warmth and shared rhythm'
        : loveScore >= 68
          ? 'Harmonious Connection — Strong friendship forms the anchor'
          : 'Contrasting Energies — Growth comes from mindful listening',
  };
}

export function calculateFriendshipCompatibility(nameA: string, nameB: string, dobA?: string, dobB?: string) {
  const base = calculateNameCompatibility(nameA, nameB);
  const rootDobA = getDobRoot(dobA);
  const rootDobB = getDobRoot(dobB);
  const dobBoost =
    rootDobA && rootDobB
      ? PLANET_FRIENDLY_NUMBERS[rootDobA]?.includes(rootDobB)
        ? 7
        : 1
      : 0;
  const friendshipScore = Math.min(99, Math.max(46, Math.round(base.compatibilityScore * 0.94 + dobBoost + base.sharedLetters.length)));
  const trustIndex = Math.min(99, Math.max(50, friendshipScore + ((base.chaldeanA.root + base.chaldeanB.root) % 5) - 2));
  const adventureSync = Math.min(99, Math.max(48, friendshipScore - 2 + (base.sharedLetters.length % 6)));

  return {
    ...base,
    friendshipScore,
    trustIndex,
    adventureSync,
    bondArchetype:
      friendshipScore >= 82
        ? 'Lifelong Confidants — Effortless loyalty and mutual encouragement'
        : friendshipScore >= 68
          ? 'Dependable Allies — Balanced perspective and steady trust'
          : 'Complementary Pair — Different strengths sharpen one another',
  };
}

export function calculateLuckyNameNumerology(name: string, birthDate: string) {
  const num = calculateNumerology(birthDate, name);
  const cleanName = name.toUpperCase().replace(/[^A-Z]/g, '');
  if (!cleanName) throw new Error('Please enter a valid full name.');

  const friendlyToMulank = PLANET_FRIENDLY_NUMBERS[num.mulank] ?? [1, 3, 5, 6];
  const friendlyToBhagyank = PLANET_FRIENDLY_NUMBERS[num.bhagyank] ?? [1, 3, 5, 6];
  const harmoniousRoots = friendlyToMulank.filter((n) => friendlyToBhagyank.includes(n));
  const bestTargetRoots = harmoniousRoots.length > 0 ? harmoniousRoots : friendlyToMulank;

  const isMulankFriendly = friendlyToMulank.includes(num.chaldeanNameNumber);
  const isBhagyankFriendly = friendlyToBhagyank.includes(num.chaldeanNameNumber);

  const verdict =
    isMulankFriendly && isBhagyankFriendly
      ? 'Highly Auspicious Name Spelling'
      : isMulankFriendly || isBhagyankFriendly
        ? 'Moderately Supportive Spelling'
        : 'Friction Alert — Minor Spelling Alignment Recommended';

  // Suggest auspicious Chaldean compound totals near current total
  const auspiciousSuggestions: Array<{
    targetCompound: number;
    rootNumber: number;
    planet: string;
    meaning: string;
    delta: number;
    adjustmentIdea: string;
  }> = [];

  for (const [compStr, meaning] of Object.entries(AUSPICIOUS_COMPOUND_NUMBERS)) {
    const comp = Number(compStr);
    const root = reduceToSingleDigit(comp, false);
    if (!bestTargetRoots.includes(root)) continue;
    const delta = comp - num.chaldeanCompound;
    if (delta >= -4 && delta <= 12) {
      let adjustmentIdea = 'Current spelling matches this sacred vibration.';
      if (delta > 0) {
        const matchLetters = Object.entries(CHALDEAN_MAP)
          .filter(([, val]) => val === delta)
          .map(([ltr]) => ltr);
        adjustmentIdea =
          matchLetters.length > 0
            ? `Adding +${delta} (such as doubling or inserting '${matchLetters.slice(0, 3).join("' / '")}') shifts your Chaldean total to ${comp}.`
            : `Shifting letters by +${delta} places your total at ${comp}.`;
      } else if (delta < 0) {
        adjustmentIdea = `Trimming ${Math.abs(delta)} points from your spelling brings your Chaldean total to ${comp}.`;
      }
      auspiciousSuggestions.push({
        targetCompound: comp,
        rootNumber: root,
        planet: NUMBER_PLANETS[root]?.planet ?? '',
        meaning,
        delta,
        adjustmentIdea,
      });
    }
  }

  auspiciousSuggestions.sort((a, b) => Math.abs(a.delta) - Math.abs(b.delta));

  return {
    name: name.trim(),
    birthDate,
    mulank: num.mulank,
    mulankPlanet: num.mulankPlanet,
    bhagyank: num.bhagyank,
    bhagyankPlanet: num.bhagyankPlanet,
    currentChaldeanCompound: num.chaldeanCompound,
    currentChaldeanRoot: num.chaldeanNameNumber,
    currentNamePlanet: NUMBER_PLANETS[num.chaldeanNameNumber]?.planet ?? '',
    currentPythagoreanRoot: num.pythagoreanNameNumber,
    harmoniousRoots: bestTargetRoots,
    verdict,
    auspiciousSuggestions: auspiciousSuggestions.slice(0, 5),
    disclaimer:
      'Chaldean Lucky Name analysis compares compound vibrations against your Vedic Mulank and Bhagyank deterministically.',
  };
}

