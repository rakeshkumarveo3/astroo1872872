import { RASHIS } from './constants.ts';

export type AshtakvargaPlanet = 'Sun' | 'Moon' | 'Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn';
type ContributorKey = AshtakvargaPlanet | 'Lagna';

// Classical Brihat Parashara Hora Shastra (BPHS) Benefic Bindu Offsets (1..12) from each contributor sign
const BAV_RULES: Record<AshtakvargaPlanet, Record<ContributorKey, readonly number[]>> = {
  // Sun BAV: 8 + 4 + 8 + 7 + 4 + 3 + 8 + 6 = 48 bindus
  Sun: {
    Sun: [1, 2, 4, 7, 8, 9, 10, 11],
    Moon: [3, 6, 10, 11],
    Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [3, 5, 6, 9, 10, 11, 12],
    Jupiter: [5, 6, 9, 11],
    Venus: [6, 7, 12],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11],
    Lagna: [3, 4, 6, 10, 11, 12],
  },
  // Moon BAV: 6 + 6 + 7 + 8 + 7 + 7 + 4 + 4 = 49 bindus
  Moon: {
    Sun: [3, 6, 7, 8, 10, 11],
    Moon: [1, 3, 6, 7, 10, 11],
    Mars: [2, 3, 5, 6, 9, 10, 11],
    Mercury: [1, 3, 4, 5, 7, 8, 10, 11],
    Jupiter: [1, 4, 7, 8, 10, 11, 12],
    Venus: [3, 4, 5, 7, 9, 10, 11],
    Saturn: [3, 5, 6, 11],
    Lagna: [3, 6, 10, 11],
  },
  // Mars BAV: 5 + 3 + 7 + 4 + 4 + 4 + 7 + 5 = 39 bindus
  Mars: {
    Sun: [3, 5, 6, 10, 11],
    Moon: [3, 6, 11],
    Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [3, 5, 6, 11],
    Jupiter: [6, 10, 11, 12],
    Venus: [6, 8, 11, 12],
    Saturn: [1, 4, 7, 8, 9, 10, 11],
    Lagna: [1, 3, 6, 10, 11],
  },
  // Mercury BAV: 5 + 6 + 8 + 8 + 4 + 8 + 8 + 7 = 54 bindus
  Mercury: {
    Sun: [5, 6, 9, 11, 12],
    Moon: [2, 4, 6, 8, 10, 11],
    Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [1, 3, 5, 6, 9, 10, 11, 12],
    Jupiter: [6, 8, 11, 12],
    Venus: [1, 2, 3, 4, 5, 8, 9, 11],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11],
    Lagna: [1, 2, 4, 6, 8, 10, 11],
  },
  // Jupiter BAV: 9 + 5 + 7 + 8 + 8 + 6 + 4 + 9 = 56 bindus
  Jupiter: {
    Sun: [1, 2, 3, 4, 7, 8, 9, 10, 11],
    Moon: [2, 5, 7, 9, 11],
    Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [1, 2, 4, 5, 6, 9, 10, 11],
    Jupiter: [1, 2, 3, 4, 7, 8, 10, 11],
    Venus: [2, 5, 6, 9, 10, 11],
    Saturn: [3, 5, 6, 12],
    Lagna: [1, 2, 4, 5, 6, 7, 9, 10, 11],
  },
  // Venus BAV: 3 + 9 + 6 + 5 + 5 + 9 + 7 + 8 = 52 bindus
  Venus: {
    Sun: [8, 11, 12],
    Moon: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    Mars: [3, 5, 6, 9, 11, 12],
    Mercury: [3, 5, 6, 9, 11],
    Jupiter: [5, 8, 9, 10, 11],
    Venus: [1, 2, 3, 4, 5, 8, 9, 10, 11],
    Saturn: [3, 4, 5, 8, 9, 10, 11],
    Lagna: [1, 2, 3, 4, 5, 8, 9, 11],
  },
  // Saturn BAV: 7 + 3 + 6 + 6 + 4 + 3 + 4 + 6 = 39 bindus
  Saturn: {
    Sun: [1, 2, 4, 7, 8, 10, 11],
    Moon: [3, 6, 11],
    Mars: [3, 5, 6, 10, 11, 12],
    Mercury: [6, 8, 9, 10, 11, 12],
    Jupiter: [5, 6, 11, 12],
    Venus: [6, 11, 12],
    Saturn: [3, 5, 6, 11],
    Lagna: [1, 3, 4, 6, 10, 11],
  },
};

