export interface HawanRitualPackage {
  id: string;
  title: string;
  duration: string;
  sanskritFocus: string;
  traditionalPurpose: string;
  samidhaAndSamagri: string[];
  onlinePriceInr: number;
  offlinePriceInr: number;
  idealMuhurta: string;
  isFeatured?: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface HawanFaqItem {
  q: string;
  a: string;
}

export const VEDIC_HAWAN_PACKAGES: HawanRitualPackage[] = [
  {
    id: 'hawan_navagraha',
    title: 'Navagraha Shanti Hawan',
    duration: '2.5 Hours',
    sanskritFocus: 'Navagraha Vaidik Mantras (108 Ahutis × 9)',
    traditionalPurpose:
      'Harmonizes planetary imbalances across Sun through Ketu during challenging Vimshottari Mahadasha, Antardasha, or Shani/Rahu Gochar transits.',
    samidhaAndSamagri: [
      'Nine planetary Samidha woods (Ark, Palash, Khadira, Apamarga, Peepal, Udumbar, Shami, Durva, Kusha)',
      'Pure A2 cow ghee, black & white til, Ashtagandha, and Panchameva',
    ],
    onlinePriceInr: 5100,
    offlinePriceInr: 8500,
    idealMuhurta: 'Morning Abhijit or Hora aligned to afflicted planet',
  },
  {
    id: 'hawan_griha_pravesh',
    title: 'Griha Pravesh & Vastu Shanti Hawan',
    duration: '3 Hours',
    sanskritFocus: 'Vastu Purusha Suktam, Kalash Sthapana & Ganpati Yagya',
    traditionalPurpose:
      'Consecrates new homes, flats, plots, and commercial offices across Mohali, Chandigarh, and worldwide to invoke domestic peace and directional harmony.',
    samidhaAndSamagri: [
      'Copper Kalash, mango leaves, navratna/pancharatna foundation offering, and Guggal',
      'Mango wood, camphor, pure cow ghee, yellow mustard, and Purnahuti coconut',
    ],
    onlinePriceInr: 5500,
    offlinePriceInr: 11000,
    idealMuhurta: 'Shubh Nakshatra (Rohini, Pushya, Uttara, Revati) & clean Lagna',
  },
  {
    id: 'hawan_mahamrityunjaya',
    title: 'Maha Mrityunjaya Yagya & Rudrabhishek Hawan',
    duration: '3.5 Hours',
    sanskritFocus: 'Tryambakam Yajamaha (1,100–5,100 Ahuti Sankalpa)',
    traditionalPurpose:
      'Dedicated Vedic Agni and Shiva prayer for health recovery, longevity, mental peace, and protection during Marka/8th-house Dasha periods.',
    samidhaAndSamagri: [
      'Belpatra leaves, Bilva Samidha, Giloy (Amrita), Panchamrit & cow ghee',
      'Kesar, white sandalwood, sacred Bhasma, and black sesame',
    ],
    onlinePriceInr: 6500,
    offlinePriceInr: 12500,
    idealMuhurta: 'Somavara (Monday), Pradosh, or Masik Shivaratri',
  },
  {
    id: 'hawan_chandi_durga',
    title: 'Maa Durga Saptashati & Chandi Path Hawan',
    duration: '4 Hours',
    sanskritFocus: '700 Durga Saptashati Shlokas + Navarna Mantra Ahuti',
    traditionalPurpose:
      'Invokes Shakti protection, obstacle removal, inner fearlessness, and household prosperity during Navratri, Ashtami, or major life transitions.',
    samidhaAndSamagri: [
      'Red hibiscus & rose petals, cloves (Laung), camphor, and honey',
      'Guggal dhoop, Palash/mango wood, and red silk Purnahuti Vastra',
    ],
    onlinePriceInr: 7500,
    offlinePriceInr: 14500,
    idealMuhurta: 'Ashtami, Navami, Tuesday or Friday morning',
  },
  {
    id: 'hawan_lakshmi_kuber',
    title: 'Shri Suktam & Lakshmi Kuber Samriddhi Hawan',
    duration: '2.5 Hours',
    sanskritFocus: 'Rigveda Shri Suktam (16 Richas × 108) & Kamal Gatta Ahuti',
    traditionalPurpose:
      'Supports business launches, debt relief, ethical financial growth, and Dhan Yoga activation under auspicious Shukra-Guru Muhurtas.',
    samidhaAndSamagri: [
      '108 dried Lotus seeds (Kamal Gatta), saffron (Kesar), and rose water',
      'Pure cow ghee, green cardamom, yellow cowrie shells & dry fruits',
    ],
    onlinePriceInr: 5500,
    offlinePriceInr: 9500,
    idealMuhurta: 'Shukravara (Friday), Purnima, Pushya Yoga or Akshaya Tritiya',
  },
  {
    id: 'hawan_kal_sarp_pitru',
    title: 'Rahu-Ketu, Kaal Sarp & Pitru Shanti Hawan',
    duration: '3 Hours',
    sanskritFocus: 'Rahu-Ketu Vaidik Sukta & Kusha Til Tarpan Vidhi',
    traditionalPurpose:
      'Pacifies Rahu/Ketu nodal afflictions, Kaal Sarp Yoga restlessness, and ancestral Pitru Dosha noted in the natal Kundli.',
    samidhaAndSamagri: [
      'Durva grass, Kusha Samidha, black sesame (Til), barley (Jau), and sandalwood',
      'Silver/copper Naga-Nagin pair, Panchagavya, and pure cow ghee',
    ],
    onlinePriceInr: 6100,
    offlinePriceInr: 10500,
    idealMuhurta: 'Amavasya, Nag Panchami, Saturday, or Ashlesha Nakshatra',
  },
];

export const BAGLAMUKHI_HAWAN_PACKAGES: HawanRitualPackage[] = [
  {
    id: 'bagla_11k',
    title: 'Maa Baglamukhi 11,000 Mantra Japa & Pitambara Hawan',
    duration: '3.5 Hours',
    sanskritFocus: '36-Akshara Baglamukhi Moola Mantra (11,000 Japa + Dashansh Ahuti)',
    traditionalPurpose:
      'Essential Stambhana & protection Anushthan for clearing sudden opposition, court/regulatory stress, speech hurdles, and competitive anxiety.',
    samidhaAndSamagri: [
      'Whole dried turmeric fingers (Haridra), yellow mustard (Peela Sarso), and marigold garlands',
      'Pure cow ghee, Palash & Bel Samidha, and yellow Pitambara Vastra',
    ],
    onlinePriceInr: 7100,
    offlinePriceInr: 13500,
    idealMuhurta: 'Thursday (Guruvara), Ashtami, Chaturdashi or night Nishitha Muhurta',
  },
  {
    id: 'bagla_36k',
    title: 'Maa Baglamukhi 36,000 Sankalpa & Shatru Stambhana Hawan',
    duration: 'Full-Day (2 Pandits)',
    sanskritFocus: '36,000 Moola Mantra + Baglamukhi Kavach + Hridaya Stotra',
    traditionalPurpose:
      'Intensive multi-Pandit Pitambara Anushthan following Bankhandi Kangra Vidhi for litigation resilience, business protection, and severe Mars–Rahu Dashas.',
    samidhaAndSamagri: [
      'Turmeric powder & roots, Peela Sarso, Chana Dal, yellow Kaner flowers, and saffron',
      'Consecrated Pitambara Yantra, coconut Purnahuti, and pure cow ghee',
    ],
    onlinePriceInr: 15100,
    offlinePriceInr: 24500,
    idealMuhurta: 'Thursday, Tuesday, Baglamukhi Jayanti, or Gupta Navratri',
  },
  {
    id: 'bagla_sava_lakh',
    title: 'Sava Lakh (1.25 Lakh) Maha Pitambara Anushthan & Yagya',
    duration: '5–7 Days + Final Purnahuti',
    sanskritFocus: '1,25,000 Moola Mantra + 12,500 Hawan Ahutis (Team of 5 Acharyas)',
    traditionalPurpose:
      'Grand classical Maha-Anushthan modeled on Siddha Peeth norms for high-stakes legal cases, corporate crises, chronic health barriers, and deep family protection.',
    samidhaAndSamagri: [
      '5+ kg pure cow ghee, Haridra, Peela Sarso, yellow lotus/marigold, and Ashtagandha',
      'Hand-inscribed Bhojpatra / copper Pitambara Yantra & couriered Vibhuti Prasad',
    ],
    onlinePriceInr: 41000,
    offlinePriceInr: 55000,
    idealMuhurta: 'Custom Muhurta aligned to Yajamana Janam Nakshatra & Dasha',
  },
  {
    id: 'bagla_mirchi_yagya',
    title: 'Baglamukhi Haridra & Red Mirchi Tantrokta Shanti Hawan',
    duration: '4 Hours',
    sanskritFocus: 'Baglamukhi Ashtottara Shatanam + Special Stambhana Ahuti',
    traditionalPurpose:
      'Traditional protective fire offering specifically for breaking persistent negative malice, business sabotage, or unexplained chronic setbacks.',
    samidhaAndSamagri: [
      'Dried yellow turmeric, Peela Sarso, whole red chilies (handled with Shastric purification)',
      'Pure cow ghee, camphor, white/yellow sesame, and protective Kavach thread',
    ],
    onlinePriceInr: 9500,
    offlinePriceInr: 16500,
    idealMuhurta: 'Tuesday or Saturday night / Amavasya / Ashtami',
  },
];

export const VEDIC_HAWAN_FAQS: HawanFaqItem[] = [
  {
    q: 'How does an Online Live Sankalpa Hawan work if I live outside Mohali or abroad?',
    a: 'Our Pandits set up the Havan Kund with full Samidha and cow ghee at our consecrated mandap, connect with your family over high-definition live video, recite your Gotra, Janam Nakshatra, and family names during Sankalpa, and perform every Ahuti and Purnahuti live with you participating.',
  },
  {
    q: 'Which cities do your Offline On-Site Pandits cover?',
    a: 'Our Vedic Pandits travel in person across Mohali (SAS Nagar), Chandigarh, Panchkula, Kharar, Zirakpur, Patiala, Ludhiana, Ambala, and nearby Punjab/Haryana regions—bringing complete authentic Samagri.',
  },
  {
    q: 'Do you select the Hawan Muhurta according to my Janam Kundli?',
    a: 'Yes. Ms. Bala and Mr. Rajesh Kaushik review your Panchang Tarabala, Chandrabala, and active Dasha so the ceremony takes place during an auspicious local Muhurta.',
  },
  {
    q: 'Are cow ghee and nine-planet Samidha woods included in the Dakshina?',
    a: 'Yes. Unless you prefer arranging local items yourself for an on-site home Hawan, pure cow ghee, planetary Samidha woods, Kalash items, and Purnahuti Samagri are included.',
  },
];

export const BAGLAMUKHI_HAWAN_FAQS: HawanFaqItem[] = [
  {
    q: 'Why is Shri Maa Baglamukhi Mandir at Bankhandi (Himachal Pradesh) so revered?',
    a: 'Bankhandi in Kangra district, Himachal Pradesh, is celebrated across North India as an ancient Pitambara Siddha Peeth associated with Satya Yuga meditation and Pandava-era worship of Maa Baglamukhi during exile.',
  },
  {
    q: 'Why are yellow clothes, Haridra (turmeric), and Peela Sarso used in Baglamukhi Hawan?',
    a: 'Maa Baglamukhi is Pitambara Devi—dressed in golden-yellow—symbolizing Jupiterian dharmic wisdom and solar clarity. Whole turmeric and yellow mustard are her prescribed Vedic Ahuti offerings.',
  },
  {
    q: 'Who benefits from a Maa Baglamukhi Stambhana Hawan?',
    a: 'Seekers facing protracted legal disputes, unfair workplace or business opposition, harsh Mars/Saturn/Rahu Dasha periods, or speech/confidence hurdles traditionally perform Baglamukhi Anushthan under proper Guru guidance.',
  },
  {
    q: 'Can I attend a Maa Baglamukhi Hawan privately online via video call?',
    a: 'Yes. Every online Pitambara Hawan is conducted strictly privately for your Gotra Sankalpa without public broadcasting, and blessed Haridra-Vibhuti Prasad can be dispatched.',
  },
  {
    q: 'Are there dietary or behavioral rules on the day of Baglamukhi Hawan?',
    a: 'Yes. Devotees observe a sattvic vegetarian day, wear clean yellow or cream attire during the live Sankalpa, avoid alcohol and harsh speech, and keep sincere focus on lawful justice and inner stillness.',
  },
];

export const BAGLAMUKHI_TEMPLE_HERITAGE: Array<{ eyebrow: string; title: string; detail: string }> = [
  {
    eyebrow: 'Eighth Mahavidya · Pitambara Shakti',
    title: 'Sovereign of Stambhana & Truthful Speech',
    detail:
      'In the Shakta Dashamahavidya lineage, Maa Baglamukhi stills destructive opposition, false accusations, and chaotic mental turmoil—turning scattered fear into poised clarity.',
  },
  {
    eyebrow: 'Bankhandi, Kangra · Himachal Heritage',
    title: 'Pandava Era & Ancient Siddha Peeth',
    detail:
      'Located along the Kangra–Dehra corridor, local oral and temple traditions recount that the Pandavas consecrated night worship here during their Agyatvasa for invincible dharma victory.',
  },
  {
    eyebrow: 'Garbhagriha Darshan · Silver Simhasana',
    title: 'Golden Pitambara Silk & Three-Eyed Vigraha',
    detail:
      'Inside the stone sanctum, Maa Baglamukhi sits upon a radiant throne adorned in marigold garlands and yellow silk, inspiring quiet reverence among devotees from Punjab, Chandigarh & worldwide.',
  },
  {
    eyebrow: 'Sacred Agni Mandap · Temple Courtyard',
    title: 'Continuous Haridra & Peela Sarso Havan Kunds',
    detail:
      'Beneath the temple’s yellow-roofed Havan pavilion, Acharyas offer turmeric, yellow mustard, and pure cow ghee continuously—the exact ritual discipline we uphold in Dasha Marg Hawans.',
  },
];

export const BAGLAMUKHI_BANKHANDI_GALLERY: Array<{
  src: string;
  alt: string;
  title: string;
  caption: string;
}> = [
  {
    src: '/src/assets/images/baglamukhi_bankhandi_main_murti.jpg',
    alt: 'Main Murti of Maa Baglamukhi dressed in yellow Pitambara garments at Bankhandi Temple, Himachal Pradesh',
    title: 'Main Pitambara Sanctum Murti',
    caption: 'Shri Maa Baglamukhi Vigraha adorned in golden Pitambara silk and marigold garlands at Bankhandi.',
  },
  {
    src: '/src/assets/images/baglamukhi_temple_bankhandi_havan.jpg',
    alt: 'Yellow-roofed Havan Kund Mandap courtyard at Maa Baglamukhi Mandir Bankhandi, Kangra',
    title: 'Bankhandi Havan Kund Courtyard',
    caption: 'Traditional yellow-canopied Havan pavilion where devotees offer Haridra and cow ghee ahutis.',
  },
  {
    src: '/src/assets/images/baglamukhi_bankhandi_shrine_exterior.jpg',
    alt: 'Exterior stone facade and Shikhara architecture of Shri Maa Baglamukhi Temple Bankhandi',
    title: 'Siddha Peeth Exterior & Shikhara',
    caption: 'Sacred Kangra valley temple exterior welcoming pilgrims from Mohali, Chandigarh, and across India.',
  },
  {
    src: '/src/assets/images/baglamukhi_murti_pitambara_darshan.jpg',
    alt: 'Close Pitambara Darshan of Maa Baglamukhi Murti with traditional Shringar and silver throne',
    title: 'Pitambara Shringar Darshan',
    caption: 'Traditional yellow floral Shringar representing Guru-Surya vitality and divine protection.',
  },
];

export const HAWAN_VIDHI_STEPS: Array<{ step: string; title: string; detail: string }> = [
  {
    step: '01',
    title: 'Kundli & Muhurta Verification',
    detail: 'Ms. Bala or Mr. Rajesh Kaushik reviews your Gotra, Nakshatra, and Panchang window before fixing the ritual time.',
  },
  {
    step: '02',
    title: 'Ganpati Puja, Kalash Sthapana & Sankalpa',
    detail: 'Your full name, Gotra, city, and specific prayer intention are pronounced aloud in Sanskrit (live on video or on-site).',
  },
  {
    step: '03',
    title: 'Agni Prajwalan & Navagraha Avahana',
    detail: 'Sacred fire is kindled with pure cow ghee, mango wood, and camphor while invoking Vighnaharta Ganesha and the nine Grahas.',
  },
  {
    step: '04',
    title: 'Vedic Mantra Ahuti Offerings',
    detail: 'Prescribed Samidha botanicals, Haridra, Til, and ghee are offered rhythmically at every Swaha chant.',
  },
  {
    step: '05',
    title: 'Purnahuti, Aarti & Prasad Dispatch',
    detail: 'Concludes with coconut-vastra Purnahuti, Agni Aarti, Tilak blessing, and optional couriered Bhasma/Yantra.',
  },
];

export const ONLINE_VS_OFFLINE_MODES: Array<{
  mode: 'online' | 'offline';
  title: string;
  subtitle: string;
  points: string[];
}> = [
  {
    mode: 'online',
    title: 'Online Live Video E-Hawan',
    subtitle: 'Join from anywhere in India, Canada, UK, USA, Europe or Australia',
    points: [
      'Private 1-on-1 HD video stream directly from our consecrated Havan Mandap',
      'Full Gotra, Nakshatra & family Sankalpa chanted live with your participation',
      'Complete Samagri, pure A2 cow ghee & Samidha arranged by our Acharyas',
      'Optional courier dispatch of consecrated Raksha Sutra, Bhasma & Yantra',
    ],
  },
  {
    mode: 'offline',
    title: 'Offline On-Site Vedic Pandit',
    subtitle: 'Performed at your home, office or plot in Mohali, Chandigarh & Tricity',
    points: [
      'Verified Vedic Pandits arrive at your venue with complete authentic Samagri Kit',
      'Exact local Mohali / Chandigarh Panchang Muhurta computed via Swiss Ephemeris',
      'Covers Griha Pravesh, Vastu Shanti, Navagraha & Pitambara Baglamukhi setups',
      'Personal post-ritual guidance and Aarti for the entire gathered family',
    ],
  },
];

export const PITAMBARA_SAMAGRI_PILLARS: Array<{ item: string; significance: string }> = [
  {
    item: 'Haridra (Whole Dried Turmeric)',
    significance: 'Sacred golden root beloved by Pitambara Devi for purifying speech, health, and obstacles.',
  },
  {
    item: 'Peela Sarso (Yellow Mustard)',
    significance: 'Essential Stambhana ahuti offering for dispersing negative hostility and Rahu–Ketu friction.',
  },
  {
    item: 'Pure A2 Cow Ghee & Bel/Palash Samidha',
    significance: 'Carries mantra vibrations steadily through luminous Vedic Agni without chemical smoke.',
  },
  {
    item: 'Pitambara Vastra & Consecrated Yantra',
    significance: 'Yellow silk Purnahuti cloth and copper/Bhojpatra Yantra aligned to the Yajamana’s Gotra.',
  },
];

export function buildHawanJsonLd(kind: 'vedic' | 'baglamukhi', brandName: string, origin: string) {
  const isBagla = kind === 'baglamukhi';
  const url = `${origin}${isBagla ? '/baglamukhi-hawan' : '/hawan'}`;
  const faqs = isBagla ? BAGLAMUKHI_HAWAN_FAQS : VEDIC_HAWAN_FAQS;
  const pkgs = isBagla ? BAGLAMUKHI_HAWAN_PACKAGES : VEDIC_HAWAN_PACKAGES;
  const minPrice = Math.min(...pkgs.map((p) => p.onlinePriceInr));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: isBagla
          ? `Maa Baglamukhi Hawan & Pitambara Anushthan | ${brandName}`
          : `Vedic Hawan & Navagraha Yagya Services | ${brandName}`,
        description: isBagla
          ? 'Authentic Maa Baglamukhi Pitambara Hawan performed live online via video Sankalpa or offline by Vedic Pandits in Mohali and Chandigarh.'
          : 'Online live Sankalpa and offline on-site Vedic Hawan ceremonies including Navagraha Shanti, Griha Pravesh, and Maha Mrityunjaya Yagya.',
        url,
        serviceType: isBagla ? 'Maa Baglamukhi Pitambara Hawan' : 'Vedic Hawan & Yagya',
        areaServed: ['Mohali', 'Chandigarh', 'Panchkula', 'Punjab', 'Worldwide Online'],
        provider: {
          '@type': 'Organization',
          name: brandName,
          url: `${origin}/`,
        },
        offers: {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: String(minPrice),
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.a,
          },
        })),
      },
    ],
  };
}
