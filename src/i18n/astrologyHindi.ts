import type { SupportedLanguage } from './translations';

export const PLANET_HI: Record<string, string> = {
  Sun: 'सूर्य',
  Moon: 'चंद्रमा',
  Mars: 'मंगल',
  Mercury: 'बुध',
  Jupiter: 'गुरु (बृहस्पति)',
  Venus: 'शुक्र',
  Saturn: 'शनि',
  Rahu: 'राहु',
  Ketu: 'केतु',
};

export const PLANET_SHORT_HI: Record<string, string> = {
  Sun: 'सू',
  Moon: 'चं',
  Mars: 'मं',
  Mercury: 'बु',
  Jupiter: 'गु',
  Venus: 'शु',
  Saturn: 'शनि',
  Rahu: 'रा',
  Ketu: 'के',
};

export const RASHI_HI: Record<string, string> = {
  Mesha: 'मेष (Aries)',
  Vrishabha: 'वृषभ (Taurus)',
  Mithuna: 'मिथुन (Gemini)',
  Karka: 'कर्क (Cancer)',
  Simha: 'सिंह (Leo)',
  Kanya: 'कन्या (Virgo)',
  Tula: 'तुला (Libra)',
  Vrishchika: 'वृश्चिक (Scorpio)',
  Dhanu: 'धनु (Sagittarius)',
  Makara: 'मकर (Capricorn)',
  Kumbha: 'कुंभ (Aquarius)',
  Meena: 'मीन (Pisces)',
};

export const RASHI_SHORT_HI: Record<string, string> = {
  Mesha: 'मेष',
  Vrishabha: 'वृषभ',
  Mithuna: 'मिथुन',
  Karka: 'कर्क',
  Simha: 'सिंह',
  Kanya: 'कन्या',
  Tula: 'तुला',
  Vrishchika: 'वृश्चिक',
  Dhanu: 'धनु',
  Makara: 'मकर',
  Kumbha: 'कुंभ',
  Meena: 'मीन',
};

export const NAKSHATRA_HI: Record<string, string> = {
  Ashwini: 'अश्विनी',
  Bharani: 'भरणी',
  Krittika: 'कृत्तिका',
  Rohini: 'रोहिणी',
  Mrigashira: 'मृगशिरा',
  Ardra: 'आर्द्रा',
  Punarvasu: 'पुनर्वसु',
  Pushya: 'पुष्य',
  Ashlesha: 'आश्लेषा',
  Magha: 'मघा',
  'Purva Phalguni': 'पूर्व फाल्गुनी',
  'Uttara Phalguni': 'उत्तर फाल्गुनी',
  Hasta: 'हस्त',
  Chitra: 'चित्रा',
  Swati: 'स्वाति',
  Vishakha: 'विशाखा',
  Anuradha: 'अनुराधा',
  Jyeshtha: 'ज्येष्ठा',
  Mula: 'मूल',
  'Purva Ashadha': 'पूर्वाषाढ़ा',
  'Uttara Ashadha': 'उत्तराषाढ़ा',
  Shravana: 'श्रवण',
  Dhanishta: 'धनिष्ठा',
  Shatabhisha: 'शतभिषा',
  'Purva Bhadrapada': 'पूर्व भाद्रपद',
  'Uttara Bhadrapada': 'उत्तर भाद्रपद',
  Revati: 'रेवती',
};

export const DIGNITY_HI: Record<string, string> = {
  Exalted: 'उच्च',
  Moolatrikona: 'मूलत्रिकोण',
  'Own Sign': 'स्वराशि',
  'Great Friend': 'परम मित्र',
  Friend: 'मित्र',
  Neutral: 'सम',
  Enemy: 'शत्रु',
  'Great Enemy': 'परम शत्रु',
  Debilitated: 'नीच',
};

export const VARA_HI: Record<string, string> = {
  'Ravivara (Sunday)': 'रविवार',
  'Somavara (Monday)': 'सोमवार',
  'Mangalavara (Tuesday)': 'मंगलवार',
  'Budhavara (Wednesday)': 'बुधवार',
  'Guruvara (Thursday)': 'गुरुवार',
  'Shukravara (Friday)': 'शुक्रवार',
  'Shanivara (Saturday)': 'शनिवार',
};

