import { RASHIS } from './constants.ts';
import { normalizeDeg } from './sweph.ts';

export type DivisionalCode =
  | 'D1' | 'D2' | 'D3' | 'D4' | 'D5' | 'D6' | 'D7' | 'D8' | 'D9' | 'D10'
  | 'D11' | 'D12' | 'D16' | 'D20' | 'D24' | 'D27' | 'D30' | 'D40' | 'D45' | 'D60';

export interface DivisionalMeta {
  code: DivisionalCode;
  name: string;
  sanskrit: string;
  purpose: string;
  traditionNote: string;
}

export const DIVISIONAL_CHARTS_META: DivisionalMeta[] = [
  { code: 'D1', name: 'Rasi Chart', sanskrit: 'Rasi (Lagna)', purpose: 'Physical body, overall destiny, life foundation', traditionNote: 'Primary sidereal sign placement.' },
  { code: 'D2', name: 'Hora Chart', sanskrit: 'Hora', purpose: 'Wealth, financial prosperity, solar/lunar balance', traditionNote: 'Parashari Hora: Odd signs 0-15° Sun(Leo)/15-30° Moon(Cancer); Even signs reversed.' },
  { code: 'D3', name: 'Drekkana Chart', sanskrit: 'Drekkana', purpose: 'Siblings, courage, initiatives', traditionNote: 'Parashari 1/5/9 trinal Drekkana mapping.' },
  { code: 'D4', name: 'Chaturthamsa', sanskrit: 'Chaturthamsa', purpose: 'Property, fixed assets, home, happiness', traditionNote: 'Parashari 1/4/7/10 kendra progression.' },
  { code: 'D5', name: 'Panchamsa', sanskrit: 'Panchamsa', purpose: 'Fame, authority, spiritual merit, progeny', traditionNote: 'Parashari cyclic odd (Ar/Aq/Sg/Ge/Li) & even (Ta/Vi/Pi/Cp/Sc) mapping.' },
  { code: 'D6', name: 'Shashtamsa', sanskrit: 'Shashtamsa', purpose: 'Health challenges, debts, litigation', traditionNote: 'Odd signs start from Aries (0), Even signs start from Libra (6).' },
  { code: 'D7', name: 'Saptamsa', sanskrit: 'Saptamsa', purpose: 'Children, grandchildren, creative legacy', traditionNote: 'Odd signs start from same sign; Even signs start from 7th from sign.' },
  { code: 'D8', name: 'Ashtamsa', sanskrit: 'Ashtamsa', purpose: 'Longevity, sudden transformations, research', traditionNote: 'Movable signs start Aries, Fixed start Sagittarius, Dual start Leo.' },
  { code: 'D9', name: 'Navamsa', sanskrit: 'Navamsa', purpose: 'Marriage, dharma, inner strength of planets', traditionNote: 'Fiery start Aries, Earthy start Capricorn, Airy start Libra, Watery start Cancer.' },
  { code: 'D10', name: 'Dasamsa', sanskrit: 'Dasamsa', purpose: 'Career, profession, status, achievements', traditionNote: 'Odd signs start from same sign; Even signs start from 9th from sign.' },
  { code: 'D11', name: 'Rudramsa', sanskrit: 'Ekadashamsa', purpose: 'Gains, protection from obstacles, resilience', traditionNote: 'Anti-zodiacal mapping from Aries per BPHS / Rath school.' },
  { code: 'D12', name: 'Dwadasamsa', sanskrit: 'Dwadasamsa', purpose: 'Parents, lineage, ancestry', traditionNote: 'Starts from the sign itself and progresses sequentially.' },
  { code: 'D16', name: 'Shodasamsa', sanskrit: 'Kalamsa', purpose: 'Vehicles, comforts, mental peace', traditionNote: 'Movable start Aries, Fixed start Leo, Dual start Sagittarius.' },
  { code: 'D20', name: 'Vimsamsa', sanskrit: 'Vimsamsa', purpose: 'Spiritual sadhana, upasana, devotion', traditionNote: 'Movable start Aries, Fixed start Sagittarius, Dual start Leo.' },
  { code: 'D24', name: 'Siddhamsa', sanskrit: 'Chaturvimsamsa', purpose: 'Higher education, learning, intellect', traditionNote: 'Odd signs start Leo (4), Even signs start Cancer (3).' },
  { code: 'D27', name: 'Nakshatramsa', sanskrit: 'Bhamsa', purpose: 'Physical & subtle vitality, strengths', traditionNote: 'Fire start Aries, Earth start Cancer, Air start Libra, Water start Capricorn.' },
  { code: 'D30', name: 'Trimsamsa', sanskrit: 'Trimsamsa', purpose: 'Misfortunes, subconscious patterns, character', traditionNote: 'Parashari unequal degree spans (5°-5°-8°-7°-5° for odd; reversed for even).' },
  { code: 'D40', name: 'Khavedamsa', sanskrit: 'Khavedamsa', purpose: 'Maternal lineage, auspiciousness', traditionNote: 'Odd signs start Aries (0), Even signs start Libra (6).' },
  { code: 'D45', name: 'Akshavedamsa', sanskrit: 'Akshavedamsa', purpose: 'Paternal lineage, ethical conduct', traditionNote: 'Movable start Aries, Fixed start Leo, Dual start Sagittarius.' },
  { code: 'D60', name: 'Shashtyamsa', sanskrit: 'Shashtyamsa', purpose: 'Past-life karma, subtle root causes', traditionNote: 'Starts from the sign itself (0.5° per division).' },
];

