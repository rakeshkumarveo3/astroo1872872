export interface AstrologerProfile {
  id: string;
  slug: string;
  ownerUid?: string;
  displayName: string;
  bio: string;
  imageUrl: string;
  experienceYears?: number;
  specializations: string[];
  languages: string[];
  consultationFormats: Array<'chat' | 'voice' | 'video' | 'in_person'>;
  chatPricePerMin: number;
  callPricePerMin: number;
  videoPricePerMin: number;
  isOnline: boolean;
  isFeatured: boolean;
  isActive: boolean;
  completedConsultations: number;
  ratingAvg: number | null;
  ratingCount: number;
  commissionPercent: number;
  scheduleNote?: string;
}

export interface StoreProduct {
  id: string;
  slug: string;
  name: string;
  category: string;
  sku: string;
  description: string;
  priceInr: number;
  discountPriceInr?: number;
  stock: number;
  imageUrl: string;
  material: string;
  origin: string;
  weight: string;
  dimensions: string;
  shippingInfo: string;
  returnPolicy: string;
  isActive: boolean;
}

export interface BlogPostEntry {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  authorName: string;
  seoTitle?: string;
  metaDescription?: string;
  published: boolean;
  publishedAt: string;
}

export const ASTROLOGER_CATEGORIES: string[] = [
  'Vedic Kundli',
  'Marriage & Matching',
  'Career & Business',
  'KP Astrology',
  'Vastu Shastra',
  'Numerology & Name',
  'Gemstone & Remedies',
  'Tarot & Prashna',
];

export const SHOP_CATEGORIES: string[] = [
  'All',
  'Rudraksha & Malas',
  'Yantras & Pooja',
  'Gemstones & Rings',
];

export const INITIAL_ASTROLOGERS: AstrologerProfile[] = [
  {
    id: 'ms-bala',
    slug: 'ms-bala',
    displayName: 'Ms. Bala',
    bio: 'Senior Vedic Jyotish Acharya with over 18 years guiding families across Mohali, Chandigarh, and NRI households worldwide on Parashari Kundli reading, Ashtakoota marriage matching, Navamsa (D9) compatibility, and Tarot intuition.',
    imageUrl: '/src/assets/images/astrologer_ms_bala_1797346457086.jpg',
    experienceYears: 18,
    specializations: ['Vedic Kundli', 'Marriage & Matching', 'Tarot & Prashna', 'Gemstone & Remedies'],
    languages: ['English', 'Hindi'],
    consultationFormats: ['chat', 'voice', 'video', 'in_person'],
    chatPricePerMin: 25,
    callPricePerMin: 35,
    videoPricePerMin: 45,
    isOnline: true,
    isFeatured: true,
    isActive: true,
    completedConsultations: 1420,
    ratingAvg: 4.9,
    ratingCount: 312,
    commissionPercent: 20,
    scheduleNote: 'Mon–Sat · 10:00 AM – 8:00 PM IST (Mohali & Online)',
  },
  {
    id: 'rajesh-kaushik',
    slug: 'rajesh-kaushik',
    displayName: 'Mr. Rajesh Kaushik',
    bio: 'Renowned Jyotish, KP Sub-Lord, and Vastu Shastra consultant serving Chandigarh Tricity, Mohali, and global clients. Specializes in Vimshottari Dasha career timing, Ashtakvarga transit strength, residential/commercial Vastu, and Shastric Hawan Muhurta.',
    imageUrl: '/src/assets/images/astrologer_rajesh_kaushik_1797346459710.jpg',
    experienceYears: 22,
    specializations: ['KP Astrology', 'Career & Business', 'Vastu Shastra', 'Numerology & Name'],
    languages: ['English', 'Hindi'],
    consultationFormats: ['chat', 'voice', 'video', 'in_person'],
    chatPricePerMin: 30,
    callPricePerMin: 40,
    videoPricePerMin: 55,
    isOnline: true,
    isFeatured: true,
    isActive: true,
    completedConsultations: 1890,
    ratingAvg: 4.9,
    ratingCount: 418,
    commissionPercent: 20,
    scheduleNote: 'Daily · 9:30 AM – 8:30 PM IST (Chandigarh & Online)',
  },
];