export const TITHI_HI: Record<string, string> = {
  Pratipada: 'प्रतिपदा',
  Dwitiya: 'द्वितीया',
  Tritiya: 'तृतीया',
  Chaturthi: 'चतुर्थी',
  Panchami: 'पञ्चमी',
  Shashthi: 'षष्ठी',
  Saptami: 'सप्तमी',
  Ashtami: 'अष्टमी',
  Navami: 'नवमी',
  Dashami: 'दशमी',
  Ekadashi: 'एकादशी',
  Dwadashi: 'द्वादशी',
  Trayodashi: 'त्रयोदशी',
  Chaturdashi: 'चतुर्दशी',
  Purnima: 'पूर्णिमा',
  Amavasya: 'अमावस्या',
};

export const PAKSHA_HI: Record<string, string> = {
  'Shukla Paksha': 'शुक्ल पक्ष',
  'Krishna Paksha': 'कृष्ण पक्ष',
};

export const PANCHANG_YOGA_HI: Record<string, string> = {
  Vishkambha: 'विष्कुम्भ',
  Priti: 'प्रीति',
  Ayushman: 'आयुष्मान',
  Saubhagya: 'सौभाग्य',
  Shobhana: 'शोभन',
  Atiganda: 'अतिगण्ड',
  Sukarma: 'सुकर्मा',
  Dhriti: 'धृति',
  Shoola: 'शूल',
  Ganda: 'गण्ड',
  Vriddhi: 'वृद्धि',
  Dhruva: 'ध्रुव',
  Vyaghata: 'व्याघात',
  Harshana: 'हर्षण',
  Vajra: 'वज्र',
  Siddhi: 'सिद्धि',
  Vyatipata: 'व्यतीपात',
  Variyan: 'वरीयान',
  Parigha: 'परिघ',
  Shiva: 'शिव',
  Siddha: 'सिद्ध',
  Sadhya: 'साध्य',
  Shubha: 'शुभ',
  Shukla: 'शुक्ल',
  Brahma: 'ब्रह्म',
  Indra: 'इन्द्र',
  Vaidhriti: 'वैधृति',
};

export const KARANA_HI: Record<string, string> = {
  Bava: 'बव',
  Balava: 'बालव',
  Kaulava: 'कौलव',
  Taitila: 'तैतिल',
  Gara: 'गर',
  Vanija: 'वणिज',
  'Vishti (Bhadra)': 'विष्टि (भद्रा)',
  Shakuni: 'शकुनि',
  Chatushpada: 'चतुष्पाद',
  Naga: 'नाग',
  Kimstughna: 'किंस्तुघ्न',
};

export const LUNAR_MONTH_HI: Record<string, string> = {
  Chaitra: 'चैत्र',
  Vaishakha: 'वैशाख',
  Jyeshtha: 'ज्येष्ठ',
  Ashadha: 'आषाढ़',
  Shravana: 'श्रावण',
  Bhadrapada: 'भाद्रपद',
  Ashwin: 'आश्विन',
  Kartika: 'कार्तिक',
  Margashirsha: 'मार्गशीर्ष',
  Pausha: 'पौष',
  Magha: 'माघ',
  Phalguna: 'फाल्गुन',
};

export const RITU_HI: Record<string, string> = {
  'Vasanta (Spring)': 'वसंत ऋतु',
  'Grishma (Summer)': 'ग्रीष्म ऋतु',
  'Varsha (Monsoon)': 'वर्षा ऋतु',
  'Sharad (Autumn)': 'शरद ऋतु',
  'Hemanta (Pre-Winter)': 'हेमंत ऋतु',
  'Shishira (Winter)': 'शिशिर ऋतु',
};

export const AAYANAM_HI: Record<string, string> = {
  Uttarayana: 'उत्तरायण',
  Dakshinayana: 'दक्षिणायन',
};

export const CHOGHADIYA_NAME_HI: Record<string, string> = {
  Amrit: 'अमृत',
  Shubh: 'शुभ',
  Labh: 'लाभ',
  Char: 'चर',
  Rog: 'रोग',
  Kaal: 'काल',
  Udveg: 'उद्वेग',
};

export const CHOGHADIYA_QUALITY_HI: Record<string, string> = {
  'Amrit (Best)': 'अमृत (सर्वोत्तम)',
  'Shubh (Good)': 'शुभ (उत्तम)',
  'Labh (Gain)': 'लाभ (लाभदायक)',
  'Char (Neutral)': 'चर (सामान्य / यात्रा)',
  'Rog (Avoid)': 'रोग (अशुभ / टालें)',
  'Kaal (Avoid)': 'काल (अशुभ / टालें)',
  'Udveg (Avoid)': 'उद्वेग (अशुभ / टालें)',
};

