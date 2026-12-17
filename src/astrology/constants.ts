export type PlanetKey =
  | 'Sun'
  | 'Moon'
  | 'Mars'
  | 'Mercury'
  | 'Jupiter'
  | 'Venus'
  | 'Saturn'
  | 'Rahu'
  | 'Ketu';

export const RASHIS = [
  { index: 0, name: 'Mesha', english: 'Aries', symbol: '♈', element: 'Fire', quality: 'Movable', lord: 'Mars' as PlanetKey },
  { index: 1, name: 'Vrishabha', english: 'Taurus', symbol: '♉', element: 'Earth', quality: 'Fixed', lord: 'Venus' as PlanetKey },
  { index: 2, name: 'Mithuna', english: 'Gemini', symbol: '♊', element: 'Air', quality: 'Dual', lord: 'Mercury' as PlanetKey },
  { index: 3, name: 'Karka', english: 'Cancer', symbol: '♋', element: 'Water', quality: 'Movable', lord: 'Moon' as PlanetKey },
  { index: 4, name: 'Simha', english: 'Leo', symbol: '♌', element: 'Fire', quality: 'Fixed', lord: 'Sun' as PlanetKey },
  { index: 5, name: 'Kanya', english: 'Virgo', symbol: '♍', element: 'Earth', quality: 'Dual', lord: 'Mercury' as PlanetKey },
  { index: 6, name: 'Tula', english: 'Libra', symbol: '♎', element: 'Air', quality: 'Movable', lord: 'Venus' as PlanetKey },
  { index: 7, name: 'Vrishchika', english: 'Scorpio', symbol: '♏', element: 'Water', quality: 'Fixed', lord: 'Mars' as PlanetKey },
  { index: 8, name: 'Dhanu', english: 'Sagittarius', symbol: '♐', element: 'Fire', quality: 'Dual', lord: 'Jupiter' as PlanetKey },
  { index: 9, name: 'Makara', english: 'Capricorn', symbol: '♑', element: 'Earth', quality: 'Movable', lord: 'Saturn' as PlanetKey },
  { index: 10, name: 'Kumbha', english: 'Aquarius', symbol: '♒', element: 'Air', quality: 'Fixed', lord: 'Saturn' as PlanetKey },
  { index: 11, name: 'Meena', english: 'Pisces', symbol: '♓', element: 'Water', quality: 'Dual', lord: 'Jupiter' as PlanetKey },
] as const;

