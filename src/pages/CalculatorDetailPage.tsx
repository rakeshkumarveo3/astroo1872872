import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Calculator, Calendar, ChevronDown, Heart, Moon, Sparkles } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { PlaceAutocomplete, type PlaceSelection } from '../components/PlaceAutocomplete';
import { KundliChartSvg, type ChartPlacementInput } from '../components/KundliChartSvg';
import { CALCULATOR_TRANSLATIONS_HI, trDignity, trNakshatra, trPlanet, trRashi } from '../i18n/astrologyHindi';
import type { KundliReportData } from '../astrology/kundli';
import type { NumerologyReport } from '../astrology/numerology';
import {
  CALCULATOR_CATALOG,
  ISHTA_DEVATA_BY_PLANET,
  type CalculatorDefinition,
} from '../data/calculatorCatalog';
import { RASHIS, type PlanetKey } from '../astrology/constants';

interface CalculatorDetailPageProps {
  calculator: CalculatorDefinition;
  navigate: (path: string) => void;
}

const LO_SHU_ORDER = [4, 9, 2, 3, 5, 7, 8, 1, 6];

export const CalculatorDetailPage: React.FC<CalculatorDetailPageProps> = ({ calculator, navigate }) => {
  const { notify, language } = useApp();
  const isHi = language === 'hi';
  const hiMeta = CALCULATOR_TRANSLATIONS_HI[calculator.id];
  const displayTitle = isHi && hiMeta ? hiMeta.title : calculator.h1;
  const displayShortTitle = isHi && hiMeta ? hiMeta.shortTitle : calculator.shortTitle;
  const displaySubtitle = isHi && hiMeta ? hiMeta.subtitle : calculator.subtitle;
  const displayCategory = isHi && hiMeta ? hiMeta.categoryLabel : calculator.categoryLabel;

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [expandAllFaqs, setExpandAllFaqs] = useState(false);

  // Shared Ephemeris Birth Inputs
  const [name, setName] = useState('Aarav Sharma');
  const [birthDate, setBirthDate] = useState('1995-08-15');
  const [birthTime, setBirthTime] = useState('08:30');
  const [place, setPlace] = useState<PlaceSelection>({
    placeName: 'Mohali (SAS Nagar), Punjab, India',
    city: 'Mohali (SAS Nagar)',
    state: 'Punjab',
    country: 'India',
    latitude: 30.7046,
    longitude: 76.7179,
    timezone: 'Asia/Kolkata',
  });
  const [kundliReport, setKundliReport] = useState<KundliReportData | null>(null);

  // Numerology & Lucky Name
  const [numReport, setNumReport] = useState<NumerologyReport | null>(null);
  const [luckyNameRes, setLuckyNameRes] = useState<{
    name: string;
    mulank: number;
    mulankPlanet: string;
    bhagyank: number;
    bhagyankPlanet: string;
    currentChaldeanCompound: number;
    currentChaldeanRoot: number;
    currentNamePlanet: string;
    currentPythagoreanRoot: number;
    harmoniousRoots: number[];
    verdict: string;
    auspiciousSuggestions: Array<{
      targetCompound: number;
      rootNumber: number;
      planet: string;
      meaning: string;
      delta: number;
      adjustmentIdea: string;
    }>;
  } | null>(null);

  // Single-string utilities
  const [mobileInput, setMobileInput] = useState('7380123661');
  const [mobileRes, setMobileRes] = useState<{
    digits: string;
    compoundTotal: number;
    rootNumber: number;
    planetInfo: { planet: string; traits: string };
  } | null>(null);

  const [vehicleInput, setVehicleInput] = useState('PB65AB1008');
  const [vehicleRes, setVehicleRes] = useState<{
    cleanedRegistration: string;
    compoundTotal: number;
    rootNumber: number;
    planetInfo: { planet: string; traits: string };
  } | null>(null);

  // Age
  const [ageRefDate, setAgeRefDate] = useState('');
  const [ageRes, setAgeRes] = useState<{
    years: number;
    months: number;
    days: number;
    totalDays: number;
    nextBirthdayDays: number;
  } | null>(null);

  // Dual-Name Compatibility (Love, Friendship, Name Compat, FLAMES)
  const [partnerA, setPartnerA] = useState('Rohan');
  const [partnerB, setPartnerB] = useState('Ananya');
  const [dobA, setDobA] = useState('1995-08-15');
  const [dobB, setDobB] = useState('1997-04-22');
  const [compatRes, setCompatRes] = useState<Record<string, unknown> | null>(null);

  // Moon Phase
  const [moonDate, setMoonDate] = useState('');
  const [moonRes, setMoonRes] = useState<{
    dateUtc: string;
    phaseName: string;
    illuminationPercent: number;
    elongationDegrees: number;
    source: string;
  } | null>(null);

  const [busy, setBusy] = useState(false);

  const handleCalculate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    setBusy(true);
    try {
      if (calculator.kind === 'birth_ephemeris') {
        const res = await fetch('/api/astrology/kundli', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim() || 'Seeker',
            birthDate,
            birthTime,
            placeName: place.placeName,
            latitude: place.latitude,
            longitude: place.longitude,
            timezone: place.timezone,
            ayanamsa: 'lahiri',
            houseSystem: 'whole_sign',
            nodeMode: 'mean',
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Calculation failed.');
        setKundliReport(data.report);
      } else if (calculator.id === 'lucky_name_numerology') {
        const res = await fetch('/api/astrology/calculators', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tool: 'lucky_name', name, birthDate }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Lucky name check failed.');
        setLuckyNameRes(data.result);
      } else if (calculator.kind === 'numerology_dob' || calculator.kind === 'numerology_name_dob') {
        const res = await fetch('/api/astrology/numerology', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ birthDate, name: name.trim() || 'Seeker' }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Numerology calculation failed.');
        setNumReport(data.numerology);
      } else if (calculator.id === 'mobile_numerology') {
        const res = await fetch('/api/astrology/calculators', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tool: 'mobile', mobile: mobileInput }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Mobile calculation failed.');
        setMobileRes(data.result);
      } else if (calculator.id === 'vehicle_number') {
        const res = await fetch('/api/astrology/calculators', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tool: 'vehicle', registration: vehicleInput }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Vehicle calculation failed.');
        setVehicleRes(data.result);
      } else if (calculator.id === 'age_calculator') {
        const res = await fetch('/api/astrology/calculators', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tool: 'age',
            birthDate,
            ...(ageRefDate ? { referenceDate: ageRefDate } : {}),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Age calculation failed.');
        setAgeRes(data.result);
      } else if (calculator.id === 'moon_phase') {
        const res = await fetch('/api/astrology/calculators', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tool: 'moon_phase',
            ...(moonDate ? { dateIso: `${moonDate}T12:00:00Z` } : {}),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Moon Phase calculation failed.');
        setMoonRes(data.result);
      } else {
        const toolMap: Record<string, string> = {
          love_calculator: 'love',
          friendship_calculator: 'friendship',
          name_compatibility: 'name_compatibility',
          flames: 'flames',
        };
        const res = await fetch('/api/astrology/calculators', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tool: toolMap[calculator.id] || 'name_compatibility',
            nameA: partnerA,
            nameB: partnerB,
            ...(calculator.kind === 'dual_name_optional_dob' ? { dobA, dobB } : {}),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Compatibility calculation failed.');
        setCompatRes(data.result);
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to compute result.', 'error');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    setKundliReport(null);
    setNumReport(null);
    setLuckyNameRes(null);
    setMobileRes(null);
    setVehicleRes(null);
    setAgeRes(null);
    setCompatRes(null);
    setMoonRes(null);
    setOpenFaq(0);
    setExpandAllFaqs(false);
    handleCalculate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calculator.id]);

  const relatedCalculators = CALCULATOR_CATALOG.filter(
    (c) => c.category === calculator.category && c.id !== calculator.id,
  ).slice(0, 5);

  const renderEphemerisFocusedResult = (report: KundliReportData) => {
    const sun = report.planets.find((p) => p.planet === 'Sun')!;
    const moon = report.planets.find((p) => p.planet === 'Moon')!;
    const saturn = report.planets.find((p) => p.planet === 'Saturn')!;
    const tropSunIdx = Math.floor((((sun.tropicalLongitude % 360) + 360) % 360) / 30) % 12;
    const tropSunSign = RASHIS[tropSunIdx];

    if (calculator.id === 'birth_chart') {
      const lagnaPlacements: ChartPlacementInput[] = report.planets.map((p) => ({
        planet: p.planet,
        signIndex: p.signIndex,
        isRetrograde: p.isRetrograde,
      }));
      return (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <KundliChartSvg
              styleType="north"
              title={isHi ? 'लग्न कुंडली (D1)' : 'Lagna Chart (D1)'}
              ascendantSignIndex={report.ascendant.signIndex}
              placements={lagnaPlacements}
            />
            <div className="space-y-3 text-xs">
              <div className="p-4 bg-[#FFFDF9] border border-[#E8DAC3] rounded-xl space-y-1">
                <div className="text-[#6B5E54]">{isHi ? 'जन्म लग्न (Ascendant)' : 'Ascendant (Lagna)'}</div>
                <div className="font-display text-xl font-bold text-[#641E16]">
                  {trRashi(report.ascendant.signName, language)} · {report.ascendant.dmsFormatted}
                </div>
                <div className="text-[#4B3F36]">
                  {isHi ? 'नक्षत्र' : 'Nakshatra'}: {trNakshatra(report.ascendant.nakshatraName, language)} (
                  {isHi ? 'चरण' : 'Pada'} {report.ascendant.pada}) · {isHi ? 'स्वामी' : 'Lord'}{' '}
                  {trPlanet(report.ascendant.signLord, language)}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {report.planets.map((p) => (
                  <div key={p.planet} className="p-2.5 border border-[#EFE3CE] rounded-lg">
                    <div className="font-semibold text-[#641E16]">
                      {trPlanet(p.planet, language)} {p.isRetrograde ? (isHi ? '(व)' : '(R)') : ''}
                    </div>
                    <div className="text-[#4B3F36] font-mono tabular-nums">
                      {trRashi(p.signName, language, true)} · {isHi ? 'भाव' : 'H'}
                      {p.house} · {p.dmsFormatted}
                    </div>
                  </div>
                ))}
              </div>
              <a
                href="/kundli"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/kundli');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D35400] hover:underline pt-1"
              >
                <span>
                  {isHi
                    ? 'संपूर्ण D1–D60 कुंडली, अष्टकवर्ग एवं PDF रिपोर्ट देखें'
                    : 'Open Full D1–D60 Kundli, Ashtakvarga & Download PDF'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      );
    }

    if (calculator.id === 'sun_sign') {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#D35400]">
              {isHi ? 'वैदिक निरयण सूर्य राशि' : 'Vedic Sidereal Surya Rashi'}
            </div>
            <div className="font-display text-3xl font-bold text-[#641E16]">
              {trRashi(sun.signName, language)}
            </div>
            <div className="text-xs text-[#4B3F36] font-mono tabular-nums">
              {isHi ? 'निरयण अंश' : 'Sidereal Degree'}: {sun.dmsFormatted} · {isHi ? 'नक्षत्र' : 'Nakshatra'}:{' '}
              {trNakshatra(sun.nakshatraName, language)} ({isHi ? 'चरण' : 'Pada'} {sun.pada})
            </div>
            <div className="text-xs text-[#6B5E54]">
              {isHi ? 'स्थिति' : 'Dignity'}: {trDignity(sun.dignity, language)} · {isHi ? 'राशि स्वामी' : 'Rashi Swami'}:{' '}
              {trPlanet(sun.signLord, language)}
            </div>
          </div>
          <div className="p-5 bg-white border border-[#E5D5B8] rounded-xl space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#6B5E54]">
              {isHi ? 'पश्चिमी सायन सूर्य राशि (Tropical)' : 'Western Tropical Sun Sign'}
            </div>
            <div className="font-display text-3xl font-bold text-[#29231F]">
              {trRashi(tropSunSign.name, language)}
            </div>
            <div className="text-xs text-[#4B3F36] font-mono tabular-nums">
              {isHi ? 'सायन अंश' : 'Tropical Longitude'}: {sun.tropicalLongitude.toFixed(2)}° ·{' '}
              {isHi ? 'लाहिरी अयनांश' : 'Lahiri Ayanamsa'}: {report.ayanamsa.dmsFormatted}
            </div>
            <div className="text-xs text-[#6B5E54]">
              {isHi
                ? 'वैदिक पंचांग, दशा और पूजा संकल्प हेतु सदैव निरयण सूर्य/चंद्र राशि का उपयोग करें।'
                : 'For Vedic Panchang, Dasha, and Puja Sankalpa, always reference your Sidereal Surya Rashi.'}
            </div>
          </div>
        </div>
      );
    }

    if (calculator.id === 'rising_sign') {
      return (
        <div className="space-y-4">
          <div className="p-6 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#D35400]">
              {isHi ? 'उदय लग्न / जन्म लग्न (लाहिरी)' : 'Ascendant / Janam Lagna (Lahiri Whole Sign)'}
            </div>
            <div className="font-display text-3xl font-bold text-[#641E16]">
              {trRashi(report.ascendant.signName, language)}
            </div>
            <div className="text-sm text-[#4B3F36] font-mono tabular-nums">
              {isHi ? 'सटीक लग्न अंश' : 'Exact Ascendant Degree'}: {report.ascendant.dmsFormatted} ·{' '}
              {isHi ? 'नक्षत्र' : 'Nakshatra'}: {trNakshatra(report.ascendant.nakshatraName, language)} (
              {isHi ? 'चरण' : 'Pada'} {report.ascendant.pada})
            </div>
            <div className="text-xs text-[#6B5E54]">
              {isHi ? 'लग्नाधिपति (लग्न स्वामी)' : 'Lagna Lord (Lagnadhipati)'}:{' '}
              <strong className="text-[#641E16]">{trPlanet(report.ascendant.signLord, language)}</strong>
            </div>
          </div>
        </div>
      );
    }

    if (calculator.id === 'rashi') {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#D35400]">
              {isHi ? 'जन्म चंद्र राशि (Janam Rashi)' : 'Janam Chandra Rashi (Moon Sign)'}
            </div>
            <div className="font-display text-3xl font-bold text-[#641E16]">
              {trRashi(moon.signName, language)}
            </div>
            <div className="text-xs text-[#4B3F36] font-mono tabular-nums">
              {isHi ? 'चंद्र अंश' : 'Moon Degree'}: {moon.dmsFormatted} · {isHi ? 'नक्षत्र' : 'Nakshatra'}:{' '}
              {trNakshatra(moon.nakshatraName, language)} ({isHi ? 'चरण' : 'Pada'} {moon.pada})
            </div>
            <div className="text-xs text-[#6B5E54]">
              {isHi ? 'राशि स्वामी' : 'Rashi Lord'}: {trPlanet(moon.signLord, language)} ·{' '}
              {isHi ? 'भाव' : 'House'} {moon.house} · {isHi ? 'स्थिति' : 'Dignity'}:{' '}
              {trDignity(moon.dignity, language)}
            </div>
          </div>
          <div className="p-5 bg-white border border-[#E5D5B8] rounded-xl space-y-1.5 text-xs">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#6B5E54]">
              {isHi ? 'अवकहड़ा चक्र विवरण' : 'Avakhada Rashi Attributes'}
            </div>
            <div>Varna: <strong className="text-[#641E16]">{report.avakhada.varna}</strong> · Vashya: <strong>{report.avakhada.vashya}</strong></div>
            <div>Gana: <strong className="text-[#641E16]">{report.avakhada.gana}</strong> · Nadi: <strong>{report.avakhada.nadi}</strong></div>
            <div>Tatva: <strong className="text-[#641E16]">{report.avakhada.tatva}</strong> · Paya: <strong>{report.avakhada.paya}</strong></div>
            <div>{isHi ? 'नामाक्षर (चरण)' : 'Traditional Naming Syllable'}: <strong className="text-[#D35400]">{report.avakhada.nakshatraPadaSyllable}</strong></div>
          </div>
        </div>
      );
    }

    if (calculator.id === 'nakshatra') {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-5 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#D35400]">
              {isHi ? 'जन्म नक्षत्र (Birth Star)' : 'Janam Nakshatra (Birth Star)'}
            </div>
            <div className="font-display text-3xl font-bold text-[#641E16]">
              {trNakshatra(moon.nakshatraName, language)} ({isHi ? 'चरण' : 'Pada'} {moon.pada})
            </div>
            <div className="text-[#4B3F36]">
              {isHi ? 'नक्षत्र स्वामी' : 'Nakshatra Lord'}:{' '}
              <strong className="text-[#641E16]">{trPlanet(moon.nakshatraLord, language)}</strong> ·{' '}
              {isHi ? 'जन्म राशि' : 'Janam Rashi'}: {trRashi(moon.signName, language, true)}
            </div>
            <div className="text-[#4B3F36]">
              {isHi ? 'प्रारंभिक महादशा' : 'Starting Vimshottari Mahadasha'}:{' '}
              <strong>{trPlanet(report.dasha.nakshatraLord, language)}</strong> ({report.dasha.balanceFormatted})
            </div>
          </div>
          <div className="p-5 bg-white border border-[#E5D5B8] rounded-xl space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#6B5E54]">
              {isHi ? 'अवकहड़ा चक्र विवरण' : 'Avakhada Chakra Profile'}
            </div>
            <div>{isHi ? 'नामाक्षर' : 'Naam Akshar'}: <strong className="text-[#D35400]">{report.avakhada.nakshatraPadaSyllable}</strong></div>
            <div>Yoni: <strong>{report.avakhada.yoni}</strong> · Gana: <strong>{report.avakhada.gana}</strong></div>
            <div>Nadi: <strong>{report.avakhada.nadi}</strong> · Deity: <strong>{report.avakhada.deity}</strong></div>
            <div>Tatva: <strong>{report.avakhada.tatva}</strong> · Paya: <strong>{report.avakhada.paya}</strong></div>
          </div>
        </div>
      );
    }

    if (calculator.id === 'transit_chart') {
      return (
        <div className="overflow-x-auto">
          <p className="text-xs text-[#6B5E54] mb-3">
            {isHi ? 'लाइव गोचर समय' : 'Live Gochar timestamp'}:{' '}
            <span className="font-mono">{new Date(report.transits.calculatedAtIso).toLocaleString()}</span> ·{' '}
            {isHi ? 'जन्म लग्न' : 'Natal Lagna'}: {trRashi(report.ascendant.signName, language, true)} ·{' '}
            {isHi ? 'चंद्र राशि' : 'Natal Moon'}: {trRashi(moon.signName, language, true)}
          </p>
          <table className="w-full min-w-[520px] text-xs text-left">
            <thead>
              <tr className="border-b border-[#E8DAC3] text-[#6B5E54]">
                <th className="py-2 pr-3">{isHi ? 'ग्रह' : 'Planet'}</th>
                <th className="py-2 pr-3">{isHi ? 'वर्तमान राशि' : 'Current Sign'}</th>
                <th className="py-2 pr-3">{isHi ? 'अंश' : 'Degree'}</th>
                <th className="py-2 pr-3">{isHi ? 'नक्षत्र' : 'Nakshatra'}</th>
                <th className="py-2 pr-3">{isHi ? 'चंद्र से भाव' : 'From Moon'}</th>
                <th className="py-2">{isHi ? 'लग्न से भाव' : 'From Lagna'}</th>
              </tr>
            </thead>
            <tbody>
              {report.transits.planets.map((t) => (
                <tr key={t.planet} className="border-b border-[#F5EBDC]">
                  <td className="py-2 pr-3 font-semibold text-[#641E16]">
                    {trPlanet(t.planet, language)} {t.isRetrograde ? (isHi ? '(व)' : '(R)') : ''}
                  </td>
                  <td className="py-2 pr-3">{trRashi(t.currentSignName, language, true)}</td>
                  <td className="py-2 pr-3 font-mono tabular-nums">{t.degreeInSign.toFixed(2)}°</td>
                  <td className="py-2 pr-3">{trNakshatra(t.currentNakshatra, language)}</td>
                  <td className="py-2 pr-3 font-mono">
                    {isHi ? `भाव ${t.houseFromNatalMoon}` : `House ${t.houseFromNatalMoon}`}
                  </td>
                  <td className="py-2 font-mono">
                    {isHi ? `भाव ${t.houseFromLagna}` : `House ${t.houseFromLagna}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (calculator.id === 'dasha') {
      const currentMahaNode = report.dasha.mahadashas.find((m) => m.isCurrent);
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl space-y-1">
              <div className="font-semibold uppercase text-[#D35400]">
                {isHi ? 'वर्तमान विंशोत्तरी दशा' : 'Current Vimshottari Dasha'}
              </div>
              <div className="font-display text-2xl font-bold text-[#641E16]">
                {trPlanet(report.dasha.currentChain?.mahadasha ?? '—', language)} →{' '}
                {trPlanet(report.dasha.currentChain?.antardasha ?? '—', language)} →{' '}
                {trPlanet(report.dasha.currentChain?.pratyantardasha ?? '—', language)}
              </div>
              <div className="text-[#4B3F36] font-mono">
                {isHi ? 'जन्म शेष' : 'Birth Balance'}: {report.dasha.balanceFormatted} (
                {trPlanet(report.dasha.nakshatraLord, language)})
                {currentMahaNode ? ` · ${isHi ? 'समाप्ति' : 'Mahadasha Ends'}: ${currentMahaNode.endIso}` : ''}
              </div>
            </div>
            <div className="p-4 bg-white border border-[#E5D5B8] rounded-xl space-y-1">
              <div className="font-semibold uppercase text-[#6B5E54]">
                {isHi ? 'वर्तमान योगिनी दशा' : 'Current Yogini Dasha'}
              </div>
              <div className="font-display text-2xl font-bold text-[#641E16]">
                {report.yoginiDasha.currentChain?.mahadasha ?? '—'} →{' '}
                {report.yoginiDasha.currentChain?.antardasha ?? '—'}
              </div>
              <div className="text-[#4B3F36]">
                {isHi ? 'प्रारंभिक योगिनी' : 'Starting Yogini'}: {report.yoginiDasha.startingYogini} ·{' '}
                {isHi ? 'शेष' : 'Balance'}: {report.yoginiDasha.balanceFormatted}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[440px] text-xs text-left">
              <thead>
                <tr className="border-b border-[#E8DAC3] text-[#6B5E54]">
                  <th className="py-2 pr-3">{isHi ? 'महादशा स्वामी' : 'Mahadasha Lord'}</th>
                  <th className="py-2 pr-3">{isHi ? 'प्रारंभ तिथि' : 'Start Date'}</th>
                  <th className="py-2 pr-3">{isHi ? 'समाप्ति तिथि' : 'End Date'}</th>
                  <th className="py-2">{isHi ? 'अवधि' : 'Duration'}</th>
                </tr>
              </thead>
              <tbody>
                {report.dasha.mahadashas.map((m) => (
                  <tr
                    key={`${m.planet}-${m.startIso}`}
                    className={`border-b border-[#F5EBDC] ${m.isCurrent ? 'bg-[#FFF4E5] font-semibold' : ''}`}
                  >
                    <td className="py-2 pr-3 text-[#641E16]">{trPlanet(m.planet, language)}</td>
                    <td className="py-2 pr-3 font-mono tabular-nums">{m.startIso.slice(0, 10)}</td>
                    <td className="py-2 pr-3 font-mono tabular-nums">{m.endIso.slice(0, 10)}</td>
                    <td className="py-2 font-mono tabular-nums">{(m.durationDays / 365.2425).toFixed(2)} yrs</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    if (calculator.id === 'mangal_dosha' || calculator.id === 'kaal_sarp_dosh') {
      const targetKey = calculator.id === 'mangal_dosha' ? 'Mangal' : 'Kaal Sarp';
      const item = report.doshas.find((d) => d.name.includes(targetKey)) || report.doshas[0];
      return (
        <div className="space-y-4">
          <div className="p-6 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-display text-2xl font-bold text-[#641E16]">{item.name}</div>
              <span
                className={`text-xs font-bold uppercase px-3 py-1 rounded ${
                  item.present ? 'bg-[#FDECEA] text-[#922B21]' : 'bg-[#E9F7EF] text-[#1E6B3A]'
                }`}
              >
                {item.present
                  ? isHi
                    ? `दोष उपस्थित (${item.severityOrStrength})`
                    : `Detected (${item.severityOrStrength})`
                  : isHi
                    ? 'दोष नहीं है'
                    : 'Not Present'}
              </span>
            </div>
            <ul className="list-disc pl-5 text-xs text-[#4B3F36] space-y-1">
              {item.conditionsTriggered.map((c, idx) => (
                <li key={idx}>{c}</li>
              ))}
            </ul>
            <p className="text-xs text-[#6B5E54] pt-1">{item.traditionNote}</p>
          </div>
        </div>
      );
    }

    if (calculator.id === 'shani_sade_sati') {
      const liveSat = report.transits.planets.find((p) => p.planet === 'Saturn');
      const ss = report.sadeSatiReport;
      return (
        <div className="space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl space-y-1.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#D35400]">
                {isHi ? 'वर्तमान शनि साढ़ेसाती स्थिति' : 'Shani Sade Sati Status'}
              </div>
              <div className="font-display text-2xl font-bold text-[#641E16]">
                {isHi ? ss.currentStatusLabelHi : ss.currentStatusLabel}
              </div>
              <div className="text-[#4B3F36]">
                {isHi ? 'शनि ढैया' : 'Shani Dhaiya'}:{' '}
                <strong>{isHi ? ss.currentDhaiyaLabelHi : ss.currentDhaiyaLabel}</strong>
              </div>
              <div className="text-[#6B5E54]">
                {isHi ? 'शनि पाया' : 'Paya'}: <strong>{isHi ? ss.payaHi : ss.paya}</strong>
              </div>
            </div>
            <div className="p-5 bg-white border border-[#E5D5B8] rounded-xl space-y-1.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#6B5E54]">
                {isHi ? 'शनि गोचर बनाम जन्म चंद्र राशि' : 'Live Saturn vs Natal Moon'}
              </div>
              <div>
                {isHi ? 'जन्म चंद्र राशि' : 'Natal Chandra Rashi'}:{' '}
                <strong className="text-[#641E16]">{trRashi(moon.signName, language)}</strong>
              </div>
              <div>
                {isHi ? 'कुंडली में शनि स्थिति' : 'Natal Shani Placement'}:{' '}
                <strong>
                  {trRashi(saturn.signName, language, true)} ({isHi ? 'भाव' : 'House'} {saturn.house})
                </strong>
              </div>
              <div>
                {isHi ? 'वर्तमान गोचर शनि' : 'Current Transit Saturn'}:{' '}
                <strong>{liveSat ? trRashi(liveSat.currentSignName, language, true) : '—'}</strong> (
                {isHi ? `चंद्र से ${liveSat?.houseFromNatalMoon}वाँ भाव` : `House ${liveSat?.houseFromNatalMoon} from Moon`})
              </div>
            </div>
          </div>

          <div className="p-4 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl text-[#4B3F36]">
            {isHi ? ss.saturnBenevolenceNoteHi : ss.saturnBenevolenceNote}
          </div>

          <div className="space-y-3">
            <div className="font-display text-lg font-bold text-[#641E16]">
              {isHi ? 'भूत, वर्तमान एवं भविष्य के साढ़ेसाती चरण' : 'Past, Present & Future Sade Sati Cycles'}
            </div>
            {ss.cycles.map((c) => (
              <div key={c.cycleNumber} className="border border-[#E5D5B8] rounded-xl p-4 space-y-2.5 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold text-[#641E16]">
                    {isHi ? c.cycleTitleHi : c.cycleTitle}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-[#6B5E54]">
                      {c.overallStartDate} → {c.overallEndDate}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[11px] font-semibold rounded ${
                        c.status === 'Present'
                          ? 'bg-[#FDE8E4] text-[#641E16]'
                          : c.status === 'Future'
                            ? 'bg-[#EBF5EB] text-[#1E5631]'
                            : 'bg-[#F5F1EB] text-[#6B5E54]'
                      }`}
                    >
                      {isHi ? (c.status === 'Present' ? 'वर्तमान' : c.status === 'Future' ? 'भविष्य' : 'बीता हुआ') : c.status}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {c.phases.map((ph) => (
                    <div key={`${c.cycleNumber}-${ph.phase}`} className="p-2.5 rounded-lg border border-[#EFE3CE] bg-[#FFFDF9] space-y-1">
                      <div className="font-semibold text-[#641E16]">
                        {isHi ? ph.phaseLabelHi : ph.phaseLabel}
                      </div>
                      <div className="font-mono text-[11px] text-[#D35400]">
                        {ph.startDate} → {ph.endDate}
                      </div>
                      <div className="text-[11px] text-[#4B3F36]">
                        {isHi ? ph.summaryHi : ph.summary}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <a
            href="/sade-sati-report"
            onClick={(e) => {
              e.preventDefault();
              navigate('/sade-sati-report');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D35400] hover:underline"
          >
            <span>
              {isHi
                ? 'विस्तृत साढ़ेसाती रिपोर्ट, ढैया व लाल किताब/वैदिक उपाय पेज खोलें'
                : 'Open Full Sade Sati Report with Dhaiya Dates & Remedies'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      );
    }

    if (calculator.id === 'atmakaraka_darakaraka') {
      const visible = [...report.planets]
        .filter((p) => p.planet !== 'Rahu' && p.planet !== 'Ketu')
        .sort((a, b) => b.degreeInSign - a.degreeInSign);
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl">
              <div className="text-[#6B5E54]">{isHi ? 'आत्मकारक (AK — आत्मा)' : 'Atmakaraka (AK — Soul)'}</div>
              <div className="font-display text-2xl font-bold text-[#641E16] mt-1">
                {trPlanet(report.jaimini.atmakaraka, language)}
              </div>
            </div>
            <div className="p-4 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl">
              <div className="text-[#6B5E54]">{isHi ? 'अमात्यकारक (AmK — करियर)' : 'Amatyakaraka (AmK — Career)'}</div>
              <div className="font-display text-2xl font-bold text-[#641E16] mt-1">
                {trPlanet(report.jaimini.amatyakaraka, language)}
              </div>
            </div>
            <div className="p-4 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl">
              <div className="text-[#6B5E54]">{isHi ? 'दारकारक (DK — जीवनसाथी)' : 'Darakaraka (DK — Partner)'}</div>
              <div className="font-display text-2xl font-bold text-[#641E16] mt-1">
                {trPlanet(report.jaimini.darakaraka, language)}
              </div>
            </div>
          </div>
          <p className="text-xs text-[#4B3F36]">
            {isHi ? 'कारकांश (D9 आत्मकारक राशि)' : 'Karakamsha (D9 Atmakaraka Sign)'}:{' '}
            <strong className="text-[#641E16]">{trRashi(report.jaimini.karakamshaSign, language)}</strong>.{' '}
            {report.jaimini.traditionNote}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {visible.map((p, i) => (
              <div key={p.planet} className="p-2.5 border border-[#EFE3CE] rounded-lg">
                <div className="font-semibold text-[#641E16]">#{i + 1} {trPlanet(p.planet, language)}</div>
                <div className="font-mono tabular-nums text-[#4B3F36]">
                  {p.dmsFormatted} ({trRashi(p.signName, language, true)})
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (calculator.id === 'ishta_devata') {
      const ishtaRashi = RASHIS.find((r) => r.name === report.jaimini.ishtaDevataSign) ?? RASHIS[0];
      const div9Placements = report.divisionalCharts.D9.placements;
      const occupantsIn12th = (Object.entries(div9Placements) as Array<[PlanetKey, { signIndex: number }]>)
        .filter(([, v]) => v.signIndex === ishtaRashi.index)
        .map(([pl]) => pl);
      const primaryKey = occupantsIn12th[0] || ishtaRashi.lord;
      const devata = ISHTA_DEVATA_BY_PLANET[primaryKey] || ISHTA_DEVATA_BY_PLANET[ishtaRashi.lord];

      return (
        <div className="p-6 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#D35400]">
            {isHi ? 'जैमिनी कारकांश से 12वाँ भाव निर्णय' : 'Jaimini 12th-from-Karakamsha Verdict'}
          </div>
          <div className="font-display text-3xl font-bold text-[#641E16]">{devata.deity}</div>
          <div className="text-xs text-[#4B3F36] space-y-1">
            <div>
              {isHi ? 'आत्मकारक' : 'Atmakaraka'}: <strong>{trPlanet(report.jaimini.atmakaraka, language)}</strong> ·{' '}
              {isHi ? 'कारकांश राशि (D9)' : 'Karakamsha Sign (D9)'}:{' '}
              <strong>{trRashi(report.jaimini.karakamshaSign, language, true)}</strong>
            </div>
            <div>
              {isHi ? 'कारकांश से 12वाँ भाव' : '12th from Karakamsha'}:{' '}
              <strong>{trRashi(report.jaimini.ishtaDevataSign, language, true)}</strong> (
              {isHi ? 'स्वामी' : 'Lord'}: {trPlanet(ishtaRashi.lord, language)}
              {occupantsIn12th.length > 0
                ? ` · ${isHi ? 'स्थित ग्रह' : 'Planets present'}: ${occupantsIn12th.map((p) => trPlanet(p, language)).join(', ')}`
                : ''}
              )
            </div>
            <div className="pt-1">
              {isHi ? 'उपासना मंत्र' : 'Recommended Upasana Mantra'}:{' '}
              <span className="font-mono font-semibold text-[#641E16]">{devata.mantra}</span>
            </div>
            <div className="text-[#6B5E54]">{devata.focus}</div>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Breadcrumb + Header */}
      <div className="space-y-3">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#6B5E54]">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="hover:text-[#641E16]"
          >
            {isHi ? 'होम' : 'Home'}
          </a>
          <span>/</span>
          <a
            href="/calculators"
            onClick={(e) => {
              e.preventDefault();
              navigate('/calculators');
            }}
            className="hover:text-[#641E16]"
          >
            {isHi ? 'कैलकुलेटर' : 'Calculators'}
          </a>
          <span>/</span>
          <span>{displayCategory}</span>
          <span>/</span>
          <span className="text-[#641E16] font-semibold">{displayShortTitle}</span>
        </nav>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16]" style={{ textWrap: 'balance' }}>
          {displayTitle}
        </h1>
        <p className="text-sm sm:text-base text-[#4B3F36] max-w-3xl leading-relaxed">{displaySubtitle}</p>
      </div>

      {/* Active Calculator Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Column */}
        <form
          onSubmit={handleCalculate}
          className="lg:col-span-5 bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-[#641E16]">
            {calculator.id.includes('love') || calculator.id.includes('flames') ? (
              <Heart className="w-5 h-5 text-[#D35400]" />
            ) : calculator.id === 'moon_phase' ? (
              <Moon className="w-5 h-5 text-[#D35400]" />
            ) : calculator.id === 'age_calculator' ? (
              <Calendar className="w-5 h-5 text-[#D35400]" />
            ) : (
              <Calculator className="w-5 h-5 text-[#D35400]" />
            )}
            <h2 className="font-display text-xl font-bold">{isHi ? 'विवरण दर्ज करें' : 'Enter Details'}</h2>
          </div>

          {calculator.kind === 'birth_ephemeris' && (
            <>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
                  {isHi ? 'पूरा नाम' : 'Full Name'}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
                    {isHi ? 'जन्म तिथि' : 'Birth Date'}
                  </label>
                  <input
                    type="date"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
                    {isHi ? 'जन्म समय' : 'Birth Time'}
                  </label>
                  <input
                    type="time"
                    required
                    value={birthTime}
                    onChange={(e) => setBirthTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
                  {isHi ? 'जन्म स्थान' : 'Birth Place'}
                </label>
                <PlaceAutocomplete value={place} onChange={setPlace} />
              </div>
            </>
          )}

          {(calculator.kind === 'numerology_dob' || calculator.kind === 'numerology_name_dob') && (
            <>
              {calculator.kind === 'numerology_name_dob' && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
                    {isHi ? 'पूरा नाम' : 'Full Name'}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
                  {isHi ? 'जन्म तिथि' : 'Date of Birth'}
                </label>
                <input
                  type="date"
                  required
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono tabular-nums"
                />
              </div>
            </>
          )}

          {calculator.id === 'mobile_numerology' && (
            <div>
              <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
                {isHi ? 'मोबाइल नंबर' : 'Mobile Number'}
              </label>
              <input
                type="text"
                required
                value={mobileInput}
                onChange={(e) => setMobileInput(e.target.value)}
                placeholder={isHi ? '10 अंकों का मोबाइल नंबर लिखें' : 'Enter 10-digit mobile number'}
                className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono tabular-nums"
              />
            </div>
          )}

          {calculator.id === 'vehicle_number' && (
            <div>
              <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
                {isHi ? 'वाहन पंजीकरण नंबर' : 'Vehicle Registration'}
              </label>
              <input
                type="text"
                required
                value={vehicleInput}
                onChange={(e) => setVehicleInput(e.target.value)}
                placeholder="e.g. PB65AB1008 or CH01XY4545"
                className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono uppercase"
              />
            </div>
          )}

          {calculator.id === 'age_calculator' && (
            <>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
                  {isHi ? 'जन्म तिथि' : 'Birth Date'}
                </label>
                <input
                  type="date"
                  required
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
                  {isHi ? 'किस तारीख को आयु जानें (वैकल्पिक)' : 'Calculate Age As Of (Optional, defaults to Today)'}
                </label>
                <input
                  type="date"
                  value={ageRefDate}
                  onChange={(e) => setAgeRefDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono tabular-nums"
                />
              </div>
            </>
          )}

          {(calculator.kind === 'dual_name' || calculator.kind === 'dual_name_optional_dob') && (
            <>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
                  {isHi ? 'प्रथम व्यक्ति का नाम' : 'First Person Name'}
                </label>
                <input
                  type="text"
                  required
                  value={partnerA}
                  onChange={(e) => setPartnerA(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
                />
              </div>
              {calculator.kind === 'dual_name_optional_dob' && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
                    {isHi ? 'प्रथम व्यक्ति की जन्म तिथि (वैकल्पिक)' : 'First Date of Birth (Optional)'}
                  </label>
                  <input
                    type="date"
                    value={dobA}
                    onChange={(e) => setDobA(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono tabular-nums"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
                  {isHi ? 'द्वितीय व्यक्ति का नाम' : 'Second Person Name'}
                </label>
                <input
                  type="text"
                  required
                  value={partnerB}
                  onChange={(e) => setPartnerB(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
                />
              </div>
              {calculator.kind === 'dual_name_optional_dob' && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
                    {isHi ? 'द्वितीय व्यक्ति की जन्म तिथि (वैकल्पिक)' : 'Second Date of Birth (Optional)'}
                  </label>
                  <input
                    type="date"
                    value={dobB}
                    onChange={(e) => setDobB(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono tabular-nums"
                  />
                </div>
              )}
            </>
          )}

          {calculator.id === 'moon_phase' && (
            <div>
              <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
                {isHi ? 'तारीख चुनें (लाइव हेतु खाली छोड़ें)' : 'Target Date (Leave blank for Live Right Now)'}
              </label>
              <input
                type="date"
                value={moonDate}
                onChange={(e) => setMoonDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono tabular-nums"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-[44px] py-2.5 bg-[#641E16] hover:bg-[#D35400] text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60"
          >
            {busy
              ? isHi
                ? 'गणना हो रही है...'
                : 'Calculating...'
              : isHi
                ? `${displayShortTitle} की गणना करें`
                : `Calculate ${calculator.shortTitle}`}
          </button>

          <p className="text-[11px] text-[#6B5E54] leading-relaxed">{calculator.formulaNote}</p>
        </form>

        {/* Results Column */}
        <div className="lg:col-span-7 bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-4 min-w-0">
          <h2 className="font-display text-2xl font-bold text-[#641E16]">
            {isHi ? 'गणना परिणाम' : 'Calculated Result'}
          </h2>

          {calculator.kind === 'birth_ephemeris' && kundliReport && renderEphemerisFocusedResult(kundliReport)}

          {calculator.id === 'lucky_name_numerology' && luckyNameRes && (
            <div className="space-y-4">
              <div className="p-5 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#D35400]">
                  {isHi ? 'नाम वर्तनी सामंजस्य निर्णय' : 'Spelling Alignment Verdict'}
                </div>
                <div className="font-display text-2xl font-bold text-[#641E16]">{luckyNameRes.verdict}</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
                  <div>
                    <div className="text-[#6B5E54]">{isHi ? 'कैल्डियन नामांक' : 'Chaldean Compound'}</div>
                    <div className="font-mono font-bold text-base text-[#641E16] tabular-nums">
                      {luckyNameRes.currentChaldeanCompound} → {luckyNameRes.currentChaldeanRoot}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#6B5E54]">{isHi ? 'नाम ग्रह' : 'Name Planet'}</div>
                    <div className="font-semibold text-[#641E16]">{trPlanet(luckyNameRes.currentNamePlanet, language)}</div>
                  </div>
                  <div>
                    <div className="text-[#6B5E54]">{isHi ? 'मूलांक' : 'Mulank'}</div>
                    <div className="font-semibold text-[#641E16]">
                      {luckyNameRes.mulank} ({trPlanet(luckyNameRes.mulankPlanet, language)})
                    </div>
                  </div>
                  <div>
                    <div className="text-[#6B5E54]">{isHi ? 'भाग्यांक' : 'Bhagyank'}</div>
                    <div className="font-semibold text-[#641E16]">
                      {luckyNameRes.bhagyank} ({trPlanet(luckyNameRes.bhagyankPlanet, language)})
                    </div>
                  </div>
                </div>
              </div>

              {luckyNameRes.auspiciousSuggestions.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B5E54]">
                    {isHi
                      ? `आपके मूलांक-भाग्यांक के अनुकूल शुभ कैल्डियन योग (${luckyNameRes.harmoniousRoots.join(', ')})`
                      : `Auspicious Chaldean Target Totals Friendly to Your Birth Numbers (${luckyNameRes.harmoniousRoots.join(', ')})`}
                  </h3>
                  {luckyNameRes.auspiciousSuggestions.map((s) => (
                    <div key={s.targetCompound} className="p-3.5 border border-[#EFE3CE] rounded-xl text-xs space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-bold text-[#641E16]">
                          Target {s.targetCompound} (Root {s.rootNumber} · {trPlanet(s.planet, language)})
                        </span>
                        <span className="text-[#D35400] font-semibold">
                          {s.delta === 0 ? 'Exact Match' : s.delta > 0 ? `+${s.delta} adjustment` : `${s.delta} adjustment`}
                        </span>
                      </div>
                      <div className="text-[#29231F] font-medium">{s.meaning}</div>
                      <div className="text-[#6B5E54]">{s.adjustmentIdea}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {(calculator.kind === 'numerology_dob' || calculator.kind === 'numerology_name_dob') &&
            calculator.id !== 'lucky_name_numerology' &&
            numReport && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-4 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl">
                    <div className="text-[#6B5E54]">{isHi ? 'मूलांक (Mulank)' : 'Mulank (Psychic No.)'}</div>
                    <div className="font-display text-2xl font-bold text-[#641E16] mt-0.5 tabular-nums">
                      {numReport.mulank} · {trPlanet(numReport.mulankPlanet, language)}
                    </div>
                  </div>
                  <div className="p-4 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl">
                    <div className="text-[#6B5E54]">{isHi ? 'भाग्यांक (Bhagyank)' : 'Bhagyank (Destiny No.)'}</div>
                    <div className="font-display text-2xl font-bold text-[#641E16] mt-0.5 tabular-nums">
                      {numReport.bhagyank} · {trPlanet(numReport.bhagyankPlanet, language)}
                    </div>
                  </div>
                  <div className="p-4 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl">
                    <div className="text-[#6B5E54]">{isHi ? 'जीवन पथ / शुभ अंक' : 'Life Path / Lucky'}</div>
                    <div className="font-display text-2xl font-bold text-[#641E16] mt-0.5 tabular-nums">
                      {numReport.lifePath} · [{numReport.luckyNumbers.join(', ')}]
                    </div>
                  </div>
                </div>

                {calculator.kind === 'numerology_name_dob' && (
                  <div className="p-4 border border-[#EFE3CE] rounded-xl text-xs flex flex-wrap gap-6">
                    <div>
                      {isHi ? 'कैल्डियन नामांक' : 'Chaldean Name Total'}:{' '}
                      <strong className="font-mono text-[#641E16]">
                        {numReport.chaldeanCompound} → {numReport.chaldeanNameNumber}
                      </strong>
                    </div>
                    <div>
                      {isHi ? 'पाइथागोरस नामांक' : 'Pythagorean Expression'}:{' '}
                      <strong className="font-mono text-[#641E16]">{numReport.pythagoreanNameNumber}</strong>
                    </div>
                  </div>
                )}

                {(calculator.id === 'lo_shu_grid' || calculator.id === 'numerology') && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
                    <div>
                      <div className="text-xs font-semibold uppercase text-[#6B5E54] mb-2">
                        {isHi ? '3×3 लो शु ग्रिड' : '3×3 Lo Shu Grid'}
                      </div>
                      <div className="grid grid-cols-3 gap-2 max-w-[240px]">
                        {LO_SHU_ORDER.map((n) => {
                          const count = numReport.loShuGrid[n] || 0;
                          return (
                            <div
                              key={n}
                              className={`h-16 rounded-lg border flex flex-col items-center justify-center ${
                                count > 0
                                  ? 'bg-[#FFF4E5] border-[#D35400] text-[#641E16]'
                                  : 'bg-[#FAFAFA] border-[#E8DAC3] text-[#A89885]'
                              }`}
                            >
                              <span className="font-mono text-base font-bold">
                                {count > 0 ? String(n).repeat(count) : '—'}
                              </span>
                              <span className="text-[10px]">Pos {n}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="text-xs font-semibold uppercase text-[#6B5E54]">
                        {isHi ? 'लो शु प्लेन स्थिति' : 'Lo Shu Planes'}
                      </div>
                      {numReport.loShuPlanes.map((pl) => (
                        <div key={pl.name} className="flex justify-between py-1 border-b border-[#F5EBDC]">
                          <span>{pl.name}</span>
                          <span
                            className={`font-semibold ${
                              pl.status === 'Complete'
                                ? 'text-[#1E6B3A]'
                                : pl.status === 'Partial'
                                  ? 'text-[#D35400]'
                                  : 'text-[#8A7B6D]'
                            }`}
                          >
                            {pl.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

          {calculator.id === 'mobile_numerology' && mobileRes && (
            <div className="p-5 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl space-y-2 text-xs">
              <div className="font-mono text-sm font-bold text-[#641E16]">
                {isHi ? 'अंक' : 'Digits'}: {mobileRes.digits} · {isHi ? 'कुल योग' : 'Compound Total'}:{' '}
                {mobileRes.compoundTotal} → {mobileRes.rootNumber}
              </div>
              <div className="font-display text-2xl font-bold text-[#D35400]">
                {trPlanet(mobileRes.planetInfo.planet, language)}
              </div>
              <p className="text-[#4B3F36]">{mobileRes.planetInfo.traits}</p>
            </div>
          )}

          {calculator.id === 'vehicle_number' && vehicleRes && (
            <div className="p-5 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl space-y-2 text-xs">
              <div className="font-mono text-sm font-bold text-[#641E16]">
                {isHi ? 'गाड़ी नंबर' : 'Plate'}: {vehicleRes.cleanedRegistration} · {isHi ? 'कुल योग' : 'Compound Total'}:{' '}
                {vehicleRes.compoundTotal} → {vehicleRes.rootNumber}
              </div>
              <div className="font-display text-2xl font-bold text-[#D35400]">
                {trPlanet(vehicleRes.planetInfo.planet, language)}
              </div>
              <p className="text-[#4B3F36]">{vehicleRes.planetInfo.traits}</p>
            </div>
          )}

          {calculator.id === 'age_calculator' && ageRes && (
            <div className="p-5 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl space-y-2">
              <div className="font-display text-3xl font-bold text-[#641E16] tabular-nums">
                {ageRes.years} {isHi ? 'वर्ष' : 'Years'}, {ageRes.months} {isHi ? 'माह' : 'Months'}, {ageRes.days}{' '}
                {isHi ? 'दिन' : 'Days'}
              </div>
              <div className="text-xs text-[#4B3F36] font-mono tabular-nums">
                {isHi ? 'कुल जीवित दिन' : 'Total Days Lived'}: {ageRes.totalDays.toLocaleString('en-IN')} ·{' '}
                {isHi ? 'अगला जन्मदिन' : 'Next Birthday in'} {ageRes.nextBirthdayDays} {isHi ? 'दिन शेष' : 'days'}
              </div>
            </div>
          )}

          {calculator.id === 'moon_phase' && moonRes && (
            <div className="p-5 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl space-y-2">
              <div className="text-xs uppercase font-semibold text-[#D35400]">{moonRes.source}</div>
              <div className="font-display text-3xl font-bold text-[#641E16]">{moonRes.phaseName}</div>
              <div className="text-xs font-mono tabular-nums text-[#4B3F36]">
                {isHi ? 'चंद्र प्रकाश' : 'Illumination'}: {moonRes.illuminationPercent}% ·{' '}
                {isHi ? 'सूर्य-चंद्र अंतर' : 'Sun–Moon Elongation'}: {moonRes.elongationDegrees}° · UTC:{' '}
                {new Date(moonRes.dateUtc).toUTCString()}
              </div>
            </div>
          )}

          {compatRes && calculator.id === 'flames' && (
            <div className="p-5 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl space-y-2">
              <div className="font-display text-4xl font-bold text-[#641E16]">{String(compatRes.letter || '')}</div>
              <div className="text-sm font-semibold text-[#D35400]">{String(compatRes.result || '')}</div>
              <div className="text-xs text-[#6B5E54] font-mono">
                {isHi ? 'शेष अक्षर संख्या' : 'Uncancelled Remaining Letter Count'}: {String(compatRes.remainingCount ?? 0)}
              </div>
            </div>
          )}

          {compatRes && calculator.id !== 'flames' && (
            <div className="space-y-4">
              <div className="p-5 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#D35400]">
                  {isHi ? 'अंकज्योतिष एवं ध्वनि सामंजस्य स्कोर' : 'Deterministic Numerology Resonance'}
                </div>
                <div className="font-display text-4xl font-bold text-[#641E16] tabular-nums">
                  {String(compatRes.loveScore ?? compatRes.friendshipScore ?? compatRes.compatibilityScore ?? 0)}%
                </div>
                <div className="text-sm font-semibold text-[#29231F]">
                  {String(compatRes.verdict ?? compatRes.bondArchetype ?? compatRes.harmonyLabel ?? '')}
                </div>
                {typeof compatRes.dobNote === 'string' && compatRes.dobNote && (
                  <p className="text-xs text-[#4B3F36]">{compatRes.dobNote}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {(['chaldeanA', 'chaldeanB'] as const).map((k, idx) => {
                  const c = compatRes[k] as { compound: number; root: number; planet: string } | undefined;
                  const label = idx === 0 ? String(compatRes.nameA || partnerA) : String(compatRes.nameB || partnerB);
                  if (!c) return null;
                  return (
                    <div key={k} className="p-3.5 border border-[#EFE3CE] rounded-xl">
                      <div className="font-semibold text-[#641E16]">{label}</div>
                      <div className="text-[#4B3F36] mt-0.5">
                        {isHi ? 'कैल्डियन अंक' : 'Chaldean'}: <strong className="font-mono">{c.compound} → {c.root}</strong> (
                        {trPlanet(c.planet, language)})
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SEO Authoritative Overview, Highlights & FAQ Accordion */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#D35400] text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>{isHi ? `${displayShortTitle} की कार्यविधि` : `How ${calculator.shortTitle} Works`}</span>
          </div>
          <p className="text-sm text-[#4B3F36] leading-relaxed">{calculator.overview}</p>
          {calculator.deepGuide && (
            <p className="text-sm text-[#4B3F36] leading-relaxed">{calculator.deepGuide}</p>
          )}
          {calculator.highlights && calculator.highlights.length > 0 && (
            <ul className="space-y-1.5 text-xs sm:text-sm text-[#29231F] list-disc list-inside pt-1">
              {calculator.highlights.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          )}
          <p className="text-xs text-[#6B5E54] pt-2 border-t border-[#F2E6D0]">{calculator.formulaNote}</p>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-bold text-[#641E16]">
              {displayShortTitle} — {isHi ? 'सामान्य प्रश्न (FAQ)' : 'Frequently Asked Questions'}
            </h2>
            <button
              type="button"
              onClick={() => setExpandAllFaqs((v) => !v)}
              className="text-xs font-semibold text-[#D35400] hover:underline whitespace-nowrap"
            >
              {expandAllFaqs ? (isHi ? 'सभी बंद करें' : 'Collapse All') : isHi ? 'सभी खोलें' : 'Expand All'}
            </button>
          </div>
          <div className="divide-y divide-[#F2E6D0]">
            {calculator.faqs.map((faq, idx) => {
              const isOpen = expandAllFaqs || openFaq === idx;
              const btnId = `calc-faq-btn-${calculator.id}-${idx}`;
              const panelId = `calc-faq-panel-${calculator.id}-${idx}`;
              return (
                <div key={faq.q} className="py-3 first:pt-1 last:pb-1">
                  <button
                    id={btnId}
                    type="button"
                    onClick={() => {
                      setExpandAllFaqs(false);
                      setOpenFaq(openFaq === idx && !expandAllFaqs ? null : idx);
                    }}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="w-full flex items-center justify-between gap-4 text-left py-1 min-h-[44px]"
                  >
                    <h3 className="text-sm sm:text-[15px] font-semibold text-[#641E16]">{faq.q}</h3>
                    <ChevronDown
                      className={`w-4 h-4 text-[#D35400] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    hidden={!isOpen}
                    className="pt-1.5 pb-1 text-xs sm:text-sm text-[#4B3F36] leading-relaxed"
                  >
                    <p>{faq.a}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Internal Links to Sibling Calculators */}
      <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#641E16]">
            {isHi ? `${displayCategory} के अन्य कैलकुलेटर` : `More ${calculator.categoryLabel} Calculators`}
          </h2>
          <a
            href="/calculators"
            onClick={(e) => {
              e.preventDefault();
              navigate('/calculators');
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#D35400] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isHi ? 'सभी 25 कैलकुलेटर देखें' : 'View All 25 Calculators'}</span>
          </a>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {relatedCalculators.map((rel) => {
            const relHi = CALCULATOR_TRANSLATIONS_HI[rel.id];
            return (
              <a
                key={rel.id}
                href={rel.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(rel.path);
                }}
                className="p-3.5 bg-[#FFFDF9] hover:bg-[#FFF4E5] border border-[#E8DAC3] rounded-xl text-xs font-semibold text-[#641E16] transition-colors flex items-center justify-between gap-2"
              >
                <span className="truncate">{isHi && relHi ? relHi.shortTitle : rel.shortTitle}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#D35400] shrink-0" />
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
};