export const INITIAL_PRODUCTS: StoreProduct[] = [
  {
    id: 'prod_rudraksha_5m',
    slug: '5-mukhi-nepal-rudraksha-japa-mala',
    name: '5 Mukhi Nepal Rudraksha Japa Mala (108+1 Beads)',
    category: 'Rudraksha & Malas',
    sku: 'DM-RUD-5M-108',
    description:
      'Authentic lab-checked 5 Mukhi Himalayan Nepal Rudraksha Japa Mala (108+1 beads, 7–8 mm) strung traditionally with knotted silk thread for daily Gayatri, Mahamrityunjaya, and Baglamukhi mantra sadhana.',
    priceInr: 1850,
    discountPriceInr: 1499,
    stock: 28,
    imageUrl: '/src/assets/images/product_rudraksha_mala_1797346460799.jpg',
    material: 'Natural Elaeocarpus ganitrus (Nepal 5 Mukhi) & knotted silk thread',
    origin: 'Nepal Himalayas (Packed & Energized in Mohali)',
    weight: '48g',
    dimensions: 'Approx. 82 cm full loop · 7.5 mm bead diameter',
    shippingInfo: 'Dispatched within 24–48 hours across India.',
    returnPolicy: '7-day unopened return with original lab seal.',
    isActive: true,
  },
  {
    id: 'prod_sri_yantra',
    slug: 'ashtadhatu-meru-sri-yantra-prana-pratishtha',
    name: 'Ashtadhatu Meru Sri Yantra (Energized 3D Sacred Geometry)',
    category: 'Yantras & Pooja',
    sku: 'DM-YAN-SRI-03',
    description:
      'Precision-cast 3D Ashtadhatu Sri Chakra Meru Yantra energized through Shastric Sri Suktam chanting and Kumkum Archana to harmonize residential Vastu, workplace prosperity, and Venus-Jupiter planetary balance.',
    priceInr: 3400,
    discountPriceInr: 2890,
    stock: 15,
    imageUrl: '/src/assets/images/product_sri_yantra_1797346460535.jpg',
    material: 'Traditional Ashtadhatu (Eight-Metal Sacred Alloy)',
    origin: 'Varanasi Craft · Energized at Dasha Marg, Chandigarh',
    weight: '320g',
    dimensions: '7.5 cm × 7.5 cm × 5.2 cm',
    shippingInfo: 'Insured courier dispatch within 48 hours.',
    returnPolicy: '7-day unused return policy.',
    isActive: true,
  },
  {
    id: 'prod_pukhraj_ring',
    slug: 'ceylon-yellow-sapphire-pukhraj-panchdhatu-ring',
    name: 'Natural Yellow Sapphire (Pukhraj) Panchdhatu Ring',
    category: 'Gemstones & Rings',
    sku: 'DM-GEM-PUK-425',
    description:
      'Government-lab-certified unheated Ceylon Yellow Sapphire (Guru Ratna, ~4.25 Ratti) mounted in custom-sized Panchdhatu open-back setting for Jupiter strength, education, wisdom, and marital harmony.',
    priceInr: 14500,
    discountPriceInr: 12900,
    stock: 9,
    imageUrl: '/src/assets/images/product_gemstone_ring_1797346458644.jpg',
    material: 'Natural Corundum (Yellow Sapphire) in Panchdhatu',
    origin: 'Sri Lanka (Ceylon) · Certified in India',
    weight: '4.25 Ratti stone · ~6.4g total ring',
    dimensions: 'Adjustable Ring Size (12–24 Indian)',
    shippingInfo: 'Tamper-proof insured delivery with lab certificate.',
    returnPolicy: '7-day return if seal and lab card remain intact.',
    isActive: true,
  },
];