export const NAKSHATRAS = [
  { index: 0, name: 'Ashwini', lord: 'Ketu' as PlanetKey, gana: 'Deva', yoni: 'Horse', nadi: 'Adi', deity: 'Ashwini Kumaras' },
  { index: 1, name: 'Bharani', lord: 'Venus' as PlanetKey, gana: 'Manushya', yoni: 'Elephant', nadi: 'Madhya', deity: 'Yama' },
  { index: 2, name: 'Krittika', lord: 'Sun' as PlanetKey, gana: 'Rakshasa', yoni: 'Sheep', nadi: 'Antya', deity: 'Agni' },
  { index: 3, name: 'Rohini', lord: 'Moon' as PlanetKey, gana: 'Manushya', yoni: 'Serpent', nadi: 'Antya', deity: 'Brahma' },
  { index: 4, name: 'Mrigashira', lord: 'Mars' as PlanetKey, gana: 'Deva', yoni: 'Serpent', nadi: 'Madhya', deity: 'Soma' },
  { index: 5, name: 'Ardra', lord: 'Rahu' as PlanetKey, gana: 'Manushya', yoni: 'Dog', nadi: 'Adi', deity: 'Rudra' },
  { index: 6, name: 'Punarvasu', lord: 'Jupiter' as PlanetKey, gana: 'Deva', yoni: 'Cat', nadi: 'Adi', deity: 'Aditi' },
  { index: 7, name: 'Pushya', lord: 'Saturn' as PlanetKey, gana: 'Deva', yoni: 'Sheep', nadi: 'Madhya', deity: 'Brihaspati' },
  { index: 8, name: 'Ashlesha', lord: 'Mercury' as PlanetKey, gana: 'Rakshasa', yoni: 'Cat', nadi: 'Antya', deity: 'Nagas' },
  { index: 9, name: 'Magha', lord: 'Ketu' as PlanetKey, gana: 'Rakshasa', yoni: 'Rat', nadi: 'Antya', deity: 'Pitris' },
  { index: 10, name: 'Purva Phalguni', lord: 'Venus' as PlanetKey, gana: 'Manushya', yoni: 'Rat', nadi: 'Madhya', deity: 'Bhaga' },
  { index: 11, name: 'Uttara Phalguni', lord: 'Sun' as PlanetKey, gana: 'Manushya', yoni: 'Cow', nadi: 'Adi', deity: 'Aryaman' },
  { index: 12, name: 'Hasta', lord: 'Moon' as PlanetKey, gana: 'Deva', yoni: 'Buffalo', nadi: 'Adi', deity: 'Savitar' },
  { index: 13, name: 'Chitra', lord: 'Mars' as PlanetKey, gana: 'Rakshasa', yoni: 'Tiger', nadi: 'Madhya', deity: 'Tvashtar' },
  { index: 14, name: 'Swati', lord: 'Rahu' as PlanetKey, gana: 'Deva', yoni: 'Buffalo', nadi: 'Antya', deity: 'Vayu' },
  { index: 15, name: 'Vishakha', lord: 'Jupiter' as PlanetKey, gana: 'Rakshasa', yoni: 'Tiger', nadi: 'Antya', deity: 'Indra-Agni' },
  { index: 16, name: 'Anuradha', lord: 'Saturn' as PlanetKey, gana: 'Deva', yoni: 'Deer', nadi: 'Madhya', deity: 'Mitra' },
  { index: 17, name: 'Jyeshtha', lord: 'Mercury' as PlanetKey, gana: 'Rakshasa', yoni: 'Deer', nadi: 'Adi', deity: 'Indra' },
  { index: 18, name: 'Mula', lord: 'Ketu' as PlanetKey, gana: 'Rakshasa', yoni: 'Dog', nadi: 'Adi', deity: 'Nirriti' },
  { index: 19, name: 'Purva Ashadha', lord: 'Venus' as PlanetKey, gana: 'Manushya', yoni: 'Monkey', nadi: 'Madhya', deity: 'Apas' },
  { index: 20, name: 'Uttara Ashadha', lord: 'Sun' as PlanetKey, gana: 'Manushya', yoni: 'Mongoose', nadi: 'Antya', deity: 'Vishvedevas' },
  { index: 21, name: 'Shravana', lord: 'Moon' as PlanetKey, gana: 'Deva', yoni: 'Monkey', nadi: 'Antya', deity: 'Vishnu' },
  { index: 22, name: 'Dhanishta', lord: 'Mars' as PlanetKey, gana: 'Rakshasa', yoni: 'Lion', nadi: 'Madhya', deity: 'Vasus' },
  { index: 23, name: 'Shatabhisha', lord: 'Rahu' as PlanetKey, gana: 'Rakshasa', yoni: 'Horse', nadi: 'Adi', deity: 'Varuna' },
  { index: 24, name: 'Purva Bhadrapada', lord: 'Jupiter' as PlanetKey, gana: 'Manushya', yoni: 'Lion', nadi: 'Adi', deity: 'Aja Ekapada' },
  { index: 25, name: 'Uttara Bhadrapada', lord: 'Saturn' as PlanetKey, gana: 'Manushya', yoni: 'Cow', nadi: 'Madhya', deity: 'Ahir Budhnya' },
  { index: 26, name: 'Revati', lord: 'Mercury' as PlanetKey, gana: 'Deva', yoni: 'Elephant', nadi: 'Antya', deity: 'Pushan' },
] as const;

export const VIMSHOTTARI_ORDER: PlanetKey[] = [
  'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury',
];

export const VIMSHOTTARI_YEARS: Record<PlanetKey, number> = {
  Ketu: 7,
  Venus: 20,
  Sun: 6,
  Moon: 10,
  Mars: 7,
  Rahu: 18,
  Jupiter: 16,
  Saturn: 19,
  Mercury: 17,
};

// Parashari Exaltation (sign index 0..11, exact deep exaltation degree in zodiac)
export const EXALTATION: Record<PlanetKey, { sign: number; exactDeg: number }> = {
  Sun: { sign: 0, exactDeg: 10 },
  Moon: { sign: 1, exactDeg: 33 },
  Mars: { sign: 9, exactDeg: 298 },
  Mercury: { sign: 5, exactDeg: 165 },
  Jupiter: { sign: 3, exactDeg: 95 },
  Venus: { sign: 11, exactDeg: 357 },
  Saturn: { sign: 6, exactDeg: 200 },
  Rahu: { sign: 1, exactDeg: 50 }, // Traditional Vrishabha view
  Ketu: { sign: 7, exactDeg: 230 },
};

