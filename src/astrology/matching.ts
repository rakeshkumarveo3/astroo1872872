import { NAKSHATRAS, NATURAL_FRIENDS, PlanetKey, RASHIS } from './constants.ts';
import { normalizeDeg } from './sweph.ts';

export interface KootaItem {
  name: string;
  maxPoints: number;
  obtainedPoints: number;
  brideValue: string;
  groomValue: string;
  explanation: string;
}

export interface AshtakootaResult {
  totalPoints: number;
  maxPoints: number;
  percentage: number;
  verdict: string;
  nadiDoshaPresent: boolean;
  bhakootDoshaPresent: boolean;
  mangalCompatibilityNote: string;
  kootas: KootaItem[];
}

// Varna by Rashi (0=Mesha..11=Meena): Water(3,7,11)=Brahmin(4), Fire(0,4,8)=Kshatriya(3), Earth(1,5,9)=Vaishya(2), Air(2,6,10)=Shudra(1)
function getVarna(signIdx: number): { rank: number; label: string } {
  const el = signIdx % 4;
  if (el === 3) return { rank: 4, label: 'Brahmin' };
  if (el === 0) return { rank: 3, label: 'Kshatriya' };
  if (el === 1) return { rank: 2, label: 'Vaishya' };
  return { rank: 1, label: 'Shudra' };
}

// Vashya group by Rashi
function getVashya(signIdx: number): string {
  if ([0, 1, 9].includes(signIdx)) return 'Chatushpada'; // Aries, Taurus, Capricorn (part)
  if ([2, 5, 6, 10].includes(signIdx)) return 'Nara'; // Gemini, Virgo, Libra, Aquarius
  if ([3, 11].includes(signIdx)) return 'Jalachara'; // Cancer, Pisces
  if (signIdx === 4) return 'Vanachara'; // Leo
  if (signIdx === 7) return 'Keeta'; // Scorpio
  return 'Nara'; // Sagittarius human half
}

