import React, { useEffect, useState } from 'react';
import { Download, Save, Sparkles, AlertTriangle, ArrowRight } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { authFetch } from '../lib/authClient';
import { FreeServiceSeoSection } from '../components/FreeServiceSeoSection';
import { FREE_SERVICES_SEO } from '../data/freeServicesSeo';
import { PlaceAutocomplete, type PlaceSelection } from '../components/PlaceAutocomplete';
import { KundliChartSvg, type ChartPlacementInput, type ChartStyle } from '../components/KundliChartSvg';
import {
  KUNDLI_YOGA_NAME_HI,
  trDignity,
  trNakshatra,
  trPanchangTerm,
  trPlanet,
  trRashi,
} from '../i18n/astrologyHindi';
import type { KundliReportData } from '../astrology/kundli';
import type { DivisionalCode } from '../astrology/divisional';
import { RASHIS, type PlanetKey } from '../astrology/constants';

type KundliTab =
  | 'basic'
  | 'charts'
  | 'planets'
  | 'kp'
  | 'ashtakvarga'
  | 'divisional'
  | 'dasha'
  | 'yogini'
  | 'transits'
  | 'shadbala'
  | 'yogas'
  | 'sade_sati'
  | 'varshaphal'
  | 'lal_kitab';

export const KundliPage: React.FC<{ navigate?: (path: string) => void }> = ({ navigate }) => {
  const { isAuthenticated, isProfileComplete, openAuthModal, settings, notify, language, t } = useApp();
  const isHi = language === 'hi';
  const kundliSeo = FREE_SERVICES_SEO.kundli;

  const [name, setName] = useState('Aarav Sharma');
  const [gender, setGender] = useState<'male' | 'female' | 'other' | 'unspecified'>('male');
  const [birthDate, setBirthDate] = useState('1995-08-15');
  const [birthTime, setBirthTime] = useState('08:30');
  const [timeUncertain, setTimeUncertain] = useState(false);
  const [place, setPlace] = useState<PlaceSelection>({
    placeName: 'Mohali (SAS Nagar), Punjab, India',
    city: 'Mohali (SAS Nagar)',
    state: 'Punjab',
    country: 'India',
    latitude: 30.7046,
    longitude: 76.7179,
    timezone: 'Asia/Kolkata',
  });
  const [ayanamsa, setAyanamsa] = useState<
    'lahiri' | 'raman' | 'krishnamurti' | 'fagan_bradley' | 'yukteshwar' | 'true_citra'
  >('lahiri');
  const [houseSystem, setHouseSystem] = useState<'whole_sign' | 'sripati' | 'placidus' | 'equal' | 'koch'>('whole_sign');
  const [nodeMode, setNodeMode] = useState<'mean' | 'true'>('mean');
  const [dashaConvention, setDashaConvention] = useState<'gregorian_365_2425' | 'julian_365_25' | 'savana_360'>(
    'gregorian_365_2425',
  );
  const currentYear = new Date().getFullYear();
  const [varshaphalYear, setVarshaphalYear] = useState<number>(currentYear);
  const [varshaphalLoading, setVarshaphalLoading] = useState(false);

  const [loading, setLoading] = useState(false);
  const [downloadingLang, setDownloadingLang] = useState<'en' | 'hi' | null>(null);
  const [savingReport, setSavingReport] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [report, setReport] = useState<KundliReportData | null>(null);

  const [activeTab, setActiveTab] = useState<KundliTab>('basic');
  const [chartStyle, setChartStyle] = useState<ChartStyle>('north');
  const [transitReference, setTransitReference] = useState<'lagna' | 'moon'>('lagna');
  const [selectedDivCode, setSelectedDivCode] = useState<DivisionalCode>('D9');
  const [expandedMaha, setExpandedMaha] = useState<string | null>(null);
  const [expandedAntar, setExpandedAntar] = useState<string | null>(null);
  const [expandedYoginiIdx, setExpandedYoginiIdx] = useState<number | null>(null);

  const runCalculation = async (overridePayload?: Record<string, unknown>) => {
    setLoading(true);
    setErrorMsg(null);
    const body = overridePayload ?? {
      name,
      gender,
      birthDate,
      birthTime,
      placeName: place.placeName,
      city: place.city,
      state: place.state,
      country: place.country,
      latitude: place.latitude,
      longitude: place.longitude,
      timezone: place.timezone,
      timeUncertain,
      coordinatesApproximate: place.coordinatesApproximate,
      ayanamsa,
      houseSystem,
      nodeMode,
      dashaConvention,
      varshaphalYear,
    };

    try {
      const res = await fetch('/api/astrology/kundli', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to compute Kundli.');
      }
      setReport(data.report);
      const curM = data.report?.dasha?.currentChain?.mahadasha ?? null;
      const curA = data.report?.dasha?.currentChain?.antardasha ?? null;
      setExpandedMaha(curM);
      setExpandedAntar(curA ? `${curM}-${curA}` : null);
      const curYogIdx = data.report?.yoginiDasha?.mahadashas?.findIndex((m: { isCurrent: boolean }) => m.isCurrent) ?? -1;
      setExpandedYoginiIdx(curYogIdx >= 0 ? curYogIdx : 0);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to calculate Kundli.');
    } finally {
      setLoading(false);
    }
  };

  const handleVarshaphalYearChange = async (newYear: number) => {
    setVarshaphalYear(newYear);
    if (!report) return;
    setVarshaphalLoading(true);
    try {
      const res = await fetch('/api/astrology/varshaphal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...report.input,
          varshaphalYear: newYear,
        }),
      });
      const data = await res.json();
      if (res.ok && data.varshaphal) {
        setReport((prev) => (prev ? { ...prev, varshaphal: data.varshaphal } : prev));
      }
    } catch {
      notify(isHi ? 'वर्षफल गणना असफल रही।' : 'Unable to compute Varshaphal for selected year.', 'error');
    } finally {
      setVarshaphalLoading(false);
    }
  };

  useEffect(() => {
    const quickRaw = sessionStorage.getItem('dashamarg_quick_kundli');
    if (quickRaw) {
      sessionStorage.removeItem('dashamarg_quick_kundli');
      try {
        const q = JSON.parse(quickRaw);
        setName(q.name || 'Devotee');
        setBirthDate(q.birthDate || '1995-08-15');
        setBirthTime(q.birthTime || '08:30');
        setPlace({
          placeName: q.placeName,
          city: q.city || '',
          state: q.state || '',
          country: q.country || '',
          latitude: Number(q.latitude),
          longitude: Number(q.longitude),
          timezone: q.timezone || 'Asia/Kolkata',
        });
        runCalculation({
          name: q.name || 'Devotee',
          gender: 'unspecified',
          birthDate: q.birthDate,
          birthTime: q.birthTime,
          placeName: q.placeName,
          latitude: Number(q.latitude),
          longitude: Number(q.longitude),
          timezone: q.timezone,
          ayanamsa: 'lahiri',
          houseSystem: 'whole_sign',
          nodeMode: 'mean',
          dashaConvention: 'gregorian_365_2425',
          varshaphalYear,
        });
        return;
      } catch {
        // Fallback to default
      }
    }
    runCalculation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDownloadPdf = async (targetLang: 'en' | 'hi' = language === 'hi' ? 'hi' : 'en') => {
    if (!isProfileComplete) {
      notify(
        targetLang === 'hi'
          ? 'हिन्दी कुंडली PDF डाउनलोड करने के लिए कृपया नाम, ईमेल व मोबाइल नंबर से पंजीकरण करें।'
          : 'Please register with your Name, Email & Mobile Number to download your Kundli PDF.',
        'info',
      );
      openAuthModal(isAuthenticated ? 'complete' : 'register');
      return;
    }
    if (!report) return;
    setDownloadingLang(targetLang);
    try {
      const res = await authFetch('/api/astrology/kundli/pdf', {
        method: 'POST',
        body: JSON.stringify({
          ...report.input,
          brandName: settings.brandName,
          language: targetLang,
        }),
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || 'PDF export failed.');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const langSuffix = targetLang === 'hi' ? 'Hindi' : 'English';
      a.download = `${report.input.name.replace(/[^a-zA-Z0-9_-]/g, '_')}_Kundli_${langSuffix}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      notify(
        targetLang === 'hi' ? 'हिन्दी जन्म कुंडली PDF डाउनलोड हो गई।' : 'English Kundli PDF downloaded.',
        'success',
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to download PDF.', 'error');
    } finally {
      setDownloadingLang(null);
    }
  };

  const handleSaveToAccount = async () => {
    if (!isProfileComplete) {
      notify(
        isHi
          ? 'जन्म प्रोफाइल सहेजने से पहले कृपया अपना पंजीकरण पूरा करें।'
          : 'Please complete your account registration before saving birth profiles.',
        'info',
      );
      openAuthModal(isAuthenticated ? 'complete' : 'register');
      return;
    }
    if (!report) return;
    setSavingReport(true);
    try {
      const apiRes = await authFetch('/api/account/birth-profiles', {
        method: 'POST',
        body: JSON.stringify(report.input),
      });
      if (!apiRes.ok) {
        const errD = await apiRes.json().catch(() => ({}));
        throw new Error(errD.error || 'Unable to save birth profile.');
      }

      notify(isHi ? 'जन्म प्रोफाइल व कुंडली खाते में सहेजी गई।' : 'Birth profile & Kundli report saved to your account.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save birth profile.', 'error');
    } finally {
      setSavingReport(false);
    }
  };

  const d1Placements: ChartPlacementInput[] =
    report?.planets.map((p) => ({
      planet: p.planet,
      signIndex: p.signIndex,
      isRetrograde: p.isRetrograde,
    })) ?? [];

  const bhavaChalitPlacements: ChartPlacementInput[] =
    report?.planets.map((p) => ({
      planet: p.planet,
      signIndex: (report.ascendant.signIndex + p.bhavaHouse - 1) % 12,
      isRetrograde: p.isRetrograde,
    })) ?? [];

  const transitPlacements: ChartPlacementInput[] =
    report?.transits.planets.map((tp) => ({
      planet: tp.planet,
      signIndex: tp.currentSignIndex,
      isRetrograde: tp.isRetrograde,
    })) ?? [];

  const getDivPlacements = (code: DivisionalCode): ChartPlacementInput[] => {
    if (!report) return [];
    const div = report.divisionalCharts[code];
    return (Object.keys(div.placements) as PlanetKey[]).map((pk) => {
      const natalP = report.planets.find((p) => p.planet === pk);
      return {
        planet: pk,
        signIndex: div.placements[pk].signIndex,
        isRetrograde: natalP?.isRetrograde,
      };
    });
  };

  const tabs: Array<{ id: KundliTab; label: string }> = [
    { id: 'basic', label: isHi ? 'बुनियादी विवरण' : 'Basic Details' },
    { id: 'charts', label: isHi ? 'कुंडली चार्ट (D1·D9·भाव)' : 'Charts (D1 · D9 · Bhava)' },
    { id: 'planets', label: isHi ? 'ग्रह स्थिति व अंश' : 'Planetary Positions' },
    { id: 'kp', label: isHi ? 'केपी (KP) प्रणाली' : 'KP System' },
    { id: 'ashtakvarga', label: isHi ? 'अष्टकवर्ग' : 'Ashtakvarga' },
    { id: 'divisional', label: isHi ? 'वर्ग कुंडली (D1–D60)' : 'Divisional (D1–D60)' },
    { id: 'dasha', label: isHi ? 'विंशोत्तरी दशा' : 'Vimshottari Dasha' },
    { id: 'yogini', label: isHi ? 'योगिनी दशा' : 'Yogini Dasha' },
    { id: 'transits', label: isHi ? 'गोचर (Transits)' : 'Transit Charts (Gochar)' },
    { id: 'shadbala', label: isHi ? 'षड्बल व भाव' : 'Shadbala & Houses' },
    { id: 'yogas', label: isHi ? 'योग व दोष' : 'Yogas & Doshas' },
    { id: 'sade_sati', label: isHi ? 'साढ़ेसाती व ढैया' : 'Sade Sati & Dhaiya' },
    { id: 'varshaphal', label: isHi ? 'वर्षफल (ताजिक)' : 'Varshaphal (Tajika)' },
    { id: 'lal_kitab', label: isHi ? 'लाल किताब व उपाय' : 'Lal Kitab & Remedies' },
  ];

  const moonPlanet = report?.planets.find((p) => p.planet === 'Moon');
  const sunPlanet = report?.planets.find((p) => p.planet === 'Sun');

  const renderChartStyleSwitcher = () => (
    <div className="flex gap-2">
      {(['north', 'south', 'east'] as ChartStyle[]).map((st) => (
        <button
          key={st}
          type="button"
          onClick={() => setChartStyle(st)}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
            chartStyle === st
              ? 'bg-[#D35400] text-white border-[#D35400]'
              : 'bg-white text-[#4B3F36] border-[#D4C3A8]'
          }`}
        >
          {st === 'north'
            ? isHi
              ? 'उत्तर भारतीय'
              : 'North Indian'
            : st === 'south'
              ? isHi
                ? 'दक्षिण भारतीय'
                : 'South Indian'
              : isHi
                ? 'पूर्व भारतीय'
                : 'East Indian'}
        </button>
      ))}
    </div>
  );

  const statusPill = (status: 'Past' | 'Present' | 'Future') => {
    if (status === 'Present') {
      return (
        <span className="px-2 py-0.5 text-[11px] font-semibold rounded bg-[#FDE8E4] text-[#641E16] border border-[#E5B8AF]">
          {isHi ? 'वर्तमान सक्रिय' : 'Present (Active)'}
        </span>
      );
    }
    if (status === 'Future') {
      return (
        <span className="px-2 py-0.5 text-[11px] font-semibold rounded bg-[#EBF5EB] text-[#1E5631] border border-[#B8DEC0]">
          {isHi ? 'भविष्य' : 'Future'}
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 text-[11px] font-semibold rounded bg-[#F5F1EB] text-[#6B5E54] border border-[#DFD5C5]">
        {isHi ? 'बीता हुआ (भूत)' : 'Past'}
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
            {t('kundliPageSubtitle')}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1">
            {t('kundliPageTitle')}
          </h1>
        </div>
        {report && (
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleSaveToAccount}
              disabled={savingReport}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2.5 text-sm font-semibold border border-[#D4C3A8] hover:border-[#D35400] bg-white text-[#641E16] rounded-lg"
            >
              <Save className="w-4 h-4" />
              <span>{savingReport ? (isHi ? 'सहेज रहे हैं...' : 'Saving...') : t('saveToAccount')}</span>
            </button>
            {/* Dual English and Hindi PDF Download options */}
            <div className="inline-flex items-stretch rounded-lg shadow-xs border border-[#D35400] overflow-hidden bg-white">
              <button
                type="button"
                onClick={() => handleDownloadPdf('en')}
                disabled={downloadingLang !== null}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 text-xs sm:text-sm font-semibold bg-[#D35400] hover:bg-[#641E16] text-white border-r border-[#E59866] transition-colors disabled:opacity-60 cursor-pointer"
                title="Download complete Janam Kundli PDF dossier in English"
              >
                <Download className="w-3.5 h-3.5" />
                <span>
                  {downloadingLang === 'en'
                    ? 'Generating EN...'
                    : isProfileComplete
                      ? 'PDF (English)'
                      : 'EN PDF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleDownloadPdf('hi')}
                disabled={downloadingLang !== null}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 text-xs sm:text-sm font-semibold bg-[#641E16] hover:bg-[#D35400] text-[#FFF9EF] transition-colors disabled:opacity-60 cursor-pointer"
                title="सम्पूर्ण जन्म कुंडली PDF हिन्दी में डाउनलोड करें"
              >
                <Download className="w-3.5 h-3.5 text-[#FAD7A0]" />
                <span>
                  {downloadingLang === 'hi'
                    ? 'हिन्दी PDF...'
                    : isProfileComplete
                      ? 'PDF (हिन्दी)'
                      : 'हिन्दी PDF'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Birth Details Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runCalculation();
        }}
        className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
              {t('fullName')}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
              {t('gender')}
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as typeof gender)}
              className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg bg-white"
            >
              <option value="male">{isHi ? 'पुरुष (Male)' : 'Male'}</option>
              <option value="female">{isHi ? 'महिला (Female)' : 'Female'}</option>
              <option value="other">{isHi ? 'अन्य (Other)' : 'Other'}</option>
              <option value="unspecified">{isHi ? 'न बताना चाहें' : 'Prefer not to say'}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
              {t('birthDate')}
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
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
              {isHi ? 'जन्म समय (24 घंटे)' : 'Birth Time (24h)'}
            </label>
            <input
              type="time"
              step="1"
              required
              value={birthTime}
              onChange={(e) => setBirthTime(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono tabular-nums"
            />
          </div>
        </div>

        <PlaceAutocomplete value={place} onChange={setPlace} label={t('birthPlace')} />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-[#F2E6D0]">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
              {t('ayanamsaLabel')}
            </label>
            <select
              value={ayanamsa}
              onChange={(e) => setAyanamsa(e.target.value as typeof ayanamsa)}
              className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg bg-white"
            >
              <option value="lahiri">{isHi ? 'लाहिरी (चित्रपक्ष)' : 'Lahiri (Chitrapaksha)'}</option>
              <option value="raman">{isHi ? 'बी.वी. रमन' : 'B.V. Raman'}</option>
              <option value="krishnamurti">{isHi ? 'केपी (कृष्णमूर्ति)' : 'KP (Krishnamurti)'}</option>
              <option value="true_citra">{isHi ? 'सत्य चित्रा' : 'True Citra'}</option>
              <option value="yukteshwar">{isHi ? 'श्री युक्तेश्वर' : 'Sri Yukteshwar'}</option>
              <option value="fagan_bradley">Fagan-Bradley</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
              {t('houseSystemLabel')}
            </label>
            <select
              value={houseSystem}
              onChange={(e) => setHouseSystem(e.target.value as typeof houseSystem)}
              className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg bg-white"
            >
              <option value="whole_sign">{isHi ? 'संपूर्ण राशि भाव (Whole Sign)' : 'Whole Sign (Rasi = Bhava)'}</option>
              <option value="sripati">{isHi ? 'श्रीपति पद्धति' : 'Sripati (Porphyry Bhava)'}</option>
              <option value="placidus">{isHi ? 'प्लेसीडस (KP)' : 'Placidus (KP)'}</option>
              <option value="equal">{isHi ? 'समान भाव' : 'Equal House'}</option>
              <option value="koch">Koch</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
              {isHi ? 'राहु/केतु गणना (Nodes)' : 'Lunar Nodes (Rahu/Ketu)'}
            </label>
            <select
              value={nodeMode}
              onChange={(e) => setNodeMode(e.target.value as typeof nodeMode)}
              className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg bg-white"
            >
              <option value="mean">{isHi ? 'मध्यम (Mean Node)' : 'Mean Node'}</option>
              <option value="true">{isHi ? 'स्पष्ट (True Node)' : 'True Node'}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
              {isHi ? 'दशा वर्ष मान' : 'Dasha Year Length'}
            </label>
            <select
              value={dashaConvention}
              onChange={(e) => setDashaConvention(e.target.value as typeof dashaConvention)}
              className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg bg-white"
            >
              <option value="gregorian_365_2425">{isHi ? 'सौर वर्ष (365.2425 दिन)' : 'Solar Year (365.2425 d)'}</option>
              <option value="julian_365_25">{isHi ? 'जूलियन वर्ष (365.25 दिन)' : 'Julian Year (365.25 d)'}</option>
              <option value="savana_360">{isHi ? 'सावन वर्ष (360 दिन)' : 'Savana Year (360 d)'}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 text-xs text-[#4B3F36]">
            <input
              type="checkbox"
              checked={timeUncertain}
              onChange={(e) => setTimeUncertain(e.target.checked)}
              className="rounded border-[#D4C3A8]"
            />
            <span>{isHi ? 'जन्म समय अनिश्चित या अनुमानित है' : 'Birth time is uncertain or approximate'}</span>
          </label>
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#641E16] hover:bg-[#D35400] text-white text-sm font-semibold rounded-lg transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? t('calculatingBtn') : t('calculateKundliBtn')}</span>
          </button>
        </div>
      </form>

      {errorMsg && <div className="p-4 bg-[#641E16] text-white rounded-xl text-sm">{errorMsg}</div>}

      {report && (
        <div className="space-y-6">
          {report.warnings.length > 0 && (
            <div className="bg-[#FFF4E5] border border-[#F5B041] rounded-xl p-4 space-y-1.5">
              {report.warnings.map((w, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-[#6E2C00]">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#D35400]" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}

          {/* Tab Navigation */}
          <div className="flex overflow-x-auto gap-2 border-b border-[#E8DAC3] pb-2.5">
            {tabs.map((tb) => (
              <button
                key={tb.id}
                type="button"
                onClick={() => setActiveTab(tb.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === tb.id
                    ? 'bg-[#641E16] text-white'
                    : 'bg-white text-[#4B3F36] border border-[#E5D5B8] hover:border-[#D35400]'
                }`}
              >
                {tb.label}
              </button>
            ))}
          </div>

          {/* TAB 1: BASIC DETAILS */}
          {activeTab === 'basic' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2E6D0] pb-3">
                    <h2 className="font-display text-2xl font-bold text-[#641E16]">
                      {report.input.name} — {isHi ? 'जन्म एवं खगोलीय विवरण' : 'Basic Birth & Astronomical Details'}
                    </h2>
                    <span className="text-xs font-mono text-[#6B5E54]">
                      Swiss Ephemeris v{report.ephemerisVersion}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                    <div className="min-w-0">
                      <div className="text-xs text-[#6B5E54]">{isHi ? 'जन्म तिथि व समय' : 'Birth Date & Local Time'}</div>
                      <div className="font-mono font-semibold text-[#29231F] break-words">
                        {report.input.birthDate} · {report.input.birthTime}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs text-[#6B5E54]">{isHi ? 'जन्म स्थान' : 'Birth Place'}</div>
                      <div className="font-semibold text-[#29231F] break-words">{report.input.placeName}</div>
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs text-[#6B5E54]">{isHi ? 'अक्षांश · देशांतर · समय क्षेत्र' : 'Coordinates · Timezone'}</div>
                      <div className="font-mono text-xs font-semibold text-[#29231F] break-words">
                        {report.input.latitude.toFixed(4)}°, {report.input.longitude.toFixed(4)}° ({report.timeInfo.utcOffsetLabel})
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#6B5E54]">{isHi ? 'जन्म लग्न (Ascendant)' : 'Lagna (Ascendant)'}</div>
                      <div className="font-semibold text-[#641E16]">
                        {trRashi(report.ascendant.signName, language, true)} ({report.ascendant.dmsFormatted}) ·{' '}
                        {isHi ? 'स्वामी' : 'Lord'} {trPlanet(report.ascendant.signLord, language)}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#6B5E54]">{isHi ? 'चंद्र राशि (Janma Rashi)' : 'Moon Sign (Chandra Rasi)'}</div>
                      <div className="font-semibold text-[#29231F]">
                        {moonPlanet ? trRashi(moonPlanet.signName, language, true) : ''} ({moonPlanet?.dmsFormatted})
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#6B5E54]">{isHi ? 'सूर्य राशि (Surya Rashi)' : 'Sun Sign (Surya Rasi)'}</div>
                      <div className="font-semibold text-[#29231F]">
                        {sunPlanet ? trRashi(sunPlanet.signName, language, true) : ''} ({sunPlanet?.dmsFormatted})
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#6B5E54]">{isHi ? 'जन्म नक्षत्र व चरण' : 'Janma Nakshatra'}</div>
                      <div className="font-semibold text-[#29231F]">
                        {trNakshatra(report.dasha.birthNakshatra, language)} ({isHi ? 'चरण' : 'Pada'} {moonPlanet?.pada})
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#6B5E54]">{isHi ? 'अयनांश' : 'Ayanamsa'}</div>
                      <div className="font-mono text-xs font-semibold text-[#29231F]">
                        {report.ayanamsa.label} ({report.ayanamsa.dmsFormatted})
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#6B5E54]">Julian Day (UT) · Delta-T</div>
                      <div className="font-mono tabular-nums text-xs text-[#29231F]">
                        {report.timeInfo.julianDayUt.toFixed(6)} · {report.timeInfo.deltaTSeconds.toFixed(2)}s
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#F2E6D0] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div className="p-4 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl space-y-1.5">
                      <div className="text-xs font-semibold uppercase text-[#D35400]">
                        {isHi ? 'वर्तमान विंशोत्तरी व योगिनी दशा' : 'Active Vimshottari & Yogini Dasha'}
                      </div>
                      {report.dasha.currentChain ? (
                        <div className="text-xs font-semibold text-[#641E16]">
                          {isHi ? 'विंशोत्तरी' : 'Vimshottari'}:{' '}
                          {trPlanet(report.dasha.currentChain.mahadasha, language)} →{' '}
                          {trPlanet(report.dasha.currentChain.antardasha, language)} →{' '}
                          {trPlanet(report.dasha.currentChain.pratyantardasha, language)} →{' '}
                          {trPlanet(report.dasha.currentChain.sookshma, language)}
                        </div>
                      ) : (
                        <div className="text-xs text-[#6B5E54]">Outside 120-year Vimshottari window</div>
                      )}
                      {report.yoginiDasha?.currentChain && (
                        <div className="text-xs font-semibold text-[#29231F]">
                          {isHi ? 'योगिनी' : 'Yogini'}: {report.yoginiDasha.currentChain.mahadasha} (
                          {trPlanet(report.yoginiDasha.currentChain.mahadashaLord, language)}) →{' '}
                          {report.yoginiDasha.currentChain.antardasha} (
                          {trPlanet(report.yoginiDasha.currentChain.antardashaLord, language)})
                        </div>
                      )}
                      <div className="text-xs text-[#6B5E54]">
                        {isHi ? 'दशा शेष' : 'Vimshottari Balance'}: {report.dasha.balanceFormatted}
                      </div>
                    </div>

                    <div className="p-4 bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl space-y-1.5">
                      <div className="text-xs font-semibold uppercase text-[#D35400]">
                        {isHi ? 'जैमिनी कारक एवं शनि साढ़ेसाती' : 'Jaimini Karakas & Saturn Gochar'}
                      </div>
                      <div className="text-xs text-[#29231F]">
                        {isHi ? 'आत्मकारक' : 'Atmakaraka'}: <strong>{trPlanet(report.jaimini.atmakaraka, language)}</strong> ·{' '}
                        {isHi ? 'अमात्यकारक' : 'Amatyakaraka'}: <strong>{trPlanet(report.jaimini.amatyakaraka, language)}</strong> ·{' '}
                        {isHi ? 'दारकारक' : 'Darakaraka'}: <strong>{trPlanet(report.jaimini.darakaraka, language)}</strong>
                      </div>
                      <div className="text-xs text-[#29231F]">
                        {isHi ? 'कारकांश' : 'Karakamsha'}: <strong>{trRashi(report.jaimini.karakamshaSign, language, true)}</strong> ·{' '}
                        {isHi ? 'इष्ट देवता राशि' : 'Ishta Devata Sign'}:{' '}
                        <strong>{trRashi(report.jaimini.ishtaDevataSign, language, true)}</strong>
                      </div>
                      <div className="text-xs text-[#6B5E54]">
                        {isHi ? report.sadeSatiReport.currentStatusLabelHi : report.transits.sadeSatiStatus}
                      </div>
                    </div>
                  </div>
                </div>

                <KundliChartSvg
                  title={isHi ? 'लग्न कुंडली (D1)' : 'Lagna Chart (D1)'}
                  styleType={chartStyle}
                  ascendantSignIndex={report.ascendant.signIndex}
                  placements={d1Placements}
                />
              </div>

              {/* Avakhada Chakra & Birth Panchang Side by Side */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-4">
                  <div className="border-b border-[#F2E6D0] pb-2">
                    <h3 className="font-display text-2xl font-bold text-[#641E16]">
                      {isHi ? 'अवकहड़ा चक्र (Avakhada Chakra)' : 'Avakhada Chakra'}
                    </h3>
                    <p className="text-xs text-[#6B5E54]">
                      {isHi
                        ? 'चंद्र राशि, जन्म नक्षत्र व चरण पर आधारित शास्त्रीय जन्म गुण।'
                        : 'Classical natal attributes derived from Moon Rashi, Janma Nakshatra & Pada.'}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                    {[
                      [isHi ? 'वर्ण (Varna)' : 'Varna', report.avakhada.varna],
                      [isHi ? 'वश्य (Vashya)' : 'Vashya', report.avakhada.vashya],
                      [isHi ? 'योनि (Yoni)' : 'Yoni', report.avakhada.yoni],
                      [isHi ? 'गण (Gana)' : 'Gana', report.avakhada.gana],
                      [isHi ? 'नाड़ी (Nadi)' : 'Nadi', report.avakhada.nadi],
                      [isHi ? 'तत्व (Tatva)' : 'Tatva (Element)', report.avakhada.tatva],
                      [isHi ? 'पाया (नक्षत्र)' : 'Paya (Nakshatra)', report.avakhada.paya],
                      [
                        isHi ? 'नामाक्षर (चरण)' : 'Name Alphabet (Pada)',
                        `${report.avakhada.nakshatraPadaSyllable} (${isHi ? 'चरण' : 'Pada'} ${report.avakhada.charan})`,
                      ],
                      [
                        isHi ? 'चंद्र राशि व स्वामी' : 'Moon Rashi & Lord',
                        `${trRashi(report.avakhada.rashi, language, true)} · ${trPlanet(report.avakhada.rashiLord, language)}`,
                      ],
                      [
                        isHi ? 'नक्षत्र व स्वामी' : 'Nakshatra & Lord',
                        `${trNakshatra(report.avakhada.nakshatra, language)} · ${trPlanet(report.avakhada.nakshatraLord, language)}`,
                      ],
                      [isHi ? 'नक्षत्र देवता' : 'Nakshatra Deity', report.avakhada.deity],
                      [
                        isHi ? 'लग्न नक्षत्र' : 'Lagna Nakshatra',
                        `${trNakshatra(report.ascendant.nakshatraName, language)} (${isHi ? 'च' : 'P'}${report.ascendant.pada})`,
                      ],
                    ].map(([label, val]) => (
                      <div key={label} className="p-3 bg-[#FFFDF9] border border-[#F0E3CC] rounded-xl min-w-0">
                        <div className="text-[11px] text-[#6B5E54]">{label}</div>
                        <div className="font-semibold text-[#641E16] mt-0.5 break-words">{val}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-4">
                  <div className="border-b border-[#F2E6D0] pb-2">
                    <h3 className="font-display text-2xl font-bold text-[#641E16]">
                      {isHi ? 'जन्म पंचांग (संवत व मुहूर्त)' : 'Birth Panchang (Ghatak & Samvat)'}
                    </h3>
                    <p className="text-xs text-[#6B5E54]">
                      {isHi
                        ? `${report.input.placeName} पर जन्म समय का सटीक पंचांग विवरण।`
                        : `Exact birth-time Panchanga elements computed at ${report.input.placeName}.`}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                    {[
                      [
                        isHi ? 'वार (दिन)' : 'Vara (Weekday)',
                        `${trPanchangTerm(report.birthPanchang.vara.name, 'vara', language)} (${trPlanet(report.birthPanchang.vara.lord, language)})`,
                      ],
                      [
                        isHi ? 'तिथि व पक्ष' : 'Tithi',
                        `${trPanchangTerm(report.birthPanchang.tithi.name, 'tithi', language)} (${trPanchangTerm(report.birthPanchang.tithi.paksha, 'paksha', language)})`,
                      ],
                      [isHi ? 'योग' : 'Yoga', trPanchangTerm(report.birthPanchang.yoga.name, 'yoga', language)],
                      [isHi ? 'करण' : 'Karana', trPanchangTerm(report.birthPanchang.karana.name, 'karana', language)],
                      [isHi ? 'सूर्योदय' : 'Sunrise (Suryodaya)', report.birthPanchang.sunrise || '—'],
                      [isHi ? 'सूर्यास्त' : 'Sunset (Suryasta)', report.birthPanchang.sunset || '—'],
                      [
                        isHi ? 'पूर्णिमांत मास' : 'Purnimanta Month',
                        trPanchangTerm(report.birthPanchang.lunarMonthPurnimanta, 'month', language),
                      ],
                      [
                        isHi ? 'अमांत मास' : 'Amanta Month',
                        trPanchangTerm(report.birthPanchang.lunarMonthAmanta, 'month', language),
                      ],
                      [isHi ? 'संवत्सर' : 'Samvatsara', report.birthPanchang.samvatsara],
                      [isHi ? 'विक्रम संवत' : 'Vikram Samvat', String(report.birthPanchang.vikramSamvat)],
                      [isHi ? 'शक संवत' : 'Shaka Samvat', String(report.birthPanchang.shakaSamvat)],
                      [isHi ? 'ऋतु' : 'Ritu (Season)', trPanchangTerm(report.birthPanchang.ritu, 'ritu', language)],
                    ].map(([label, val]) => (
                      <div key={label} className="p-3 bg-[#FFFDF9] border border-[#F0E3CC] rounded-xl min-w-0">
                        <div className="text-[11px] text-[#6B5E54]">{label}</div>
                        <div className="font-semibold text-[#641E16] mt-0.5 break-words">{val}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: BIRTH CHARTS */}
          {activeTab === 'charts' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#641E16]">
                    {isHi ? 'लग्न (D1), नवमांश (D9) एवं भाव चलित कुंडली' : 'Lagna (D1), Navamsa (D9) & Bhava Chalit (Sripati)'}
                  </h2>
                  <p className="text-xs text-[#6B5E54]">
                    {isHi
                      ? 'उत्तर, दक्षिण और पूर्व भारतीय शैली में चार्ट बदलें। भाव चलित श्रीपति मध्य पर आधारित है।'
                      : 'Switch between North, South, and East Indian chart layouts. Bhava Chalit reflects exact Sripati cusp placements.'}
                  </p>
                </div>
                {renderChartStyleSwitcher()}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <KundliChartSvg
                  title={isHi ? 'D1 — लग्न (राशि) कुंडली' : 'D1 — Rasi (Lagna) Chart'}
                  styleType={chartStyle}
                  ascendantSignIndex={report.ascendant.signIndex}
                  placements={d1Placements}
                />
                <KundliChartSvg
                  title={isHi ? 'भाव चलित (श्रीपति)' : 'Bhava Chalit (Sripati)'}
                  styleType={chartStyle}
                  ascendantSignIndex={report.ascendant.signIndex}
                  placements={bhavaChalitPlacements}
                />
                <KundliChartSvg
                  title={isHi ? 'D9 — नवमांश कुंडली' : 'D9 — Navamsa Chart'}
                  styleType={chartStyle}
                  ascendantSignIndex={report.divisionalCharts.D9.ascendantSignIndex}
                  placements={getDivPlacements('D9')}
                />
              </div>
            </div>
          )}

          {/* TAB 3: PLANETARY POSITIONS */}
          {activeTab === 'planets' && (
            <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 overflow-x-auto space-y-3">
              <h2 className="font-display text-2xl font-bold text-[#641E16]">
                {isHi ? 'निरयण ग्रह अंश, नक्षत्र व अवस्था (Dignity)' : 'Sidereal Planetary Degrees & Dignities'}
              </h2>
              <table className="w-full min-w-[680px] text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#E8DAC3] text-left text-[#6B5E54]">
                    <th className="py-2.5 pr-3">{isHi ? 'ग्रह' : 'Planet'}</th>
                    <th className="py-2.5 pr-3">{isHi ? 'राशि (स्वामी)' : 'Sign (Rashi)'}</th>
                    <th className="py-2.5 pr-3">{isHi ? 'अंश (Degree)' : 'Degree'}</th>
                    <th className="py-2.5 pr-3">{isHi ? 'नक्षत्र / चरण' : 'Nakshatra / Pada'}</th>
                    <th className="py-2.5 pr-3">{isHi ? 'भाव / चलित' : 'House / Bhava'}</th>
                    <th className="py-2.5 pr-3">{isHi ? 'बल / अवस्था' : 'Dignity'}</th>
                    <th className="py-2.5 pr-3">{isHi ? 'गति व अस्त' : 'Status'}</th>
                    <th className="py-2.5">{isHi ? 'दृष्टि भाव' : 'Aspects Houses'}</th>
                  </tr>
                </thead>
                <tbody>
                  {report.planets.map((p) => (
                    <tr key={p.planet} className="border-b border-[#F5EBDC] last:border-none">
                      <td className="py-2.5 pr-3 font-semibold text-[#641E16]">{trPlanet(p.planet, language)}</td>
                      <td className="py-2.5 pr-3">
                        {trRashi(p.signName, language, true)} ({trPlanet(p.signLord, language)})
                      </td>
                      <td className="py-2.5 pr-3 font-mono tabular-nums">{p.dmsFormatted}</td>
                      <td className="py-2.5 pr-3">
                        {trNakshatra(p.nakshatraName, language)} · {isHi ? 'च' : 'P'}
                        {p.pada}
                      </td>
                      <td className="py-2.5 pr-3 font-mono tabular-nums">
                        {isHi ? `भाव ${p.house} (च. ${p.bhavaHouse})` : `H${p.house} (Bhava ${p.bhavaHouse})`}
                      </td>
                      <td className="py-2.5 pr-3">{trDignity(p.dignity, language)}</td>
                      <td className="py-2.5 pr-3 text-[#6B5E54]">
                        {[
                          p.isRetrograde ? (isHi ? 'वक्री' : 'Retrograde') : isHi ? 'मार्गी' : 'Direct',
                          p.isCombust ? (isHi ? 'अस्त' : 'Combust') : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </td>
                      <td className="py-2.5 font-mono text-xs text-[#6B5E54]">{p.aspectsHouses.join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 4: KP SYSTEM */}
          {activeTab === 'kp' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2E6D0] pb-3">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#641E16]">
                      {isHi ? 'कृष्णमूर्ति पद्धति (KP System)' : 'Krishnamurti Paddhati (KP) System'}
                    </h2>
                    <p className="text-xs text-[#6B5E54]">
                      {report.kp.houseSystemLabel} · KP {isHi ? 'अयनांश' : 'New Ayanamsa'}:{' '}
                      <strong className="font-mono">{report.kp.ayanamsaDms}</strong>
                    </p>
                  </div>
                </div>

                {/* Ruling Planets */}
                <div className="bg-[#FFFDF9] border border-[#E5D5B8] rounded-xl p-4 space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#D35400]">
                    {isHi ? 'KP रूलिंग प्लैनेट्स (शासक ग्रह)' : 'KP Ruling Planets (At Chart Calculation Time)'}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-xs">
                    {[
                      [isHi ? 'लग्न राशि स्वामी' : 'Lagna Sign Lord', trPlanet(report.kp.rulingPlanets.lagnaSignLord, language)],
                      [isHi ? 'लग्न नक्षत्र स्वामी' : 'Lagna Star Lord', trPlanet(report.kp.rulingPlanets.lagnaStarLord, language)],
                      [isHi ? 'लग्न उप-स्वामी' : 'Lagna Sub Lord', trPlanet(report.kp.rulingPlanets.lagnaSubLord, language)],
                      [isHi ? 'चंद्र राशि स्वामी' : 'Moon Sign Lord', trPlanet(report.kp.rulingPlanets.moonSignLord, language)],
                      [isHi ? 'चंद्र नक्षत्र स्वामी' : 'Moon Star Lord', trPlanet(report.kp.rulingPlanets.moonStarLord, language)],
                      [isHi ? 'चंद्र उप-स्वामी' : 'Moon Sub Lord', trPlanet(report.kp.rulingPlanets.moonSubLord, language)],
                      [isHi ? 'दिन स्वामी (वार)' : 'Day Lord (Vara)', trPlanet(report.kp.rulingPlanets.dayLord, language)],
                    ].map(([k, v]) => (
                      <div key={k} className="p-2.5 bg-white border border-[#F0E3CC] rounded-lg">
                        <div className="text-[11px] text-[#6B5E54]">{k}</div>
                        <div className="font-semibold text-[#641E16]">{v}</div>
                      </div>
                    ))}
                  </div>
                  <div className="text-xs text-[#29231F] pt-1">
                    {isHi ? 'संयुक्त रूलिंग ग्रह' : 'Combined Ruling Planets'}:{' '}
                    <strong>{report.kp.rulingPlanets.combined.map((p) => trPlanet(p, language)).join(', ')}</strong>
                  </div>
                </div>

                {/* KP Planetary Sub-Lord Table */}
                <div className="space-y-2 overflow-x-auto">
                  <h3 className="font-display text-xl font-bold text-[#641E16]">
                    {isHi ? 'KP ग्रह एवं सब-लॉर्ड (Sub Lord) तालिका' : 'KP Planets & Sub-Lord Chain'}
                  </h3>
                  <table className="w-full min-w-[740px] text-xs">
                    <thead>
                      <tr className="border-b border-[#E8DAC3] text-left text-[#6B5E54]">
                        <th className="py-2 pr-3">{isHi ? 'ग्रह' : 'Planet'}</th>
                        <th className="py-2 pr-3">{isHi ? 'राशि' : 'Sign'}</th>
                        <th className="py-2 pr-3">{isHi ? 'KP अंश' : 'KP Degree'}</th>
                        <th className="py-2 pr-3">{isHi ? 'नक्षत्र' : 'Nakshatra'}</th>
                        <th className="py-2 pr-3">{isHi ? 'राशि स्वामी' : 'Sign Lord'}</th>
                        <th className="py-2 pr-3">{isHi ? 'नक्षत्र स्वामी' : 'Star Lord (NL)'}</th>
                        <th className="py-2 pr-3">{isHi ? 'उप-स्वामी (SL)' : 'Sub Lord (SL)'}</th>
                        <th className="py-2 pr-3">SSL</th>
                        <th className="py-2 pr-3">{isHi ? 'KP भाव' : 'KP Bhava'}</th>
                        <th className="py-2">{isHi ? 'कारक भाव' : 'Signifies Houses'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.kp.planets.map((kpP) => (
                        <tr key={kpP.planet} className="border-b border-[#F5EBDC] last:border-none">
                          <td className="py-2 pr-3 font-semibold text-[#641E16]">
                            {trPlanet(kpP.planet, language)} {kpP.isRetrograde ? (isHi ? '(व)' : '(R)') : ''}
                          </td>
                          <td className="py-2 pr-3">{trRashi(kpP.signName, language, true)}</td>
                          <td className="py-2 pr-3 font-mono tabular-nums">{kpP.dmsFormatted}</td>
                          <td className="py-2 pr-3">
                            {trNakshatra(kpP.nakshatraName, language)} · P{kpP.pada}
                          </td>
                          <td className="py-2 pr-3">{trPlanet(kpP.signLord, language)}</td>
                          <td className="py-2 pr-3 font-semibold">{trPlanet(kpP.starLord, language)}</td>
                          <td className="py-2 pr-3 font-semibold text-[#D35400]">{trPlanet(kpP.subLord, language)}</td>
                          <td className="py-2 pr-3 text-[#6B5E54]">{trPlanet(kpP.subSubLord, language)}</td>
                          <td className="py-2 pr-3 font-mono">H{kpP.houseOccupied}</td>
                          <td className="py-2 font-mono text-[#29231F]">
                            {kpP.signifiesHouses.length ? kpP.signifiesHouses.join(', ') : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 overflow-x-auto space-y-3">
                  <h3 className="font-display text-xl font-bold text-[#641E16]">
                    {isHi ? 'KP 12 भाव मध्य (Placidus Cusps)' : 'KP 12 Placidus House Cusps'}
                  </h3>
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-[#E8DAC3] text-left text-[#6B5E54]">
                        <th className="py-2 pr-2">{isHi ? 'भाव' : 'Cusp'}</th>
                        <th className="py-2 pr-2">{isHi ? 'राशि' : 'Sign'}</th>
                        <th className="py-2 pr-2">{isHi ? 'अंश' : 'Degree'}</th>
                        <th className="py-2 pr-2">RL</th>
                        <th className="py-2 pr-2">NL</th>
                        <th className="py-2 pr-2">SL</th>
                        <th className="py-2">SSL</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.kp.cusps.map((c) => (
                        <tr key={c.houseNumber} className="border-b border-[#F5EBDC] last:border-none">
                          <td className="py-2 pr-2 font-semibold text-[#641E16]">
                            {isHi ? `भाव ${c.houseNumber}` : `Bhava ${c.houseNumber}`}
                          </td>
                          <td className="py-2 pr-2">{trRashi(c.signName, language, true)}</td>
                          <td className="py-2 pr-2 font-mono tabular-nums">{c.dmsFormatted}</td>
                          <td className="py-2 pr-2">{trPlanet(c.signLord, language)}</td>
                          <td className="py-2 pr-2">{trPlanet(c.starLord, language)}</td>
                          <td className="py-2 pr-2 font-semibold text-[#D35400]">{trPlanet(c.subLord, language)}</td>
                          <td className="py-2 text-[#6B5E54]">{trPlanet(c.subSubLord, language)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 overflow-x-auto space-y-3">
                  <h3 className="font-display text-xl font-bold text-[#641E16]">
                    {isHi ? 'KP 4-चरणीय भाव सिग्निफिकेटर' : 'KP 4-Step House Significators'}
                  </h3>
                  <p className="text-[11px] text-[#6B5E54]">
                    A: Star of Occupants · B: Occupants · C: Star of House Lord · D: House Lord
                  </p>
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-[#E8DAC3] text-left text-[#6B5E54]">
                        <th className="py-2 pr-2">{isHi ? 'भाव' : 'House'}</th>
                        <th className="py-2 pr-2">Level A</th>
                        <th className="py-2 pr-2">Level B</th>
                        <th className="py-2 pr-2">Level C</th>
                        <th className="py-2 pr-2">Level D</th>
                        <th className="py-2">{isHi ? 'संयुक्त' : 'Combined'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.kp.houseSignificators.map((hs) => (
                        <tr key={hs.houseNumber} className="border-b border-[#F5EBDC] last:border-none">
                          <td className="py-2 pr-2 font-semibold text-[#641E16]">H{hs.houseNumber}</td>
                          <td className="py-2 pr-2">{hs.levelA.map((p) => trPlanet(p, language)).join(', ') || '—'}</td>
                          <td className="py-2 pr-2">{hs.levelB.map((p) => trPlanet(p, language)).join(', ') || '—'}</td>
                          <td className="py-2 pr-2">{hs.levelC.map((p) => trPlanet(p, language)).join(', ') || '—'}</td>
                          <td className="py-2 pr-2">{hs.levelD.map((p) => trPlanet(p, language)).join(', ')}</td>
                          <td className="py-2 font-semibold text-[#D35400]">
                            {hs.allSignificators.map((p) => trPlanet(p, language)).join(', ')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: ASHTAKVARGA */}
          {activeTab === 'ashtakvarga' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-[#E5D5B8] rounded-xl p-4">
                  <div className="text-xs text-[#6B5E54]">
                    {isHi ? 'कुल सर्वाष्टकवर्ग बिंदु' : 'Total Sarvashtakvarga Bindus'}
                  </div>
                  <div className="font-display text-2xl font-bold text-[#641E16] mt-0.5">
                    {report.ashtakvarga.sarvashtakvargaTotal} {isHi ? 'बिंदु' : 'Bindus'}
                  </div>
                </div>
                <div className="bg-white border border-[#E5D5B8] rounded-xl p-4">
                  <div className="text-xs text-[#6B5E54]">{isHi ? 'सर्वाधिक बली भाव (Max SAV)' : 'Strongest House (Max SAV)'}</div>
                  <div className="font-display text-2xl font-bold text-[#1E6B3A] mt-0.5">
                    {isHi ? 'भाव' : 'House'} {report.ashtakvarga.strongestHouse} (
                    {report.ashtakvarga.byHouse[report.ashtakvarga.strongestHouse - 1]?.savBindus}{' '}
                    {isHi ? 'बिंदु' : 'Bindus'})
                  </div>
                </div>
                <div className="bg-white border border-[#E5D5B8] rounded-xl p-4">
                  <div className="text-xs text-[#6B5E54]">{isHi ? 'न्यूनतम बिंदु भाव (Min SAV)' : 'Lowest House (Min SAV)'}</div>
                  <div className="font-display text-2xl font-bold text-[#D35400] mt-0.5">
                    {isHi ? 'भाव' : 'House'} {report.ashtakvarga.weakestHouse} (
                    {report.ashtakvarga.byHouse[report.ashtakvarga.weakestHouse - 1]?.savBindus} {isHi ? 'बिंदु' : 'Bindus'})
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 overflow-x-auto space-y-3">
                <h2 className="font-display text-2xl font-bold text-[#641E16]">
                  {isHi ? 'भिन्नाष्टकवर्ग (BAV) एवं सर्वाष्टकवर्ग (SAV)' : 'Bhinna Ashtakvarga (BAV) & Sarvashtakvarga (SAV)'}
                </h2>
                <p className="text-xs text-[#6B5E54]">
                  {isHi
                    ? 'प्रत्येक राशि (1–12) में पाराशरी शुभ बिंदु। BAV में 4+ व SAV में 28+ बिंदु उत्तम बल दर्शाते हैं।'
                    : 'Parashari benefic bindus per Rashi (1–12). Values of 4+ in BAV and 28+ in SAV indicate strong planetary/house support.'}
                </p>
                <table className="w-full min-w-[640px] text-xs text-center">
                  <thead>
                    <tr className="border-b border-[#E8DAC3] text-[#6B5E54]">
                      <th className="py-2 pr-3 text-left">{isHi ? 'ग्रह' : 'Planet'}</th>
                      {RASHIS.map((r) => (
                        <th key={r.index} className="py-2 px-1.5">
                          <div>{isHi ? trRashi(r.name, language, true) : r.name.slice(0, 3)}</div>
                          <div className="text-[10px] font-normal">({r.index + 1})</div>
                        </th>
                      ))}
                      <th className="py-2 pl-3 text-right">{isHi ? 'योग' : 'Total'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.ashtakvarga.bhinnaAshtakvarga.map((row) => (
                      <tr key={row.planet} className="border-b border-[#F5EBDC]">
                        <td className="py-2 pr-3 text-left font-semibold text-[#641E16]">
                          {trPlanet(row.planet, language)}
                        </td>
                        {row.bindusBySign.map((b, idx) => (
                          <td
                            key={idx}
                            className={`py-2 px-1.5 font-mono tabular-nums ${
                              b >= 5 ? 'font-bold text-[#1E6B3A]' : b <= 2 ? 'text-[#D35400]' : 'text-[#29231F]'
                            }`}
                          >
                            {b}
                          </td>
                        ))}
                        <td className="py-2 pl-3 text-right font-mono font-bold text-[#641E16]">{row.totalBindus}</td>
                      </tr>
                    ))}
                    <tr className="bg-[#FFF4E5] font-bold text-[#641E16]">
                      <td className="py-2.5 pr-3 text-left">
                        {isHi ? 'सर्वाष्टकवर्ग (SAV)' : 'Sarvashtakvarga (SAV)'}
                      </td>
                      {report.ashtakvarga.sarvashtakvargaBySign.map((sum, idx) => (
                        <td key={idx} className="py-2.5 px-1.5 font-mono tabular-nums">
                          {sum}
                        </td>
                      ))}
                      <td className="py-2.5 pl-3 text-right font-mono">{report.ashtakvarga.sarvashtakvargaTotal}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
                <h3 className="font-display text-xl font-bold text-[#641E16]">
                  {isHi ? 'लग्न से भाव-अनुसार सर्वाष्टकवर्ग बल' : 'House-Wise Sarvashtakvarga Strength (From Lagna)'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {report.ashtakvarga.byHouse.map((h) => {
                    const pct = Math.min(100, Math.round((h.savBindus / 44) * 100));
                    return (
                      <div key={h.houseNumber} className="p-3 bg-[#FFFDF9] border border-[#F0E3CC] rounded-xl space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#641E16]">
                            {isHi ? 'भाव' : 'House'} {h.houseNumber} ({trRashi(h.signName, language, true)})
                          </span>
                          <span className="font-mono font-bold text-[#29231F]">
                            {h.savBindus} {isHi ? 'बिंदु' : 'Bindus'}
                          </span>
                        </div>
                        <div className="h-2 bg-[#F2E6D0] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              h.savBindus >= 28 ? 'bg-[#1E6B3A]' : h.savBindus >= 25 ? 'bg-[#D4AF37]' : 'bg-[#D35400]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="text-[11px] text-[#6B5E54]">{h.strengthLabel}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: DIVISIONAL CHARTS */}
          {activeTab === 'divisional' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <h2 className="font-display text-2xl font-bold text-[#641E16]">
                  {isHi ? 'षोडशवर्ग एवं D1–D60 वर्ग कुंडली' : 'Shodashvarga & D1–D60 Divisional Charts'}
                </h2>
                {renderChartStyleSwitcher()}
              </div>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(report.divisionalCharts) as DivisionalCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSelectedDivCode(code)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                      selectedDivCode === code
                        ? 'bg-[#D35400] text-white border-[#D35400]'
                        : 'bg-white text-[#4B3F36] border-[#D4C3A8]'
                    }`}
                  >
                    {code} · {report.divisionalCharts[code].meta.name}
                  </button>
                ))}
              </div>
              {(() => {
                const div = report.divisionalCharts[selectedDivCode];
                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    <KundliChartSvg
                      title={`${div.meta.code} — ${div.meta.name}`}
                      styleType={chartStyle}
                      ascendantSignIndex={div.ascendantSignIndex}
                      placements={getDivPlacements(selectedDivCode)}
                    />
                    <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-4">
                      <div>
                        <div className="text-xs font-semibold uppercase text-[#D35400]">{div.meta.sanskrit}</div>
                        <h3 className="font-display text-2xl font-bold text-[#641E16]">{div.meta.name}</h3>
                        <p className="text-sm text-[#4B3F36] mt-1">{div.meta.purpose}</p>
                        <p className="text-xs text-[#6B5E54] mt-1">{div.meta.traditionNote}</p>
                      </div>
                      <div className="text-xs font-semibold text-[#641E16]">
                        {isHi ? 'वर्ग लग्न' : 'Divisional Ascendant'}: {trRashi(div.ascendantSignName, language)}
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[320px] text-xs">
                          <thead>
                            <tr className="border-b border-[#E8DAC3] text-left text-[#6B5E54]">
                              <th className="py-1.5 pr-3">{isHi ? 'ग्रह' : 'Planet'}</th>
                              <th className="py-1.5 pr-3">{isHi ? 'वर्ग राशि' : 'Divisional Sign'}</th>
                              <th className="py-1.5">{isHi ? 'वर्ग लग्न से भाव' : 'House from Div Lagna'}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(Object.keys(div.placements) as PlanetKey[]).map((pk) => (
                              <tr key={pk} className="border-b border-[#F5EBDC] last:border-none">
                                <td className="py-1.5 pr-3 font-semibold text-[#641E16]">{trPlanet(pk, language)}</td>
                                <td className="py-1.5 pr-3">{trRashi(div.placements[pk].signName, language, true)}</td>
                                <td className="py-1.5 font-mono">
                                  {isHi ? 'भाव' : 'House'} {div.placements[pk].houseFromDivLagna}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB 7: VIMSHOTTARI MAHADASHA */}
          {activeTab === 'dasha' && (
            <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F2E6D0] pb-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#641E16]">
                    {isHi ? 'विंशोत्तरी महादशा फल (120 वर्षीय चक्र)' : 'Vimshottari Mahadasha Periods (120-Year Cycle)'}
                  </h2>
                  <p className="text-xs text-[#6B5E54]">
                    {isHi ? 'गणना मान' : 'Convention'}: <strong>{report.dasha.conventionLabel}</strong> ·{' '}
                    {isHi ? 'जन्म नक्षत्र' : 'Birth Nakshatra'}:{' '}
                    <strong>{trNakshatra(report.dasha.birthNakshatra, language)}</strong> (
                    {trPlanet(report.dasha.nakshatraLord, language)}) · {isHi ? 'दशा शेष' : 'Balance'}:{' '}
                    <strong>{report.dasha.balanceFormatted}</strong>
                  </p>
                </div>
                {report.dasha.currentChain && (
                  <div className="px-3.5 py-2 bg-[#FFF4E5] border border-[#F5B041] rounded-lg text-xs font-semibold text-[#641E16]">
                    {isHi ? 'वर्तमान' : 'Active'}: {trPlanet(report.dasha.currentChain.mahadasha, language)} /{' '}
                    {trPlanet(report.dasha.currentChain.antardasha, language)} /{' '}
                    {trPlanet(report.dasha.currentChain.pratyantardasha, language)} /{' '}
                    {trPlanet(report.dasha.currentChain.sookshma, language)}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                {report.dasha.mahadashas.map((maha) => {
                  const isMOpen = expandedMaha === maha.planet;
                  return (
                    <div key={maha.planet} className="border border-[#E8DAC3] rounded-xl overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setExpandedMaha(isMOpen ? null : maha.planet)}
                        className={`w-full px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-left text-sm font-semibold ${
                          maha.isCurrent ? 'bg-[#FFF4E5] text-[#641E16]' : 'bg-[#FFFDF9] text-[#29231F]'
                        }`}
                      >
                        <span>
                          {trPlanet(maha.planet, language)} {isHi ? 'महादशा' : 'Mahadasha'}{' '}
                          {maha.isCurrent ? (isHi ? '(वर्तमान)' : '(Current)') : ''}
                        </span>
                        <span className="font-mono text-xs text-[#6B5E54]">
                          {maha.startIso} → {maha.endIso}
                        </span>
                      </button>
                      {isMOpen && maha.children && (
                        <div className="p-3 bg-white space-y-1.5 border-t border-[#E8DAC3]">
                          {maha.children.map((antar) => {
                            const key = `${maha.planet}-${antar.planet}`;
                            const isAOpen = expandedAntar === key;
                            return (
                              <div key={key} className="border border-[#F2E6D0] rounded-lg">
                                <button
                                  type="button"
                                  onClick={() => setExpandedAntar(isAOpen ? null : key)}
                                  className={`w-full px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-left text-xs font-semibold ${
                                    antar.isCurrent ? 'bg-[#FFF9EF] text-[#D35400]' : 'text-[#4B3F36]'
                                  }`}
                                >
                                  <span>
                                    {trPlanet(maha.planet, language)} / {trPlanet(antar.planet, language)}{' '}
                                    {isHi ? 'अंतर्दशा' : 'Antardasha'}{' '}
                                    {antar.isCurrent ? (isHi ? '(वर्तमान)' : '(Current)') : ''}
                                  </span>
                                  <span className="font-mono">
                                    {antar.startIso} → {antar.endIso}
                                  </span>
                                </button>
                                {isAOpen && antar.children && (
                                  <div className="px-3 pb-2 pt-1 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                                    {antar.children.map((prat) => (
                                      <div
                                        key={`${key}-${prat.planet}`}
                                        className={`p-2 rounded border ${
                                          prat.isCurrent ? 'border-[#D35400] bg-[#FFF4E5]' : 'border-[#F2E6D0]'
                                        }`}
                                      >
                                        <div className="font-semibold text-[#641E16]">
                                          {trPlanet(prat.planet, language)} {isHi ? 'प्रत्यंतर्दशा' : 'Pratyantardasha'}
                                        </div>
                                        <div className="font-mono text-[#6B5E54]">
                                          {prat.startIso} → {prat.endIso}
                                        </div>
                                        {prat.isCurrent && prat.children && (
                                          <div className="mt-1 pt-1 border-t border-[#E5D5B8] space-y-0.5">
                                            {prat.children.map((sook) => (
                                              <div
                                                key={sook.planet}
                                                className={sook.isCurrent ? 'font-bold text-[#D35400]' : 'text-[#6B5E54]'}
                                              >
                                                {trPlanet(sook.planet, language)}: {sook.startIso} → {sook.endIso}
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 8: YOGINI DASHA */}
          {activeTab === 'yogini' && (
            <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F2E6D0] pb-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#641E16]">
                    {isHi ? 'योगिनी दशा (36 वर्षीय चक्र · 108 वर्ष)' : 'Yogini Dasha Periods (36-Year Cycle · 108 Years)'}
                  </h2>
                  <p className="text-xs text-[#6B5E54]">
                    {isHi ? 'प्रारंभिक योगिनी' : 'Starting Yogini'}: <strong>{report.yoginiDasha.startingYogini}</strong> (
                    {trNakshatra(report.yoginiDasha.birthNakshatra, language)}) · {isHi ? 'शेष' : 'Balance at Birth'}:{' '}
                    <strong>{report.yoginiDasha.balanceFormatted}</strong>
                  </p>
                </div>
                {report.yoginiDasha.currentChain && (
                  <div className="px-3.5 py-2 bg-[#FFF4E5] border border-[#F5B041] rounded-lg text-xs font-semibold text-[#641E16]">
                    {isHi ? 'वर्तमान' : 'Active'}: {report.yoginiDasha.currentChain.mahadasha} (
                    {trPlanet(report.yoginiDasha.currentChain.mahadashaLord, language)}) →{' '}
                    {report.yoginiDasha.currentChain.antardasha} (
                    {trPlanet(report.yoginiDasha.currentChain.antardashaLord, language)})
                  </div>
                )}
              </div>

              <div className="space-y-2">
                {report.yoginiDasha.mahadashas.map((ym, idx) => {
                  const isOpen = expandedYoginiIdx === idx;
                  return (
                    <div key={`${ym.yogini}-${idx}`} className="border border-[#E8DAC3] rounded-xl overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setExpandedYoginiIdx(isOpen ? null : idx)}
                        className={`w-full px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm font-semibold ${
                          ym.isCurrent ? 'bg-[#FFF4E5] text-[#641E16]' : 'bg-[#FFFDF9] text-[#29231F]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span>
                            {ym.yogini} ({trPlanet(ym.lord, language)} · {ym.years}
                            {isHi ? ' वर्ष' : 'y'}) {ym.isCurrent ? (isHi ? '(वर्तमान)' : '(Current)') : ''}
                          </span>
                          <span className="text-xs font-normal text-[#6B5E54]">— {ym.nature}</span>
                        </div>
                        <span className="font-mono text-xs text-[#6B5E54]">
                          {ym.startIso} → {ym.endIso}
                        </span>
                      </button>
                      {isOpen && ym.children && (
                        <div className="p-3 bg-white border-t border-[#E8DAC3] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                          {ym.children.map((ya) => (
                            <div
                              key={`${ym.yogini}-${idx}-${ya.yogini}`}
                              className={`p-2.5 rounded-lg border ${
                                ya.isCurrent ? 'border-[#D35400] bg-[#FFF4E5]' : 'border-[#F2E6D0] bg-[#FFFDF9]'
                              }`}
                            >
                              <div className="font-semibold text-[#641E16]">
                                {ya.yogini} ({trPlanet(ya.lord, language)}) {ya.isCurrent ? (isHi ? '· सक्रिय' : '· Active') : ''}
                              </div>
                              <div className="font-mono text-[11px] text-[#6B5E54] mt-0.5">
                                {ya.startIso} → {ya.endIso}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 9: TRANSIT CHARTS */}
          {activeTab === 'transits' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#641E16]">
                    {isHi ? 'वर्तमान ग्रह गोचर (Gochar) बनाम जन्म कुंडली' : 'Live Gochar (Transit) Charts vs Natal Chart'}
                  </h2>
                  <p className="text-xs text-[#6B5E54]">
                    {isHi
                      ? `${report.sadeSatiReport.currentStatusLabelHi} · ${report.sadeSatiReport.currentDhaiyaLabelHi}`
                      : `${report.transits.sadeSatiStatus} · ${report.transits.dhaiyaStatus}`}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  <div className="flex gap-1.5 mr-2">
                    <button
                      type="button"
                      onClick={() => setTransitReference('lagna')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                        transitReference === 'lagna'
                          ? 'bg-[#641E16] text-white border-[#641E16]'
                          : 'bg-white text-[#4B3F36] border-[#D4C3A8]'
                      }`}
                    >
                      {isHi ? 'जन्म लग्न से' : 'From Natal Lagna'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTransitReference('moon')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                        transitReference === 'moon'
                          ? 'bg-[#641E16] text-white border-[#641E16]'
                          : 'bg-white text-[#4B3F36] border-[#D4C3A8]'
                      }`}
                    >
                      {isHi ? 'चंद्र लग्न से' : 'From Chandra (Moon)'}
                    </button>
                  </div>
                  {renderChartStyleSwitcher()}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <KundliChartSvg
                  title={
                    transitReference === 'lagna'
                      ? `${isHi ? 'गोचर कुंडली (लग्न:' : 'Gochar Transit Chart (Lagna:'} ${trRashi(report.ascendant.signName, language, true)})`
                      : `${isHi ? 'गोचर कुंडली (चंद्र:' : 'Gochar Transit Chart (Chandra Lagna:'} ${moonPlanet ? trRashi(moonPlanet.signName, language, true) : ''})`
                  }
                  styleType={chartStyle}
                  ascendantSignIndex={
                    transitReference === 'lagna'
                      ? report.ascendant.signIndex
                      : (moonPlanet?.signIndex ?? report.ascendant.signIndex)
                  }
                  placements={transitPlacements}
                />

                <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 overflow-x-auto space-y-3">
                  <h3 className="font-display text-xl font-bold text-[#641E16]">
                    {isHi ? 'वर्तमान नवग्रह गोचर तालिका' : 'Current Planetary Transits'}
                  </h3>
                  <table className="w-full min-w-[540px] text-xs">
                    <thead>
                      <tr className="border-b border-[#E8DAC3] text-left text-[#6B5E54]">
                        <th className="py-2 pr-2">{isHi ? 'ग्रह' : 'Planet'}</th>
                        <th className="py-2 pr-2">{isHi ? 'गोचर राशि' : 'Transit Sign'}</th>
                        <th className="py-2 pr-2">{isHi ? 'नक्षत्र' : 'Nakshatra'}</th>
                        <th className="py-2 pr-2">{isHi ? 'लग्न से' : 'From Lagna'}</th>
                        <th className="py-2 pr-2">{isHi ? 'चंद्र से' : 'From Moon'}</th>
                        <th className="py-2">{isHi ? 'अष्टकवर्ग बिंदु' : 'Transit SAV'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.transits.planets.map((tp) => {
                        const savInSign = report.ashtakvarga.sarvashtakvargaBySign[tp.currentSignIndex];
                        return (
                          <tr key={tp.planet} className="border-b border-[#F5EBDC] last:border-none">
                            <td className="py-2 pr-2 font-semibold text-[#641E16]">
                              {trPlanet(tp.planet, language)} {tp.isRetrograde ? (isHi ? '(व)' : '(R)') : ''}
                            </td>
                            <td className="py-2 pr-2">
                              {trRashi(tp.currentSignName, language, true)} ({tp.degreeInSign.toFixed(2)}°)
                            </td>
                            <td className="py-2 pr-2">{trNakshatra(tp.currentNakshatra, language)}</td>
                            <td className="py-2 pr-2 font-mono">
                              {isHi ? 'भाव' : 'House'} {tp.houseFromLagna}
                            </td>
                            <td className="py-2 pr-2 font-mono">
                              {isHi ? 'भाव' : 'House'} {tp.houseFromNatalMoon}
                            </td>
                            <td className={`py-2 font-mono font-semibold ${savInSign >= 28 ? 'text-[#1E6B3A]' : 'text-[#6B5E54]'}`}>
                              {savInSign} {isHi ? 'बिंदु' : 'Bindus'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 10: SHADBALA & HOUSE CUSPS */}
          {activeTab === 'shadbala' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 overflow-x-auto space-y-3">
                <h2 className="font-display text-2xl font-bold text-[#641E16]">
                  {isHi ? 'षड्बल (ग्रहों का छह-आयामी बल)' : 'Shadbala (Six-Fold Planetary Strength)'}
                </h2>
                <table className="w-full min-w-[520px] text-xs">
                  <thead>
                    <tr className="border-b border-[#E8DAC3] text-left text-[#6B5E54]">
                      <th className="py-2">{isHi ? 'ग्रह' : 'Planet'}</th>
                      <th className="py-2">{isHi ? 'स्थान' : 'Sthana'}</th>
                      <th className="py-2">{isHi ? 'दिग्' : 'Dig'}</th>
                      <th className="py-2">{isHi ? 'काल' : 'Kaala'}</th>
                      <th className="py-2">{isHi ? 'चेष्टा' : 'Cheshta'}</th>
                      <th className="py-2">{isHi ? 'कुल रूप' : 'Total Rupas'}</th>
                      <th className="py-2">{isHi ? 'न्यूनतम' : 'Required'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.shadbala.map((s) => (
                      <tr key={s.planet} className="border-b border-[#F5EBDC] last:border-none">
                        <td className="py-2 font-semibold text-[#641E16]">{trPlanet(s.planet, language)}</td>
                        <td className="py-2 font-mono tabular-nums">{s.sthanaBala}</td>
                        <td className="py-2 font-mono tabular-nums">{s.digBala}</td>
                        <td className="py-2 font-mono tabular-nums">{s.kaalaBala}</td>
                        <td className="py-2 font-mono tabular-nums">{s.cheshtaBala}</td>
                        <td className="py-2 font-mono tabular-nums font-bold">{s.totalRupas}</td>
                        <td className={`py-2 font-mono tabular-nums ${s.meetsThreshold ? 'text-[#1E6B3A]' : 'text-[#D35400]'}`}>
                          {s.requiredRupas} ({s.meetsThreshold ? (isHi ? 'बली' : 'Strong') : isHi ? 'कमज़ोर' : 'Below'})
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 overflow-x-auto space-y-3">
                <h2 className="font-display text-2xl font-bold text-[#641E16]">
                  {isHi ? `भाव मध्य (${report.houseSystem.label})` : `House Cusps (${report.houseSystem.label})`}
                </h2>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#E8DAC3] text-left text-[#6B5E54]">
                      <th className="py-2">{isHi ? 'भाव' : 'House'}</th>
                      <th className="py-2">{isHi ? 'राशि' : 'Rashi'}</th>
                      <th className="py-2">{isHi ? 'अंश' : 'Cusp Degree'}</th>
                      <th className="py-2">{isHi ? 'भावेश' : 'Lord'}</th>
                      <th className="py-2">{isHi ? 'स्थित ग्रह' : 'Planets'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.houses.map((h) => (
                      <tr key={h.houseNumber} className="border-b border-[#F5EBDC] last:border-none">
                        <td className="py-2 font-semibold text-[#641E16]">
                          {isHi ? 'भाव' : 'House'} {h.houseNumber}
                        </td>
                        <td className="py-2">{trRashi(h.signName, language)}</td>
                        <td className="py-2 font-mono tabular-nums">{h.dmsFormatted}</td>
                        <td className="py-2">{trPlanet(h.lord, language)}</td>
                        <td className="py-2 text-[#4B3F36]">
                          {h.planetsInHouse.length ? h.planetsInHouse.map((p) => trPlanet(p, language)).join(', ') : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 11: YOGAS & DOSHAS */}
          {activeTab === 'yogas' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#641E16] mb-3">
                  {isHi ? 'कुंडली के प्रमुख योग (राजयोग व शुभ योग)' : 'Planetary Yogas'}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {report.yogas.map((y) => (
                    <div key={y.name} className="bg-white border border-[#E5D5B8] rounded-xl p-5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-xl font-bold text-[#641E16]">
                          {isHi ? KUNDLI_YOGA_NAME_HI[y.name] || y.name : y.name}
                        </h3>
                        <span className={`text-xs font-semibold ${y.present ? 'text-[#1E6B3A]' : 'text-[#8A7B6D]'}`}>
                          {y.severityOrStrength}
                        </span>
                      </div>
                      <ul className="text-xs text-[#29231F] space-y-1 list-disc list-inside">
                        {y.conditionsTriggered.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                      <p className="text-xs text-[#6B5E54] pt-1 border-t border-[#F5EBDC]">{y.traditionNote}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="font-display text-2xl font-bold text-[#641E16] mb-3">
                  {isHi ? 'कुंडली दोष विश्लेषण (मंगल, कालसर्प, पितृ)' : 'Dosha Analysis'}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {report.doshas.map((d) => (
                    <div key={d.name} className="bg-white border border-[#E5D5B8] rounded-xl p-5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-xl font-bold text-[#641E16]">
                          {isHi ? KUNDLI_YOGA_NAME_HI[d.name] || d.name : d.name}
                        </h3>
                        <span className={`text-xs font-semibold ${d.present ? 'text-[#D35400]' : 'text-[#1E6B3A]'}`}>
                          {d.severityOrStrength}
                        </span>
                      </div>
                      <ul className="text-xs text-[#29231F] space-y-1 list-disc list-inside">
                        {d.conditionsTriggered.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                      <p className="text-xs text-[#6B5E54] pt-1 border-t border-[#F5EBDC]">{d.traditionNote}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 12: SADE SATI REPORT */}
          {activeTab === 'sade_sati' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E5D5B8] rounded-xl p-4">
                  <div className="text-xs text-[#6B5E54]">{isHi ? 'वर्तमान स्थिति' : 'Current Sade Sati'}</div>
                  <div className="font-semibold text-sm text-[#641E16] mt-1">
                    {isHi ? report.sadeSatiReport.currentStatusLabelHi : report.sadeSatiReport.currentStatusLabel}
                  </div>
                </div>
                <div className="bg-white border border-[#E5D5B8] rounded-xl p-4">
                  <div className="text-xs text-[#6B5E54]">{isHi ? 'वर्तमान शनि ढैया' : 'Current Shani Dhaiya'}</div>
                  <div className="font-semibold text-sm text-[#641E16] mt-1">
                    {isHi ? report.sadeSatiReport.currentDhaiyaLabelHi : report.sadeSatiReport.currentDhaiyaLabel}
                  </div>
                </div>
                <div className="bg-white border border-[#E5D5B8] rounded-xl p-4">
                  <div className="text-xs text-[#6B5E54]">{isHi ? 'जन्म चंद्र व नक्षत्र पाया' : 'Moon Sign & Paya'}</div>
                  <div className="font-semibold text-sm text-[#641E16] mt-1">
                    {trRashi(report.sadeSatiReport.natalMoonSignName, language, true)} ·{' '}
                    {isHi ? report.sadeSatiReport.payaHi : report.sadeSatiReport.paya}
                  </div>
                </div>
                <div className="bg-white border border-[#E5D5B8] rounded-xl p-4">
                  <div className="text-xs text-[#6B5E54]">{isHi ? 'वर्तमान गोचर शनि' : 'Current Transit Saturn'}</div>
                  <div className="font-semibold text-sm text-[#641E16] mt-1">
                    {trRashi(report.sadeSatiReport.currentSaturnSignName, language, true)} (
                    {isHi
                      ? `चंद्र से ${report.sadeSatiReport.currentHouseFromMoon}वाँ भाव`
                      : `H${report.sadeSatiReport.currentHouseFromMoon} from Moon`}
                    )
                  </div>
                </div>
              </div>

              <div className="bg-[#FFFDF9] border border-[#E5D5B8] rounded-2xl p-5 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wide text-[#D35400]">
                  {isHi ? 'कुंडली अनुसार शनि प्रभाव विश्लेषण' : 'Natal Saturn Assessment'}
                </div>
                <p className="text-sm text-[#29231F] leading-relaxed">
                  {isHi ? report.sadeSatiReport.saturnBenevolenceNoteHi : report.sadeSatiReport.saturnBenevolenceNote}
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-2xl font-bold text-[#641E16]">
                    {isHi ? 'जीवन की संपूर्ण साढ़ेसाती समय-सारिणी (भूत · वर्तमान · भविष्य)' : 'Complete Sade Sati Timeline (Past · Present · Future)'}
                  </h2>
                  <a
                    href="/sade-sati-report"
                    onClick={(e) => {
                      e.preventDefault();
                      if (navigate) navigate('/sade-sati-report');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#D35400] hover:underline"
                  >
                    <span>{isHi ? 'पृथक साढ़ेसाती रिपोर्ट पेज खोलें' : 'Open Dedicated Sade Sati Page'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>

                {report.sadeSatiReport.cycles.map((cycle) => (
                  <div key={cycle.cycleNumber} className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2E6D0] pb-2">
                      <h3 className="font-display text-xl font-bold text-[#641E16]">
                        {isHi ? cycle.cycleTitleHi : cycle.cycleTitle}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[#6B5E54]">
                          {cycle.overallStartDate} → {cycle.overallEndDate}
                        </span>
                        {statusPill(cycle.status)}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {cycle.phases.map((ph) => (
                        <div key={`${cycle.cycleNumber}-${ph.phase}`} className="p-3.5 bg-[#FFFDF9] border border-[#F0E3CC] rounded-xl space-y-1.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#641E16]">
                              {isHi ? ph.phaseLabelHi : ph.phaseLabel}
                            </span>
                            {statusPill(ph.status)}
                          </div>
                          <div className="font-mono text-[#D35400] font-semibold">
                            {ph.startDate} → {ph.endDate}
                          </div>
                          <div className="text-[#6B5E54]">
                            {isHi ? 'शनि राशि:' : 'Saturn in:'} <strong>{trRashi(ph.saturnSignName, language, true)}</strong> (
                            {isHi ? `चंद्र से ${ph.houseFromMoon}वाँ भाव` : `H${ph.houseFromMoon} from Moon`})
                          </div>
                          <p className="text-[#29231F] leading-relaxed">{isHi ? ph.summaryHi : ph.summary}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {report.sadeSatiReport.upcomingDhaiyas.length > 0 && (
                <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 overflow-x-auto space-y-3">
                  <h3 className="font-display text-xl font-bold text-[#641E16]">
                    {isHi ? 'शनि ढैया (4वाँ कंटक व 8वाँ अष्टम शनि) तिथियाँ' : 'Shani Dhaiya (4th & 8th from Moon) Periods'}
                  </h3>
                  <table className="w-full min-w-[460px] text-xs">
                    <thead>
                      <tr className="border-b border-[#E8DAC3] text-left text-[#6B5E54]">
                        <th className="py-2 pr-3">{isHi ? 'ढैया प्रकार' : 'Dhaiya Type'}</th>
                        <th className="py-2 pr-3">{isHi ? 'शनि राशि' : 'Saturn Sign'}</th>
                        <th className="py-2 pr-3">{isHi ? 'अवधि' : 'Period'}</th>
                        <th className="py-2">{isHi ? 'स्थिति' : 'Status'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.sadeSatiReport.upcomingDhaiyas.slice(0, 8).map((d, idx) => (
                        <tr key={idx} className="border-b border-[#F5EBDC] last:border-none">
                          <td className="py-2 pr-3 font-semibold text-[#641E16]">{isHi ? d.typeHi : d.type}</td>
                          <td className="py-2 pr-3">{trRashi(d.saturnSignName, language, true)}</td>
                          <td className="py-2 pr-3 font-mono tabular-nums">
                            {d.startDate} → {d.endDate}
                          </td>
                          <td className="py-2">{statusPill(d.status)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3">
                <h3 className="font-display text-xl font-bold text-[#641E16]">
                  {isHi ? 'शनि शांति एवं साढ़ेसाती उपाय' : 'Shani Shanti & Traditional Remedies'}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {report.sadeSatiReport.remedies.map((rem, idx) => (
                    <div key={idx} className="p-3.5 bg-[#FFFDF9] border border-[#F0E3CC] rounded-xl space-y-1 text-xs">
                      <div className="font-semibold text-[#641E16]">{isHi ? rem.titleHi : rem.title}</div>
                      <p className="text-[#4B3F36] leading-relaxed">{isHi ? rem.detailHi : rem.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 13: VARSHAPHAL (ANNUAL TAJIKA) */}
          {activeTab === 'varshaphal' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#641E16]">
                    {isHi ? `ताजिक वर्षफल — ${report.varshaphal.targetYear}` : `Annual Tajika Varshaphal — ${report.varshaphal.targetYear}`}
                  </h2>
                  <p className="text-xs text-[#6B5E54]">
                    {isHi ? 'वर्ष प्रवेश (Solar Return):' : 'Exact Varsha Pravesh:'}{' '}
                    <strong className="font-mono text-[#641E16]">{report.varshaphal.varshaPraveshLocalFormatted}</strong> ({report.varshaphal.timezone})
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-xs font-semibold text-[#6B5E54]">
                    {isHi ? 'वर्ष चुनें:' : 'Target Year:'}
                  </label>
                  <select
                    value={varshaphalYear}
                    disabled={varshaphalLoading}
                    onChange={(e) => handleVarshaphalYearChange(Number(e.target.value))}
                    className="px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg bg-white font-mono"
                  >
                    {Array.from({ length: 25 }, (_, i) => currentYear - 5 + i).map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                  {renderChartStyleSwitcher()}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white border border-[#E5D5B8] rounded-xl p-4 space-y-1 text-xs">
                  <div className="text-[#6B5E54]">{isHi ? 'वर्ष लग्न (Varsha Lagna)' : 'Varsha Lagna (Annual Ascendant)'}</div>
                  <div className="font-display text-2xl font-bold text-[#641E16]">
                    {trRashi(report.varshaphal.varshaLagnaSignName, language, true)}
                  </div>
                  <div className="text-[#4B3F36]">
                    {isHi ? 'वर्ष लग्नेश:' : 'Lord:'} {trPlanet(report.varshaphal.varshaLagnaLord, language)} ·{' '}
                    {report.varshaphal.varshaLagnaDegree.toFixed(2)}°
                  </div>
                </div>
                <div className="bg-white border border-[#E5D5B8] rounded-xl p-4 space-y-1 text-xs">
                  <div className="text-[#6B5E54]">{isHi ? 'मुंथा राशि व भाव (Muntha)' : 'Muntha Sign & House'}</div>
                  <div className="font-display text-2xl font-bold text-[#641E16]">
                    {trRashi(report.varshaphal.munthaSignName, language, true)} ({isHi ? 'भाव' : 'House'}{' '}
                    {report.varshaphal.munthaHouse})
                  </div>
                  <p className="text-[#4B3F36]">
                    {isHi ? report.varshaphal.munthaInterpretationHi : report.varshaphal.munthaInterpretation}
                  </p>
                </div>
                <div className="bg-white border border-[#E5D5B8] rounded-xl p-4 space-y-1 text-xs">
                  <div className="text-[#6B5E54]">{isHi ? 'वर्षेश (Varsheshwara)' : 'Year Lord (Varsheshwara)'}</div>
                  <div className="font-display text-2xl font-bold text-[#D35400]">
                    {trPlanet(report.varshaphal.varsheshwara, language)}
                  </div>
                  <p className="text-[#4B3F36]">
                    {isHi ? report.varshaphal.varsheshwaraReasonHi : report.varshaphal.varsheshwaraReason}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <KundliChartSvg
                  title={isHi ? `वर्ष कुंडली ${report.varshaphal.targetYear}` : `Varsha Kundli ${report.varshaphal.targetYear}`}
                  styleType={chartStyle}
                  ascendantSignIndex={report.varshaphal.varshaLagnaSignIndex}
                  placements={report.varshaphal.planets.map((p) => ({
                    planet: p.planet,
                    signIndex: p.signIndex,
                    isRetrograde: p.isRetrograde,
                  }))}
                />

                <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-4">
                  <h3 className="font-display text-xl font-bold text-[#641E16]">
                    {isHi ? 'ताजिक योग एवं मुददा दशा' : 'Tajika Yogas & Mudda Dasha'}
                  </h3>
                  <p className="text-xs text-[#29231F] leading-relaxed p-3 bg-[#FFFDF9] border border-[#F0E3CC] rounded-xl">
                    {isHi ? report.varshaphal.annualSummaryHi : report.varshaphal.annualSummary}
                  </p>
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {report.varshaphal.tajikaYogas.slice(0, 8).map((y, idx) => (
                      <div key={idx} className="p-3 border border-[#F0E3CC] rounded-xl text-xs space-y-0.5">
                        <div className="flex items-center justify-between gap-2 font-semibold text-[#641E16]">
                          <span>{isHi ? y.nameHi : y.name}</span>
                          <span className={y.nature === 'Favorable' ? 'text-[#1E6B3A]' : y.nature === 'Challenging' ? 'text-[#B03A2E]' : 'text-[#D35400]'}>
                            {trPlanet(y.planets[0], language)} ↔ {trPlanet(y.planets[1], language)}
                          </span>
                        </div>
                        <p className="text-[#4B3F36]">{isHi ? y.interpretationHi : y.interpretation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 overflow-x-auto space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-bold text-[#641E16]">
                    {isHi ? 'वार्षिक मुददा दशा (Mudda Dasha)' : 'Annual Mudda Dasha Schedule'}
                  </h3>
                  <a
                    href="/varshaphal"
                    onClick={(e) => {
                      e.preventDefault();
                      if (navigate) navigate('/varshaphal');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#D35400] hover:underline"
                  >
                    <span>{isHi ? 'पृथक वर्षफल पेज खोलें' : 'Open Dedicated Varshaphal Page'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
                <table className="w-full min-w-[520px] text-xs">
                  <thead>
                    <tr className="border-b border-[#E8DAC3] text-left text-[#6B5E54]">
                      <th className="py-2 pr-3">{isHi ? 'दशा स्वामी' : 'Lord'}</th>
                      <th className="py-2 pr-3">{isHi ? 'तिथि अवधि' : 'Window'}</th>
                      <th className="py-2 pr-3">{isHi ? 'दिन' : 'Days'}</th>
                      <th className="py-2">{isHi ? 'वार्षिक फल' : 'Annual Theme'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.varshaphal.muddaDasha.map((m, idx) => (
                      <tr key={idx} className={`border-b border-[#F5EBDC] last:border-none ${m.isCurrent ? 'bg-[#FFF4E5]' : ''}`}>
                        <td className="py-2 pr-3 font-semibold text-[#641E16]">
                          {trPlanet(m.planet, language)} {m.isCurrent ? (isHi ? '(सक्रिय)' : '(Active)') : ''}
                        </td>
                        <td className="py-2 pr-3 font-mono tabular-nums whitespace-nowrap">
                          {m.startDate} → {m.endDate}
                        </td>
                        <td className="py-2 pr-3 font-mono">{m.durationDays}</td>
                        <td className="py-2 text-[#4B3F36]">{isHi ? m.themeHi : m.theme}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 14: LAL KITAB & REMEDIES */}
          {activeTab === 'lal_kitab' && (
            <div className="space-y-6">
              <div className="bg-[#FFFDF9] border border-[#E5D5B8] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#D35400]">
                    {isHi ? report.lalKitab.chartTypeHi : report.lalKitab.chartType}
                  </div>
                  <p className="text-sm text-[#29231F] max-w-3xl">
                    {isHi ? report.lalKitab.chartNoteHi : report.lalKitab.chartNote}
                  </p>
                </div>
                <a
                  href="/lal-kitab"
                  onClick={(e) => {
                    e.preventDefault();
                    if (navigate) navigate('/lal-kitab');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#D35400] hover:underline shrink-0"
                >
                  <span>{isHi ? 'पृथक लाल किताब पेज खोलें' : 'Open Dedicated Lal Kitab Page'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <KundliChartSvg
                  title={isHi ? 'लाल किताब कालपुरुष कुंडली (मेष लग्न)' : 'Lal Kitab Kaal Purush Chart'}
                  styleType={chartStyle}
                  ascendantSignIndex={0}
                  placements={report.lalKitab.planetRows.map((r) => ({
                    planet: r.planet,
                    signIndex: (r.house - 1 + 12) % 12,
                  }))}
                />

                <div className="lg:col-span-2 bg-white border border-[#E5D5B8] rounded-2xl p-5 overflow-x-auto space-y-3">
                  <h3 className="font-display text-xl font-bold text-[#641E16]">
                    {isHi ? 'लाल किताब ग्रह स्थिति, पक्का घर व सोये हुए ग्रह' : 'Lal Kitab Houses, Pakka Ghar & Sleeping Planets'}
                  </h3>
                  <table className="w-full min-w-[540px] text-xs">
                    <thead>
                      <tr className="border-b border-[#E8DAC3] text-left text-[#6B5E54]">
                        <th className="py-2 pr-3">{isHi ? 'ग्रह' : 'Planet'}</th>
                        <th className="py-2 pr-3">{isHi ? 'भाव' : 'House'}</th>
                        <th className="py-2 pr-3">{isHi ? 'पक्का घर' : 'Pakka Ghar'}</th>
                        <th className="py-2 pr-3">{isHi ? 'अवस्था' : 'Status'}</th>
                        <th className="py-2">{isHi ? 'उपाय (Upay)' : 'Remedy'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.lalKitab.planetRows.map((r) => (
                        <tr key={r.planet} className="border-b border-[#F5EBDC] last:border-none">
                          <td className="py-2 pr-3 font-semibold text-[#641E16]">
                            {trPlanet(r.planet, language)}{' '}
                            {r.isSleeping && (
                              <span className="text-[10px] text-[#D35400]">
                                ({isHi ? 'सोया हुआ' : 'Sleeping'})
                              </span>
                            )}
                          </td>
                          <td className="py-2 pr-3 font-mono">{r.house}</td>
                          <td className="py-2 pr-3 font-mono">{r.karakaHouse}</td>
                          <td className="py-2 pr-3 font-semibold">{isHi ? r.statusHi : r.status}</td>
                          <td className="py-2 text-[#4B3F36]">{isHi ? r.remedyHi : r.remedy}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {report.lalKitab.karmicDebts.map((rin, idx) => (
                  <div
                    key={idx}
                    className={`p-5 rounded-2xl border space-y-2 ${
                      rin.detected ? 'bg-[#FFF7F5] border-[#E5B8AF]' : 'bg-white border-[#E5D5B8]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-[#641E16]">
                        {isHi ? rin.nameHi : rin.name}
                      </h3>
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded ${
                          rin.detected ? 'bg-[#FDECEA] text-[#922B21]' : 'bg-[#E9F7EF] text-[#1E6B3A]'
                        }`}
                      >
                        {rin.detected ? (isHi ? 'ऋण संकेत' : 'Indicated') : isHi ? 'नहीं है' : 'Clear'}
                      </span>
                    </div>
                    <p className="text-xs text-[#4B3F36]">{isHi ? rin.reasonHi : rin.reason}</p>
                    <p className="text-xs font-medium text-[#641E16] pt-1 border-t border-[#F2E6D0]">
                      {isHi ? 'लाल किताब उपाय:' : 'Lal Kitab Upay:'} {isHi ? rin.upayHi : rin.upay}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <FreeServiceSeoSection
        title={kundliSeo.editorialTitle}
        subtitle={kundliSeo.editorialSubtitle}
        sections={kundliSeo.sections}
        tableTitle={kundliSeo.tableTitle}
        tableColumns={kundliSeo.tableColumns}
        tableRows={kundliSeo.tableRows}
        faqs={kundliSeo.faqs}
        relatedLinks={kundliSeo.relatedLinks}
        navigate={navigate}
      />
    </div>
  );
};