export const DEBILITATION: Record<PlanetKey, { sign: number; exactDeg: number }> = {
  Sun: { sign: 6, exactDeg: 190 },
  Moon: { sign: 7, exactDeg: 213 },
  Mars: { sign: 3, exactDeg: 118 },
  Mercury: { sign: 11, exactDeg: 345 },
  Jupiter: { sign: 9, exactDeg: 275 },
  Venus: { sign: 5, exactDeg: 177 },
  Saturn: { sign: 0, exactDeg: 20 },
  Rahu: { sign: 7, exactDeg: 230 },
  Ketu: { sign: 1, exactDeg: 50 },
};

export const OWN_SIGNS: Record<PlanetKey, number[]> = {
  Sun: [4],
  Moon: [3],
  Mars: [0, 7],
  Mercury: [2, 5],
  Jupiter: [8, 11],
  Venus: [1, 6],
  Saturn: [9, 10],
  Rahu: [10],
  Ketu: [7],
};

// Moolatrikona sign & degree span inside that sign (Parashara)
export const MOOLATRIKONA: Partial<Record<PlanetKey, { sign: number; startDeg: number; endDeg: number }>> = {
  Sun: { sign: 4, startDeg: 0, endDeg: 20 },
  Moon: { sign: 1, startDeg: 3, endDeg: 30 },
  Mars: { sign: 0, startDeg: 0, endDeg: 12 },
  Mercury: { sign: 5, startDeg: 15, endDeg: 20 },
  Jupiter: { sign: 8, startDeg: 0, endDeg: 10 },
  Venus: { sign: 6, startDeg: 0, endDeg: 15 },
  Saturn: { sign: 10, startDeg: 0, endDeg: 20 },
};

// Classical Suryasiddhanta / BPHS Combustion orbs (in degrees from Sun; separate retrograde orb for Mercury & Venus)
export const COMBUSTION_ORBS: Partial<Record<PlanetKey, { direct: number; retro?: number }>> = {
  Moon: { direct: 12 },
  Mars: { direct: 17 },
  Mercury: { direct: 14, retro: 12 },
  Jupiter: { direct: 11 },
  Venus: { direct: 10, retro: 8 },
  Saturn: { direct: 15 },
};

// Naisargika (Natural) Planetary Friendship (BPHS)
export const NATURAL_FRIENDS: Record<PlanetKey, { friends: PlanetKey[]; neutrals: PlanetKey[]; enemies: PlanetKey[] }> = {
  Sun: { friends: ['Moon', 'Mars', 'Jupiter'], neutrals: ['Mercury'], enemies: ['Venus', 'Saturn', 'Rahu', 'Ketu'] },
  Moon: { friends: ['Sun', 'Mercury'], neutrals: ['Mars', 'Jupiter', 'Venus', 'Saturn'], enemies: ['Rahu', 'Ketu'] },
  Mars: { friends: ['Sun', 'Moon', 'Jupiter'], neutrals: ['Venus', 'Saturn'], enemies: ['Mercury', 'Rahu', 'Ketu'] },
  Mercury: { friends: ['Sun', 'Venus'], neutrals: ['Mars', 'Jupiter', 'Saturn'], enemies: ['Moon', 'Rahu', 'Ketu'] },
  Jupiter: { friends: ['Sun', 'Moon', 'Mars'], neutrals: ['Saturn'], enemies: ['Mercury', 'Venus', 'Rahu', 'Ketu'] },
  Venus: { friends: ['Mercury', 'Saturn'], neutrals: ['Mars', 'Jupiter'], enemies: ['Sun', 'Moon', 'Rahu', 'Ketu'] },
  Saturn: { friends: ['Mercury', 'Venus'], neutrals: ['Jupiter'], enemies: ['Sun', 'Moon', 'Mars', 'Rahu', 'Ketu'] },
  Rahu: { friends: ['Venus', 'Saturn', 'Mercury'], neutrals: ['Jupiter'], enemies: ['Sun', 'Moon', 'Mars'] },
  Ketu: { friends: ['Mars', 'Jupiter', 'Venus'], neutrals: ['Mercury', 'Saturn'], enemies: ['Sun', 'Moon'] },
};

export const TITHI_NAMES = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya',
] as const;