export const INITIAL_BLOG_POSTS: BlogPostEntry[] = [
  {
    id: 'blog_sweph',
    slug: 'why-swiss-ephemeris-matters-for-vedic-kundli',
    title: 'Why Swiss Ephemeris Matters for Vedic Kundli & Dasha Accuracy',
    category: 'Vedic Astronomy',
    excerpt:
      'Learn how arcsecond Swiss Ephemeris planetary longitudes, Lahiri Chitrapaksha Ayanamsa, and Delta-T correction prevent Nakshatra Pada and Navamsa (D9) border errors.',
    content:
      'In classical Vedic Jyotish, a shift of even two arcminutes in the Moon or Ascendant (Lagna) longitude can change a native’s Janma Nakshatra Pada, flip the Navamsa (D9) ascendant sign, or alter the starting Vimshottari Mahadasha balance by several months.\n\nMany consumer horoscope generators rely on simplified polynomial equations that drift by several arcminutes around sunrise, solar ingress (Sankranti), and retrograde stations. By contrast, the Swiss Ephemeris C library—engineered directly from NASA JPL DE431 high-precision ephemerides—calculates geocentric and topocentric planetary positions, true vs. mean lunar nodes (Rahu and Ketu), historical Delta-T terrestrial time corrections, and Chitrapaksha (Lahiri) Ayanamsa down to sub-arcsecond precision.\n\nWhy this matters in real readings:\n1. D9 Navamsa & D10 Dashamsha Sensitivity: Each Navamsa spans exactly 3°20′ and each Shashtiamsha (D60) spans just 0°30′. Only true ephemeris math preserves exact divisional boundaries.\n2. KP 249 Sub-Lord Cusps: Krishnamurti Paddhati predictions rely on minute Sub-Lord divisions and Placidus house cusps, where even slight refraction or timezone errors change the ruling significator.\n3. Exact Suryodaya & Muhurta: Daily Panchang calculations for Mohali, Chandigarh, Delhi, or overseas cities compute apparent solar disk sunrise and sunset for your exact latitude and longitude—keeping Abhijit Muhurat, Rahu Kalam, Choghadiya, and 24 Horas accurate to the minute.\n\nAt Dasha Marg, every Free Janam Kundli, Ashtakoota matching report, and Panchang query executes natively on our Swiss Ephemeris C engine so your chart matches authoritative temple Panchangs and research-grade Jyotish software.',
    authorName: 'Mr. Rajesh Kaushik',
    seoTitle: 'Why Swiss Ephemeris Matters for Vedic Kundli Accuracy',
    metaDescription:
      'Discover how Swiss Ephemeris, Lahiri Ayanamsa, and Delta-T protect Nakshatra Pada, Navamsa D9, KP Sub-Lords, and Vimshottari Dasha precision.',
    published: true,
    publishedAt: '2026-01-12',
  },
  {
    id: 'blog_ashtakoota',
    slug: 'beyond-36-gun-milan-navamsa-mangal-dosha',
    title: 'Beyond 36 Gun Milan: Checking Navamsa (D9) & Mangal Dosha Exceptions',
    category: 'Marriage & Matching',
    excerpt:
      'Why a 28/36 Ashtakoota score is only the first step, and how Nadi cancellations, 7th-house strength, and Mangal Dosha exceptions work in real marriage matching.',
    content:
      'Families preparing for marriage matching often look solely at the headline Ashtakoota score out of 36. While Varna (1), Vashya (2), Tara (3), Yoni (4), Graha Maitri (5), Gana (6), Bhakoot (7), and Nadi (8) capture valuable lunar temperament and physiological harmony, classical Parashari treatises treat Guna Milan as only the opening filter.\n\nWhat an experienced Vedic astrologer inspects alongside the 36-point table:\n1. Nadi Dosha Exceptions: Although Nadi carries 8 points out of 36, classical texts explicitly note cancellations (Nadi Dosha Parihara) when both partners share the same Rashi in different Nakshatras, or the same Nakshatra in different Padas, or when strong Guru/Shukra benefic aspects protect the 7th house.\n2. Mangal (Kuja) Dosha Cancellation Rules: Mars placed in the 1st, 2nd (in some North Indian lineages), 4th, 7th, 8th, or 12th house from Lagna or Moon triggers a Mangal Dosha review—not an automatic rejection. Own-sign Aries or Scorpio, Capricorn exaltation, friendly sign Leo/Sagittarius/Pisces placements, benefic Jupiter aspects, or mutual Mars placement in the partner’s chart routinely neutralize harshness.\n3. D9 Navamsa & Dasha Synchronization: Evaluating the 7th lord, Venus (for men), Jupiter (for women), and Darakaraka in the D9 Navamsa chart—alongside upcoming Mahadasha and Antardasha timelines—reveals real long-term marital resilience.\n\nUse Dasha Marg’s free 36-point Kundli Matching tool and Mangal Dosha Calculator for instant lunar clarity, then consult Ms. Bala for a calm, non-fear-based Navamsa couple review.',
    authorName: 'Ms. Bala',
    seoTitle: 'Beyond 36 Gun Milan: Navamsa & Mangal Dosha Guide',
    metaDescription:
      'Understand Ashtakoota 36 Gun Milan, Nadi Dosha cancellations, Navamsa D9 verification, and Mangal Dosha exceptions in Vedic marriage matching.',
    published: true,
    publishedAt: '2026-01-24',
  },
  {
    id: 'blog_baglamukhi',
    slug: 'shri-maa-baglamukhi-bankhandi-pitambara-hawan-guide',
    title: 'Shri Maa Baglamukhi Temple Bankhandi & Pitambara Hawan Tradition',
    category: 'Vedic Hawan & Sadhana',
    excerpt:
      'Explore the heritage of Maa Baglamukhi Siddha Peeth at Bankhandi (Kangra, Himachal Pradesh) and the role of Haridra, Peela Sarso, and Sankalpa in Stambhana rituals.',
    content:
      'Among India’s revered Dashamahavidya shrines, Shri Maa Baglamukhi Mandir at Bankhandi in Kangra district (Himachal Pradesh) holds deep devotion across North India, Punjab, Chandigarh, and Mohali. Revered as Pitambara Devi—the Goddess of Golden Stillness—Maa Baglamukhi embodies stillness of hostile speech, protection from unjust disputes, and steady inner discernment.\n\nKey pillars of authentic Bankhandi-lineage Pitambara Hawan Vidhi:\n1. Pitambara Samagri & Color Purity: Everything from the Pandit’s Pitambara Vastra and the Yajman’s Sankalpa cloth to whole dried turmeric rhizomes (Haridra), yellow mustard seeds (Peela Sarso), marigold flowers, Chana Dal, and pure desi cow ghee honors golden-yellow Sattvic and Stambhana resonance.\n2. Panchang-Verified Muhurta: Before lighting the Agni Kund, Pandits inspect Nakshatra, Tithi, and Hora alignment while avoiding Rahu Kalam so the Sankalpa remains clean and auspicious.\n3. Live Online Sankalpa vs. On-Site Mohali/Chandigarh Hawan: Devotees abroad or outside Tricity participate live via encrypted video Sankalpa with Gotra and Janma Nakshatra recitation, while Tricity families can host verified Pandits directly at home or office.\n\nAbove all, authentic Pitambara Sadhana is grounded in truth, humility, and ethical intent—offering protective spiritual steadiness during legal challenges, career crossroads, or Saturn-Rahu transit phases.',
    authorName: 'Dasha Marg Editorial Desk',
    seoTitle: 'Maa Baglamukhi Bankhandi Temple & Pitambara Hawan Guide',
    metaDescription:
      'Explore Maa Baglamukhi Mandir Bankhandi heritage, Haridra and Peela Sarso Hawan Vidhi, and online or on-site Sankalpa guidelines.',
    published: true,
    publishedAt: '2026-02-05',
  },
  {
    id: 'blog_sade_sati',
    slug: 'shani-sade-sati-three-phases-dhaiya-vedic-guide',
    title: 'Shani Sade Sati & Dhaiya Explained: Rising, Peak & Setting Phases',
    category: 'Planetary Transits',
    excerpt:
      'Learn how Saturn’s 7.5-year Sade Sati and 2.5-year Dhaiya work from your Janam Chandra Rashi, why Ashtakvarga bindus matter, and calm Vedic practices.',
    content:
      'Few planetary transits evoke as much curiosity—or unnecessary anxiety—as Shani Sade Sati. Strictly defined, Sade Sati occurs whenever transiting Saturn (Shani) occupies the 12th, 1st (natal Moon sign), or 2nd house from your Janam Chandra Rashi. Because Saturn spends roughly 2.5 years in each sign, crossing those three houses spans approximately 7.5 years.\n\nThe three phases carry distinct lessons:\n1. Rising Phase (12th from Moon): Prompts restructuring of expenses, sleep routines, and hidden obligations.\n2. Peak Phase (1st / Janam Rashi): Brings direct focus onto mental endurance, personal accountability, and long-term career discipline.\n3. Setting Phase (2nd from Moon): Stabilizes family responsibilities, speech, and practical financial rebuilding.\n\nSimilarly, Shani Dhaiya (Kantaka or Ashtama Shani) activates when Saturn transits the 4th or 8th sign from your natal Moon.\n\nWhy Sade Sati is not automatically negative: If Saturn is a functional benefic or Yogakaraka for your Lagna (such as Taurus, Libra, Capricorn, or Aquarius ascendants) or holds 4+ Bhinnashtakvarga bindus in the transited sign, Sade Sati frequently delivers hard-earned promotions, property acquisition, and lasting authority. Check your current phase instantly with our free Shani Sade Sati Calculator.',
    authorName: 'Mr. Rajesh Kaushik',
    seoTitle: 'Shani Sade Sati & Dhaiya Phases Explained | Vedic Guide',
    metaDescription:
      'Understand the Rising, Peak, and Setting phases of Shani Sade Sati, 4th/8th Shani Dhaiya, Ashtakvarga bindu strength, and practical Vedic remedies.',
    published: true,
    publishedAt: '2026-02-14',
  },
  {
    id: 'blog_vimshottari_dasha',
    slug: 'vimshottari-dasha-mahadasha-antardasha-timing-guide',
    title: 'Vimshottari Dasha Guide: How Mahadasha & Antardasha Time Life Events',
    category: 'Dasha & Timing',
    excerpt:
      'How the 120-year Parashari Vimshottari Dasha cycle works from your Moon Nakshatra degree, and how to read Mahadasha, Antardasha, and Pratyantardasha together.',
    content:
      'A static birth chart (D1 Lagna) shows what karmic promises exist in a life, while Dasha systems reveal *when* those promises ripen. Among dozens of classical timing methods, Brihat Parashara Hora Shastra highlights the 120-year Vimshottari Dasha as the premier framework for human life events.\n\nHow the cycle is anchored:\nEvery Nakshatra spans 13°20′ (800 arcminutes) and is ruled by one of nine Grahas in fixed sequence: Ketu (7 yrs), Venus (20 yrs), Sun (6 yrs), Moon (10 yrs), Mars (7 yrs), Rahu (18 yrs), Jupiter (16 yrs), Saturn (19 yrs), and Mercury (17 yrs). The fraction of your Janma Nakshatra already crossed by the Moon at birth determines your exact opening Mahadasha balance down to days.\n\nReading nested periods cleanly:\n- Mahadasha Lord sets the overarching multi-year stage and house themes.\n- Antardasha (Bhukti) Lord acts as the catalyst delivering concrete career shifts, marriage windows, or relocation.\n- Pratyantardasha refines timing down to specific weeks when paired with live Jupiter and Saturn Gochar.\n\nCompute your complete 120-year Mahadasha, Antardasha, and Yogini Dasha timelines free with our Dasha Calculator or Free Kundli tool.',
    authorName: 'Ms. Bala',
    seoTitle: 'Vimshottari Dasha Mahadasha & Antardasha Timing Guide',
    metaDescription:
      'Learn how the 120-year Vimshottari Dasha cycle calculates birth balance from Moon Nakshatra and how Mahadasha and Antardasha time real events.',
    published: true,
    publishedAt: '2026-02-21',
  },
  {
    id: 'blog_numerology_loshu',
    slug: 'vedic-numerology-mulank-bhagyank-lo-shu-grid-guide',
    title: 'Vedic Numerology: Mulank, Bhagyank, Chaldean Names & Lo Shu Grid',
    category: 'Numerology',
    excerpt:
      'Master the calculation of Mulank (Driver), Bhagyank (Destiny), Chaldean name compound vibrations, and the 3×3 Lo Shu Grid Rajayoga planes.',
    content:
      'Indian Anka Jyotish blends seamlessly with Chaldean sound vibrations and the 3×3 Lo Shu magic square to decode everyday numeric patterns across names, birth dates, mobile numbers, and vehicle plates.\n\nCore numbers to calculate first:\n1. Mulank (Psychic / Driver Number): Reduce your birth day (1–31) to a single digit 1–9. Mulank reflects natural instinct, first impressions, and ruling planet (1 Sun through 9 Mars).\n2. Bhagyank (Destiny / Conductor Number): Sum every digit in your complete DD-MM-YYYY date of birth. Bhagyank reveals long-term career environment and life direction.\n3. Chaldean Name Compound: Unlike modern alphabetical 1–9 systems, Chaldean numerology maps A–Z across planetary frequencies 1–8 (reserving 9 as sacred) and evaluates the two-digit compound sum—such as 19, 23, 24, 32, 37, or 46—before single-digit reduction.\n4. Lo Shu Grid Planes: Plotting DOB digits alongside Mulank and Bhagyank into the 4-9-2 / 3-5-7 / 8-1-6 matrix reveals complete Mental, Emotional, Practical, Golden (4-5-6), and Silver (2-5-8) planes.\n\nTest any spelling, mobile number, or date instantly with Dasha Marg’s free Numerology, Lucky Name, and Lo Shu Grid calculators.',
    authorName: 'Mr. Rajesh Kaushik',
    seoTitle: 'Vedic Numerology: Mulank, Bhagyank & Lo Shu Grid Guide',
    metaDescription:
      'Learn how to calculate Mulank, Bhagyank, Chaldean lucky name compound numbers, and 3x3 Lo Shu Grid Rajayoga planes in Vedic numerology.',
    published: true,
    publishedAt: '2026-02-28',
  },
];

