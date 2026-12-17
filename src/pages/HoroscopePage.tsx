import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { FreeServiceSeoSection } from '../components/FreeServiceSeoSection';
import { FREE_SERVICES_SEO } from '../data/freeServicesSeo';
import { RASHI_BY_KEY, RASHI_SEO_LIST, type RashiSeoDefinition } from '../data/horoscopeSeo';
import { INITIAL_HOROSCOPE_TEMPLATES } from '../data/catalog';
import { HoroscopeShareBar } from '../components/HoroscopeShareBar';
import { useApp } from '../contexts/AppContext';
import { trNakshatra, trPlanet, trRashi } from '../i18n/astrologyHindi';
import type {
  HoroscopeForecastEntry,
  HoroscopePeriodKey,
  HoroscopeTransitSnapshot,
} from '../astrology/horoscope';

const PERIODS: Array<{ key: HoroscopePeriodKey; label: string; labelHi: string }> = [
  { key: 'daily', label: 'Today', labelHi: 'आज का राशिफल' },
  { key: 'tomorrow', label: 'Tomorrow', labelHi: 'कल का राशिफल' },
  { key: 'yesterday', label: 'Yesterday', labelHi: 'बीता कल' },
  { key: 'weekly', label: 'Weekly', labelHi: 'साप्ताहिक' },
  { key: 'monthly', label: 'Monthly', labelHi: 'मासिक' },
  { key: 'yearly', label: 'Yearly', labelHi: 'वार्षिक' },
];

interface HoroscopePageProps {
  selectedRashi?: RashiSeoDefinition;
  navigate?: (path: string) => void;
}