export const YOGA_NAMES = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma',
  'Dhriti', 'Shoola', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana',
  'Vajra', 'Siddhi', 'Vyatipata', 'Variyan', 'Parigha', 'Shiva', 'Siddha',
  'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
] as const;

export const MOVABLE_KARANAS = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti (Bhadra)'] as const;
export const FIXED_KARANAS = ['Shakuni', 'Chatushpada', 'Naga', 'Kimstughna'] as const;

export const LUNAR_MONTHS = [
  'Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada',
  'Ashwin', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna',
] as const;

export const RITUS = ['Vasanta (Spring)', 'Grishma (Summer)', 'Varsha (Monsoon)', 'Sharad (Autumn)', 'Hemanta (Pre-Winter)', 'Shishira (Winter)'] as const;

export const VARA_NAMES = ['Ravivara (Sunday)', 'Somavara (Monday)', 'Mangalavara (Tuesday)', 'Budhavara (Wednesday)', 'Guruvara (Thursday)', 'Shukravara (Friday)', 'Shanivara (Saturday)'] as const;

export const SAMVATSARAS = [
  'Prabhava', 'Vibhava', 'Shukla', 'Pramoda', 'Prajapati', 'Angirasa', 'Shrimukha', 'Bhava', 'Yuva', 'Dhatri',
  'Ishvara', 'Bahudhanya', 'Pramathi', 'Vikrama', 'Vrisha', 'Chitrabhanu', 'Svabhanu', 'Tarana', 'Parthiva', 'Vyaya',
  'Sarvajit', 'Sarvadharin', 'Virodhin', 'Vikrita', 'Khara', 'Nandana', 'Vijaya', 'Jaya', 'Manmatha', 'Durmukha',
  'Hevilambi', 'Vilambi', 'Vikarin', 'Sharvari', 'Plava', 'Shubhakrit', 'Shobhakrit', 'Krodhin', 'Vishvavasu', 'Parabhava',
  'Plavanga', 'Kilaka', 'Saumya', 'Sadharana', 'Virodhikrit', 'Paridhavin', 'Pramadin', 'Ananda', 'Rakshasa', 'Nala',
  'Pingala', 'Kalayukta', 'Siddharthin', 'Raudra', 'Durmati', 'Dundubhi', 'Rudhirodgarin', 'Raktaksha', 'Krodhana', 'Akshaya',
] as const;

export const NAKSHATRA_PADAS: readonly [string, string, string, string][] = [
  ['Chu', 'Che', 'Cho', 'La'],       // 0 Ashwini
  ['Li', 'Lu', 'Le', 'Lo'],          // 1 Bharani
  ['A', 'I', 'U', 'E'],              // 2 Krittika
  ['O', 'Va', 'Vi', 'Vu'],           // 3 Rohini
  ['Ve', 'Vo', 'Ka', 'Ki'],          // 4 Mrigashira
  ['Ku', 'Gha', 'Ng', 'Chha'],       // 5 Ardra
  ['Ke', 'Ko', 'Ha', 'Hi'],          // 6 Punarvasu
  ['Hu', 'He', 'Ho', 'Da'],          // 7 Pushya
  ['Di', 'Du', 'De', 'Do'],          // 8 Ashlesha
  ['Ma', 'Mi', 'Mu', 'Me'],          // 9 Magha
  ['Mo', 'Ta', 'Ti', 'Tu'],          // 10 Purva Phalguni
  ['Te', 'To', 'Pa', 'Pi'],          // 11 Uttara Phalguni
  ['Pu', 'Sha', 'Na', 'Tha'],        // 12 Hasta
  ['Pe', 'Po', 'Ra', 'Ri'],          // 13 Chitra
  ['Ru', 'Re', 'Ro', 'Ta'],          // 14 Swati
  ['Ti', 'Tu', 'Te', 'To'],          // 15 Vishakha
  ['Na', 'Ni', 'Nu', 'Ne'],          // 16 Anuradha
  ['No', 'Ya', 'Yi', 'Yu'],          // 17 Jyeshtha
  ['Ye', 'Yo', 'Bha', 'Bhi'],        // 18 Mula
  ['Bhu', 'Dha', 'Pha', 'Dha'],      // 19 Purva Ashadha
  ['Bhe', 'Bho', 'Ja', 'Ji'],        // 20 Uttara Ashadha
  ['Khi', 'Khu', 'Khe', 'Kho'],      // 21 Shravana
  ['Ga', 'Gi', 'Gu', 'Ge'],          // 22 Dhanishta
  ['Go', 'Sa', 'Si', 'Su'],          // 23 Shatabhisha
  ['Se', 'So', 'Da', 'Di'],          // 24 Purva Bhadrapada
  ['Du', 'Tha', 'Jha', 'Da'],        // 25 Uttara Bhadrapada
  ['De', 'Do', 'Cha', 'Chi'],        // 26 Revati
];