export const MUHURTA_NAME_HI: Record<string, string> = {
  'Brahma Muhurta': 'ब्रह्म मुहूर्त',
  'Pratah Sandhya': 'प्रातः संध्या',
  'Abhijit Muhurta': 'अभिजीत मुहूर्त',
  'Vijaya Muhurta': 'विजय मुहूर्त',
  'Godhuli Muhurta': 'गोधूलि मुहूर्त',
  'Rahu Kalam': 'राहु काल',
  'Yamaganda Kalam': 'यमगंड काल',
  'Gulika Kalam': 'गुलिक काल',
};

export const KUNDLI_YOGA_NAME_HI: Record<string, string> = {
  'Gaja Kesari Yoga': 'गजकेसरी योग',
  'Budhaditya Yoga': 'बुधादित्य योग',
  'Panch Mahapurusha Yoga': 'पंच महापुरुष योग',
  'Kendra-Trikona Raj Yoga': 'केंद्र-त्रिकोण राजयोग',
  'Dhana Yoga': 'धन योग',
  'Neecha Bhanga Raja Yoga': 'नीचभंग राजयोग',
  'Vipareeta Raja Yoga': 'विपरीत राजयोग',
  'Mangal (Kuja) Dosha': 'मंगल (कुज) दोष',
  'Kaal Sarp Dosha': 'कालसर्प दोष',
  'Pitra Dosha': 'पितृ दोष',
};

export const CALCULATOR_CATEGORY_HI: Record<string, { label: string; description: string }> = {
  vedic_charts: { label: 'वैदिक कुंडली एवं राशियाँ', description: 'स्विस एफेमेरिस से लग्न, सूर्य राशि, चंद्र राशि, नक्षत्र व गोचर गणना।' },
  dasha_dosha_jaimini: { label: 'दशा, दोष एवं जैमिनी', description: 'विंशोत्तरी दशा, मंगल दोष, कालसर्प, साढ़ेसाती, आत्मकारक व इष्ट देवता।' },
  numerology_utilities: { label: 'अंकज्योतिष एवं उपयोगिता', description: 'मूलांक, भाग्यांक, लो शु ग्रिड, शुभ नाम, मोबाइल, वाहन व आयु गणना।' },
  compatibility_lunar: { label: 'मिलान एवं चंद्र कला', description: 'प्रेम मिलान, मित्रता, नाम अनुकूलता, FLAMES और लाइव चंद्र कला।' },
};

export const CALCULATOR_TRANSLATIONS_HI: Record<
  string,
  { title: string; shortTitle: string; subtitle: string; categoryLabel: string }