export function calculateAshtakoota(params: {
  brideMoonLon: number;
  groomMoonLon: number;
  brideManglik?: boolean;
  groomManglik?: boolean;
}): AshtakootaResult {
  const bLon = normalizeDeg(params.brideMoonLon);
  const gLon = normalizeDeg(params.groomMoonLon);

  const bSign = Math.floor(bLon / 30) % 12;
  const gSign = Math.floor(gLon / 30) % 12;

  const nakSpan = 360 / 27;
  const bNakIdx = Math.min(26, Math.floor(bLon / nakSpan));
  const gNakIdx = Math.min(26, Math.floor(gLon / nakSpan));

  const bNak = NAKSHATRAS[bNakIdx];
  const gNak = NAKSHATRAS[gNakIdx];

  // 1. Varna (1 pt)
  const bVarna = getVarna(bSign);
  const gVarna = getVarna(gSign);
  const varnaPts = gVarna.rank >= bVarna.rank ? 1 : 0;

  // 2. Vashya (2 pts)
  const bVashya = getVashya(bSign);
  const gVashya = getVashya(gSign);
  let vashyaPts = 0;
  if (bVashya === gVashya) vashyaPts = 2;
  else if ((bVashya === 'Nara' && gVashya === 'Jalachara') || (gVashya === 'Nara' && bVashya === 'Jalachara')) vashyaPts = 1;
  else if ((bVashya === 'Chatushpada' && gVashya === 'Nara') || (gVashya === 'Chatushpada' && bVashya === 'Nara')) vashyaPts = 1;
  else if (bVashya === 'Vanachara' || gVashya === 'Vanachara') vashyaPts = 0.5;

  // 3. Tara (3 pts)
  const countBtoG = ((gNakIdx - bNakIdx + 27) % 27) + 1;
  const countGtoB = ((bNakIdx - gNakIdx + 27) % 27) + 1;
  const badTaras = new Set([3, 5, 7]);
  const t1Good = !badTaras.has(((countBtoG - 1) % 9) + 1);
  const t2Good = !badTaras.has(((countGtoB - 1) % 9) + 1);
  const taraPts = t1Good && t2Good ? 3 : t1Good || t2Good ? 1.5 : 0;

  // 4. Yoni (4 pts)
  const yoniEnemies: Record<string, string> = {
    Horse: 'Buffalo', Buffalo: 'Horse',
    Elephant: 'Lion', Lion: 'Elephant',
    Sheep: 'Monkey', Monkey: 'Sheep',
    Serpent: 'Mongoose', Mongoose: 'Serpent',
    Dog: 'Deer', Deer: 'Dog',
    Cat: 'Rat', Rat: 'Cat',
    Cow: 'Tiger', Tiger: 'Cow',
  };
  let yoniPts = 2;
  if (bNak.yoni === gNak.yoni) yoniPts = 4;
  else if (yoniEnemies[bNak.yoni] === gNak.yoni) yoniPts = 0;
  else yoniPts = 3;

  // 5. Graha Maitri (5 pts)
  const bLord = RASHIS[bSign].lord;
  const gLord = RASHIS[gSign].lord;
  const rel = (a: PlanetKey, b: PlanetKey): 'friend' | 'neutral' | 'enemy' => {
    if (a === b) return 'friend';
    if (NATURAL_FRIENDS[a].friends.includes(b)) return 'friend';
    if (NATURAL_FRIENDS[a].neutrals.includes(b)) return 'neutral';
    return 'enemy';
  };
  const r1 = rel(bLord, gLord);
  const r2 = rel(gLord, bLord);
  let maitriPts = 0;
  if (r1 === 'friend' && r2 === 'friend') maitriPts = 5;
  else if ((r1 === 'friend' && r2 === 'neutral') || (r2 === 'friend' && r1 === 'neutral')) maitriPts = 4;
  else if (r1 === 'neutral' && r2 === 'neutral') maitriPts = 3;
  else if ((r1 === 'friend' && r2 === 'enemy') || (r2 === 'friend' && r1 === 'enemy')) maitriPts = 1;
  else if ((r1 === 'neutral' && r2 === 'enemy') || (r2 === 'neutral' && r1 === 'enemy')) maitriPts = 0.5;
  else maitriPts = 0;

  // 6. Gana (6 pts)
  let ganaPts = 0;
  if (bNak.gana === gNak.gana) ganaPts = 6;
  else if ((bNak.gana === 'Deva' && gNak.gana === 'Manushya') || (gNak.gana === 'Deva' && bNak.gana === 'Manushya')) ganaPts = 5;
  else if (gNak.gana === 'Rakshasa' && bNak.gana === 'Deva') ganaPts = 1;
  else ganaPts = 0;

  // 7. Bhakoot (7 pts)
  const houseDist = ((gSign - bSign + 12) % 12) + 1;
  const badBhakoot = [2, 5, 6, 8, 9, 12].includes(houseDist);
  const bhakootPts = badBhakoot ? 0 : 7;

  // 8. Nadi (8 pts)
  const nadiPts = bNak.nadi === gNak.nadi ? 0 : 8;

  const kootas: KootaItem[] = [
    { name: 'Varna', maxPoints: 1, obtainedPoints: varnaPts, brideValue: bVarna.label, groomValue: gVarna.label, explanation: 'Spiritual temperament and ego harmony.' },
    { name: 'Vashya', maxPoints: 2, obtainedPoints: vashyaPts, brideValue: bVashya, groomValue: gVashya, explanation: 'Mutual attraction and magnetic balance.' },
    { name: 'Tara', maxPoints: 3, obtainedPoints: taraPts, brideValue: bNak.name, groomValue: gNak.name, explanation: 'Birth star fortune and longevity alignment.' },
    { name: 'Yoni', maxPoints: 4, obtainedPoints: yoniPts, brideValue: bNak.yoni, groomValue: gNak.yoni, explanation: 'Instinctive nature and physical harmony.' },
    { name: 'Graha Maitri', maxPoints: 5, obtainedPoints: maitriPts, brideValue: bLord, groomValue: gLord, explanation: 'Mental rapport via Moon sign lords.' },
    { name: 'Gana', maxPoints: 6, obtainedPoints: ganaPts, brideValue: bNak.gana, groomValue: gNak.gana, explanation: 'Temperament (Deva, Manushya, Rakshasa).' },
    { name: 'Bhakoot', maxPoints: 7, obtainedPoints: bhakootPts, brideValue: RASHIS[bSign].name, groomValue: RASHIS[gSign].name, explanation: `Rashi distance (${houseDist}/${14 - houseDist}) for family prosperity.` },
    { name: 'Nadi', maxPoints: 8, obtainedPoints: nadiPts, brideValue: bNak.nadi, groomValue: gNak.nadi, explanation: 'Constitutional & genetic vitality (Adi, Madhya, Antya).' },
  ];

  const totalPoints = kootas.reduce((acc, k) => acc + k.obtainedPoints, 0);
  let verdict = 'Below Classical Threshold (< 18 Gunas) — Detailed Astrologer Review Advised';
  if (totalPoints >= 28) verdict = 'Uttam Milan (28+ Gunas) — Highly Harmonious';
  else if (totalPoints >= 24) verdict = 'Shubh Milan (24–27.5 Gunas) — Very Good Match';
  else if (totalPoints >= 18) verdict = 'Madhyam Milan (18–23.5 Gunas) — Acceptable Match';

  let mangalCompatibilityNote = 'Mangal Dosha status requires full birth times for both partners.';
  if (params.brideManglik !== undefined && params.groomManglik !== undefined) {
    if (params.brideManglik === params.groomManglik) {
      mangalCompatibilityNote = params.brideManglik
        ? 'Both charts indicate Mangal Dosha, which traditionally balances the Kuja energy.'
        : 'Neither chart shows active Mangal Dosha.';
    } else {
      mangalCompatibilityNote = 'Asymmetric Mangal Dosha detected; verify house strength, benefic aspects, and cancellation rules with an astrologer.';
    }
  }

  return {
    totalPoints,
    maxPoints: 36,
    percentage: Number(((totalPoints / 36) * 100).toFixed(1)),
    verdict,
    nadiDoshaPresent: nadiPts === 0,
    bhakootDoshaPresent: bhakootPts === 0,
    mangalCompatibilityNote,
    kootas,
  };
}