export const HoroscopePage: React.FC<HoroscopePageProps> = ({ selectedRashi, navigate }) => {
  const { language, t } = useApp();
  const isHi = language === 'hi';
  const horoscopeSeo = FREE_SERVICES_SEO.horoscope;
  const legacySignParam = new URLSearchParams(window.location.search).get('sign');
  const legacyRashi = legacySignParam ? RASHI_BY_KEY[legacySignParam] : undefined;
  const activeRashi = selectedRashi || legacyRashi || RASHI_SEO_LIST[0];
  const isRashiPage = Boolean(selectedRashi);

  const [selectedSign, setSelectedSign] = useState(activeRashi.key);
  const [period, setPeriod] = useState<HoroscopePeriodKey>('daily');
  const [forecastsBySign, setForecastsBySign] = useState<
    Record<string, Record<HoroscopePeriodKey, HoroscopeForecastEntry>>
  >({});
  const [loadingPeriods, setLoadingPeriods] = useState(false);
  const [fallbackTransits, setFallbackTransits] = useState<HoroscopeTransitSnapshot[]>([]);

  useEffect(() => {
    setSelectedSign(activeRashi.key);
    if (!selectedRashi && legacyRashi) {
      window.history.replaceState({}, '', legacyRashi.path);
    }
  }, [activeRashi.key, selectedRashi, legacyRashi]);

  useEffect(() => {
    let cancelled = false;
    setLoadingPeriods(true);
    fetch(`/api/astrology/horoscope?sign=${encodeURIComponent(selectedSign)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled) return;
        if (d?.periods) {
          setForecastsBySign((prev) => ({
            ...prev,
            [selectedSign]: d.periods,
          }));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingPeriods(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedSign]);

  useEffect(() => {
    fetch('/api/astrology/transits')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.positions)) setFallbackTransits(d.positions);
      })
      .catch(() => {});
  }, []);

  const currentRashiInfo = RASHI_BY_KEY[selectedSign] || RASHI_SEO_LIST[0];
  const livePeriodForecast = forecastsBySign[selectedSign]?.[period];
  const staticFallback = INITIAL_HOROSCOPE_TEMPLATES[selectedSign];
  const hiBlock = isHi ? livePeriodForecast?.hi : undefined;

  const entry = {
    general: hiBlock?.general || livePeriodForecast?.general || staticFallback.general,
    love: hiBlock?.love || livePeriodForecast?.love || staticFallback.love,
    career: hiBlock?.career || livePeriodForecast?.career || staticFallback.career,
    finance: hiBlock?.finance || livePeriodForecast?.finance || staticFallback.finance,
    family: hiBlock?.family || livePeriodForecast?.family || staticFallback.family,
    education: hiBlock?.education || livePeriodForecast?.education || staticFallback.education,
  };

  const activeTransits = livePeriodForecast?.transits?.length ? livePeriodForecast.transits : fallbackTransits;
  const moonTransit = activeTransits.find((t) => t.planet === 'Moon');
  const activePeriodMeta = PERIODS.find((p) => p.key === period) || PERIODS[0];
  const activePeriodLabel = isHi
    ? (hiBlock?.periodLabel || activePeriodMeta.labelHi)
    : activePeriodMeta.label;

  useEffect(() => {
    const absOgImg = `${window.location.origin}/api/og/horoscope.png?sign=${encodeURIComponent(currentRashiInfo.key)}&period=${encodeURIComponent(period)}`;
    const ogImgEl = document.querySelector('meta[property="og:image"]');
    const twImgEl = document.querySelector('meta[name="twitter:image"]');
    if (ogImgEl) ogImgEl.setAttribute('content', absOgImg);
    if (twImgEl) twImgEl.setAttribute('content', absOgImg);
  }, [currentRashiInfo.key, period]);

  const handleRashiLink = (e: React.MouseEvent, rashi: RashiSeoDefinition) => {
    setSelectedSign(rashi.key);
    if (navigate) {
      e.preventDefault();
      navigate(rashi.path);
    }
  };

  const displayRashiTitle = isHi
    ? `${trRashi(currentRashiInfo.sanskritName, language, true)} राशि (${currentRashiInfo.sanskritName} · ${currentRashiInfo.englishName})`
    : `${currentRashiInfo.sanskritName} (${currentRashiInfo.englishName})`;

  const rashiGuideSections = isRashiPage
    ? [
        {
          heading: `${currentRashiInfo.sanskritName} (${currentRashiInfo.englishName}) Vedic Personality & Planetary Ruler`,
          paragraphs: [
            currentRashiInfo.overview,
            `Ruled by ${currentRashiInfo.rulingGraha} (${currentRashiInfo.element}), this Rashi encompasses ${currentRashiInfo.nakshatras}. Lucky day: ${currentRashiInfo.luckyDay} · Sacred Mantra: ${currentRashiInfo.mantra}.`,
          ],
        },
        {
          heading: `Love, Career & Traditional Jyotish Remedies for ${currentRashiInfo.sanskritName}`,
          paragraphs: [currentRashiInfo.loveGuidance, currentRashiInfo.careerGuidance],
          bullets: [
            `Ruling Graha: ${currentRashiInfo.rulingGraha}`,
            `Lucky Colors: ${currentRashiInfo.luckyColor}`,
            `Traditional Remedy: ${currentRashiInfo.remedyNote}`,
          ],
        },
      ]
    : horoscopeSeo.sections;

  const rashiTableRows = isRashiPage
    ? [
        { col1: 'Vedic Rashi & Symbol', col2: `${currentRashiInfo.sanskritName} (${currentRashiInfo.englishName})`, col3: `Symbol: ${currentRashiInfo.symbol} · Element: ${currentRashiInfo.element}` },
        { col1: 'Ruling Graha (Swami)', col2: currentRashiInfo.rulingGraha, col3: `Daily mantra: ${currentRashiInfo.mantra}` },
        { col1: 'Included Nakshatras', col2: currentRashiInfo.nakshatras, col3: 'Lunar Pada governs Janam Rashi & Vimshottari Dasha' },
        { col1: 'Auspicious Day & Colors', col2: currentRashiInfo.luckyDay, col3: `Harmonious colors: ${currentRashiInfo.luckyColor}` },
      ]
    : horoscopeSeo.tableRows;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-3">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#6B5E54]">
          <a
            href="/"
            onClick={(e) => {
              if (navigate) {
                e.preventDefault();
                navigate('/');
              }
            }}
            className="hover:text-[#641E16]"
          >
            {isHi ? 'होम' : 'Home'}
          </a>
          <span aria-hidden="true">/</span>
          {isRashiPage ? (
            <>
              <a
                href="/horoscope"
                onClick={(e) => {
                  if (navigate) {
                    e.preventDefault();
                    navigate('/horoscope');
                  }
                }}
                className="hover:text-[#641E16]"
              >
                {isHi ? 'वैदिक राशिफल' : 'Vedic Horoscopes'}
              </a>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-[#641E16]">{displayRashiTitle}</span>
            </>
          ) : (
            <span className="font-semibold text-[#641E16]">{isHi ? 'वैदिक राशिफल' : 'Vedic Horoscopes'}</span>
          )}
        </nav>

        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
          {isHi
            ? 'लाइव स्विस एफेमेरिस गोचर · निरयण लाहिरी अयनांश'
            : 'Live Swiss Ephemeris Gochara · Sidereal Lahiri Ayanamsa'}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] text-balance">
          {isRashiPage
            ? isHi
              ? `${trRashi(currentRashiInfo.sanskritName, language, true)} राशिफल — आज, साप्ताहिक, मासिक एवं वार्षिक`
              : currentRashiInfo.h1
            : t('horoscopePageTitle')}
        </h1>
        <p className="text-sm sm:text-base text-[#4B3F36] max-w-3xl leading-relaxed">
          {isRashiPage && !isHi
            ? currentRashiInfo.overview
            : isHi
              ? 'मेष से मीन तक सभी 12 निरयण राशियों का आज, कल, बीता कल, साप्ताहिक, मासिक और वार्षिक लाइव गोचर राशिफल देखें।'
              : 'Explore all 12 sidereal Rashis from Mesha (Aries) to Meena (Pisces) with live date-accurate forecasts for Today, Tomorrow, Yesterday, Weekly, Monthly, and Yearly planetary transits.'}
        </p>
      </div>

      {/* Crawlable 12-Rashi Directory Links */}
      <nav aria-label="12 Zodiac Rashis" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
        {RASHI_SEO_LIST.map((rashi) => {
          const active = selectedSign === rashi.key;
          return (
            <a
              key={rashi.key}
              href={rashi.path}
              onClick={(e) => handleRashiLink(e, rashi)}
              className={`px-3 py-2.5 text-xs rounded-xl border transition-colors flex flex-col justify-between ${
                active
                  ? 'bg-[#641E16] text-white border-[#641E16]'
                  : 'bg-white text-[#4B3F36] border-[#E5D5B8] hover:border-[#D35400]'
              }`}
            >
              <span className="font-bold">
                {isHi ? `${trRashi(rashi.sanskritName, language, true)} राशि` : rashi.sanskritName}
              </span>
              <span className={`text-[11px] ${active ? 'text-[#FFCC80]' : 'text-[#6B5E54]'}`}>
                {isHi ? `${rashi.sanskritName} · ${rashi.englishName}` : rashi.englishName}
              </span>
            </a>
          );
        })}
      </nav>

      {/* Period Selector */}
      <div role="tablist" aria-label="Horoscope Timeframe" className="flex flex-wrap gap-2">
        {PERIODS.map((p) => (
          <button
            key={p.key}
            type="button"
            role="tab"
            aria-selected={period === p.key}
            onClick={() => setPeriod(p.key)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors ${
              period === p.key
                ? 'bg-[#D35400] text-white border-[#D35400]'
                : 'bg-white text-[#4B3F36] border-[#D4C3A8] hover:border-[#D35400]'
            }`}
          >
            {isHi ? p.labelHi : p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#F2E6D0] pb-4 flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-display text-3xl font-bold text-[#641E16]">
                {displayRashiTitle} — {activePeriodLabel}
              </h2>
              <p className="text-xs text-[#6B5E54]">
                {livePeriodForecast ? (
                  <>
                    <span className="font-semibold text-[#D35400]">{livePeriodForecast.dateWindow}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{hiBlock?.keyTransitSummary || livePeriodForecast.keyTransitSummary}</span>
                  </>
                ) : moonTransit ? (
                  <>
                    {isHi ? 'लाइव चंद्र गोचर:' : 'Live Moon Transit:'}{' '}
                    {trRashi(moonTransit.signName, language, true)} ({moonTransit.degreeInSign.toFixed(1)}°) ·{' '}
                    {trNakshatra(moonTransit.nakshatra, language)}
                  </>
                ) : isHi ? (
                  'लाइव स्विस एफेमेरिस गोचर की गणना हो रही है...'
                ) : (
                  'Computing live Swiss Ephemeris Gochara...'
                )}
              </p>
            </div>
            {livePeriodForecast && (
              <div className="text-right shrink-0">
                <div className="text-[11px] uppercase tracking-wider text-[#6B5E54]">
                  {isHi ? 'गोचर अनुकूलता' : 'Gochara Alignment'}
                </div>
                <div className="font-mono tabular-nums text-lg font-bold text-[#641E16]">
                  {livePeriodForecast.favorabilityScore}/100
                </div>
              </div>
            )}
          </div>

          {livePeriodForecast && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4B3F36] pb-1">
              <span>
                <strong>{isHi ? 'शुभ रंग:' : 'Lucky Colors:'}</strong>{' '}
                {hiBlock?.luckyColor || livePeriodForecast.luckyColor}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong>{isHi ? 'उत्तम समय:' : 'Best Window:'}</strong>{' '}
                {hiBlock?.luckyWindow || livePeriodForecast.luckyWindow}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong>{isHi ? 'मंत्र:' : 'Mantra:'}</strong> {livePeriodForecast.mantra}
              </span>
            </div>
          )}

          {loadingPeriods && !livePeriodForecast ? (
            <p className="text-sm text-[#6B5E54]">
              {isHi
                ? `${trRashi(currentRashiInfo.sanskritName, language, true)} राशि के लिए ग्रह गोचर गणना हो रही है...`
                : `Computing Swiss Ephemeris transits for ${currentRashiInfo.sanskritName}...`}
            </p>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-[#FFFDF9] border border-[#F0E3CC] rounded-xl">
                <div className="text-xs font-semibold uppercase text-[#D35400] mb-1">
                  {activePeriodLabel} {isHi ? 'मुख्य राशिफल' : 'Overview'}
                </div>
                <p className="text-sm text-[#29231F] leading-relaxed">{entry.general}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  [isHi ? 'प्रेम और संबंध' : 'Love & Relationships', entry.love],
                  [isHi ? 'करियर व कार्य' : 'Career & Vocation', entry.career],
                  [isHi ? 'वित्त व धन' : 'Finance & Resources', entry.finance],
                  [isHi ? 'परिवार व घर' : 'Family & Home', entry.family],
                  [isHi ? 'शिक्षा व अध्ययन' : 'Education & Study', entry.education],
                ].map(([title, body]) => (
                  <div key={title} className="p-4 border border-[#F0E3CC] rounded-xl space-y-1">
                    <div className="text-xs font-semibold uppercase text-[#641E16]">{title}</div>
                    <p className="text-xs text-[#4B3F36] leading-relaxed">{body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
          <div className="space-y-1">
            <h3 className="font-display text-2xl font-bold text-[#641E16]">
              {isHi ? `नवग्रह गोचर (${activePeriodLabel})` : `Planetary Transits (${activePeriodLabel})`}
            </h3>
            <p className="text-xs text-[#6B5E54]">
              {isHi
                ? `${trRashi(currentRashiInfo.sanskritName, language, true)} राशि से निरयण लाहिरी गोचर स्थिति:`
                : `Sidereal Lahiri positions & transit house counted from ${currentRashiInfo.sanskritName}:`}
            </p>
          </div>
          <div className="space-y-2 text-xs">
            {activeTransits.map((tr) => (
              <div
                key={tr.planet}
                className="flex items-center justify-between gap-2 py-1.5 border-b border-[#F5EBDC] last:border-none"
              >
                <span className="font-semibold text-[#641E16] w-24 shrink-0">
                  {trPlanet(tr.planet, language)} {tr.isRetrograde ? (isHi ? '(व)' : '(R)') : ''}
                </span>
                <span className="text-[#29231F] flex-1">
                  {trRashi(tr.signName, language, true)}
                  {typeof tr.houseFromSign === 'number'
                    ? isHi
                      ? ` · भाव ${tr.houseFromSign}`
                      : ` · H${tr.houseFromSign}`
                    : ''}
                </span>
                <span className="font-mono tabular-nums text-[#6B5E54] shrink-0">
                  {tr.degreeInSign.toFixed(1)}°
                </span>
              </div>
            ))}
          </div>
          <a
            href="/calculators/rashi-calculator"
            onClick={(e) => {
              if (navigate) {
                e.preventDefault();
                navigate('/calculators/rashi-calculator');
              }
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#D35400] hover:underline pt-1"
          >
            <span>
              {isHi ? 'अपनी चंद्र राशि नहीं जानते? राशि कैलकुलेटर देखें' : 'Unsure of your Moon Sign? Check Rashi Calculator'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <HoroscopeShareBar
        signKey={currentRashiInfo.key}
        sanskritName={currentRashiInfo.sanskritName}
        englishName={currentRashiInfo.englishName}
        rashiPath={currentRashiInfo.path}
        period={period}
        periodLabel={activePeriodLabel}
        dateWindow={livePeriodForecast?.dateWindow}
        keyTransitSummary={hiBlock?.keyTransitSummary || livePeriodForecast?.keyTransitSummary}
        generalText={entry.general}
        luckyColor={hiBlock?.luckyColor || livePeriodForecast?.luckyColor || currentRashiInfo.luckyColor}
        favorabilityScore={livePeriodForecast?.favorabilityScore}
      />

      <FreeServiceSeoSection
        title={
          isRashiPage
            ? `${currentRashiInfo.sanskritName} (${currentRashiInfo.englishName}) Vedic Sign Profile`
            : horoscopeSeo.editorialTitle
        }
        subtitle={isRashiPage ? currentRashiInfo.remedyNote : horoscopeSeo.editorialSubtitle}
        sections={rashiGuideSections}
        tableTitle={
          isRashiPage
            ? `${currentRashiInfo.sanskritName} (${currentRashiInfo.englishName}) Key Vedic Attributes`
            : horoscopeSeo.tableTitle
        }
        tableColumns={
          isRashiPage ? ['Attribute', 'Vedic Correspondence', 'Significance'] : horoscopeSeo.tableColumns
        }
        tableRows={rashiTableRows}
        faqHeading={
          isRashiPage
            ? `${currentRashiInfo.sanskritName} (${currentRashiInfo.englishName}) Horoscope FAQs`
            : 'Vedic Rashi Horoscope — Frequently Asked Questions'
        }
        faqs={isRashiPage ? currentRashiInfo.faqs : horoscopeSeo.faqs}
        relatedLinks={horoscopeSeo.relatedLinks}
        navigate={navigate}
      />
    </div>
  );
};