> = {
  birth_chart: { title: 'जन्म कुंडली (Birth Chart D1) कैलकुलेटर', shortTitle: 'जन्म कुंडली (D1)', subtitle: 'स्विस एफेमेरिस से जन्म लग्न, ग्रह अंश और सटीक नक्षत्र पाद गणना।', categoryLabel: 'वैदिक कुंडली एवं राशियाँ' },
  sun_sign: { title: 'वैदिक सूर्य राशि (निरयण व सायन) कैलकुलेटर', shortTitle: 'सूर्य राशि', subtitle: 'लाहिरी निरयण एवं पश्चिमी सायन सूर्य राशि की तुलनात्मक गणना।', categoryLabel: 'वैदिक कुंडली एवं राशियाँ' },
  rising_sign: { title: 'लग्न (Ascendant / Rising Sign) कैलकुलेटर', shortTitle: 'जन्म लग्न', subtitle: 'सटीक जन्म समय और स्थान से आपका उदय लग्न व लग्नेश जानें।', categoryLabel: 'वैदिक कुंडली एवं राशियाँ' },
  rashi: { title: 'चंद्र राशि (Chandra Rashi) कैलकुलेटर', shortTitle: 'चंद्र राशि', subtitle: 'जन्म के समय चंद्रमा की सटीक नक्षत्र व राशि स्थिति तथा अवकहड़ा।', categoryLabel: 'वैदिक कुंडली एवं राशियाँ' },
  nakshatra: { title: 'जन्म नक्षत्र एवं चरण (Pada) कैलकुलेटर', shortTitle: 'जन्म नक्षत्र', subtitle: 'जन्म नक्षत्र, चरण (पाद), नामाक्षर और नक्षत्र स्वामी की गणना।', categoryLabel: 'वैदिक कुंडली एवं राशियाँ' },
  transit_chart: { title: 'लाइव ग्रह गोचर (Gochar) कैलकुलेटर', shortTitle: 'लाइव ग्रह गोचर', subtitle: 'वर्तमान नवग्रह गोचर स्थिति और आपकी राशि से भाव फल जानें।', categoryLabel: 'वैदिक कुंडली एवं राशियाँ' },
  dasha: { title: 'विंशोत्तरी महादशा व योगिनी दशा कैलकुलेटर', shortTitle: 'विंशोत्तरी दशा', subtitle: '120 वर्षीय विंशोत्तरी महादशा, अंतर्दशा व प्रत्यंतर्दशा की सटीक तिथियाँ।', categoryLabel: 'दशा, दोष एवं जैमिनी' },
  mangal_dosha: { title: 'मांगलिक दोष (Mangal Dosha) कैलकुलेटर', shortTitle: 'मंगल दोष', subtitle: 'लग्न व चंद्र कुंडली दोनों से मंगल दोष और अपवाद नियम की सटीक जाँच।', categoryLabel: 'दशा, दोष एवं जैमिनी' },
  kaal_sarp_dosh: { title: 'कालसर्प दोष कैलकुलेटर', shortTitle: 'कालसर्प दोष', subtitle: 'राहु-केतु अक्ष के मध्य सभी सात ग्रहों की सटीक डिग्री से कालसर्प जाँच।', categoryLabel: 'दशा, दोष एवं जैमिनी' },
  shani_sade_sati: { title: 'शनि साढ़ेसाती एवं ढैया कैलकुलेटर', shortTitle: 'शनि साढ़ेसाती', subtitle: 'भूत, वर्तमान व भविष्य के सभी साढ़ेसाती चरण व शनि ढैया की सटीक गणना।', categoryLabel: 'दशा, दोष एवं जैमिनी' },
  atmakaraka_darakaraka: { title: 'जैमिनी आत्मकारक व दारकारक कैलकुलेटर', shortTitle: 'आत्मकारक व दारकारक', subtitle: 'अंशों के आधार पर सप्त चर-कारक (आत्मकारक, अमात्यकारक व दारकारक) गणना।', categoryLabel: 'दशा, दोष एवं जैमिनी' },
  ishta_devata: { title: 'इष्ट देवता (Ishta Devata) कैलकुलेटर', shortTitle: 'इष्ट देवता', subtitle: 'कारकांश (D9 में आत्मकारक से 12वाँ भाव) द्वारा आपके आराध्य इष्ट देव।', categoryLabel: 'दशा, दोष एवं जैमिनी' },
  lucky_name_numerology: { title: 'शुभ नाम अंक (Chaldean) कैलकुलेटर', shortTitle: 'शुभ नाम अंक', subtitle: 'कैल्डियन और पाइथागोरस प्रणाली से नाम व जन्मतिथि का तालमेल जाँचें।', categoryLabel: 'अंकज्योतिष एवं उपयोगिता' },
  lo_shu_grid: { title: 'लो शु ग्रिड (Lo Shu Grid) कैलकुलेटर', shortTitle: 'लो शु ग्रिड', subtitle: '3×3 अंक तालिका, प्रबल व रिक्त अंक तथा वैदिक संतुलन उपाय।', categoryLabel: 'अंकज्योतिष एवं उपयोगिता' },
  numerology: { title: 'संपूर्ण अंकज्योतिष (Numerology) कैलकुलेटर', shortTitle: 'अंकज्योतिष', subtitle: 'मूलांक, भाग्यांक, कैल्डियन नामांक व जीवन पथ का संपूर्ण विश्लेषण।', categoryLabel: 'अंकज्योतिष एवं उपयोगिता' },
  mulank_calculator: { title: 'मूलांक (Psychic Number) कैलकुलेटर', shortTitle: 'मूलांक', subtitle: 'जन्म तारीख से आपका मूलांक, स्वामी ग्रह और व्यक्तित्व गुण जानें।', categoryLabel: 'अंकज्योतिष एवं उपयोगिता' },
  bhagyank_calculator: { title: 'भाग्यांक (Destiny Number) कैलकुलेटर', shortTitle: 'भाग्यांक', subtitle: 'संपूर्ण जन्मतिथि से भाग्यांक, जीवन लक्ष्य और शुभ अंक जानें।', categoryLabel: 'अंकज्योतिष एवं उपयोगिता' },
  mobile_numerology: { title: 'मोबाइल नंबर अंकज्योतिष कैलकुलेटर', shortTitle: 'मोबाइल अंकज्योतिष', subtitle: 'अपने मोबाइल नंबर के कुल योग व स्वामी ग्रह का करियर व धन प्रभाव जानें।', categoryLabel: 'अंकज्योतिष एवं उपयोगिता' },
  vehicle_number: { title: 'वाहन नंबर (गाड़ी नंबर) शुभता कैलकुलेटर', shortTitle: 'वाहन नंबर अंक', subtitle: 'अपने वाहन पंजीकरण नंबर का शुभ अंक और सुरक्षा ग्रह विश्लेषण।', categoryLabel: 'अंकज्योतिष एवं उपयोगिता' },
  age_calculator: { title: 'सटीक आयु (वर्ष-माह-दिन) कैलकुलेटर', shortTitle: 'आयु कैलकुलेटर', subtitle: 'जन्मतिथि से वर्तमान आयु (वर्ष, माह, दिन) और अगले जन्मदिन के शेष दिन।', categoryLabel: 'अंकज्योतिष एवं उपयोगिता' },
  moon_phase: { title: 'लाइव चंद्र कला व तिथि (Moon Phase) कैलकुलेटर', shortTitle: 'लाइव चंद्र कला', subtitle: 'वर्तमान चंद्र प्रकाश प्रतिशत, शुक्ल/कृष्ण कला और पक्ष की सटीक गणना।', categoryLabel: 'मिलान एवं चंद्र कला' },
  love_calculator: { title: 'प्रेम अनुकूलता (Love Match) कैलकुलेटर', shortTitle: 'प्रेम मिलान', subtitle: 'दोनों व्यक्तियों के नाम व जन्मतिथि से प्रेम व भावनात्मक सामंजस्य स्कोर।', categoryLabel: 'मिलान एवं चंद्र कला' },
  friendship_calculator: { title: 'मित्रता अनुकूलता (Friendship) कैलकुलेटर', shortTitle: 'मित्रता स्कोर', subtitle: 'सहयोग, विश्वास और साझेदारी हेतु दो नामों की मित्रता स्कोर जाँच।', categoryLabel: 'मिलान एवं चंद्र कला' },
  name_compatibility: { title: 'नाम मिलान (Name Compatibility) कैलकुलेटर', shortTitle: 'नाम मिलान', subtitle: 'दोनों नामों के कैल्डियन अंकों और ध्वनि सामंजस्य पर आधारित अनुकूलता।', categoryLabel: 'मिलान एवं चंद्र कला' },
  flames: { title: 'फ्लेम्स (FLAMES) संबंध कैलकुलेटर', shortTitle: 'FLAMES मिलान', subtitle: 'दोनों नामों के आधार पर पारंपरिक FLAMES (मित्र, प्रेम, विवाह...) परिणाम।', categoryLabel: 'मिलान एवं चंद्र कला' },
};

