import { PlanetKey } from './constants.ts';
import type { PlanetPosition } from './kundli.ts';

export interface LalKitabPlanetRow {
  planet: PlanetKey;
  house: number;
  karakaHouse: number;
  status: 'Exalted (Uchcha)' | 'Own / Pakka Ghar' | 'Supportive' | 'Afflicted / Need Upay' | 'Debilitated (Neecha)';
  statusHi: string;
  isSleeping: boolean;
  remedy: string;
  remedyHi: string;
}

export interface LalKitabRinItem {
  name: string;
  nameHi: string;
  detected: boolean;
  reason: string;
  reasonHi: string;
  upay: string;
  upayHi: string;
}

export interface LalKitabReport {
  chartNote: string;
  chartNoteHi: string;
  chartType: 'Standard Teva' | 'Dharmi Teva / Balanced' | 'Sensitive Houses Active';
  chartTypeHi: string;
  planetRows: LalKitabPlanetRow[];
  karmicDebts: LalKitabRinItem[];
  topRemedies: Array<{ planet: PlanetKey; title: string; titleHi: string; remedy: string; remedyHi: string }>;
}

// Lal Kitab Pakka Ghar (Permanent Houses in Kaal Purush Aries Ascendant grid)
const PAKKA_GHAR: Record<PlanetKey, number[]> = {
  Sun: [1],
  Moon: [4],
  Mars: [3, 8],
  Mercury: [7],
  Jupiter: [2, 5, 9, 12],
  Venus: [7],
  Saturn: [8, 10, 11],
  Rahu: [12],
  Ketu: [6],
};

// Lal Kitab Fixed House Exaltation / Debilitation (house numbers 1..12)
const LK_EXALT_HOUSE: Record<PlanetKey, number[]> = {
  Sun: [1],
  Moon: [2],
  Mars: [10],
  Mercury: [6],
  Jupiter: [4],
  Venus: [12],
  Saturn: [7],
  Rahu: [3, 6],
  Ketu: [9, 12],
};

const LK_DEBIL_HOUSE: Record<PlanetKey, number[]> = {
  Sun: [7],
  Moon: [8],
  Mars: [4],
  Mercury: [12],
  Jupiter: [10],
  Venus: [6],
  Saturn: [1],
  Rahu: [9, 12],
  Ketu: [3, 6],
};