export interface AvakhadaChakraData {
  varna: string;
  vashya: string;
  yoni: string;
  gana: string;
  nadi: string;
  tatva: string;
  paya: string;
  nakshatraPadaSyllable: string;
  rashi: string;
  rashiLord: PlanetKey;
  nakshatra: string;
  nakshatraLord: PlanetKey;
  deity: string;
  charan: number;
}

export function computeAvakhadaChakra(
  moonSignIndex: number,
  moonDegreeInSign: number,
  moonNakshatraIndex: number,
  moonPada: number,
): AvakhadaChakraData {
  const rashi = RASHIS[moonSignIndex];
  const nak = NAKSHATRAS[moonNakshatraIndex];

  // Varna by Moon Rashi
  let varna = 'Kshatriya';
  if ([3, 7, 11].includes(moonSignIndex)) varna = 'Brahmin';
  else if ([0, 4, 8].includes(moonSignIndex)) varna = 'Kshatriya';
  else if ([1, 5, 9].includes(moonSignIndex)) varna = 'Vaishya';
  else varna = 'Shudra';

  // Vashya by Moon Rashi & degree (standard classical division for Sagittarius & Capricorn)
  let vashya = 'Chatushpada (Quadruped)';
  if (moonSignIndex === 0 || moonSignIndex === 1) vashya = 'Chatushpada (Quadruped)';
  else if (moonSignIndex === 2 || moonSignIndex === 5 || moonSignIndex === 6 || moonSignIndex === 10) vashya = 'Manava (Human)';
  else if (moonSignIndex === 3 || moonSignIndex === 11) vashya = 'Jalachara (Aquatic)';
  else if (moonSignIndex === 4) vashya = 'Vanachara (Wild)';
  else if (moonSignIndex === 7) vashya = 'Keeta (Insect)';
  else if (moonSignIndex === 8) vashya = moonDegreeInSign < 15 ? 'Manava (Human)' : 'Chatushpada (Quadruped)';
  else if (moonSignIndex === 9) vashya = moonDegreeInSign < 15 ? 'Chatushpada (Quadruped)' : 'Jalachara (Aquatic)';

  // Tatva by Moon Rashi element
  const tatvaMap: Record<string, string> = {
    Fire: 'Agni (Fire)',
    Earth: 'Prithvi (Earth)',
    Air: 'Vayu (Air)',
    Water: 'Jala (Water)',
  };

  // Nakshatra Paya (Traditional North Indian Nakshatra-group Paya)
  // Swarna (Gold): Ashwini(0), Pushya(7), Hasta(12), Swati(14), Shravana(21), Revati(26)? No, standard BPHS/Muhurta Chintamani:
  // Gold: 0,1,2,26 | Silver: 3,4,5,6,7,8,9,10,11 | Copper: 12,13,14,15,16,17,18,19,20 | Iron: 21,22,23,24,25
  // Note: standard North Indian Muhurta Paya by Nakshatra count from Revati/Ashwini:
  let paya = 'Rajata (Silver)';
  if ([0, 1, 2, 26].includes(moonNakshatraIndex)) paya = 'Swarna (Gold)';
  else if (moonNakshatraIndex >= 3 && moonNakshatraIndex <= 11) paya = 'Rajata (Silver)';
  else if (moonNakshatraIndex >= 12 && moonNakshatraIndex <= 20) paya = 'Tamra (Copper)';
  else paya = 'Loha (Iron)';

  const syllable = NAKSHATRA_PADAS[moonNakshatraIndex]?.[Math.max(0, Math.min(3, moonPada - 1))] ?? '—';

  return {
    varna,
    vashya,
    yoni: nak.yoni,
    gana: nak.gana,
    nadi: nak.nadi,
    tatva: tatvaMap[rashi.element] ?? rashi.element,
    paya,
    nakshatraPadaSyllable: syllable,
    rashi: `${rashi.name} (${rashi.english})`,
    rashiLord: rashi.lord,
    nakshatra: nak.name,
    nakshatraLord: nak.lord,
    deity: nak.deity,
    charan: moonPada,
  };
}