export interface ConsultationPackageItem {
  id: string;
  title: string;
  subtitle?: string;
  durationMinutes: number;
  priceInr: number;
  originalPriceInr?: number;
  deliveryMode?: string;
  channels?: Array<'video' | 'voice' | 'phone' | 'in_person'>;
  description: string;
  highlights?: string[];
  isFeatured?: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface QuestionPackageItem {
  code: string;
  title: string;
  sla: string;
  questionCount?: number;
  priceInr: number;
  originalPriceInr?: number;
  description: string;
  highlights?: string[];
  isFeatured?: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface SpiritualServiceItem {
  id: string;
  title: string;
  category: string;
  priceInr: number;
  originalPriceInr?: number;
  duration: string;
  deliveryMode?: string;
  description: string;
  highlights?: string[];
  ctaLabel?: string;
  isFeatured?: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export const CONSULTATION_PACKAGES: ConsultationPackageItem[] = [
  {
    id: 'pkg_15',
    title: '15-Minute Focused Kundli Query',
    subtitle: 'Urgent Transit & Muhurta Check',
    durationMinutes: 15,
    priceInr: 499,
    deliveryMode: 'Video, Voice, Phone or In-Person',
    channels: ['video', 'voice', 'phone', 'in_person'],
    description: 'Ideal for one urgent question on career timing, Rahu/Shani transit, or Muhurta check.',
    highlights: ['Single-topic D1 & Gochar review', 'Practical mantra & charity remedy'],
    isFeatured: false,
    isActive: true,
  },
  {
    id: 'pkg_30',
    title: '30-Minute Complete Chart & Dasha Review',
    subtitle: 'Most Popular Personal Session',
    durationMinutes: 30,
    priceInr: 999,
    deliveryMode: 'Video, Voice, Phone or In-Person',
    channels: ['video', 'voice', 'phone', 'in_person'],
    description: 'Full D1, D9 Navamsa, Vimshottari Dasha, and practical remedy consultation.',
    highlights: ['D1 Lagna + D9 Navamsa examination', 'Mahadasha / Antardasha timeline', 'Tailored Vedic Upaya notes'],
    isFeatured: true,
    isActive: true,
  },
  {
    id: 'pkg_60',
    title: '60-Minute Family, Marriage & Vastu Deep-Dive',
    subtitle: 'Comprehensive Household & Blueprint Review',
    durationMinutes: 60,
    priceInr: 1899,
    deliveryMode: 'Video, Voice, Phone or In-Person',
    channels: ['video', 'voice', 'phone', 'in_person'],
    description: 'Detailed couple matching or residential/commercial Vastu blueprint analysis with PDF notes.',
    highlights: ['Full Ashtakoota & Manglik comparison', 'Multiple family charts or floor plan audit', 'Summary PDF notes included'],
    isFeatured: false,
    isActive: true,
  },
];

export const QUESTION_PACKAGES: QuestionPackageItem[] = [
  {
    code: 'Q_SINGLE',
    title: 'Single Chart Question',
    sla: 'Written reply within 24 hours',
    questionCount: 1,
    priceInr: 299,
    description: 'Detailed written Jyotish answer covering one life question based on your D1 & Dasha.',
    highlights: ['1 specific question answered in writing', 'D1 Lagna & Vimshottari Dasha check'],
    isFeatured: false,
    isActive: true,
  },
  {
    code: 'Q_CAREER_FINANCE',
    title: 'Career & Dasha Roadmap (2 Questions)',
    sla: 'Written reply within 24 hours',
    questionCount: 2,
    priceInr: 549,
    description: 'Two focused questions examining D10 Dashamsha, Antardasha timing, and Ashtakvarga.',
    highlights: ['2 focused career/finance questions', 'D10 Dashamsha & Ashtakvarga bindus'],
    isFeatured: true,
    isActive: true,
  },
  {
    code: 'Q_MARRIAGE_DEEP',
    title: 'Marriage & Compatibility Report (3 Questions)',
    sla: 'Priority reply within 12 hours',
    questionCount: 3,
    priceInr: 799,
    description: 'In-depth written review of Ashtakoota, D9 Navamsa, and Mangal Dosha exceptions.',
    highlights: ['3 detailed relationship/timing questions', 'Priority 12-hour astrologer turnaround'],
    isFeatured: false,
    isActive: true,
  },
];

export const SPIRITUAL_SERVICES: SpiritualServiceItem[] = [
  {
    id: 'srv_vastu_home',
    title: 'Residential & Plot Vastu Consultation',
    category: 'Vastu Shastra',
    priceInr: 3500,
    duration: '60–90 mins',
    deliveryMode: 'Online Floor Plan + On-Site Tricity',
    description: 'Directional floor-plan evaluation, entrance Pada check, and non-demolition Vastu balancing across India, Mohali, Chandigarh & online.',
    highlights: ['16-zone Vastu Mandala overlay', 'Entrance Pada & kitchen/bedroom audit', 'Non-demolition corrective remedies'],
    ctaLabel: 'Inquire',
    isFeatured: true,
    isActive: true,
  },
  {
    id: 'srv_muhurta',
    title: 'Griha Pravesh, Marriage & Business Muhurta',
    category: 'Muhurta',
    priceInr: 1100,
    duration: 'Written report + call',
    deliveryMode: 'Online Worldwide & On-Site',
    description: 'Panchang-verified auspicious date and Lagna windows customized to the family’s Janma Nakshatras.',
    highlights: ['Tarabala & Chandrabala verification', 'Shortlisted auspicious Lagna windows', '15-min follow-up call'],
    ctaLabel: 'Inquire',
    isFeatured: false,
    isActive: true,
  },
  {
    id: 'srv_baby_naming',
    title: 'Vedic Baby Naming & Nakshatra Akshara',
    category: 'Naming & Akshara',
    priceInr: 950,
    duration: '24-hr report',
    deliveryMode: 'Written PDF + Call',
    description: 'Exact Swiss Ephemeris Janma Nakshatra Pada syllables plus harmonious Chaldean name suggestions.',
    highlights: ['Swiss Ephemeris Nakshatra Pada syllables', '15+ curated Vedic & modern names', 'Chaldean vibration alignment'],
    ctaLabel: 'Inquire',
    isFeatured: false,
    isActive: true,
  },
  {
    id: 'srv_gemstone',
    title: 'Gemstone (Ratna) & Rudraksha Suitability Audit',
    category: 'Gemstone & Remedies',
    priceInr: 750,
    duration: '30 mins',
    deliveryMode: 'Video / Voice Consultation',
    description: 'Lagna-lord and Yogakaraka verification so you only wear gemstones truly auspicious for your chart.',
    highlights: ['Functional benefic vs malefic test', 'Exact Ratti weight, metal & finger', 'Mantra & wearing Muhurta'],
    ctaLabel: 'Inquire',
    isFeatured: false,
    isActive: true,
  },
];

export interface HoroscopeTemplateContent {
  general: string;
  love: string;
  career: string;
  finance: string;
  family: string;
  education: string;
}

export const INITIAL_HOROSCOPE_TEMPLATES: Record<string, HoroscopeTemplateContent> = {
  Mesha: {
    general:
      'Dynamic Martian energy supports bold starts today. Channel enthusiasm into priority tasks before afternoon Rahu Kalam rather than scattering focus across multiple discussions.',
    love: 'Honest, warm conversation resolves lingering unspoken expectations with your partner. Singles attract confident, straightforward admirers.',
    career: 'Leadership initiative gets noticed in team reviews; double-check technical details before signing proposals.',
    finance: 'Avoid impulsive gadgets or speculative trades; set aside surplus toward long-term systematic savings.',
    family: 'An elder’s practical advice helps settle a domestic scheduling matter smoothly.',
    education: 'Strong focus for competitive exam mock tests and analytical problem-solving.',
  },
  Vrishabha: {
    general:
      'Steady Venusian composure brings tactile clarity to finances, aesthetics, and long-pending practical commitments. Patience pays dividends over haste.',
    love: 'Shared quiet time, good food, and thoughtful gestures deepen emotional trust and warmth.',
    career: 'Consistent follow-through strengthens your standing with senior stakeholders and steady clients.',
    finance: 'Favorable window to audit recurring subscriptions and evaluate tangible asset plans.',
    family: 'Harmonious evening at home; ideal for beautifying your living space or planning family milestones.',
    education: 'Memory retention improves through structured notes and calm morning revision.',
  },
  Mithuna: {
    general:
      'Mercury sharpens curiosity, writing, and networking. Prioritize listening carefully so fast-paced exchanges lead to clear agreements.',
    love: 'Playful banter revives spark; clarify travel or weekend commitments clearly to avoid mix-ups.',
    career: 'Productive day for client calls, sales decks, media drafts, and cross-functional coordination.',
    finance: 'Review invoice figures twice before transfers; modest side-income ideas show promise.',
    family: 'Lively sibling or relative catch-ups bring encouraging news.',
    education: 'Excellent day for languages, coding, communication workshops, and group study.',
  },
  Karka: {
    general:
      'Lunar sensitivity heightens intuition and protective instincts. Ground yourself with morning breathwork and clear boundaries at work.',
    love: 'Emotional reassurance matters more than grand promises; listen with empathy and patience.',
    career: 'Behind-the-scenes planning and mentoring colleagues yield quiet, durable respect.',
    finance: 'Home, property, or family welfare expenses stay manageable when budgeted ahead.',
    family: 'Warm culinary moments and support toward parents bring inner peace.',
    education: 'Deep reading in psychology, medicine, history, or literature flows naturally.',
  },
  Simha: {
    general:
      'Solar vitality bolsters confidence, dignity, and creative visibility. Lead with generosity and leave room for teammates to shine.',
    love: 'Expressive affection rekindles romance; temper pride during minor disagreements.',
    career: 'Public presentations, executive pitches, and mentoring roles favor decisive leadership.',
    finance: 'Balanced gains from steady work; postpone high-risk luxury splurges.',
    family: 'Celebratory or pride-worthy progress from younger family members lifts spirits.',
    education: 'Strong creative confidence for design, governance, and public-speaking assignments.',
  },
  Kanya: {
    general:
      'Methodical Mercury precision helps untangle complex logistics, health routines, and documentation without stress.',
    love: 'Thoughtful acts of care speak loudly; avoid over-analyzing small phrasing nuances.',
    career: 'Audits, engineering reviews, spreadsheets, and clinical accuracy reach peak efficiency.',
    finance: 'Practical budgeting and tax/compliance checks uncover helpful savings.',
    family: 'Organizing household routines brings relief to everyone at home.',
    education: 'Ideal day for precision subjects, data science, law, and medical study.',
  },
  Tula: {
    general:
      'Venusian diplomacy restores balance in partnerships and aesthetic choices. Seek fair compromises without sacrificing core priorities.',
    love: 'Graceful conversation smooths rough edges; singles may meet refined contacts via cultural circles.',
    career: 'Collaborative ventures, design reviews, and client negotiations advance harmoniously.',
    finance: 'Joint investments or partner budgets benefit from transparent written clarity.',
    family: 'Guests or social gatherings add warmth to your home atmosphere.',
    education: 'Law, arts, architecture, and balanced essay writing progress smoothly.',
  },
  Vrishchika: {
    general:
      'Focused transformative energy supports deep research, strategic quietude, and releasing outdated habits.',
    love: 'Deep loyalty and meaningful honesty strengthen intimate bonds when jealousy is kept in check.',
    career: 'Investigative analysis, finance strategy, and confidential projects advance effectively.',
    finance: 'Good time to review insurance, debt reduction, or long-horizon portfolio allocations.',
    family: 'Private heart-to-heart dialogue resolves an old family misunderstanding.',
    education: 'Research scholars and technical specialists uncover key breakthroughs.',
  },
  Dhanu: {
    general:
      'Jovian optimism widens perspective toward higher learning, travel, and ethical purpose. Verify logistics alongside big-picture vision.',
    love: 'Shared philosophy, humor, and honest travel dreams bring couples closer.',
    career: 'Teaching, publishing, advisory, and international collaborations gain momentum.',
    finance: 'Measured growth through upskilling and disciplined long-term holdings.',
    family: 'Spiritual discussions or temple visits uplift the household atmosphere.',
    education: 'Higher-degree applications, philosophy, and competitive prep benefit from mentor guidance.',
  },
  Makara: {
    general:
      'Saturnine discipline rewards steady effort, realistic timelines, and mature responsibility. Pace yourself with rest intervals.',
    love: 'Dependable presence and kept promises build enduring affection even on busy workdays.',
    career: 'Long-term structural responsibilities, operations, and senior trust consolidate in your favor.',
    finance: 'Conservative wealth-building and real-estate or retirement planning stay well-supported.',
    family: 'Supporting elders’ comfort and practical planning strengthens family respect.',
    education: 'Consistent daily hours yield strong mastery in engineering, management, and civil exams.',
  },
  Kumbha: {
    general:
      'Inventive Saturn-Rahu insight sparks original community ideas and unconventional solutions. Keep schedules grounded in practical steps.',
    love: 'Intellectual friendship forms the bedrock of romantic harmony; give partners breathing space.',
    career: 'Technology, systems architecture, social networks, and teamwork benefit from fresh thinking.',
    finance: 'Evaluate collaborative ventures carefully with clear agreements before committing capital.',
    family: 'Flexible attitudes help bridge generational viewpoints at home.',
    education: 'Science, astronomy, computing, and interdisciplinary projects flourish.',
  },
  Meena: {
    general:
      'Compassionate Jupiter wisdom deepens intuition, artistic flow, and spiritual reflection. Anchor creative plans with clear daily checklists.',
    love: 'Gentle empathy and romantic imagination create tender closeness; state practical needs plainly.',
    career: 'Healing arts, counseling, creative media, and advisory roles feel deeply fulfilling.',
    finance: 'Watch unrecorded small outflows; charitable giving brings inner contentment within budget.',
    family: 'Peaceful evening meditation or prayers restore calm across the household.',
    education: 'Music, poetry, marine/life sciences, and contemplative study come effortlessly.',
  },
};

export const INITIAL_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'How accurate are Dasha Marg’s Janam Kundli and Panchang calculations?',
    a: 'All planetary longitudes, Lagna degrees, Nakshatra Padas, Divisional Charts (D1–D60), KP 249 Sub-Lords, Ashtakvarga bindus, and Panchang timings are computed directly on our server using the Swiss Ephemeris C library (NASA JPL DE ephemerides) and Lahiri Chitrapaksha Ayanamsa.',
  },
  {
    q: 'Are consultations with Ms. Bala and Mr. Rajesh Kaushik real human sessions?',
    a: 'Yes. Every chat, voice, video, fixed appointment, and written paid question is handled personally by Ms. Bala, Mr. Rajesh Kaushik, or our verified human Jyotish team—never automated bots.',
  },
  {
    q: 'Can I book an online consultation globally or an in-person session?',
    a: 'Yes. Anyone across India and worldwide can join live chat, voice, video, or online Hawan sessions, and in-person appointments or on-site rituals are also available across Mohali (SAS Nagar), Chandigarh, Panchkula, Kharar, and Zirakpur. Call our consultation desk at +91-73801-23661.',
  },
  {
    q: 'Are Free Kundli, Panchang, Matching & Calculators usable without registration?',
    a: 'Yes. All free astrology tools—including Janam Kundli (D1–D60, KP, Ashtakvarga & Dashas), 36-point Kundli Matching, Daily Panchang, Rashi Horoscopes, 25 Calculators, and 78-card Tarot readings—work instantly without login. Free member registration is only required when you choose to download your watermarked multi-page Kundli PDF or save birth charts to your account.',
  },
  {
    q: 'Are Rudraksha malas, Yantras, and gemstones in the store authentic?',
    a: 'Yes. Every Rudraksha, Ashtadhatu Yantra, and gemstone listing includes transparent origin, weight, dimensions, and lab/authenticity details, dispatched cleanly from our Mohali/Chandigarh fulfillment desk.',
  },
];
