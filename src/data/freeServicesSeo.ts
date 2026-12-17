export type FreeServiceKey =
  | 'kundli'
  | 'kundli-matching'
  | 'panchang'
  | 'horoscope'
  | 'sade-sati'
  | 'varshaphal'
  | 'lal-kitab';

export interface FreeServiceSeoSectionData {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface FreeServiceTableRow {
  col1: string;
  col2: string;
  col3: string;
}

export interface FreeServiceFaq {
  question: string;
  answer: string;
}

export interface FreeServiceRelatedLink {
  label: string;
  path: string;
  subtitle: string;
}

export interface FreeServiceSeoDefinition {
  key: FreeServiceKey;
  path: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  editorialTitle: string;
  editorialSubtitle: string;
  sections: FreeServiceSeoSectionData[];
  tableTitle: string;
  tableColumns: [string, string, string];
  tableRows: FreeServiceTableRow[];
  faqs: FreeServiceFaq[];
  relatedLinks: FreeServiceRelatedLink[];
}

export const FREE_SERVICES_SEO: Record<FreeServiceKey, FreeServiceSeoDefinition> = {
  kundli: {
    key: 'kundli',
    path: '/kundli',
    seoTitle: 'Free Janam Kundli Online – Swiss Ephemeris Birth Chart',
    seoDescription:
      'Generate your free Vedic Janam Kundli with Swiss Ephemeris D1–D60 charts, KP Sub-Lords, Ashtakvarga bindus, Vimshottari Dasha & PDF report.',
    h1: 'Free Janam Kundli (Swiss Ephemeris Vedic Birth Chart)',
    editorialTitle: 'Complete Vedic Janam Kundli Guide — Swiss Ephemeris, KP & Ashtakvarga',
    editorialSubtitle:
      'How Dasha Marg computes your D1 Lagna, D9 Navamsa, D10 Dashamsha, 337-bindu Sarvashtakvarga, KP 249 Sub-Lords, and multi-level Dashas.',
    sections: [
      {
        heading: 'Astronomical Precision with Swiss Ephemeris & Ayanamsa Options',
        paragraphs: [
          'Every Janam Kundli generated on Dasha Marg runs directly against the native Swiss Ephemeris C engine with NASA JPL DE planetary precision and exact historical IANA timezone offsets.',
          'You can switch between Chitrapaksha (Lahiri), KP New, Raman, Yukteshwar, True Citra, and Fagan-Bradley Ayanamsa, as well as Whole Sign, Sripati Bhava Chalit, Placidus, Equal, and Koch house systems.',
        ],
        bullets: [
          'D1–D60 Shodashvarga Divisional Charts (Rasi, Hora, Drekkana, Navamsa, Dashamsha, Shashtiamsha)',
          'Full 120-year Vimshottari Mahadasha, Antardasha, Pratyantardasha & Sookshma + 108-year Yogini Dasha',
          'Krishnamurti Paddhati (KP) 249 Sub-Lord chain, Ruling Planets & 4-Step House Significators',
        ],
      },
      {
        heading: 'Reading Ashtakvarga Bindus, Jaimini Karakas & Dosha Analysis',
        paragraphs: [
          'Bhinna Ashtakvarga (BAV) and Sarvashtakvarga (SAV, always summing to 337 bindus) quantify planetary support across every sign and house for career, marriage, and transit timing.',
          'Our chart report also surfaces Jaimini Chara Karakas (Atmakaraka to Darakaraka), Karakamsha, Avakhada Chakra, Rajayogas, Mangal Dosha, Kaal Sarp, and multi-page watermarked PDF export.',
        ],
        bullets: [
          'North Indian, South Indian, and East Indian SVG chart layouts',
          'Birth Panchang with Suryodaya, Suryasta, Tithi, Yoga, Karana & Vikram/Shaka Samvat',
          'Direct transition to consult Ms. Bala or Mr. Rajesh Kaushik with your chart',
        ],
      },
    ],
    tableTitle: 'Key Components Included in Your Free Janam Kundli Report',
    tableColumns: ['Chart Module', 'Calculation Standard', 'Primary Insight'],
    tableRows: [
      { col1: 'Lagna & Graha Sphuta (D1)', col2: 'Swiss Ephemeris + Lahiri', col3: 'Exact sign, degree, Nakshatra Pada, dignity, combustion & retrogradation' },
      { col1: 'Shodashvarga (D1–D60)', col2: 'Parashari BPHS Rules', col3: 'Marriage (D9), career (D10), children (D7), property (D4) & subtle karma (D60)' },
      { col1: 'Ashtakvarga (BAV & SAV)', col2: 'Classical 337-Bindu Grid', col3: 'House strength scores & Saturn/Jupiter Gochar transit resilience' },
      { col1: 'KP System & Sub-Lords', col2: 'Placidus + KP Ayanamsa', col3: 'Sign-Star-Sub-Sub lords, Placidus cusps & 4-step house significators' },
      { col1: 'Vimshottari & Yogini Dasha', col2: 'Solar / Julian / Savana Year', col3: '4-tier timeline down to Sookshma Dasha and live current period chain' },
    ],
    faqs: [
      {
        question: 'Is the Janam Kundli PDF download completely free after registration?',
        answer: 'Yes. Once you complete your complimentary member account with Name, Email, and Mobile Number, you can generate unlimited Kundlis and download multi-page PDF reports for free.',
      },
      {
        question: 'What if I am unsure of my exact birth time?',
        answer: 'You can mark birth time as uncertain in the form. Planetary signs, Chandra Rashi, and Nakshatra remain reliable across wider windows, while Lagna and D9 sensitivity are highlighted with warnings.',
      },
      {
        question: 'Does Dasha Marg include North Indian, South Indian, and East Indian charts?',
        answer: 'Yes. Switch seamlessly between North, South, and East Indian Kundli styles across Lagna (D1), Bhava Chalit, Navamsa (D9), and Divisional charts.',
      },
    ],
    relatedLinks: [
      { label: 'Kundli Matching (36 Gun)', path: '/kundli-matching', subtitle: 'Ashtakoota & Mangal Dosha comparison' },
      { label: "Today's Panchang", path: '/panchang', subtitle: 'Sunrise, Tithi, Rahu Kalam & Choghadiya' },
      { label: 'Vimshottari Dasha Tool', path: '/calculators/dasha-calculator', subtitle: 'Mahadasha & Antardasha lookup' },
      { label: 'Consult Astrologers', path: '/astrologers', subtitle: 'Speak with Ms. Bala or Mr. Rajesh Kaushik' },
    ],
  },
  'kundli-matching': {
    key: 'kundli-matching',
    path: '/kundli-matching',
    seoTitle: 'Free Kundli Matching Online – 36 Gun Ashtakoota Milan',
    seoDescription:
      'Match bride and groom Kundlis with Swiss Ephemeris 36-point Ashtakoota Gun Milan, Nadi & Bhakoot checks, and Mangal Dosha analysis.',
    h1: 'Free Kundli Matching (36-Point Ashtakoota Guna Milan)',
    editorialTitle: 'Vedic Marriage Compatibility — Ashtakoota Milan, Nadi & Mangal Analysis',
    editorialSubtitle:
      'Understanding how the eight Kootas out of 36 points, Nadi/Bhakoot doshas, and symmetric Mars placements guide Indian marriage matching.',
    sections: [
      {
        heading: 'How 36-Point Ashtakoota Guna Milan Works',
        paragraphs: [
          'Ashtakoota evaluates eight Vedic Moon-sign and Nakshatra harmony factors between the prospective bride and groom, totaling 36 maximum points (Gunas).',
          'Our engine calculates both charts simultaneously using Swiss Ephemeris longitudes rather than approximate Moon sign tables, ensuring exact Nakshatra Pada precision.',
        ],
        bullets: [
          'Varna (1), Vashya (2), Tara (3), Yoni (4), Graha Maitri (5), Gana (6), Bhakoot (7), and Nadi (8)',
          'Automatic detection of Nadi Dosha and Bhakoot Dosha triggers',
          'Asymmetric vs mutual Mangal Dosha (Manglik) evaluation from both charts',
        ],
      },
      {
        heading: 'Why Chart-Level Review Complements the 36-Point Score',
        paragraphs: [
          'Scores of 18+ out of 36 are traditionally considered workable, while 24+ indicates strong natural alignment. However, high scores do not replace checking 7th house dignity and Navamsa (D9).',
          'Before declining a promising match due to Nadi or Mangal Dosha alerts, book a human compatibility review with Ms. Bala or Mr. Rajesh Kaushik to verify classical cancellations.',
        ],
        bullets: [
          'Mutual Manglik cancellation checks when both charts show balanced Mars placement',
          'Navamsa (D9) Venus and 7th-lord harmony inspection',
          'Dasha synchronization across marriage timeline years',
        ],
      },
    ],
    tableTitle: 'Ashtakoota 8 Kootas & Maximum Point Distribution (36 Points Total)',
    tableColumns: ['Koota Name', 'Max Gunas', 'Relationship Dimension Evaluated'],
    tableRows: [
      { col1: 'Varna Koota', col2: '1 Point', col3: 'Spiritual temperament and ego alignment' },
      { col1: 'Vashya & Tara', col2: '2 + 3 Points', col3: 'Mutual attraction, adaptability, and auspicious destiny harmony' },
      { col1: 'Yoni & Graha Maitri', col2: '4 + 5 Points', col3: 'Intimate compatibility and mental friendship of Moon Rashi lords' },
      { col1: 'Gana & Bhakoot', col2: '6 + 7 Points', col3: 'Deva/Manushya/Rakshasa temperament and family prosperity flow' },
      { col1: 'Nadi Koota', col2: '8 Points', col3: 'Constitutional vitality, progeny health, and pranic polarity' },
    ],
    faqs: [
      {
        question: 'What is a good Kundli Matching score out of 36 Gunas?',
        answer: 'Traditionally, 18 to 24 points is considered acceptable, 25 to 32 very good, and 33+ exceptional, provided Nadi, Bhakoot, and Mangal Dosha checks are also reviewed.',
      },
      {
        question: 'Does Mangal Dosha automatically cancel a marriage match?',
        answer: 'No. When both partners carry Mangal Dosha or benefic Jupiter aspects Mars or specific sign exceptions apply, Mars impact is neutralized.',
      },
      {
        question: 'Can I match Kundlis if one partner was born outside India?',
        answer: 'Yes. Select any worldwide birth city or enter custom latitude, longitude, and IANA timezone so Swiss Ephemeris calculates exact sidereal Moon positions.',
      },
    ],
    relatedLinks: [
      { label: 'Mangal Dosha Calculator', path: '/calculators/mangal-dosha-calculator', subtitle: 'Check Mars houses 1, 2, 4, 7, 8 & 12' },
      { label: 'Free Janam Kundli', path: '/kundli', subtitle: 'Full D1 & Navamsa D9 charts' },
      { label: 'Book Matching Session', path: '/appointments', subtitle: 'In-depth couple review with Ms. Bala' },
      { label: 'Love Tarot Spread', path: '/tarot/love-tarot', subtitle: 'Free 3-card relationship clarity spread' },
    ],
  },
  panchang: {
    key: 'panchang',
    path: '/panchang',
    seoTitle: "Today's Panchang – Tithi, Nakshatra, Rahu Kalam & Hora",
    seoDescription:
      'View Today’s Vedic Panchang with Swiss Ephemeris Suryodaya, Tithi, Nakshatra, Yoga, Karana, Rahu Kalam, Abhijit Muhurat, Choghadiya & 24 Horas.',
    h1: "Today's Panchang (Tithi, Nakshatra, Rahu Kalam & Choghadiya)",
    editorialTitle: 'Daily Vedic Panchang — Five Limbs, Muhurtas, Choghadiya & Planetary Horas',
    editorialSubtitle:
      'Local astronomical Sunrise (Suryodaya), Sunset (Suryasta), Rahu Kalam, Abhijit Muhurat, and Hora timings computed live for your city.',
    sections: [
      {
        heading: 'The Five Limbs (Pancha Anga) of Vedic Timekeeping',
        paragraphs: [
          'Panchang unites five astronomical parameters measured dynamically from Sun and Moon longitudes: Vara (weekday), Tithi (12° lunar phase elongation), Nakshatra (13°20′ lunar mansion), Yoga (sum of Sun and Moon), and Karana (half-Tithi).',
          'Because Sunrise and Sunset shift by latitude and longitude, Dasha Marg computes your Panchang for Mohali, Chandigarh, Delhi, Mumbai, Toronto, London, or any custom coordinates.',
        ],
        bullets: [
          'Exact Suryodaya (Sunrise) & Suryasta (Sunset) from Swiss Ephemeris topocentric disk calculation',
          '8 Daily Muhurta & Inauspicious Windows: Rahu Kalam, Yamagandam, Gulika Kalam, Durmuhurta & Abhijit',
          'Complete Day & Night Choghadiya (16 slots) and 24 Planetary Horas',
        ],
      },
      {
        heading: 'Using Rahu Kalam, Abhijit Muhurat & Choghadiya Practically',
        paragraphs: [
          'Abhijit Muhurat spans the auspicious solar-noon midpoint window ideal for initiating clean ventures, contracts, and travel.',
          'Rahu Kalam, Yamagandam, and Gulika Kalam are traditionally avoided for fresh auspicious beginnings (Sankalpa, Griha Pravesh, or signings), while ongoing routine work continues normally.',
        ],
        bullets: [
          'Amrit, Shubh, and Labh Choghadiya windows highlight supportive daytime/evening flow',
          'Planetary Hora alignment pairs specific tasks with Guru (Thursday/learning), Shukra (Friday/arts), or Budha (Wednesday/commerce)',
          'Vikram Samvat, Shaka Samvat, Purnimanta/Amanta lunar month & Samvatsara',
        ],
      },
    ],
    tableTitle: 'Panchang Elements & Auspicious Timing Guide',
    tableColumns: ['Panchang Limb', 'Astronomical Basis', 'Daily Practical Use'],
    tableRows: [
      { col1: 'Tithi (30 Lunar Days)', col2: '12° Moon–Sun Elongation', col3: 'Fasting days (Ekadashi, Purnima), Sankalpa & ceremony eligibility' },
      { col1: 'Nakshatra (27 Stars)', col2: '13°20′ Sidereal Moon Span', col3: 'Travel, naming, Griha Pravesh & Tarabala check against birth star' },
      { col1: 'Abhijit Muhurat', col2: 'Solar Noon 8th Muhurta', col3: 'Universal auspicious midday window for important launches' },
      { col1: 'Rahu & Yamagandam', col2: '8-Part Day Division', col3: 'Avoid starting new sacred rituals, contracts, or major departures' },
      { col1: 'Choghadiya & 24 Hora', col2: 'Sunrise–Sunset Intervals', col3: 'Fine-grain hourly windows for travel, trade & remedy rituals' },
    ],
    faqs: [
      {
        question: 'Why does Today’s Panchang change when I switch cities?',
        answer: 'Sunrise (Suryodaya) and Sunset (Suryasta) depend directly on latitude, longitude, and timezone—which shifts Rahu Kalam, Abhijit Muhurat, Choghadiya, and all 24 Planetary Horas.',
      },
      {
        question: 'Does Dasha Marg calculate Panchang with Purnimanta or Amanta months?',
        answer: 'Our Panchang displays both Purnimanta (widely followed in Punjab, Chandigarh, and North India) and Amanta lunar month names alongside Vikram and Shaka Samvat years.',
      },
      {
        question: 'Can I book a Vedic Hawan aligned with Shubh Muhurta?',
        answer: 'Yes. Visit our Vedic Hawan or Maa Baglamukhi Hawan pages to request a customized Sankalpa timed to an auspicious Panchang Muhurta.',
      },
    ],
    relatedLinks: [
      { label: 'Free Janam Kundli', path: '/kundli', subtitle: 'Generate full birth chart & Dasha' },
      { label: 'Book Vedic Hawan', path: '/hawan', subtitle: 'Online & on-site Agni ceremonies' },
      { label: 'Live Moon Phase', path: '/calculators/moon-phase-calculator', subtitle: 'Illumination % & elongation now' },
      { label: 'Vedic Horoscopes', path: '/horoscope', subtitle: 'Daily Rashifal for all 12 signs' },
    ],
  },
  horoscope: {
    key: 'horoscope',
    path: '/horoscope',
    seoTitle: 'Vedic Horoscope Today – Daily, Weekly & Monthly Rashifal',
    seoDescription:
      'Read Vedic Rashifal for all 12 Rashis from Mesha to Meena paired with live Swiss Ephemeris planetary transits, love, career & remedy insights.',
    h1: 'Vedic Rashi Horoscopes — Daily, Weekly, Monthly & Yearly',
    editorialTitle: 'How Sidereal Vedic Rashifal Integrates Live Planetary Transits (Gochar)',
    editorialSubtitle:
      'Why Indian Jyotish emphasizes Moon Sign (Chandra Rashi), Sidereal Lahiri positions, and Nakshatra transits over Western Sun-only columns.',
    sections: [
      {
        heading: 'Moon Sign (Chandra Rashi) vs Western Tropical Sun Sign',
        paragraphs: [
          'Traditional Vedic Rashifal tracks how live transiting Moon, Mercury, Venus, Mars, Jupiter, and Saturn interact with your natal sidereal Moon Sign (Chandra Rashi) in houses 1 through 12.',
          'Because of the ~24° Chitrapaksha (Lahiri) Ayanamsa offset between the sidereal and tropical zodiacs, around 80% of people have a different Vedic sidereal sign than their Western newspaper Sun sign.',
        ],
        bullets: [
          'Covers Daily, Tomorrow, Yesterday, Weekly, Monthly, and Yearly outlooks for all 12 Rashis',
          'Displays live Swiss Ephemeris sidereal longitudes and Nakshatras for all 9 Grahas',
          'Dedicated sign guides for Mesha through Meena with ruling Grahas and mantras',
        ],
      },
      {
        heading: 'Integrating Horoscopes with Your Personal Vimshottari Dasha',
        paragraphs: [
          'Gochar (transits) deliver results within the overarching promise of your natal Janam Kundli and active Vimshottari Mahadasha–Antardasha period.',
          'For life-defining career moves, marriage timing, or Sade Sati remedies, pair daily Rashifal with your Free Janam Kundli or a direct astrologer consultation.',
        ],
        bullets: [
          'Unsure of your Janam Rashi? Compute it instantly with our Free Rashi Calculator',
          'Track Saturn Sade Sati and Dhaiya status from your natal Moon degree',
          'Consult Ms. Bala & Mr. Rajesh Kaushik for chart-specific Gochar interpretation',
        ],
      },
    ],
    tableTitle: '12 Vedic Rashis, Planetary Rulers & Elements Overview',
    tableColumns: ['Vedic Rashi', 'Ruling Graha', 'Element & Included Nakshatras'],
    tableRows: [
      { col1: 'Mesha / Vrishchika', col2: 'Mangala (Mars)', col3: 'Agni & Jala · Ashwini–Krittika / Vishakha–Jyeshtha' },
      { col1: 'Vrishabha / Tula', col2: 'Shukra (Venus)', col3: 'Prithvi & Vayu · Rohini–Mrigashira / Swati–Vishakha' },
      { col1: 'Mithuna / Kanya', col2: 'Budha (Mercury)', col3: 'Vayu & Prithvi · Ardra–Punarvasu / Hasta–Chitra' },
      { col1: 'Karka / Simha', col2: 'Chandra / Surya', col3: 'Jala & Agni · Pushya–Ashlesha / Magha–Phalguni' },
      { col1: 'Dhanu / Meena · Makara / Kumbha', col2: 'Brihaspati / Shani', col3: 'Mula–Ashadha–Revati / Shravana–Dhanishta–Shatabhisha' },
    ],
    faqs: [
      {
        question: 'How do I know which Vedic Rashi horoscope to read?',
        answer: 'In Vedic astrology, read the horoscope matching your Janam Chandra Rashi (Sidereal Moon Sign), and optionally cross-check your Ascendant (Lagna). Use our free Rashi Calculator if you only know your birth date, time, and place.',
      },
      {
        question: 'Are the planetary positions shown beside the horoscope updated live?',
        answer: 'Yes. The Live Planetary Positions panel calls our Swiss Ephemeris server endpoint to display real-time Lahiri sidereal signs, degrees, and retrograde status.',
      },
      {
        question: 'Where can I check my annual Varshaphal or Dasha timeline?',
        answer: 'Generate your complete Free Janam Kundli or open the Vimshottari Dasha Calculator for 4-level planetary period dates.',
      },
    ],
    relatedLinks: [
      { label: 'Free Rashi Calculator', path: '/calculators/rashi-calculator', subtitle: 'Find exact Moon Sign & Avakhada' },
      { label: 'Shani Sade Sati Checker', path: '/calculators/shani-sade-sati-calculator', subtitle: 'Check live Saturn vs Moon status' },
      { label: 'Free Janam Kundli', path: '/kundli', subtitle: 'Full chart, D9 & Vimshottari Dasha' },
      { label: 'Free Tarot Reading', path: '/tarot', subtitle: 'Yes/No, 1-Card, 3-Card & Love Tarot' },
    ],
  },
  'sade-sati': {
    key: 'sade-sati',
    path: '/sade-sati-report',
    seoTitle: 'Shani Sade Sati Report – Past, Present & Future Phases',
    seoDescription:
      'Get your Swiss Ephemeris Shani Sade Sati report with exact Past, Present, and Future 3-phase dates, Small Panoti Dhaiya, Paya, and Vedic remedies.',
    h1: 'Shani Sade Sati Report (Past, Present & Future Phases)',
    editorialTitle: 'How Swiss Ephemeris Computes Your 7.5-Year Shani Sade Sati & Dhaiya Cycles',
    editorialSubtitle:
      'Exact lifetime date ranges when Saturn transits your 12th, 1st, and 2nd Moon houses plus 4th & 8th Dhaiya periods with Shani Upaya.',
    sections: [
      {
        heading: 'Three Phases of Shani Sade Sati (Rising, Peak & Setting)',
        paragraphs: [
          'Shani Sade Sati begins the exact day sidereal Saturn enters the 12th sign from your natal Chandra Rashi (Moon Sign) and continues across the Moon sign (Peak / 1st) and 2nd sign (Setting / 2nd) over ~7.5 years.',
          'Dasha Marg scans Saturn ephemeris positions across your 96-year lifespan so you can verify Past cycles, your Present live phase, and Future onset/exit dates down to the day.',
        ],
        bullets: [
          'Uday (Rising 12th): Financial restructuring, travel, and hidden Karma clearance',
          'Shikhar (Peak 1st): Direct personal discipline, career milestone, and emotional maturity',
          'Ast (Setting 2nd): Family stabilization, speech refinement, and wealth consolidation',
        ],
      },
      {
        heading: 'Chhoti Panoti (Dhaiya), Saturn Paya & Functional Neutralizers',
        paragraphs: [
          'Alongside Sade Sati, Saturn transiting the 4th (Kantaka Shani) or 8th (Ashtama Shani) from natal Moon creates 2.5-year Dhaiya cycles that also test patience and clarity.',
          'Not every Sade Sati is harsh: if Saturn is Yogakaraka for your Lagna (Vrishabha, Tula, Makara, Kumbha) or supported by natal Moon strength, Sade Sati often yields enduring achievements.',
        ],
        bullets: [
          'Bilingual English & Hindi (Devanagari) interpretation for every phase',
          'Gold, Silver, Copper, and Iron Paya indicators at entry',
          'Practical Shani Upaya, Hanuman Chalisa & sesame oil remedies',
        ],
      },
    ],
    tableTitle: 'Shani Sade Sati & Dhaiya Phase Structure',
    tableColumns: ['Saturn Transit vs Moon', 'Cycle & Phase', 'Core Vedic Focus'],
    tableRows: [
      { col1: '12th House from Moon', col2: 'Sade Sati Phase 1 (Rising / 2.5 yrs)', col3: 'Expenses, detachment, preparation & sleep discipline' },
      { col1: '1st House (On Moon)', col2: 'Sade Sati Phase 2 (Peak / 2.5 yrs)', col3: 'Mindset shift, career accountability & identity test' },
      { col1: '2nd House from Moon', col2: 'Sade Sati Phase 3 (Setting / 2.5 yrs)', col3: 'Family duties, recovery & disciplined savings' },
      { col1: '4th House from Moon', col2: 'Kantaka Shani Dhaiya (2.5 yrs)', col3: 'Home, mother, vehicle & workplace relocation' },
      { col1: '8th House from Moon', col2: 'Ashtama Shani Dhaiya (2.5 yrs)', col3: 'Research, endurance, sudden turnarounds & transformation' },
    ],
    faqs: [
      {
        question: 'How accurate are the Sade Sati start and end dates on Dasha Marg?',
        answer: 'Our backend uses native Swiss Ephemeris sidereal longitudes with Chitrapaksha (Lahiri) Ayanamsa, capturing exact Saturn ingress and retrograde re-entries across 96 years.',
      },
      {
        question: 'Are all three phases of Shani Sade Sati always difficult?',
        answer: 'No. Saturn acts primarily as a strict teacher. When Saturn is well-placed in your Lagna chart or transits signs with higher Ashtakvarga bindus, it often delivers promotions, property, and lasting discipline.',
      },
      {
        question: 'Does this report show Past and Future Sade Sati cycles too?',
        answer: 'Yes. Every report separates your Past, Present, and Future 3-phase Sade Sati cycles plus Kantaka and Ashtama Dhaiya intervals.',
      },
    ],
    relatedLinks: [
      { label: 'Free Janam Kundli', path: '/kundli', subtitle: 'Full chart, D9 & Sade Sati tab' },
      { label: 'Varshaphal Tajika', path: '/varshaphal', subtitle: 'Annual Solar Return & Muntha' },
      { label: 'Lal Kitab Kundli', path: '/lal-kitab', subtitle: 'Pakka Ghar, Rins & Remedies' },
      { label: 'Shani Sade Sati Checker', path: '/calculators/shani-sade-sati-calculator', subtitle: 'Quick Saturn transit check' },
    ],
  },
  varshaphal: {
    key: 'varshaphal',
    path: '/varshaphal',
    seoTitle: 'Varshaphal Online – Annual Tajika Chart & Muntha',
    seoDescription:
      'Generate your Vedic Varshaphal (Tajika Annual Horoscope) with exact Swiss Ephemeris Solar Return, Muntha house, Varsheshwara, Tajika Yogas & Mudda Dasha.',
    h1: 'Varshaphal (Tajika Annual Solar Return Horoscope)',
    editorialTitle: 'Complete Vedic Varshaphal — Solar Return, Muntha, Varsheshwara & Mudda Dasha',
    editorialSubtitle:
      'Pinpoint the exact birthday-year outlook using Swiss Ephemeris Newton-Raphson Solar Return timing and classical Tajika Neelakanthi rules.',
    sections: [
      {
        heading: 'Exact Astronomical Solar Return (Varsha Pravesh)',
        paragraphs: [
          'Varshaphal is cast for the precise moment each year when transiting sidereal Sun returns to the exact arc-second of your natal birth Sun longitude.',
          'Dasha Marg solves your Varsha Pravesh Julian Day to sub-second precision using Newton-Raphson iteration on Swiss Ephemeris so your Varsha Lagna and house cusps reflect the exact year requested.',
        ],
        bullets: [
          'Select any birthday year from 1950 to 2060 for retrospective or forward planning',
          'Full Varsha Kundli (Annual Lagna Chart) rendered in North, South, or East Indian style',
          'Calculates Panchavargiya Bala and determines the Year Lord (Varsheshwara)',
        ],
      },
      {
        heading: 'Muntha Placement, Tajika Yogas & 365-Day Mudda Dasha',
        paragraphs: [
          'Muntha advances one sign each completed year of life from your natal Ascendant; its annual house reveals the central theme of prosperity, travel, career rise, or caution.',
          'Tajika aspects like Ithasala (applying yoga for success) and Esharapha (separating yoga) paired with the 9-planet Mudda Dasha schedule break your year down to exact calendar dates.',
        ],
        bullets: [
          'Muntha sign, annual house placement & full EN/HI forecast',
          'Varsheshwara (Lord of the Year) planetary guidance & strength evaluation',
          'Complete 9-period Mudda Dasha calendar covering all 365 days',
        ],
      },
    ],
    tableTitle: 'Core Pillars of Tajika Varshaphal Analysis',
    tableColumns: ['Varshaphal Element', 'Calculation Method', 'Annual Forecasting Use'],
    tableRows: [
      { col1: 'Varsha Pravesh Time', col2: 'Exact Sidereal Solar Return', col3: 'Anchors the annual Lagna & house map for that birthday year' },
      { col1: 'Muntha Sign & House', col2: '(Natal Lagna + Age) mod 12', col3: 'Highlights the key arena of gain or caution (9/10/11 very auspicious)' },
      { col1: 'Varsheshwara', col2: 'Panchadhikari & Strength', col3: 'Single planet governing overall annual momentum and luck' },
      { col1: 'Tajika Yogas', col2: 'Orb-Based Planetary Aspects', col3: 'Detects Ithasala (goal achievement) & Esharapha (missed chances)' },
      { col1: 'Mudda Dasha', col2: 'Compressed 365-Day Vimshottari', col3: 'Exact monthly and weekly start/end dates through the year' },
    ],
    faqs: [
      {
        question: 'When does a Varshaphal year start and end?',
        answer: 'Your Varshaphal year runs from your exact Solar Return moment near your birthday until your next Solar Return approximately 365 days later.',
      },
      {
        question: 'Which Muntha house placements are considered best in Varshaphal?',
        answer: 'Muntha in the 9th (fortune), 10th (career authority), or 11th (gains) houses generally brings growth, while 4th, 6th, 8th, or 12th placements advise steady remedies and measured risk.',
      },
      {
        question: 'Can I generate Varshaphal for past or upcoming years?',
        answer: 'Yes. Switch the Varshaphal Target Year selector to any year to inspect past milestones or upcoming birthday periods.',
      },
    ],
    relatedLinks: [
      { label: 'Free Janam Kundli', path: '/kundli', subtitle: 'Full birth chart with Varshaphal tab' },
      { label: 'Shani Sade Sati Report', path: '/sade-sati-report', subtitle: 'Past, Present & Future Saturn cycles' },
      { label: 'Lal Kitab Kundli', path: '/lal-kitab', subtitle: 'Pakka Ghar & Rins remedies' },
      { label: 'Vimshottari Dasha Tool', path: '/calculators/dasha-calculator', subtitle: '120-year planetary timeline' },
    ],
  },
  'lal-kitab': {
    key: 'lal-kitab',
    path: '/lal-kitab',
    seoTitle: 'Lal Kitab Kundli & Remedies – Pakka Ghar & Karmic Rins',
    seoDescription:
      'Analyze your free Lal Kitab Kundli with Kalpurush Pakka Ghar house states, Sleeping Planets, Pitra & Matri Rins, and authentic Hindi & English Upaya.',
    h1: 'Lal Kitab Kundli, Karmic Rins & Practical Upaya',
    editorialTitle: 'Lal Kitab Chart Analysis — Kalpurush Pakka Ghar, Rins & Remedies',
    editorialSubtitle:
      'Evaluate your birth planets on the Aries-first Kalpurush house grid to uncover Karmic Debts (Rins), Sleeping Planets, and simple traditional remedies.',
    sections: [
      {
        heading: 'Kalpurush Pakka Ghar, Uchcha/Neecha & Sleeping Planets',
        paragraphs: [
          'Unlike Parashari charts where sign lordships dominate, Lal Kitab maps your birth houses directly onto the natural Aries (Kalpurush) zodiac to evaluate Pakka Ghar (permanent house), Exalted (Uchcha), and Debilitated (Neecha) house placements.',
          'When a house lacks a planet or sits opposite an unactivated house, planets may become "Soya Hua" (Sleeping), awaiting gentle activation through house-specific remedies.',
        ],
        bullets: [
          'All 9 Grahas mapped with Lal Kitab House, Pakka Ghar & State (Exalted/Own/Friendly/Enemy)',
          'Automatic detection of Sleeping Planets (Soya Hua Graha) & Aspect triggers',
          'Clear bilingual English & Hindi (हिन्दी) interpretation for every house',
        ],
      },
      {
        heading: 'Karmic Debts (Pitra, Matri, Stri & Swatah Rin) & Practical Upaya',
        paragraphs: [
          'Classical Lal Kitab diagnoses inherited or life karmic debts (Rins) from key planetary combinations—such as Pitra Rin (Mercury/Venus/Rahu in houses 2, 5, 9, 12) or Matri Rin (Ketu in 4th).',
          'Every active Rin or afflicted planet receives specific, inexpensive daylight Upaya (offerings, temple seva, copper coin, silver square, or saffron tilak) designed for real daily life.',
        ],
        bullets: [
          'Checks all major Rins: Pitra Rin, Matri Rin, Stri Rin, and Swatah (Self) Rin',
          'Prioritized High/Medium actionable remedies avoiding guesswork',
          'Pairs seamlessly with your Janam Kundli and Sade Sati report',
        ],
      },
    ],
    tableTitle: 'Lal Kitab Core Diagnostic Framework',
    tableColumns: ['Lal Kitab Pillar', 'Classical Rule', 'Actionable Benefit'],
    tableRows: [
      { col1: 'Pakka Ghar Evaluation', col2: 'Fixed House 1–12 Rulership', col3: 'Identifies deeply comfortable vs strained planetary placements' },
      { col1: 'Sleeping Planets', col2: 'Unoccupied Aspect Linkages', col3: 'Reveals dormant potential waiting to be awakened' },
      { col1: 'Karmic Rins (Debts)', col2: 'Pitra, Matri, Stri & Swatah Rin', col3: 'Pinpoints recurring family, wealth, or relationship patterns' },
      { col1: 'Daylight Upaya', col2: 'Sunrise-to-Sunset Remedies', col3: 'Practical, low-cost Vedic remedies in English & Hindi' },
    ],
    faqs: [
      {
        question: 'How is a Lal Kitab chart different from a Parashari Janam Kundli?',
        answer: 'Lal Kitab freezes Aries (Sign 1) as the 1st house framework (Kalpurush Kundli) and judges planets by house relationships, Pakka Ghar rules, and Karmic Rins rather than mutable Ascendant lordships alone.',
      },
      {
        question: 'Are Lal Kitab remedies safe to perform without complex rituals?',
        answer: 'Yes. Traditional Lal Kitab Upaya emphasize charitable acts, nature offerings, feeding animals, and simple household alignments performed cleanly between sunrise and sunset.',
      },
      {
        question: 'Does Dasha Marg provide Lal Kitab analysis in Hindi as well?',
        answer: 'Yes. Switch the language selector to हिन्दी anywhere on Dasha Marg to view Pakka Ghar states, Rins, and every Lal Kitab remedy in fluent Hindi.',
      },
    ],
    relatedLinks: [
      { label: 'Free Janam Kundli', path: '/kundli', subtitle: 'Full chart with Lal Kitab tab' },
      { label: 'Shani Sade Sati Report', path: '/sade-sati-report', subtitle: 'Past, Present & Future phases' },
      { label: 'Varshaphal Tajika', path: '/varshaphal', subtitle: 'Annual Solar Return & Muntha' },
      { label: 'Consult Astrologers', path: '/astrologers', subtitle: 'Personalized remedy review' },
    ],
  },
};

export function buildFreeServiceJsonLd(key: FreeServiceKey, brandName: string, origin: string) {
  const seo = FREE_SERVICES_SEO[key];
  const url = `${origin}${seo.path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: seo.seoTitle,
        description: seo.seoDescription,
        url,
        applicationCategory: 'LifestyleApplication',
        operatingSystem: 'All',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'INR',
        },
        provider: {
          '@type': 'Organization',
          name: brandName,
          url: `${origin}/`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: seo.h1, item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: seo.faqs.map((f) => ({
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