export interface BhinnaAshtakvargaRow {
  planet: AshtakvargaPlanet;
  bindusBySign: number[]; // length 12 (Aries..Pisces)
  totalBindus: number;
}

export interface AshtakvargaHouseRow {
  houseNumber: number;
  signIndex: number;
  signName: string;
  savBindus: number;
  strengthLabel: 'Strong (28+)' | 'Balanced (25–27)' | 'Needs Care (<25)';
}

export interface AshtakvargaResult {
  bhinnaAshtakvarga: BhinnaAshtakvargaRow[];
  sarvashtakvargaBySign: number[]; // length 12 (Aries..Pisces)
  sarvashtakvargaTotal: number; // Always 337
  byHouse: AshtakvargaHouseRow[];
  strongestHouse: number;
  weakestHouse: number;
}

export function calculateAshtakvarga(
  signIndices: Record<AshtakvargaPlanet, number>,
  ascendantSignIndex: number,
): AshtakvargaResult {
  const planets: AshtakvargaPlanet[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const contributors: Record<ContributorKey, number> = {
    ...signIndices,
    Lagna: ascendantSignIndex,
  };

  const bhinnaAshtakvarga: BhinnaAshtakvargaRow[] = planets.map((target) => {
    const bindusBySign = Array<number>(12).fill(0);
    const rules = BAV_RULES[target];

    for (const contribKey of Object.keys(rules) as ContributorKey[]) {
      const originSign = contributors[contribKey];
      for (const offset of rules[contribKey]) {
        const destSign = (originSign + offset - 1) % 12;
        bindusBySign[destSign] += 1;
      }
    }

    const totalBindus = bindusBySign.reduce((acc, v) => acc + v, 0);
    return {
      planet: target,
      bindusBySign,
      totalBindus,
    };
  });

  const sarvashtakvargaBySign = Array<number>(12).fill(0);
  for (let s = 0; s < 12; s++) {
    let sum = 0;
    for (const row of bhinnaAshtakvarga) {
      sum += row.bindusBySign[s];
    }
    sarvashtakvargaBySign[s] = sum;
  }

  const sarvashtakvargaTotal = sarvashtakvargaBySign.reduce((acc, v) => acc + v, 0);

  const byHouse: AshtakvargaHouseRow[] = Array.from({ length: 12 }, (_, idx) => {
    const hNum = idx + 1;
    const signIndex = (ascendantSignIndex + idx) % 12;
    const savBindus = sarvashtakvargaBySign[signIndex];
    const strengthLabel: AshtakvargaHouseRow['strengthLabel'] =
      savBindus >= 28 ? 'Strong (28+)' : savBindus >= 25 ? 'Balanced (25–27)' : 'Needs Care (<25)';
    return {
      houseNumber: hNum,
      signIndex,
      signName: RASHIS[signIndex].name,
      savBindus,
      strengthLabel,
    };
  });

  let strongest = byHouse[0];
  let weakest = byHouse[0];
  for (const h of byHouse) {
    if (h.savBindus > strongest.savBindus) strongest = h;
    if (h.savBindus < weakest.savBindus) weakest = h;
  }

  return {
    bhinnaAshtakvarga,
    sarvashtakvargaBySign,
    sarvashtakvargaTotal,
    byHouse,
    strongestHouse: strongest.houseNumber,
    weakestHouse: weakest.houseNumber,
  };
}