const LK_REMEDIES_BY_PLANET: Record<PlanetKey, { title: string; titleHi: string; en: string; hi: string }> = {
  Sun: {
    title: 'Surya Lal Kitab Upay',
    titleHi: 'सूर्य लाल किताब उपाय',
    en: 'Offer water with a pinch of jaggery/kumkum to the rising Sun in a copper vessel and respect fatherly figures; avoid starting key ventures in darkness.',
    hi: 'ताँबे के लोटे में जल व गुड़/रोली डालकर उगते सूर्य को अर्घ्य दें, पिता का सम्मान करें तथा अंधेरे में महत्वपूर्ण निर्णय न लें।',
  },
  Moon: {
    title: 'Chandra Lal Kitab Upay',
    titleHi: 'चंद्र लाल किताब उपाय',
    en: 'Drink water/milk from a silver glass, keep a small silver square in your pocket or wallet, and seek blessings from your mother regularly.',
    hi: 'चाँदी के गिलास में जल/दूध पिएँ, चाँदी का चौकोर टुकड़ा पर्स में रखें तथा माता का नियमित आशीर्वाद लें।',
  },
  Mars: {
    title: 'Mangal Lal Kitab Upay',
    titleHi: 'मंगल लाल किताब उपाय',
    en: 'Distribute sweet roti or boondi/besan sweets on Tuesdays, cultivate gentle speech, and offer sweet milk to a banyan tree root.',
    hi: 'मंगलवार को मीठी रोटी या बेसन लड्डू बाँटें, वाणी में मधुरता रखें तथा वट वृक्ष की जड़ पर मीठा दूध अर्पित करें।',
  },
  Mercury: {
    title: 'Budh Lal Kitab Upay',
    titleHi: 'बुध लाल किताब उपाय',
    en: 'Feed green fodder to cows on Wednesdays, offer blessings/gifts to young girls (Kanya Pujan), and keep broken idols or dry electronics out of the home.',
    hi: 'बुधवार को गाय को हरा चारा खिलाएँ, कन्याओं को भेंट दें और घर में टूटी मूर्तियाँ या खराब इलेक्ट्रॉनिक्स न रखें।',
  },
  Jupiter: {
    title: 'Guru Lal Kitab Upay',
    titleHi: 'बृहस्पति लाल किताब उपाय',
    en: 'Apply a saffron (Kesar) or turmeric tilak on forehead/navel, water a Peepal tree on Thursdays, and donate yellow chana dal.',
    hi: 'माथे व नाभि पर केसर/हल्दी का तिलक लगाएँ, गुरुवार को पीपल में जल चढ़ाएँ और चने की दाल दान करें।',
  },
  Venus: {
    title: 'Shukra Lal Kitab Upay',
    titleHi: 'शुक्र लाल किताब उपाय',
    en: 'Maintain spotless clothes and clean home entryways; offer cow’s ghee or white sweets at a temple on Fridays and treat spouse with respect.',
    hi: 'स्वच्छ वस्त्र व साफ मुख्य द्वार रखें; शुक्रवार को मंदिर में गाय का घी या सफेद मिठाई अर्पित करें तथा जीवनसाथी का सम्मान करें।',
  },
  Saturn: {
    title: 'Shani Lal Kitab Upay',
    titleHi: 'शनि लाल किताब उपाय',
    en: 'Offer mustard oil shadow-reflection (Chhaya Daan) in an iron bowl on Saturdays, never deceive workers, and keep leather items tidy.',
    hi: 'शनिवार को लोहे के कटोरे में सरसों के तेल में मुख देखकर छाया दान करें तथा कर्मचारियों के साथ सदैव न्याय रखें।',
  },
  Rahu: {
    title: 'Rahu Lal Kitab Upay',
    titleHi: 'राहु लाल किताब उपाय',
    en: 'Keep a small solid silver ball (goli) with you, feed birds or stray dogs, and keep household rooftop & electrical corners clutter-free.',
    hi: 'चाँदी की ठोस गोली अपने पास रखें, पक्षियों को दाना डालें तथा घर की छत व कोनों को स्वच्छ रखें।',
  },
  Ketu: {
    title: 'Ketu Lal Kitab Upay',
    titleHi: 'केतु लाल किताब उपाय',
    en: 'Apply saffron tilak behind earlobes, feed two-colored (black-white) dogs, and donate warm blankets/sesame seeds during winter.',
    hi: 'कान के पीछे केसर का तिलक लगाएँ, चितकबरे कुत्ते को रोटी खिलाएँ तथा जरूरतमंदों को कंबल या तिल दान करें।',
  },
};