export function trPlanet(planet: string, lang: SupportedLanguage): string {
  if (lang === 'hi') return PLANET_HI[planet] || planet;
  return planet;
}

export function trPlanetShort(planet: string, lang: SupportedLanguage): string {
  if (lang === 'hi') return PLANET_SHORT_HI[planet] || planet.slice(0, 2);
  return planet.slice(0, 2);
}

export function trRashi(rashi: string, lang: SupportedLanguage, short = false): string {
  if (lang === 'hi') {
    return short ? (RASHI_SHORT_HI[rashi] || rashi) : (RASHI_HI[rashi] || rashi);
  }
  return rashi;
}

export function trNakshatra(nakshatra: string, lang: SupportedLanguage): string {
  if (lang === 'hi') return NAKSHATRA_HI[nakshatra] || nakshatra;
  return nakshatra;
}

export function trDignity(dignity: string, lang: SupportedLanguage): string {
  if (lang === 'hi') return DIGNITY_HI[dignity] || dignity;
  return dignity;
}

export function trPanchangTerm(
  value: string,
  kind: 'vara' | 'tithi' | 'paksha' | 'yoga' | 'karana' | 'month' | 'ritu' | 'aayanam' | 'choghadiyaName' | 'choghadiyaQuality' | 'muhurta',
  lang: SupportedLanguage,
): string {
  if (lang !== 'hi') return value;
  switch (kind) {
    case 'vara':
      return VARA_HI[value] || value;
    case 'tithi':
      return TITHI_HI[value] || value;
    case 'paksha':
      return PAKSHA_HI[value] || value;
    case 'yoga':
      return PANCHANG_YOGA_HI[value] || value;
    case 'karana':
      return KARANA_HI[value] || value;
    case 'month':
      return LUNAR_MONTH_HI[value] || value;
    case 'ritu':
      return RITU_HI[value] || value;
    case 'aayanam':
      return AAYANAM_HI[value] || value;
    case 'choghadiyaName':
      return CHOGHADIYA_NAME_HI[value] || value;
    case 'choghadiyaQuality':
      return CHOGHADIYA_QUALITY_HI[value] || value;
    case 'muhurta':
      return MUHURTA_NAME_HI[value] || value;
    default:
      return value;
  }
}