export interface DivisionalPlacement {
  signIndex: number;
  signName: string;
  signEnglish: string;
  degreeInDivSign: number;
}

/**
 * Computes exact sign index (0..11) and degree within divisional sign
 * for any sidereal longitude (0..360) according to classical Parashari rules.
 */
export function calculateDivisionalSign(longitude: number, code: DivisionalCode): DivisionalPlacement {
  const lon = normalizeDeg(longitude);
  const signIndex = Math.floor(lon / 30) % 12;
  const degInSign = lon - signIndex * 30;
  const isOdd = signIndex % 2 === 0; // 0=Aries(1st, odd), 1=Taurus(2nd, even)
  const modality = signIndex % 3; // 0=Movable, 1=Fixed, 2=Dual
  const element = signIndex % 4; // 0=Fire, 1=Earth, 2=Air, 3=Water

  let outSign = signIndex;
  let outDeg = degInSign;

  const mapContinuous = (div: number, startSign: number) => {
    const span = 30 / div;
    const part = Math.min(div - 1, Math.floor(degInSign / span));
    outSign = (startSign + part) % 12;
    outDeg = ((degInSign - part * span) / span) * 30;
  };

  switch (code) {
    case 'D1': {
      outSign = signIndex;
      outDeg = degInSign;
      break;
    }
    case 'D2': {
      const part = degInSign < 15 ? 0 : 1;
      // Odd: 0-15 Sun(4), 15-30 Moon(3); Even: 0-15 Moon(3), 15-30 Sun(4)
      if (isOdd) outSign = part === 0 ? 4 : 3;
      else outSign = part === 0 ? 3 : 4;
      outDeg = ((degInSign % 15) / 15) * 30;
      break;
    }
    case 'D3': {
      const part = Math.min(2, Math.floor(degInSign / 10));
      outSign = (signIndex + part * 4) % 12;
      outDeg = ((degInSign - part * 10) / 10) * 30;
      break;
    }
    case 'D4': {
      const part = Math.min(3, Math.floor(degInSign / 7.5));
      outSign = (signIndex + part * 3) % 12;
      outDeg = ((degInSign - part * 7.5) / 7.5) * 30;
      break;
    }
    case 'D5': {
      const part = Math.min(4, Math.floor(degInSign / 6));
      const oddSeq = [0, 10, 8, 2, 6]; // Aries, Aquarius, Sagittarius, Gemini, Libra
      const evenSeq = [1, 5, 11, 9, 7]; // Taurus, Virgo, Pisces, Capricorn, Scorpio
      outSign = isOdd ? oddSeq[part] : evenSeq[part];
      outDeg = ((degInSign - part * 6) / 6) * 30;
      break;
    }
    case 'D6': {
      mapContinuous(6, isOdd ? 0 : 6);
      break;
    }
    case 'D7': {
      mapContinuous(7, isOdd ? signIndex : (signIndex + 6) % 12);
      break;
    }
    case 'D8': {
      const start = modality === 0 ? 0 : modality === 1 ? 8 : 4;
      mapContinuous(8, start);
      break;
    }
    case 'D9': {
      const start = element === 0 ? 0 : element === 1 ? 9 : element === 2 ? 6 : 3;
      mapContinuous(9, start);
      break;
    }
    case 'D10': {
      mapContinuous(10, isOdd ? signIndex : (signIndex + 8) % 12);
      break;
    }
    case 'D11': {
      const span = 30 / 11;
      const part = Math.min(10, Math.floor(degInSign / span));
      // Anti-zodiacal Ekadashamsa from Aries
      outSign = (((12 - signIndex - part) % 12) + 12) % 12;
      outDeg = ((degInSign - part * span) / span) * 30;
      break;
    }
    case 'D12': {
      mapContinuous(12, signIndex);
      break;
    }
    case 'D16': {
      const start = modality === 0 ? 0 : modality === 1 ? 4 : 8;
      mapContinuous(16, start);
      break;
    }
    case 'D20': {
      const start = modality === 0 ? 0 : modality === 1 ? 8 : 4;
      mapContinuous(20, start);
      break;
    }
    case 'D24': {
      mapContinuous(24, isOdd ? 4 : 3);
      break;
    }
    case 'D27': {
      const start = element === 0 ? 0 : element === 1 ? 3 : element === 2 ? 6 : 9;
      mapContinuous(27, start);
      break;
    }
    case 'D30': {
      // Parashari unequal degree spans
      if (isOdd) {
        if (degInSign < 5) { outSign = 0; outDeg = (degInSign / 5) * 30; }
        else if (degInSign < 10) { outSign = 10; outDeg = ((degInSign - 5) / 5) * 30; }
        else if (degInSign < 18) { outSign = 8; outDeg = ((degInSign - 10) / 8) * 30; }
        else if (degInSign < 25) { outSign = 2; outDeg = ((degInSign - 18) / 7) * 30; }
        else { outSign = 6; outDeg = ((degInSign - 25) / 5) * 30; }
      } else {
        if (degInSign < 5) { outSign = 1; outDeg = (degInSign / 5) * 30; }
        else if (degInSign < 12) { outSign = 5; outDeg = ((degInSign - 5) / 7) * 30; }
        else if (degInSign < 20) { outSign = 11; outDeg = ((degInSign - 12) / 8) * 30; }
        else if (degInSign < 25) { outSign = 9; outDeg = ((degInSign - 20) / 5) * 30; }
        else { outSign = 7; outDeg = ((degInSign - 25) / 5) * 30; }
      }
      break;
    }
    case 'D40': {
      mapContinuous(40, isOdd ? 0 : 6);
      break;
    }
    case 'D45': {
      const start = modality === 0 ? 0 : modality === 1 ? 4 : 8;
      mapContinuous(45, start);
      break;
    }
    case 'D60': {
      mapContinuous(60, signIndex);
      break;
    }
  }

  return {
    signIndex: outSign,
    signName: RASHIS[outSign].name,
    signEnglish: RASHIS[outSign].english,
    degreeInDivSign: outDeg,
  };
}
