import React, { useEffect, useState } from 'react';
import { Calendar, Compass, Flame, ShieldAlert, Sparkles } from 'lucide-react';
import { KundliChartSvg, type ChartStyle } from '../components/KundliChartSvg';
import { PlaceAutocomplete, type PlaceSelection } from '../components/PlaceAutocomplete';
import { FreeServiceSeoSection } from '../components/FreeServiceSeoSection';
import { useApp } from '../contexts/AppContext';
import { FREE_SERVICES_SEO } from '../data/freeServicesSeo';
import { trNakshatra, trPlanet, trRashi } from '../i18n/astrologyHindi';
import type { SadeSatiReport } from '../astrology/sadeSati';
import type { VarshaphalReport } from '../astrology/varshaphal';
import type { LalKitabReport } from '../astrology/lalKitab';

export type VedicReportType = 'sade-sati' | 'varshaphal' | 'lal-kitab';

interface VedicReportsPageProps {
  reportType: VedicReportType;
  navigate: (path: string) => void;
}

export const VedicReportsPage: React.FC<VedicReportsPageProps> = ({ reportType, navigate }) => {
  const { language, notify } = useApp();
  const isHi = language === 'hi';

  const [name, setName] = useState('Aarav Sharma');
  const [birthDate, setBirthDate] = useState('1994-08-18');
  const [birthTime, setBirthTime] = useState('08:45');
  const [place, setPlace] = useState<PlaceSelection>({
    placeName: 'Mohali (SAS Nagar), Punjab, India',
    city: 'Mohali (SAS Nagar)',
    state: 'Punjab',
    country: 'India',
    latitude: 30.7046,
    longitude: 76.7179,
    timezone: 'Asia/Kolkata',
  });
  const currentYear = new Date().getFullYear();
  const [varshaphalYear, setVarshaphalYear] = useState<number>(currentYear);
  const [chartStyle, setChartStyle] = useState<ChartStyle>('north');
  const [loading, setLoading] = useState(false);

  const [sadeSatiData, setSadeSatiData] = useState<SadeSatiReport | null>(null);
  const [varshaphalData, setVarshaphalData] = useState<VarshaphalReport | null>(null);
  const [lalKitabData, setLalKitabData] = useState<LalKitabReport | null>(null);
  const [chartSummary, setChartSummary] = useState<{
    name: string;
    lagna: string;
    moonSign: string;
    nakshatra?: string;
  } | null>(null);

  const seoDef = FREE_SERVICES_SEO[reportType];

  const runCalculation = async (overrideYear?: number) => {
    setLoading(true);
    try {
      const endpoint =
        reportType === 'sade-sati'
          ? '/api/astrology/sade-sati'
          : reportType === 'varshaphal'
            ? '/api/astrology/varshaphal'
            : '/api/astrology/lal-kitab';

      const payload: Record<string, unknown> = {
        name: name.trim() || 'Devotee',
        birthDate,
        birthTime,
        placeName: place.placeName,
        city: place.city,
        state: place.state,
        country: place.country,
        latitude: place.latitude,
        longitude: place.longitude,
        timezone: place.timezone,
      };
      if (reportType === 'varshaphal') {
        payload.varshaphalYear = overrideYear ?? varshaphalYear;
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Unable to compute report.');

      if (json.chartSummary) setChartSummary(json.chartSummary);
      if (reportType === 'sade-sati') setSadeSatiData(json.sadeSatiReport);
      if (reportType === 'varshaphal') setVarshaphalData(json.varshaphal);
      if (reportType === 'lal-kitab') setLalKitabData(json.lalKitab);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Calculation failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runCalculation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportType]);

  const statusBadge = (status: 'Past' | 'Present' | 'Future') => {
    if (status === 'Present') {
      return (
        <span className="px-2 py-0.5 text-[11px] font-semibold rounded bg-[#FDE8E4] text-[#641E16] border border-[#E5B8AF]">
          {isHi ? 'वर्तमान सक्रिय (Present)' : 'Present (Active)'}
        </span>
      );
    }
    if (status === 'Future') {
      return (
        <span className="px-2 py-0.5 text-[11px] font-semibold rounded bg-[#EBF5EB] text-[#1E5631] border border-[#B8DEC0]">
          {isHi ? 'भविष्य (Future)' : 'Future'}
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 text-[11px] font-semibold rounded bg-[#F5EBDC] text-[#6B5E54] border border-[#DFCEB2]">
        {isHi ? 'अतीत (Past)' : 'Past'}
      </span>
    );
  };

  const pageHeading =
    reportType === 'sade-sati'
      ? isHi
        ? 'शनि साढ़ेसाती रिपोर्ट (भूत, वर्तमान एवं भविष्य चरण)'
        : 'Shani Sade Sati Report (Past, Present & Future)'
      : reportType === 'varshaphal'
        ? isHi
          ? 'वार्षिक वर्षफल (ताजिक कुंडली, मुंथा एवं मुद्द दशा)'
          : 'Varshaphal (Annual Tajika Chart, Muntha & Mudda Dasha)'
        : isHi
          ? 'लाल किताब कुंडली, कर्म ऋण एवं अचूक उपाय'
          : 'Lal Kitab Kundli, Karmic Rins & Practical Upaya';

  const pageSub =
    reportType === 'sade-sati'
      ? isHi
        ? 'स्विस एफेमेरिस से 96 वर्षों के सटीक शनि साढ़ेसाती (उदय, शिखर, अस्त) व ढैया चक्र और उपाय जानें।'
        : 'Swiss Ephemeris lifetime Saturn transit timelines covering Rising, Peak, and Setting phases plus Kantaka & Ashtama Dhaiya.'
      : reportType === 'varshaphal'
        ? isHi
          ? 'सटीक सूर्य-प्रवेश समय, वर्ष लग्न, मुंथा स्थिति, वर्षेश, ताजिक योग और 365-दिवसीय मुद्द दशा।'
          : 'Exact sidereal Solar Return horoscope, Muntha house placement, Varsheshwara, Tajika Yogas, and Mudda Dasha.'
        : isHi
          ? 'कालपुरुष ग्रिड पर पक्का घर, सोए हुए ग्रह, पितृ/मातृ/स्त्री ऋण तथा सरल दिन के उपाय।'
          : 'Evaluate fixed Kalpurush Pakka Ghar positions, Sleeping Planets, Pitra/Matri/Stri Rins, and daylight remedies.';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Header & Quick Switcher between the 3 specialized Vedic reports */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E8DAC3] pb-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-semibold uppercase tracking-widest text-[#D35400]">
            {isHi ? 'स्विस एफेमेरिस वैदिक रिपोर्ट' : 'Swiss Ephemeris Vedic Report'}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16]">{pageHeading}</h1>
          <p className="text-sm sm:text-base text-[#4B3F36]">{pageSub}</p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          {[
            { id: 'sade-sati', path: '/sade-sati-report', label: isHi ? 'साढ़ेसाती' : 'Sade Sati' },
            { id: 'varshaphal', path: '/varshaphal', label: isHi ? 'वर्षफल' : 'Varshaphal' },
            { id: 'lal-kitab', path: '/lal-kitab', label: isHi ? 'लाल किताब' : 'Lal Kitab' },
            { id: 'kundli', path: '/kundli', label: isHi ? 'पूर्ण कुंडली' : 'Full Kundli' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.path)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                item.id === reportType
                  ? 'bg-[#641E16] border-[#641E16] text-white'
                  : 'bg-white border-[#D4C3A8] text-[#4B3F36] hover:border-[#D35400]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Birth Details Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runCalculation();
        }}
        className="bg-white border border-[#E5D5B8] rounded-2xl p-5 sm:p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
              {isHi ? 'पूरा नाम' : 'Full Name'}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4C3A8] rounded-lg focus:outline-none focus:border-[#D35400]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
              {isHi ? 'जन्म तिथि' : 'Birth Date'}
            </label>
            <input
              type="date"
              required
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4C3A8] rounded-lg focus:outline-none focus:border-[#D35400]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
              {isHi ? 'जन्म समय (24h)' : 'Birth Time (24h)'}
            </label>
            <input
              type="time"
              required
              value={birthTime}
              onChange={(e) => setBirthTime(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4C3A8] rounded-lg focus:outline-none focus:border-[#D35400]"
            />
          </div>
          {reportType === 'varshaphal' && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
                {isHi ? 'वर्षफल वर्ष (Target Year)' : 'Varshaphal Year'}
              </label>
              <select
                value={varshaphalYear}
                onChange={(e) => {
                  const yr = Number(e.target.value);
                  setVarshaphalYear(yr);
                  runCalculation(yr);
                }}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4C3A8] rounded-lg focus:outline-none focus:border-[#D35400]"
              >
                {Array.from({ length: 21 }, (_, idx) => currentYear - 10 + idx).map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <PlaceAutocomplete
          value={place}
          onChange={setPlace}
          label={isHi ? 'जन्म स्थान (शहर, राज्य, देश)' : 'Birth Place (City, State, Country)'}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {chartSummary && (
            <div className="text-xs text-[#6B5E54]">
              <span className="font-semibold text-[#641E16]">{chartSummary.name}</span> ·{' '}
              {isHi ? 'लग्न' : 'Lagna'}: {trRashi(chartSummary.lagna, language)} ·{' '}
              {isHi ? 'चंद्र राशि' : 'Moon Sign'}: {trRashi(chartSummary.moonSign, language)}
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="ml-auto px-6 py-2.5 bg-[#641E16] hover:bg-[#D35400] text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60"
          >
            {loading
              ? isHi
                ? 'गणना हो रही है...'
                : 'Calculating...'
              : isHi
                ? 'रिपोर्ट देखें'
                : 'Generate Report'}
          </button>
        </div>
      </form>

      {/* ===================================================================== */}
      {/* 1. SADE SATI REPORT VIEW                                              */}
      {/* ===================================================================== */}
      {reportType === 'sade-sati' && sadeSatiData && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E5D5B8] rounded-xl p-4">
              <div className="text-xs text-[#6B5E54]">{isHi ? 'जन्म चंद्र राशि व नक्षत्र' : 'Natal Moon Sign & Nakshatra'}</div>
              <div className="font-display text-lg font-bold text-[#641E16] mt-1">
                {trRashi(sadeSatiData.natalMoonSignName, language)}
              </div>
              <div className="text-xs text-[#4B3F36]">{trNakshatra(sadeSatiData.natalMoonNakshatra, language)}</div>
            </div>
            <div className="bg-white border border-[#E5D5B8] rounded-xl p-4">
              <div className="text-xs text-[#6B5E54]">{isHi ? 'वर्तमान शनि स्थिति' : 'Current Saturn Transit'}</div>
              <div className="font-display text-lg font-bold text-[#641E16] mt-1">
                {trRashi(sadeSatiData.currentSaturnSignName, language)}
              </div>
              <div className="text-xs text-[#4B3F36]">
                {isHi ? `चंद्र से ${sadeSatiData.currentHouseFromMoon}वाँ भाव` : `${sadeSatiData.currentHouseFromMoon}th House from Moon`}
              </div>
            </div>
            <div className="bg-white border border-[#E5D5B8] rounded-xl p-4">
              <div className="text-xs text-[#6B5E54]">{isHi ? 'वर्तमान साढ़ेसाती स्थिति' : 'Active Sade Sati Status'}</div>
              <div className="text-sm font-bold text-[#D35400] mt-1">
                {isHi ? sadeSatiData.currentStatusLabelHi : sadeSatiData.currentStatusLabel}
              </div>
              <div className="text-xs text-[#4B3F36] mt-0.5">
                {isHi ? sadeSatiData.currentDhaiyaLabelHi : sadeSatiData.currentDhaiyaLabel}
              </div>
            </div>
            <div className="bg-white border border-[#E5D5B8] rounded-xl p-4">
              <div className="text-xs text-[#6B5E54]">{isHi ? 'शनि का पाया' : 'Saturn Paya Indicator'}</div>
              <div className="font-display text-lg font-bold text-[#641E16] mt-1">
                {isHi ? sadeSatiData.payaHi : sadeSatiData.paya}
              </div>
            </div>
          </div>

          <div className="bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl p-4 text-sm text-[#4B3F36]">
            <strong className="text-[#641E16]">{isHi ? 'लग्न अनुसार शनि विश्लेषण:' : 'Lagna Functional Saturn Note:'}</strong>{' '}
            {isHi ? sadeSatiData.saturnBenevolenceNoteHi : sadeSatiData.saturnBenevolenceNote}
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#641E16] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#D35400]" />
              <span>{isHi ? 'भूत, वर्तमान एवं भविष्य साढ़ेसाती चक्र (सभी चरण)' : 'Past, Present & Future Sade Sati Cycles'}</span>
            </h2>
            <div className="space-y-4">
              {sadeSatiData.cycles.map((cycle) => (
                <div key={cycle.cycleNumber} className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2E6D0] pb-3">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#641E16]">
                        {isHi ? cycle.cycleTitleHi : cycle.cycleTitle}
                      </h3>
                      <div className="text-xs font-mono text-[#6B5E54]">
                        {cycle.overallStartDate} → {cycle.overallEndDate}
                      </div>
                    </div>
                    {statusBadge(cycle.status)}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {cycle.phases.map((ph) => (
                      <div key={ph.phase} className="p-4 rounded-xl bg-[#FFFDF9] border border-[#EFE3CE] space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#D35400]">
                            {isHi ? ph.phaseLabelHi : ph.phaseLabel}
                          </span>
                          {statusBadge(ph.status)}
                        </div>
                        <div className="text-xs font-semibold text-[#641E16]">
                          {isHi ? 'शनि राशि:' : 'Saturn Sign:'} {trRashi(ph.saturnSignName, language)}
                        </div>
                        <div className="text-xs font-mono text-[#4B3F36]">
                          {ph.startDate} → {ph.endDate}
                        </div>
                        <p className="text-xs text-[#4B3F36] leading-relaxed">
                          {isHi ? ph.summaryHi : ph.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dhaiya Table */}
          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3 overflow-x-auto">
            <h3 className="font-display text-xl font-bold text-[#641E16]">
              {isHi ? 'शनि ढैया अवधि (कंटक एवं अष्टम शनि)' : 'Small Panoti (Kantaka & Ashtama Shani Dhaiya)'}
            </h3>
            <table className="w-full text-left text-xs sm:text-sm min-w-[540px]">
              <thead>
                <tr className="border-b border-[#E8DAC3] text-[#6B5E54]">
                  <th className="py-2 pr-4">{isHi ? 'ढैया प्रकार' : 'Dhaiya Type'}</th>
                  <th className="py-2 pr-4">{isHi ? 'शनि राशि' : 'Saturn Sign'}</th>
                  <th className="py-2 pr-4">{isHi ? 'अवधि' : 'Period'}</th>
                  <th className="py-2">{isHi ? 'स्थिति' : 'Status'}</th>
                </tr>
              </thead>
              <tbody>
                {sadeSatiData.upcomingDhaiyas.map((d, idx) => (
                  <tr key={idx} className="border-b border-[#F5EBDC] last:border-none">
                    <td className="py-2.5 pr-4 font-semibold text-[#641E16]">{isHi ? d.typeHi : d.type}</td>
                    <td className="py-2.5 pr-4">{trRashi(d.saturnSignName, language)}</td>
                    <td className="py-2.5 pr-4 font-mono">{d.startDate} → {d.endDate}</td>
                    <td className="py-2.5">{statusBadge(d.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Shani Remedies */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {sadeSatiData.remedies.map((rem, idx) => (
              <div key={idx} className="bg-white border border-[#E5D5B8] rounded-xl p-4 space-y-1.5">
                <div className="text-sm font-bold text-[#641E16] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#D35400] shrink-0" />
                  <span>{isHi ? rem.titleHi : rem.title}</span>
                </div>
                <p className="text-xs text-[#4B3F36] leading-relaxed">{isHi ? rem.detailHi : rem.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 2. VARSHAPHAL (TAJIKA ANNUAL CHART) VIEW                              */}
      {/* ===================================================================== */}
      {reportType === 'varshaphal' && varshaphalData && (
        <div className="space-y-6">
          <div className="bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl p-4 text-sm text-[#4B3F36]">
            {isHi ? varshaphalData.annualSummaryHi : varshaphalData.annualSummary}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E5D5B8] rounded-xl p-4">
              <div className="text-xs text-[#6B5E54]">{isHi ? 'वर्ष-प्रवेश (Solar Return)' : 'Varsha Pravesh Time'}</div>
              <div className="font-semibold text-sm text-[#641E16] mt-1">{varshaphalData.varshaPraveshLocalFormatted}</div>
              <div className="text-xs text-[#6B5E54] mt-0.5">{varshaphalData.timezone}</div>
            </div>
            <div className="bg-white border border-[#E5D5B8] rounded-xl p-4">
              <div className="text-xs text-[#6B5E54]">{isHi ? 'वर्ष लग्न (Varsha Lagna)' : 'Varsha Lagna'}</div>
              <div className="font-display text-lg font-bold text-[#641E16] mt-1">
                {trRashi(varshaphalData.varshaLagnaSignName, language)}
              </div>
              <div className="text-xs text-[#4B3F36]">
                {isHi ? 'स्वामी:' : 'Lord:'} {trPlanet(varshaphalData.varshaLagnaLord, language)}
              </div>
            </div>
            <div className="bg-white border border-[#E5D5B8] rounded-xl p-4">
              <div className="text-xs text-[#6B5E54]">{isHi ? 'मुंथा राशि एवं भाव' : 'Muntha Sign & House'}</div>
              <div className="font-display text-lg font-bold text-[#D35400] mt-1">
                {trRashi(varshaphalData.munthaSignName, language)} ({isHi ? `भाव ${varshaphalData.munthaHouse}` : `House ${varshaphalData.munthaHouse}`})
              </div>
              <div className="text-xs text-[#4B3F36]">
                {isHi ? 'मुंथेश:' : 'Lord:'} {trPlanet(varshaphalData.munthaLord, language)}
              </div>
            </div>
            <div className="bg-white border border-[#E5D5B8] rounded-xl p-4">
              <div className="text-xs text-[#6B5E54]">{isHi ? 'वर्षेश (Varsheshwara)' : 'Year Lord (Varsheshwara)'}</div>
              <div className="font-display text-lg font-bold text-[#641E16] mt-1">
                {trPlanet(varshaphalData.varsheshwara, language)}
              </div>
              <div className="text-xs text-[#4B3F36] line-clamp-2">
                {isHi ? varshaphalData.varsheshwaraReasonHi : varshaphalData.varsheshwaraReason}
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E5D5B8] rounded-xl p-5">
            <h3 className="font-display text-lg font-bold text-[#641E16] mb-1">
              {isHi ? 'मुंथा फल कथन' : 'Muntha Annual Forecast'}
            </h3>
            <p className="text-sm text-[#4B3F36]">
              {isHi ? varshaphalData.munthaInterpretationHi : varshaphalData.munthaInterpretation}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6B5E54]">
                  {isHi ? 'वर्ष कुंडली शैली' : 'Chart Style'}
                </span>
                <div className="flex gap-1.5">
                  {(['north', 'south', 'east'] as ChartStyle[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setChartStyle(st)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded border ${
                        chartStyle === st
                          ? 'bg-[#641E16] border-[#641E16] text-white'
                          : 'bg-white border-[#D4C3A8] text-[#4B3F36]'
                      }`}
                    >
                      {st === 'north' ? (isHi ? 'उत्तर' : 'North') : st === 'south' ? (isHi ? 'दक्षिण' : 'South') : isHi ? 'पूर्व' : 'East'}
                    </button>
                  ))}
                </div>
              </div>
              <KundliChartSvg
                title={isHi ? `वर्षफल ${varshaphalData.targetYear} कुंडली` : `Varshaphal ${varshaphalData.targetYear} Chart`}
                styleType={chartStyle}
                ascendantSignIndex={varshaphalData.varshaLagnaSignIndex}
                placements={varshaphalData.planets.map((p) => ({
                  planet: p.planet,
                  signIndex: p.signIndex,
                  isRetrograde: p.isRetrograde,
                }))}
              />
            </div>

            <div className="bg-white border border-[#E5D5B8] rounded-xl p-5 space-y-3">
              <h3 className="font-display text-xl font-bold text-[#641E16] flex items-center gap-2">
                <Compass className="w-5 h-5 text-[#D35400]" />
                <span>{isHi ? 'ताजिक योग (इत्थशाल / ईशराफ)' : 'Tajika Yogas (Ithasala & Esharapha)'}</span>
              </h3>
              {varshaphalData.tajikaYogas.length === 0 ? (
                <p className="text-xs text-[#6B5E54]">
                  {isHi ? 'इस वर्ष कुंडली में कोई निकट ताजिक योग सक्रिय नहीं है।' : 'No close orb Tajika yogas triggered in this solar return.'}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {varshaphalData.tajikaYogas.map((yg, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-[#FFFDF9] border border-[#EFE3CE] space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#641E16]">{isHi ? yg.nameHi : yg.name}</span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#FFF4E5] text-[#D35400]">
                          {yg.aspectType}
                        </span>
                      </div>
                      <p className="text-xs text-[#4B3F36]">{isHi ? yg.interpretationHi : yg.interpretation}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 365-Day Mudda Dasha Table */}
          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3 overflow-x-auto">
            <h3 className="font-display text-xl font-bold text-[#641E16]">
              {isHi ? '365-दिवसीय मुद्द दशा तालिका (Mudda Dasha)' : '365-Day Mudda Dasha Schedule'}
            </h3>
            <table className="w-full text-left text-xs sm:text-sm min-w-[600px]">
              <thead>
                <tr className="border-b border-[#E8DAC3] text-[#6B5E54]">
                  <th className="py-2 pr-4">{isHi ? 'ग्रह' : 'Planet'}</th>
                  <th className="py-2 pr-4">{isHi ? 'प्रारंभ' : 'Start'}</th>
                  <th className="py-2 pr-4">{isHi ? 'समाप्ति' : 'End'}</th>
                  <th className="py-2 pr-4">{isHi ? 'दिन' : 'Days'}</th>
                  <th className="py-2">{isHi ? 'वार्षिक प्रभाव' : 'Period Focus'}</th>
                </tr>
              </thead>
              <tbody>
                {varshaphalData.muddaDasha.map((m, idx) => (
                  <tr key={idx} className={`border-b border-[#F5EBDC] last:border-none ${m.isCurrent ? 'bg-[#FFF4E5]' : ''}`}>
                    <td className="py-2.5 pr-4 font-bold text-[#641E16]">
                      {trPlanet(m.planet, language)}{' '}
                      {m.isCurrent && (
                        <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-[#D35400] text-white">
                          {isHi ? 'वर्तमान' : 'Now'}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-4 font-mono">{m.startDate}</td>
                    <td className="py-2.5 pr-4 font-mono">{m.endDate}</td>
                    <td className="py-2.5 pr-4 font-mono">{m.durationDays}d</td>
                    <td className="py-2.5 text-[#4B3F36]">{isHi ? m.themeHi : m.theme}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 3. LAL KITAB CHART & REMEDIES VIEW                                    */}
      {/* ===================================================================== */}
      {reportType === 'lal-kitab' && lalKitabData && (
        <div className="space-y-6">
          <div className="bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <div className="text-xs font-bold uppercase tracking-wider text-[#D35400]">
                {isHi ? lalKitabData.chartTypeHi : lalKitabData.chartType}
              </div>
              <p className="text-sm text-[#4B3F36]">{isHi ? lalKitabData.chartNoteHi : lalKitabData.chartNote}</p>
            </div>
            <Flame className="w-8 h-8 text-[#D35400] shrink-0" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-1">
              <KundliChartSvg
                title={isHi ? 'कालपुरुष लाल किताब चक्र' : 'Lal Kitab Kalpurush Chart'}
                styleType="north"
                ascendantSignIndex={0}
                placements={lalKitabData.planetRows.map((row) => ({
                  planet: row.planet,
                  signIndex: row.house - 1,
                }))}
              />
            </div>

            <div className="lg:col-span-2 bg-white border border-[#E5D5B8] rounded-2xl p-5 overflow-x-auto">
              <h3 className="font-display text-xl font-bold text-[#641E16] mb-3">
                {isHi ? 'नवग्रह भाव, पक्का घर व सुप्तावस्था विश्लेषण' : 'Planets in Houses, Pakka Ghar & Sleeping Status'}
              </h3>
              <table className="w-full text-left text-xs sm:text-sm min-w-[540px]">
                <thead>
                  <tr className="border-b border-[#E8DAC3] text-[#6B5E54]">
                    <th className="py-2 pr-3">{isHi ? 'ग्रह' : 'Planet'}</th>
                    <th className="py-2 pr-3">{isHi ? 'भाव' : 'House'}</th>
                    <th className="py-2 pr-3">{isHi ? 'पक्का घर' : 'Pakka Ghar'}</th>
                    <th className="py-2 pr-3">{isHi ? 'स्थिति' : 'State'}</th>
                    <th className="py-2">{isHi ? 'सुप्तावस्था' : 'Awake / Sleeping'}</th>
                  </tr>
                </thead>
                <tbody>
                  {lalKitabData.planetRows.map((row) => (
                    <tr key={row.planet} className="border-b border-[#F5EBDC] last:border-none">
                      <td className="py-2.5 pr-3 font-bold text-[#641E16]">{trPlanet(row.planet, language)}</td>
                      <td className="py-2.5 pr-3 font-mono">{row.house}</td>
                      <td className="py-2.5 pr-3 font-mono">{row.karakaHouse}</td>
                      <td className="py-2.5 pr-3">{isHi ? row.statusHi : row.status}</td>
                      <td className="py-2.5">
                        {row.isSleeping ? (
                          <span className="px-2 py-0.5 text-[11px] rounded bg-[#FFF4E5] text-[#D35400] font-semibold">
                            {isHi ? 'सोया हुआ ग्रह' : 'Sleeping'}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 text-[11px] rounded bg-[#EBF5EB] text-[#1E5631] font-semibold">
                            {isHi ? 'जाग्रत' : 'Active'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Karmic Debts (Rins) */}
          <div className="space-y-3">
            <h3 className="font-display text-2xl font-bold text-[#641E16] flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-[#D35400]" />
              <span>{isHi ? 'लाल किताब कर्म ऋण (Rins)' : 'Lal Kitab Karmic Debts (Rins)'}</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {lalKitabData.karmicDebts.map((rin) => (
                <div
                  key={rin.name}
                  className={`rounded-xl border p-4 space-y-2 ${
                    rin.detected ? 'bg-[#FFF9F6] border-[#E5B8AF]' : 'bg-white border-[#E5D5B8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-display text-lg font-bold text-[#641E16]">
                      {isHi ? rin.nameHi : rin.name}
                    </div>
                    <span
                      className={`px-2 py-0.5 text-[11px] font-semibold rounded ${
                        rin.detected ? 'bg-[#641E16] text-white' : 'bg-[#F5EBDC] text-[#6B5E54]'
                      }`}
                    >
                      {rin.detected ? (isHi ? 'सक्रिय' : 'Detected') : isHi ? 'नहीं' : 'Clear'}
                    </span>
                  </div>
                  <p className="text-xs text-[#4B3F36]">{isHi ? rin.reasonHi : rin.reason}</p>
                  {rin.detected && (
                    <div className="p-2.5 rounded-lg bg-[#FFF4E5] text-xs text-[#641E16]">
                      <strong>{isHi ? 'उपाय:' : 'Upay:'}</strong> {isHi ? rin.upayHi : rin.upay}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Prioritized Lal Kitab Upaya */}
          <div className="space-y-3">
            <h3 className="font-display text-2xl font-bold text-[#641E16]">
              {isHi ? 'प्रमुख लाल किताब उपाय (सूर्योदय से सूर्यास्त के बीच)' : 'Priority Lal Kitab Daylight Remedies (Upaya)'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {lalKitabData.topRemedies.map((rem) => (
                <div key={rem.planet} className="bg-white border border-[#E5D5B8] rounded-xl p-4 space-y-1.5">
                  <div className="text-sm font-bold text-[#641E16]">
                    {isHi ? rem.titleHi : rem.title} ({trPlanet(rem.planet, language)})
                  </div>
                  <p className="text-xs text-[#4B3F36] leading-relaxed">{isHi ? rem.remedyHi : rem.remedy}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <FreeServiceSeoSection
        title={seoDef.editorialTitle}
        subtitle={seoDef.editorialSubtitle}
        sections={seoDef.sections}
        tableTitle={seoDef.tableTitle}
        tableColumns={seoDef.tableColumns}
        tableRows={seoDef.tableRows}
        faqHeading={`${seoDef.h1} FAQs`}
        faqs={seoDef.faqs}
        relatedLinks={seoDef.relatedLinks}
        navigate={navigate}
      />
    </div>
  );
};
