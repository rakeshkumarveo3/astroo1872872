export interface RashiSeoFaq {
  question: string;
  answer: string;
}

export interface RashiSeoDefinition {
  key: string;
  path: string;
  sanskritName: string;
  englishName: string;
  symbol: string;
  element: string;
  rulingGraha: string;
  nakshatras: string;
  luckyDay: string;
  luckyColor: string;
  mantra: string;
  overview: string;
  loveGuidance: string;
  careerGuidance: string;
  remedyNote: string;
  h1: string;
  seoTitle: string;
  seoDescription: string;
  faqs: RashiSeoFaq[];
}

export const RASHI_SEO_LIST: RashiSeoDefinition[] = [
  {
    key: 'Mesha',
    path: '/horoscope/mesha',
    sanskritName: 'Mesha',
    englishName: 'Aries',
    symbol: '♈ Ram',
    element: 'Agni (Fire) · Movable',
    rulingGraha: 'Mangala (Mars)',
    nakshatras: 'Ashwini, Bharani, Krittika (Pada 1)',
    luckyDay: 'Tuesday (Mangalavara)',
    luckyColor: 'Saffron, Coral Red & Cream',
    mantra: 'Om Kram Krim Kraum Sah Bhaumaya Namah',
    overview:
      'Mesha Rashi is the first sign of the Vedic sidereal zodiac, governed by Mars (Mangala). Natives possess pioneering courage, directness, and swift decision-making energy.',
    loveGuidance:
      'Mesha flourishes with partners who appreciate honesty, warmth, and shared momentum rather than passive ambiguity.',
    careerGuidance:
      'Well-suited to entrepreneurship, engineering, defense, surgery, athletics, and decisive leadership roles.',
    remedyNote:
      'Honor Hanuman Chalisa or Surya Arghya on Tuesday mornings and channel Martian drive through regular physical discipline.',
    h1: 'Mesha Rashi (Aries) Horoscope — Daily, Weekly & Monthly Rashifal',
    seoTitle: 'Mesha Rashi (Aries) Horoscope Today & Vedic Traits',
    seoDescription:
      'Read Mesha Rashi (Aries) daily, weekly & monthly Vedic horoscope powered by live Swiss Ephemeris transits, Mars remedies, love, career & lucky tips.',
    faqs: [
      {
        question: 'Which Nakshatras belong to Mesha Rashi in Vedic astrology?',
        answer: 'Mesha Rashi spans 0° to 30° of the sidereal zodiac and covers Ashwini (4 padas), Bharani (4 padas), and the first pada of Krittika.',
      },
      {
        question: 'Who is the ruling planet of Mesha (Aries) Rashi?',
        answer: 'Mangala (Mars) is the Rashi Swami of Mesha, bestowing initiative, protective courage, and competitive vitality.',
      },
      {
        question: 'Should Aries check Mesha Rashifal by Moon sign or Sun sign?',
        answer: 'Classical Vedic Rashifal is read primarily from your sidereal Janam Chandra Rashi (Moon Sign) and secondarily from your Janam Lagna.',
      },
    ],
  },
  {
    key: 'Vrishabha',
    path: '/horoscope/vrishabha',
    sanskritName: 'Vrishabha',
    englishName: 'Taurus',
    symbol: '♉ Bull',
    element: 'Prithvi (Earth) · Fixed',
    rulingGraha: 'Shukra (Venus)',
    nakshatras: 'Krittika (Pada 2–4), Rohini, Mrigashira (Pada 1–2)',
    luckyDay: 'Friday (Shukravara)',
    luckyColor: 'Ivory White, Emerald & Soft Pink',
    mantra: 'Om Dram Drim Draum Sah Shukraya Namah',
    overview:
      'Vrishabha Rashi is the Moon’s exaltation sign, ruled by Venus (Shukra). Natives value steadiness, refined craftsmanship, financial security, and loyal bonds.',
    loveGuidance:
      'Devoted and affectionate, Vrishabha thrives when emotional reassurance is backed by consistent presence.',
    careerGuidance:
      'Excels in banking, real estate, architecture, music, hospitality, luxury retail, and resource stewardship.',
    remedyNote:
      'Offer white flowers or milk sweets on Fridays and cultivate gratitude in creative and domestic spaces.',
    h1: 'Vrishabha Rashi (Taurus) Horoscope — Daily, Weekly & Monthly',
    seoTitle: 'Vrishabha Rashi (Taurus) Horoscope & Vedic Rashifal',
    seoDescription:
      'Explore Vrishabha Rashi (Taurus) daily, weekly & monthly Vedic horoscope with live Swiss Ephemeris Moon transits, Venus remedies, love & finance insights.',
    faqs: [
      {
        question: 'Why is the Moon exalted in Vrishabha Rashi?',
        answer: 'In Parashari Jyotish, Chandra reaches deep exaltation at 3° Vrishabha (Krittika/Rohini), giving emotional steadiness and nourishing abundance.',
      },
      {
        question: 'Which Nakshatras fall under Vrishabha Rashi?',
        answer: 'Vrishabha includes Krittika (Padas 2–4), all 4 padas of Rohini, and Mrigashira (Padas 1–2).',
      },
      {
        question: 'What are lucky days and colors for Vrishabha Rashi?',
        answer: 'Friday (ruled by Venus) and Wednesday are favorable; ivory white, pastel green, and cream harmonize well.',
      },
    ],
  },
  {
    key: 'Mithuna',
    path: '/horoscope/mithuna',
    sanskritName: 'Mithuna',
    englishName: 'Gemini',
    symbol: '♊ Twins',
    element: 'Vayu (Air) · Dual',
    rulingGraha: 'Budha (Mercury)',
    nakshatras: 'Mrigashira (Pada 3–4), Ardra, Punarvasu (Pada 1–3)',
    luckyDay: 'Wednesday (Budhavara)',
    luckyColor: 'Leaf Green, Saffron & Light Yellow',
    mantra: 'Om Bram Brim Braum Sah Budhaya Namah',
    overview:
      'Mithuna Rashi is an intellectual Vayu sign governed by Mercury (Budha), known for adaptability, quick wit, bilingual expression, and analytical curiosity.',
    loveGuidance:
      'Mental rapport, humor, and unhurried dialogue keep Mithuna relationships vibrant and resilient.',
    careerGuidance:
      'Natural aptitude for software, media, publishing, consulting, trade, law, and analytics.',
    remedyNote:
      'Chant Vishnu Sahasranama or feed green fodder on Wednesdays to keep Budha sharp and calm.',
    h1: 'Mithuna Rashi (Gemini) Horoscope — Daily, Weekly & Monthly',
    seoTitle: 'Mithuna Rashi (Gemini) Horoscope & Vedic Guidance',
    seoDescription:
      'Read Mithuna Rashi (Gemini) daily, weekly & monthly Vedic horoscope anchored in live Swiss Ephemeris transits, Budha remedies, love & career.',
    faqs: [
      {
        question: 'Which Nakshatras make up Mithuna Rashi?',
        answer: 'Mithuna Rashi covers Mrigashira (Padas 3–4), Ardra (4 padas), and Punarvasu (Padas 1–3).',
      },
      {
        question: 'Who is the planetary lord of Mithuna Rashi?',
        answer: 'Budha (Mercury) governs Mithuna, conferring intellect, communication dexterity, and commercial adaptability.',
      },
      {
        question: 'How can Mithuna natives strengthen focus during busy transits?',
        answer: 'Combining morning pranayama with single-task blocks before noon helps balance Mithuna’s fast airy curiosity.',
      },
    ],
  },
  {
    key: 'Karka',
    path: '/horoscope/karka',
    sanskritName: 'Karka',
    englishName: 'Cancer',
    symbol: '♋ Crab',
    element: 'Jala (Water) · Movable',
    rulingGraha: 'Chandra (Moon)',
    nakshatras: 'Punarvasu (Pada 4), Pushya, Ashlesha',
    luckyDay: 'Monday (Somavara)',
    luckyColor: 'Pearl White, Silver & Soft Cream',
    mantra: 'Om Shram Shrim Shraum Sah Chandraya Namah',
    overview:
      'Karka Rashi is ruled directly by the Moon (Chandra) and houses Jupiter’s exaltation, blending deep intuition, familial nurturing, and emotional resilience.',
    loveGuidance:
      'Warmth, domestic safety, and sincere emotional presence anchor Karka’s closest partnerships.',
    careerGuidance:
      'Thrives in healthcare, counseling, education, hospitality, real estate, food, and public care.',
    remedyNote:
      'Offer water to Shiva Linga on Mondays and observe calm evening mindfulness during waxing and waning Moon phases.',
    h1: 'Karka Rashi (Cancer) Horoscope — Daily, Weekly & Monthly',
    seoTitle: 'Karka Rashi (Cancer) Horoscope Today & Moon Transit',
    seoDescription:
      'Check Karka Rashi (Cancer) daily, weekly & monthly Vedic Rashifal with live Chandra transits, Monday remedies, relationship & career outlook.',
    faqs: [
      {
        question: 'Which Nakshatras are inside Karka Rashi?',
        answer: 'Karka spans Punarvasu (Pada 4), Pushya (4 padas), and Ashlesha (4 padas).',
      },
      {
        question: 'Why does Karka Rashi respond strongly to Moon transits?',
        answer: 'Chandra rules Karka directly, so every 2.25-day lunar sign transit noticeably colors daily mood and clarity.',
      },
      {
        question: 'Which planet is exalted in Karka Rashi?',
        answer: 'Brihaspati (Jupiter) reaches deep exaltation at 5° Karka in Pushya Nakshatra, symbolizing wisdom and dharmic protection.',
      },
    ],
  },
  {
    key: 'Simha',
    path: '/horoscope/simha',
    sanskritName: 'Simha',
    englishName: 'Leo',
    symbol: '♌ Lion',
    element: 'Agni (Fire) · Fixed',
    rulingGraha: 'Surya (Sun)',
    nakshatras: 'Magha, Purva Phalguni, Uttara Phalguni (Pada 1)',
    luckyDay: 'Sunday (Ravivara)',
    luckyColor: 'Golden Saffron, Ruby & Warm Orange',
    mantra: 'Om Hram Hrim Hraum Sah Suryaya Namah',
    overview:
      'Simha Rashi is the royal Agni sign ruled by Surya (Sun), radiating creative authority, noble generosity, and self-respect.',
    loveGuidance:
      'Loyal and protective, Simha blossoms when mutual admiration is paired with gentle humility.',
    careerGuidance:
      'Excels in executive management, governance, performing arts, education, medicine, and independent enterprise.',
    remedyNote:
      'Offer copper-vessel Surya Arghya at sunrise and recite Aditya Hridaya Stotra on Sundays.',
    h1: 'Simha Rashi (Leo) Horoscope — Daily, Weekly & Monthly',
    seoTitle: 'Simha Rashi (Leo) Horoscope & Solar Vedic Insights',
    seoDescription:
      'Read Simha Rashi (Leo) daily, weekly & monthly Vedic horoscope with Swiss Ephemeris Surya transits, leadership guidance, love & remedies.',
    faqs: [
      {
        question: 'Which Nakshatras belong to Simha Rashi?',
        answer: 'Simha includes Magha (4 padas), Purva Phalguni (4 padas), and Uttara Phalguni (Pada 1).',
      },
      {
        question: 'Who rules Simha (Leo) Rashi?',
        answer: 'Surya (Sun) is the Moolatrikona and own-sign ruler of Simha, governing vitality, dignity, and purpose.',
      },
      {
        question: 'What morning practice suits Simha Rashi best?',
        answer: 'Offering Arghya to the rising Sun and honoring elders aligns strongly with Simha’s solar nature.',
      },
    ],
  },
  {
    key: 'Kanya',
    path: '/horoscope/kanya',
    sanskritName: 'Kanya',
    englishName: 'Virgo',
    symbol: '♍ Maiden',
    element: 'Prithvi (Earth) · Dual',
    rulingGraha: 'Budha (Mercury)',
    nakshatras: 'Uttara Phalguni (Pada 2–4), Hasta, Chitra (Pada 1–2)',
    luckyDay: 'Wednesday (Budhavara)',
    luckyColor: 'Forest Green, Cream & Ivory',
    mantra: 'Om Bram Brim Braum Sah Budhaya Namah',
    overview:
      'Kanya Rashi is Mercury’s own, Moolatrikona, and exaltation sign, granting sharp discernment, healing craft, and meticulous practical execution.',
    loveGuidance:
      'Kanya shows care through reliable action; balancing high standards with warmth keeps love effortless.',
    careerGuidance:
      'Outstanding in finance, auditing, medicine, diagnostics, engineering QA, editing, and Ayurveda.',
    remedyNote:
      'Practice steady breathwork, keep workspaces uncluttered, and recite Budha or Vishnu mantras on Wednesdays.',
    h1: 'Kanya Rashi (Virgo) Horoscope — Daily, Weekly & Monthly',
    seoTitle: 'Kanya Rashi (Virgo) Horoscope & Vedic Rashifal',
    seoDescription:
      'Discover Kanya Rashi (Virgo) daily, weekly & monthly Vedic horoscope powered by Swiss Ephemeris transits, Budha remedies, career & health guidance.',
    faqs: [
      {
        question: 'Why is Budha uniquely strong in Kanya Rashi?',
        answer: 'Kanya is Mercury’s own sign, Moolatrikona (15°–20°), and exaltation sign (15°), supporting precision and skill.',
      },
      {
        question: 'Which Nakshatras fall in Kanya Rashi?',
        answer: 'Uttara Phalguni (Padas 2–4), Hasta (4 padas), and Chitra (Padas 1–2) form Kanya Rashi.',
      },
      {
        question: 'What gemstones suit Kanya Lagna or Rashi?',
        answer: 'Consult a qualified astrologer to inspect Budha’s house dignity before considering Emerald (Panna).',
      },
    ],
  },
  {
    key: 'Tula',
    path: '/horoscope/tula',
    sanskritName: 'Tula',
    englishName: 'Libra',
    symbol: '♎ Scales',
    element: 'Vayu (Air) · Movable',
    rulingGraha: 'Shukra (Venus)',
    nakshatras: 'Chitra (Pada 3–4), Swati, Vishakha (Pada 1–3)',
    luckyDay: 'Friday (Shukravara)',
    luckyColor: 'Pure White, Pastel Rose & Gold',
    mantra: 'Om Dram Drim Draum Sah Shukraya Namah',
    overview:
      'Tula Rashi is Venus’s Moolatrikona sign and Saturn’s exaltation house, symbolizing diplomacy, justice, partnership harmony, and artistic equilibrium.',
    loveGuidance:
      'Partnership-oriented by nature, Tula thrives on mutual courtesy, fairness, and shared beauty.',
    careerGuidance:
      'Shines in law, diplomacy, interior design, fashion, advisory consulting, mediation, and luxury commerce.',
    remedyNote:
      'Honor Shri Suktam on Fridays and cultivate decisive action alongside careful weighing of options.',
    h1: 'Tula Rashi (Libra) Horoscope — Daily, Weekly & Monthly',
    seoTitle: 'Tula Rashi (Libra) Horoscope & Vedic Guidance',
    seoDescription:
      'Read Tula Rashi (Libra) daily, weekly & monthly Vedic horoscope with live Swiss Ephemeris transits, Shukra remedies, love & partnership outlook.',
    faqs: [
      {
        question: 'Which Nakshatras belong to Tula Rashi?',
        answer: 'Tula Rashi includes Chitra (Padas 3–4), Swati (4 padas), and Vishakha (Padas 1–3).',
      },
      {
        question: 'Why is Saturn exalted in Tula Rashi?',
        answer: 'Shani reaches exaltation at 20° Tula because Venusian fairness balances Saturn’s austere discipline into impartial justice.',
      },
      {
        question: 'Who is the ruler of Tula Rashi?',
        answer: 'Shukra (Venus) rules Tula, guiding harmony, artistry, diplomacy, and relationship balance.',
      },
    ],
  },
  {
    key: 'Vrishchika',
    path: '/horoscope/vrishchika',
    sanskritName: 'Vrishchika',
    englishName: 'Scorpio',
    symbol: '♏ Scorpion',
    element: 'Jala (Water) · Fixed',
    rulingGraha: 'Mangala (Mars)',
    nakshatras: 'Vishakha (Pada 4), Anuradha, Jyeshtha',
    luckyDay: 'Tuesday (Mangalavara)',
    luckyColor: 'Deep Maroon, Saffron & Ochre',
    mantra: 'Om Kram Krim Kraum Sah Bhaumaya Namah',
    overview:
      'Vrishchika Rashi is a deep Jala sign governed by Mars (and Ketu co-rulership), known for emotional depth, quiet stamina, research acuity, and spiritual transformation.',
    loveGuidance:
      'Fiercely devoted once trust is earned; transparent communication dissolves unspoken tension.',
    careerGuidance:
      'Excels in surgery, psychology, cybersecurity, research, taxation, occult Jyotish, and crisis turnaround.',
    remedyNote:
      'Recite Hanuman Chalisa or Shiva Panchakshari mantra and honor calm morning meditation.',
    h1: 'Vrishchika Rashi (Scorpio) Horoscope — Daily, Weekly & Monthly',
    seoTitle: 'Vrishchika Rashi (Scorpio) Horoscope & Vedic Rashifal',
    seoDescription:
      'Explore Vrishchika Rashi (Scorpio) daily, weekly & monthly Vedic horoscope with Swiss Ephemeris transits, Mars insights, love & career tips.',
    faqs: [
      {
        question: 'Which Nakshatras fall in Vrishchika Rashi?',
        answer: 'Vrishchika covers Vishakha (Pada 4), Anuradha (4 padas), and Jyeshtha (4 padas).',
      },
      {
        question: 'Why does Vrishchika need extra care during Moon transits?',
        answer: 'Chandra reaches its debilitation point at 3° Vrishchika, so emotional mindfulness and supportive routines are especially rewarding.',
      },
      {
        question: 'What are favorable colors and days for Vrishchika Rashi?',
        answer: 'Tuesday and Thursday are supportive; deep maroon, warm saffron, and ivory suit Vrishchika.',
      },
    ],
  },
  {
    key: 'Dhanu',
    path: '/horoscope/dhanu',
    sanskritName: 'Dhanu',
    englishName: 'Sagittarius',
    symbol: '♐ Bow',
    element: 'Agni (Fire) · Dual',
    rulingGraha: 'Brihaspati (Jupiter)',
    nakshatras: 'Mula, Purva Ashadha, Uttara Ashadha (Pada 1)',
    luckyDay: 'Thursday (Guruvara)',
    luckyColor: 'Turmeric Yellow, Pitambara Gold & Saffron',
    mantra: 'Om Gram Grim Graum Sah Gurave Namah',
    overview:
      'Dhanu Rashi is Jupiter’s Moolatrikona fire sign, representing dharma, higher education, long journeys, optimism, and truthful vision.',
    loveGuidance:
      'Dhanu thrives with partners who share curiosity, humor, mutual respect, and personal growth.',
    careerGuidance:
      'Suited to academia, law, publishing, advisory leadership, international trade, and spiritual teaching.',
    remedyNote:
      'Worship Lord Vishnu or Guru Brihaspati on Thursdays and respect teachers and scriptures.',
    h1: 'Dhanu Rashi (Sagittarius) Horoscope — Daily, Weekly & Monthly',
    seoTitle: 'Dhanu Rashi (Sagittarius) Horoscope & Guru Guidance',
    seoDescription:
      'Read Dhanu Rashi (Sagittarius) daily, weekly & monthly Vedic horoscope powered by Swiss Ephemeris transits, Jupiter remedies, love & career.',
    faqs: [
      {
        question: 'Which Nakshatras make up Dhanu Rashi?',
        answer: 'Dhanu contains Mula (4 padas), Purva Ashadha (4 padas), and Uttara Ashadha (Pada 1).',
      },
      {
        question: 'Who is the ruler of Dhanu Rashi?',
        answer: 'Brihaspati (Jupiter) is the Swami of Dhanu, bestowing ethical insight, optimism, and mentoring grace.',
      },
      {
        question: 'Which day is most auspicious for Dhanu Rashi?',
        answer: 'Thursday (Guruvara) and yellow Pitambara offerings resonate naturally with Dhanu.',
      },
    ],
  },
  {
    key: 'Makara',
    path: '/horoscope/makara',
    sanskritName: 'Makara',
    englishName: 'Capricorn',
    symbol: '♑ Crocodile / Goat',
    element: 'Prithvi (Earth) · Movable',
    rulingGraha: 'Shani (Saturn)',
    nakshatras: 'Uttara Ashadha (Pada 2–4), Shravana, Dhanishta (Pada 1–2)',
    luckyDay: 'Saturday (Shanivara)',
    luckyColor: 'Indigo, Charcoal & Earthy Brown',
    mantra: 'Om Pram Prim Praum Sah Shanaischaraya Namah',
    overview:
      'Makara Rashi is ruled by Saturn (Shani) and hosts Mars’s exaltation, fusing patient strategic ambition with grounded endurance.',
    loveGuidance:
      'Steady reliability and long-term commitment anchor Makara’s heart deeper than fleeting theatrics.',
    careerGuidance:
      'Natural leaders in infrastructure, administration, engineering, finance, law, and enterprise scaling.',
    remedyNote:
      'Light a sesame oil diya on Saturday evenings, serve elders respectfully, and keep consistent rest.',
    h1: 'Makara Rashi (Capricorn) Horoscope — Daily, Weekly & Monthly',
    seoTitle: 'Makara Rashi (Capricorn) Horoscope & Shani Transit',
    seoDescription:
      'Check Makara Rashi (Capricorn) daily, weekly & monthly Vedic horoscope with Swiss Ephemeris Saturn transits, remedies, career & finance outlook.',
    faqs: [
      {
        question: 'Which Nakshatras fall in Makara Rashi?',
        answer: 'Makara spans Uttara Ashadha (Padas 2–4), Shravana (4 padas), and Dhanishta (Padas 1–2).',
      },
      {
        question: 'How does Shani influence Makara Rashi?',
        answer: 'As Rashi Swami, Saturn rewards patient consistency, honest work ethic, and long-horizon mastery for Makara natives.',
      },
      {
        question: 'Where can I check if Shani Sade Sati affects Makara right now?',
        answer: 'Use our Shani Sade Sati Calculator or Kundli Transits tab for real-time Swiss Ephemeris Saturn house counts from your Moon.',
      },
    ],
  },
  {
    key: 'Kumbha',
    path: '/horoscope/kumbha',
    sanskritName: 'Kumbha',
    englishName: 'Aquarius',
    symbol: '♒ Water Bearer',
    element: 'Vayu (Air) · Fixed',
    rulingGraha: 'Shani (Saturn)',
    nakshatras: 'Dhanishta (Pada 3–4), Shatabhisha, Purva Bhadrapada (Pada 1–3)',
    luckyDay: 'Saturday (Shanivara)',
    luckyColor: 'Royal Blue, Slate & Teal',
    mantra: 'Om Pram Prim Praum Sah Shanaischaraya Namah',
    overview:
      'Kumbha Rashi is Saturn’s Moolatrikona air sign, blending humanitarian ideals, systemic invention, and quiet philosophical independence.',
    loveGuidance:
      'Flourishes with partners who honor intellectual freedom alongside loyal emotional warmth.',
    careerGuidance:
      'Well-suited to technology, scientific R&D, social architecture, policy, aviation, and networks.',
    remedyNote:
      'Practice gratitude service (seva) on Saturdays and ground inventive thoughts into daily milestones.',
    h1: 'Kumbha Rashi (Aquarius) Horoscope — Daily, Weekly & Monthly',
    seoTitle: 'Kumbha Rashi (Aquarius) Horoscope & Shani Outlook',
    seoDescription:
      'Read Kumbha Rashi (Aquarius) daily, weekly & monthly Vedic Rashifal with live Swiss Ephemeris transits, Shani remedies, love & career tips.',
    faqs: [
      {
        question: 'Which Nakshatras belong to Kumbha Rashi?',
        answer: 'Kumbha contains Dhanishta (Padas 3–4), Shatabhisha (4 padas), and Purva Bhadrapada (Padas 1–3).',
      },
      {
        question: 'Is Kumbha the Moolatrikona sign of Saturn?',
        answer: 'Yes. Classical Jyotish assigns 0°–20° Kumbha as Shani’s Moolatrikona zone, highlighting duty toward collective welfare.',
      },
      {
        question: 'What remedies support Kumbha during heavy Saturn transits?',
        answer: 'Reciting Hanuman Chalisa or Dasharatha Shani Stotra and charitable food donation on Saturdays bring steadiness.',
      },
    ],
  },
  {
    key: 'Meena',
    path: '/horoscope/meena',
    sanskritName: 'Meena',
    englishName: 'Pisces',
    symbol: '♓ Twin Fish',
    element: 'Jala (Water) · Dual',
    rulingGraha: 'Brihaspati (Jupiter)',
    nakshatras: 'Purva Bhadrapada (Pada 4), Uttara Bhadrapada, Revati',
    luckyDay: 'Thursday (Guruvara)',
    luckyColor: 'Golden Yellow, Seafoam & Sandalwood Cream',
    mantra: 'Om Gram Grim Graum Sah Gurave Namah',
    overview:
      'Meena Rashi is the twelfth and final sign of the zodiac, governed by Jupiter (Brihaspati) with Venus exalted here—embodying compassion, artistry, and spiritual synthesis.',
    loveGuidance:
      'Deeply romantic and intuitive; pairing gentle empathy with clear communication builds lasting security.',
    careerGuidance:
      'Shines in counseling, medicine, music, film, spirituality, maritime trade, and education.',
    remedyNote:
      'Apply a gentle saffron or turmeric tilak on Thursdays and maintain steady sleep and meditation rituals.',
    h1: 'Meena Rashi (Pisces) Horoscope — Daily, Weekly & Monthly',
    seoTitle: 'Meena Rashi (Pisces) Horoscope & Jupiter Guidance',
    seoDescription:
      'Explore Meena Rashi (Pisces) daily, weekly & monthly Vedic horoscope powered by Swiss Ephemeris transits, Jupiter remedies, love & career.',
    faqs: [
      {
        question: 'Which Nakshatras belong to Meena Rashi?',
        answer: 'Meena Rashi includes Purva Bhadrapada (Pada 4), Uttara Bhadrapada (4 padas), and Revati (4 padas).',
      },
      {
        question: 'Why is Venus exalted in Meena Rashi?',
        answer: 'Shukra reaches deep exaltation at 27° Meena (Revati), elevating love and artistic grace into selfless harmony.',
      },
      {
        question: 'How does Meena read Sade Sati when Saturn transits nearby?',
        answer: 'Because Saturn’s transit through Kumbha, Meena, and Mesha forms Meena’s Sade Sati phases, exact Moon degrees determine each phase transition.',
      },
    ],
  },
];

export const RASHI_BY_KEY: Record<string, RashiSeoDefinition> = RASHI_SEO_LIST.reduce(
  (acc, item) => {
    acc[item.key] = item;
    acc[item.key.toLowerCase()] = item;
    return acc;
  },
  {} as Record<string, RashiSeoDefinition>,
);

export const RASHI_BY_PATH: Record<string, RashiSeoDefinition> = RASHI_SEO_LIST.reduce(
  (acc, item) => {
    acc[item.path] = item;
    return acc;
  },
  {} as Record<string, RashiSeoDefinition>,
);

export function buildRashiJsonLd(rashi: RashiSeoDefinition, brandName: string, origin: string) {
  const url = `${origin}${rashi.path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: rashi.seoTitle,
        description: rashi.seoDescription,
        url,
        isPartOf: {
          '@type': 'WebSite',
          name: brandName,
          url: `${origin}/`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Vedic Horoscopes', item: `${origin}/horoscope` },
          { '@type': 'ListItem', position: 3, name: `${rashi.sanskritName} (${rashi.englishName})`, item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: rashi.faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      },
    ],
  };
}