export function calculateLalKitabReport(planets: PlanetPosition[]): LalKitabReport {
  const byHouse = new Map<number, PlanetPosition[]>();
  for (let h = 1; h <= 12; h++) byHouse.set(h, []);
  for (const p of planets) {
    byHouse.get(p.house)?.push(p);
  }

  // Lal Kitab maps Janam Kundli houses onto the fixed Aries-1st-House Kalpurush frame
  const planetRows: LalKitabPlanetRow[] = planets.map((p) => {
    const isExalt = LK_EXALT_HOUSE[p.planet].includes(p.house);
    const isDebil = LK_DEBIL_HOUSE[p.planet].includes(p.house);
    const isPakka = PAKKA_GHAR[p.planet].includes(p.house);

    let status: LalKitabPlanetRow['status'] = 'Supportive';
    let statusHi = 'संतुलित / शुभ';
    if (isExalt) {
      status = 'Exalted (Uchcha)';
      statusHi = 'उच्च भाव (शुभ फलदायी)';
    } else if (isPakka) {
      status = 'Own / Pakka Ghar';
      statusHi = 'पक्का घर (स्व-स्थान बलवान)';
    } else if (isDebil || [6, 8, 12].includes(p.house)) {
      status = isDebil ? 'Debilitated (Neecha)' : 'Afflicted / Need Upay';
      statusHi = isDebil ? 'नीच / कमजोर (उपाय अपेक्षित)' : 'त्रिक भाव (संयमित उपाय अपेक्षित)';
    }

    // Sleeping planet check (classical simplified: planet sits in house without aspectual trigger from 7th/companion)
    const oppHouse = ((p.house + 5) % 12) + 1;
    const isSleeping = (byHouse.get(oppHouse)?.length ?? 0) === 0 && (byHouse.get(p.house)?.length ?? 0) === 1;
    const lkInfo = LK_REMEDIES_BY_PLANET[p.planet];

    return {
      planet: p.planet,
      house: p.house,
      karakaHouse: PAKKA_GHAR[p.planet][0],
      status,
      statusHi,
      isSleeping,
      remedy: lkInfo.en,
      remedyHi: lkInfo.hi,
    };
  });

  const getHouseOf = (pk: PlanetKey) => planets.find((p) => p.planet === pk)?.house ?? 1;
  const sunH = getHouseOf('Sun');
  const moonH = getHouseOf('Moon');
  const marsH = getHouseOf('Mars');
  const merH = getHouseOf('Mercury');
  const jupH = getHouseOf('Jupiter');
  const venH = getHouseOf('Venus');
  const satH = getHouseOf('Saturn');
  const rahH = getHouseOf('Rahu');
  const ketH = getHouseOf('Ketu');

  // Classical Lal Kitab Karmic Debts (Rins)
  const pitraRin = [rahH, venH, merH].some((h) => [2, 5, 9, 12].includes(h) && jupH === h) || [rahH, satH].includes(9);
  const matriRin = [ketH, rahH, satH].some((h) => h === 4) || moonH === 8;
  const striRin = [sunH, rahH, merH].some((h) => [2, 7].includes(h) && venH === h) || venH === 6;
  const selfRin = [venH, satH, rahH, ketH].includes(5) && sunH === 12;

  const karmicDebts: LalKitabRinItem[] = [
    {
      name: 'Pitra Rin (Ancestral Debt)',
      nameHi: 'पितृ ऋण',
      detected: pitraRin,
      reason: pitraRin
        ? 'Venus, Mercury, or Rahu occupies or conjoins Jupiter’s houses (2, 5, 9, 12), indicating ancestral Pitra Rin karma.'
        : 'Houses 2, 5, 9, and 12 show no primary Lal Kitab Pitra Rin conjunction.',
      reasonHi: pitraRin
        ? 'गुरु के भावों (2, 5, 9, 12) में राहु, शुक्र या बुध का प्रभाव होने से लाल किताब अनुसार पितृ ऋण बनता है।'
        : 'भाव 2, 5, 9 व 12 में मुख्य लाल किताब पितृ ऋण योग नहीं है।',
      upay: 'Collect a small copper coin from each family member and donate them together at a temple on a clean morning.',
      upayHi: 'परिवार के प्रत्येक सदस्य से समान सिक्के एकत्र करके शुभ दिन मंदिर में अर्पित करें।',
    },
    {
      name: 'Matri Rin (Maternal Debt)',
      nameHi: 'मातृ ऋण',
      detected: matriRin,
      reason: matriRin
        ? 'Ketu, Rahu, or Saturn sits in the 4th house (or Moon occupies house 8), activating Matri Rin.'
        : '4th house and Moon placement show no primary Matri Rin.',
      reasonHi: matriRin
        ? '4थे भाव में राहु/केतु/शनि या 8वें भाव में चंद्र होने से मातृ ऋण बनता है।'
        : '4थे भाव व चंद्र की स्थिति में मातृ ऋण नहीं है।',
      upay: 'Offer silver or milk/rice charity collectively sourced from relatives into flowing clean water.',
      upayHi: 'रिश्तेदारों से प्राप्त थोड़ा-सा दूध/चाँदी या मिश्री बहते जल या शिवालय में अर्पित करें।',
    },
    {
      name: 'Stri Rin (Spouse & Relationship Debt)',
      nameHi: 'स्त्री ऋण',
      detected: striRin,
      reason: striRin
        ? 'Sun, Rahu, or Mercury afflicts Venus in house 2, 6, or 7 in the Kalpurush grid.'
        : 'Venus and 2nd/7th houses show no primary Stri Rin.',
      reasonHi: striRin
        ? 'भाव 2, 6 या 7 में शुक्र पर सूर्य/राहु/बुध का प्रभाव स्त्री ऋण का संकेत देता है।'
        : 'शुक्र एवं 2रे/7वें भाव में स्त्री ऋण नहीं है।',
      upay: 'Protect respect for women in the household, feed cows regularly, and keep a clean silver ornament gifted by elders.',
      upayHi: 'घर में स्त्रियों का पूर्ण सम्मान करें, नियमित गौ-सेवा करें तथा बुजुर्गों द्वारा दी चाँदी धारण करें।',
    },
    {
      name: 'Swatah Rin (Self Karma Debt)',
      nameHi: 'स्वतः ऋण',
      detected: selfRin,
      reason: selfRin
        ? 'Sun in house 12 alongside Rahu/Venus/Saturn in house 5 activates Swatah Rin.'
        : 'House 5 and 12 placements remain free of Swatah Rin.',
      reasonHi: selfRin
        ? '12वें भाव में सूर्य तथा 5वें भाव में शनि/राहु/शुक्र से स्वतः ऋण सक्रिय होता है।'
        : '5वें व 12वें भाव में स्वतः ऋण नहीं है।',
      upay: 'Perform coconut jal-pravah (flowing water) once a year on an eclipse-free Saturday or Thursday.',
      upayHi: 'वर्ष में एक बार शुभ शनिवार या गुरुवार को जटा वाला नारियल बहते स्वच्छ जल में प्रवाहित करें।',
    },
  ];

  // Prioritize afflicted/debilitated/sleeping planets for top remedies
  const prioritized = [...planetRows]
    .sort((a, b) => {
      const score = (r: LalKitabPlanetRow) =>
        (r.status.includes('Debilitated') ? 4 : r.status.includes('Afflicted') ? 3 : 1) + (r.isSleeping ? 1 : 0);
      return score(b) - score(a);
    })
    .slice(0, 4)
    .map((r) => ({
      planet: r.planet,
      title: LK_REMEDIES_BY_PLANET[r.planet].title,
      titleHi: LK_REMEDIES_BY_PLANET[r.planet].titleHi,
      remedy: r.remedy,
      remedyHi: r.remedyHi,
    }));

  const afflictedCount = planetRows.filter((r) => r.status.includes('Debilitated') || r.status.includes('Afflicted')).length;
  const chartType: LalKitabReport['chartType'] =
    afflictedCount <= 2 ? 'Dharmi Teva / Balanced' : afflictedCount >= 5 ? 'Sensitive Houses Active' : 'Standard Teva';
  const chartTypeHi =
    afflictedCount <= 2 ? 'धर्मी / संतुलित टेवा' : afflictedCount >= 5 ? 'संवेदनशील भाव सक्रिय (उपाय उपयोगी)' : 'सामान्य टेवा';

  return {
    chartNote:
      'In Lal Kitab Jyotish, every Kundli is evaluated against the fixed Kalpurush (Aries-1st-House) residential framework to identify Pakka Ghar strength, sleeping houses, karmic Rins, and simple household Upays.',
    chartNoteHi:
      'लाल किताब ज्योतिष में जन्म कुंडली के भावों का विश्लेषण कालपुरुष (मेष लग्न) के स्थायी घरों, पक्का घर, सोए हुए ग्रह, कर्म ऋण और सरल घरेलू उपायों के आधार पर किया जाता है।',
    chartType,
    chartTypeHi,
    planetRows,
    karmicDebts,
    topRemedies: prioritized,
  };
}
