import { City, State } from 'country-state-city';

export interface GeoPlace {
  id: string;
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

const CURATED_PLACES: GeoPlace[] = [
  { id: 'in_mohali', city: 'Mohali (SAS Nagar)', state: 'Punjab', country: 'India', latitude: 30.7046, longitude: 76.7179, timezone: 'Asia/Kolkata' },
  { id: 'in_chandigarh', city: 'Chandigarh', state: 'Chandigarh', country: 'India', latitude: 30.7333, longitude: 76.7794, timezone: 'Asia/Kolkata' },
  { id: 'in_panchkula', city: 'Panchkula', state: 'Haryana', country: 'India', latitude: 30.6942, longitude: 76.8606, timezone: 'Asia/Kolkata' },
  { id: 'in_kharar', city: 'Kharar', state: 'Punjab', country: 'India', latitude: 30.7463, longitude: 76.6468, timezone: 'Asia/Kolkata' },
  { id: 'in_zirakpur', city: 'Zirakpur', state: 'Punjab', country: 'India', latitude: 30.6425, longitude: 76.8173, timezone: 'Asia/Kolkata' },
  { id: 'in_delhi', city: 'New Delhi', state: 'Delhi', country: 'India', latitude: 28.6139, longitude: 77.209, timezone: 'Asia/Kolkata' },
  { id: 'in_delhi_ncr', city: 'Delhi', state: 'Delhi', country: 'India', latitude: 28.6517, longitude: 77.2219, timezone: 'Asia/Kolkata' },
  { id: 'in_gurugram', city: 'Gurugram', state: 'Haryana', country: 'India', latitude: 28.4595, longitude: 77.0266, timezone: 'Asia/Kolkata' },
  { id: 'in_noida', city: 'Noida', state: 'Uttar Pradesh', country: 'India', latitude: 28.5355, longitude: 77.391, timezone: 'Asia/Kolkata' },
  { id: 'in_mumbai', city: 'Mumbai', state: 'Maharashtra', country: 'India', latitude: 19.076, longitude: 72.8777, timezone: 'Asia/Kolkata' },
  { id: 'in_bengaluru', city: 'Bengaluru', state: 'Karnataka', country: 'India', latitude: 12.9716, longitude: 77.5946, timezone: 'Asia/Kolkata' },
  { id: 'in_hyderabad', city: 'Hyderabad', state: 'Telangana', country: 'India', latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata' },
  { id: 'in_chennai', city: 'Chennai', state: 'Tamil Nadu', country: 'India', latitude: 13.0827, longitude: 80.2707, timezone: 'Asia/Kolkata' },
  { id: 'in_kolkata', city: 'Kolkata', state: 'West Bengal', country: 'India', latitude: 22.5726, longitude: 88.3639, timezone: 'Asia/Kolkata' },
  { id: 'in_pune', city: 'Pune', state: 'Maharashtra', country: 'India', latitude: 18.5204, longitude: 73.8567, timezone: 'Asia/Kolkata' },
  { id: 'in_ahmedabad', city: 'Ahmedabad', state: 'Gujarat', country: 'India', latitude: 23.0225, longitude: 72.5714, timezone: 'Asia/Kolkata' },
  { id: 'in_jaipur', city: 'Jaipur', state: 'Rajasthan', country: 'India', latitude: 26.9124, longitude: 75.7873, timezone: 'Asia/Kolkata' },
  { id: 'in_lucknow', city: 'Lucknow', state: 'Uttar Pradesh', country: 'India', latitude: 26.8467, longitude: 80.9462, timezone: 'Asia/Kolkata' },
  { id: 'in_varanasi', city: 'Varanasi', state: 'Uttar Pradesh', country: 'India', latitude: 25.3176, longitude: 82.9739, timezone: 'Asia/Kolkata' },
  { id: 'in_prayagraj', city: 'Prayagraj', state: 'Uttar Pradesh', country: 'India', latitude: 25.4358, longitude: 81.8463, timezone: 'Asia/Kolkata' },
  { id: 'in_ayodhya', city: 'Ayodhya', state: 'Uttar Pradesh', country: 'India', latitude: 26.7922, longitude: 82.1998, timezone: 'Asia/Kolkata' },
  { id: 'in_surat', city: 'Surat', state: 'Gujarat', country: 'India', latitude: 21.1702, longitude: 72.8311, timezone: 'Asia/Kolkata' },
  { id: 'in_indore', city: 'Indore', state: 'Madhya Pradesh', country: 'India', latitude: 22.7196, longitude: 75.8577, timezone: 'Asia/Kolkata' },
  { id: 'in_bhopal', city: 'Bhopal', state: 'Madhya Pradesh', country: 'India', latitude: 23.2599, longitude: 77.4126, timezone: 'Asia/Kolkata' },
  { id: 'in_patna', city: 'Patna', state: 'Bihar', country: 'India', latitude: 25.5941, longitude: 85.1376, timezone: 'Asia/Kolkata' },
  { id: 'in_amritsar', city: 'Amritsar', state: 'Punjab', country: 'India', latitude: 31.634, longitude: 74.8723, timezone: 'Asia/Kolkata' },
  { id: 'in_ludhiana', city: 'Ludhiana', state: 'Punjab', country: 'India', latitude: 30.901, longitude: 75.8573, timezone: 'Asia/Kolkata' },
  { id: 'in_jalandhar', city: 'Jalandhar', state: 'Punjab', country: 'India', latitude: 31.326, longitude: 75.5762, timezone: 'Asia/Kolkata' },
  { id: 'in_patiala', city: 'Patiala', state: 'Punjab', country: 'India', latitude: 30.3398, longitude: 76.3869, timezone: 'Asia/Kolkata' },
  { id: 'in_kangra', city: 'Kangra (Bankhandi)', state: 'Himachal Pradesh', country: 'India', latitude: 32.0998, longitude: 76.2691, timezone: 'Asia/Kolkata' },
  { id: 'in_shimla', city: 'Shimla', state: 'Himachal Pradesh', country: 'India', latitude: 31.1048, longitude: 77.1734, timezone: 'Asia/Kolkata' },
  { id: 'in_dehradun', city: 'Dehradun', state: 'Uttarakhand', country: 'India', latitude: 30.3165, longitude: 78.0322, timezone: 'Asia/Kolkata' },
  { id: 'in_haridwar', city: 'Haridwar', state: 'Uttarakhand', country: 'India', latitude: 29.9457, longitude: 78.1642, timezone: 'Asia/Kolkata' },
  { id: 'in_bhubaneswar', city: 'Bhubaneswar', state: 'Odisha', country: 'India', latitude: 20.2961, longitude: 85.8245, timezone: 'Asia/Kolkata' },
  { id: 'in_rourkela', city: 'Rourkela', state: 'Odisha', country: 'India', latitude: 22.2604, longitude: 84.8536, timezone: 'Asia/Kolkata' },
  { id: 'in_kochi', city: 'Kochi', state: 'Kerala', country: 'India', latitude: 9.9312, longitude: 76.2673, timezone: 'Asia/Kolkata' },
  { id: 'in_guwahati', city: 'Guwahati', state: 'Assam', country: 'India', latitude: 26.1445, longitude: 91.7362, timezone: 'Asia/Kolkata' },
  { id: 'in_raipur', city: 'Raipur', state: 'Chhattisgarh', country: 'India', latitude: 21.2514, longitude: 81.6296, timezone: 'Asia/Kolkata' },
  { id: 'in_ranchi', city: 'Ranchi', state: 'Jharkhand', country: 'India', latitude: 23.3441, longitude: 85.3096, timezone: 'Asia/Kolkata' },
  { id: 'in_nagpur', city: 'Nagpur', state: 'Maharashtra', country: 'India', latitude: 21.1458, longitude: 79.0882, timezone: 'Asia/Kolkata' },
  { id: 'in_vadodara', city: 'Vadodara', state: 'Gujarat', country: 'India', latitude: 22.3072, longitude: 73.1812, timezone: 'Asia/Kolkata' },
  { id: 'in_visakhapatnam', city: 'Visakhapatnam', state: 'Andhra Pradesh', country: 'India', latitude: 17.6868, longitude: 83.2185, timezone: 'Asia/Kolkata' },
  { id: 'in_srinagar', city: 'Srinagar', state: 'Jammu and Kashmir', country: 'India', latitude: 34.0837, longitude: 74.7973, timezone: 'Asia/Kolkata' },
  { id: 'in_jammu', city: 'Jammu', state: 'Jammu and Kashmir', country: 'India', latitude: 32.7266, longitude: 74.857, timezone: 'Asia/Kolkata' },
  { id: 'in_kalaburagi', city: 'Kalaburagi', state: 'Karnataka', country: 'India', latitude: 17.3297, longitude: 76.8343, timezone: 'Asia/Kolkata' },
  { id: 'ca_toronto', city: 'Toronto', state: 'Ontario', country: 'Canada', latitude: 43.6532, longitude: -79.3832, timezone: 'America/Toronto' },
  { id: 'ca_brampton', city: 'Brampton', state: 'Ontario', country: 'Canada', latitude: 43.7315, longitude: -79.7624, timezone: 'America/Toronto' },
  { id: 'ca_vancouver', city: 'Vancouver', state: 'British Columbia', country: 'Canada', latitude: 49.2827, longitude: -123.1207, timezone: 'America/Vancouver' },
  { id: 'ca_surrey', city: 'Surrey', state: 'British Columbia', country: 'Canada', latitude: 49.1913, longitude: -122.849, timezone: 'America/Vancouver' },
  { id: 'uk_london', city: 'London', state: 'England', country: 'United Kingdom', latitude: 51.5072, longitude: -0.1276, timezone: 'Europe/London' },
  { id: 'us_newyork', city: 'New York', state: 'New York', country: 'United States', latitude: 40.7128, longitude: -74.006, timezone: 'America/New_York' },
  { id: 'us_chicago', city: 'Chicago', state: 'Illinois', country: 'United States', latitude: 41.8781, longitude: -87.6298, timezone: 'America/Chicago' },
  { id: 'us_sanjose', city: 'San Jose', state: 'California', country: 'United States', latitude: 37.3382, longitude: -121.8863, timezone: 'America/Los_Angeles' },
  { id: 'au_melbourne', city: 'Melbourne', state: 'Victoria', country: 'Australia', latitude: -37.8136, longitude: 144.9631, timezone: 'Australia/Melbourne' },
  { id: 'au_sydney', city: 'Sydney', state: 'New South Wales', country: 'Australia', latitude: -33.8688, longitude: 151.2093, timezone: 'Australia/Sydney' },
  { id: 'ae_dubai', city: 'Dubai', state: 'Dubai', country: 'United Arab Emirates', latitude: 25.2048, longitude: 55.2708, timezone: 'Asia/Dubai' },
  { id: 'sg_singapore', city: 'Singapore', state: 'Central', country: 'Singapore', latitude: 1.3521, longitude: 103.8198, timezone: 'Asia/Singapore' },
  { id: 'no_tromso', city: 'Tromsø', state: 'Troms', country: 'Norway', latitude: 69.6492, longitude: 18.9553, timezone: 'Europe/Oslo' },
];

const CITY_ALIASES: Record<string, string[]> = {
  bengaluru: ['bangalore'],
  mumbai: ['bombay'],
  kolkata: ['calcutta'],
  chennai: ['madras'],
  gurugram: ['gurgaon'],
  varanasi: ['banaras', 'benares', 'kashi'],
  prayagraj: ['allahabad'],
  thiruvananthapuram: ['trivandrum'],
  kochi: ['cochin'],
  puducherry: ['pondicherry'],
  vadodara: ['baroda'],
  pune: ['poona'],
  visakhapatnam: ['vizag', 'waltair'],
  mysuru: ['mysore'],
  mangaluru: ['mangalore'],
  belagavi: ['belgaum'],
  kalaburagi: ['gulbarga'],
  hubballi: ['hubli'],
  shivamogga: ['shimoga'],
  vijayapura: ['bijapur'],
  ballari: ['bellary'],
  tumakuru: ['tumkur'],
  bhubaneswar: ['bhubaneshwar'],
  bhubaneshwar: ['bhubaneswar'],
  rourkela: ['raurkela'],
  raurkela: ['rourkela'],
  shimla: ['simla'],
  'mohali (sas nagar)': ['mohali', 'sas nagar', 'sahibzada ajit singh nagar'],
  'kangra (bankhandi)': ['kangra', 'bankhandi', 'baglamukhi'],
};

function normalizeKey(city: string, state: string): string {
  return `${city.trim().toLowerCase()}|${state.trim().toLowerCase()}`;
}

function slugifyId(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function buildAllPlaces(): {
  places: GeoPlace[];
  indiaCount: number;
  priorityIds: Set<string>;
} {
  const seen = new Set<string>();
  const priorityIds = new Set<string>();
  const places: GeoPlace[] = [];

  for (const p of CURATED_PLACES) {
    const key = normalizeKey(p.city, p.state);
    seen.add(key);
    if (p.country === 'India') {
      seen.add(normalizeKey(p.city.replace(/\s*\([^)]*\)/g, ''), p.state));
    }
    priorityIds.add(p.id);
    places.push(p);
  }

  const indiaStates = State.getStatesOfCountry('IN');
  const stateNameByCode = new Map<string, string>();
  for (const st of indiaStates) {
    stateNameByCode.set(st.isoCode, st.name);
  }

  const indiaCities = City.getCitiesOfCountry('IN') ?? [];
  const usedIds = new Set(places.map((p) => p.id));

  for (const c of indiaCities) {
    const lat = Number(c.latitude);
    const lon = Number(c.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || (lat === 0 && lon === 0)) {
      continue;
    }

    const stateName = stateNameByCode.get(c.stateCode) || c.stateCode || 'India';
    const key = normalizeKey(c.name, stateName);
    if (seen.has(key)) continue;
    seen.add(key);

    let id = `in_${c.stateCode.toLowerCase()}_${slugifyId(c.name)}`;
    if (usedIds.has(id)) {
      let suffix = 2;
      while (usedIds.has(`${id}_${suffix}`)) suffix += 1;
      id = `${id}_${suffix}`;
    }
    usedIds.add(id);

    places.push({
      id,
      city: c.name,
      state: stateName,
      country: 'India',
      latitude: Number(lat.toFixed(5)),
      longitude: Number(lon.toFixed(5)),
      timezone: 'Asia/Kolkata',
    });
  }

  const indiaCount = places.filter((p) => p.country === 'India').length;
  return { places, indiaCount, priorityIds };
}

const { places: ALL_PLACES, indiaCount, priorityIds } = buildAllPlaces();

export const GEO_PLACES: GeoPlace[] = ALL_PLACES;
export const TOTAL_PLACES_COUNT = ALL_PLACES.length;
export const TOTAL_INDIA_PLACES_COUNT = indiaCount;

interface SearchIndexItem {
  place: GeoPlace;
  cityLower: string;
  stateLower: string;
  countryLower: string;
  aliases: string[];
  isPriority: boolean;
}

const SEARCH_INDEX: SearchIndexItem[] = ALL_PLACES.map((place) => {
  const cityLower = place.city.toLowerCase();
  const baseAliases = CITY_ALIASES[cityLower] ?? [];
  return {
    place,
    cityLower,
    stateLower: place.state.toLowerCase(),
    countryLower: place.country.toLowerCase(),
    aliases: baseAliases,
    isPriority: priorityIds.has(place.id),
  };
});

export function searchPlaces(query: string, limit = 30): GeoPlace[] {
  const raw = query.trim().toLowerCase();
  if (!raw) return GEO_PLACES.slice(0, limit);

  const parts = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const cityQuery = parts[0] || raw;
  const stateOrCountryQuery = parts[1] || '';

  const scored: Array<{ place: GeoPlace; score: number }> = [];

  for (const item of SEARCH_INDEX) {
    let score = 0;

    if (item.cityLower === cityQuery || item.aliases.some((a) => a === cityQuery)) {
      score = 200;
    } else if (
      item.cityLower.startsWith(cityQuery) ||
      item.aliases.some((a) => a.startsWith(cityQuery))
    ) {
      score = 120;
    } else if (
      item.cityLower.includes(` ${cityQuery}`) ||
      item.cityLower.includes(`(${cityQuery}`) ||
      item.cityLower.includes(`-${cityQuery}`)
    ) {
      score = 90;
    } else if (
      item.cityLower.includes(cityQuery) ||
      item.aliases.some((a) => a.includes(cityQuery))
    ) {
      score = 70;
    } else if (!stateOrCountryQuery && item.stateLower.startsWith(cityQuery)) {
      score = 50;
    } else if (!stateOrCountryQuery && item.stateLower.includes(cityQuery)) {
      score = 35;
    } else if (!stateOrCountryQuery && item.countryLower.includes(cityQuery)) {
      score = 20;
    }

    if (score === 0) continue;

    if (stateOrCountryQuery) {
      if (
        !item.stateLower.includes(stateOrCountryQuery) &&
        !item.countryLower.includes(stateOrCountryQuery)
      ) {
        continue;
      }
      score += 30;
    }

    if (item.isPriority) score += 8;
    if (item.countryLower === 'india') score += 2;

    scored.push({ place: item.place, score });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.place.city.localeCompare(b.place.city);
  });

  return scored.slice(0, limit).map((x) => x.place);
}
