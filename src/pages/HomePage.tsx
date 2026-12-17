import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  FileText,
  MessageSquare,
  Phone,
  ShieldCheck,
  Sparkles,
  Sun,
  Video,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  ASTROLOGER_CATEGORIES,
  INITIAL_FAQS,
  INITIAL_HOROSCOPE_TEMPLATES,
} from '../data/catalog';
import { RASHI_BY_KEY, RASHI_SEO_LIST } from '../data/horoscopeSeo';
import { PlaceAutocomplete, type PlaceSelection } from '../components/PlaceAutocomplete';
import { PlanetaryOrbitHero } from '../components/PlanetaryOrbitHero';
import { HoroscopeShareBar } from '../components/HoroscopeShareBar';
import type { PanchangResult } from '../astrology/panchang';
import type { HoroscopeForecastEntry } from '../astrology/horoscope';

interface HomePageProps {
  navigate: (path: string) => void;
}

interface ApprovedReview {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  targetType: string;
}

interface TransitSnap {
  planet: string;
  signName: string;
  signEnglish: string;
  degreeInSign: number;
  nakshatra: string;
  isRetrograde: boolean;
}

export const HomePage: React.FC<HomePageProps> = ({ navigate }) => {
  const {
    notify,
    settings,
    t,
    astrologers,
    products,
    consultationPackages,
    spiritualServices,
    blogPosts,
    addToCart,
  } = useApp();

  // Quick Inline Free Kundli form state
  const [quickName, setQuickName] = useState('');
  const [quickDate, setQuickDate] = useState('1995-08-15');
  const [quickTime, setQuickTime] = useState('08:30');
  const [quickPlace, setQuickPlace] = useState<PlaceSelection>({
    placeName: 'Mohali (SAS Nagar), Punjab, India',
    city: 'Mohali (SAS Nagar)',
    state: 'Punjab',
    country: 'India',
    latitude: 30.7046,
    longitude: 76.7179,
    timezone: 'Asia/Kolkata',
  });

  // Live Today's Panchang + Transits for Homepage
  const [todayPanchang, setTodayPanchang] = useState<PanchangResult | null>(null);
  const [transits, setTransits] = useState<TransitSnap[]>([]);
  const [approvedReviews, setApprovedReviews] = useState<ApprovedReview[]>([]);
  const [dailyHoroscopes, setDailyHoroscopes] = useState<Record<string, HoroscopeForecastEntry>>({});
  const [previewRashiKey, setPreviewRashiKey] = useState<string>(RASHI_SEO_LIST[0].key);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    fetch('/api/astrology/panchang', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: todayIso,
        time: '06:00',
        latitude: 30.7046,
        longitude: 76.7179,
        timezone: 'Asia/Kolkata',
        placeLabel: 'India (IST) · Worldwide Cities Supported',
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.panchang) setTodayPanchang(d.panchang);
      })
      .catch(() => {});

    fetch('/api/astrology/transits')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.positions)) setTransits(d.positions);
      })
      .catch(() => {});

    fetch('/api/astrology/horoscope?sign=all')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.dailyAll) setDailyHoroscopes(d.dailyAll);
      })
      .catch(() => {});

    (async () => {
      try {
        const catRes = await fetch('/api/catalog/public');
        if (catRes.ok) {
          const catData = await catRes.json();
          if (Array.isArray(catData.approvedReviews)) {
            setApprovedReviews(catData.approvedReviews.slice(0, 6));
          }
        }
      } catch {
        // Ignore network error
      }
    })();
  }, []);

  const handleQuickKundliSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: quickName.trim() || 'Devotee',
      birthDate: quickDate,
      birthTime: quickTime,
      ...quickPlace,
    };
    sessionStorage.setItem('dashamarg_quick_kundli', JSON.stringify(payload));
    navigate('/kundli?autorun=1');
  };

  const activePreviewRashi = RASHI_BY_KEY[previewRashiKey] || RASHI_SEO_LIST[0];
  const liveDailyEntry = dailyHoroscopes[activePreviewRashi.key];
  const activePreviewEntry = liveDailyEntry || INITIAL_HOROSCOPE_TEMPLATES[activePreviewRashi.key];
  const moonTransit = transits.find((t) => t.planet === 'Moon');

  return (
    <div>
      {/* 1. Bhagwa Editorial Hero with Rotating Navagraha Planetary Orbit */}
      <section className="relative overflow-hidden bg-[#29231F] text-[#FFF9EF] border-b border-[#473A31]">
        <img
          src="/src/assets/images/hero_celestial_mandala_1797346457221.jpg"
          alt="Sacred Vedic Celestial Mandala"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 75% 40%, rgba(211,84,0,0.18), rgba(41,35,31,0.88) 65%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-14 lg:pt-16 lg:pb-20 space-y-10 lg:space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="order-2 lg:order-1 lg:col-span-6 space-y-5 lg:space-y-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FF9933]">
                {t('regionMarker')}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] text-[#FFF9EF]">
                {settings.heroHeadline}
              </h1>
              <p className="text-base sm:text-lg text-[#E8DAC3] max-w-2xl leading-relaxed">
                {settings.heroSubheadline}
              </p>
              <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-3 sm:gap-4 pt-2">
                <a
                  href="/kundli"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/kundli');
                  }}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3.5 bg-[#D35400] hover:bg-[#FF9933] hover:text-[#29231F] text-white font-semibold rounded-lg transition-colors"
                >
                  <span>{t('ctaGenerateKundli')}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="/astrologers"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/astrologers');
                  }}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3.5 bg-[#FFF9EF]/10 hover:bg-[#FFF9EF]/20 border border-[#D4AF37]/60 text-[#FFF9EF] font-semibold rounded-lg transition-colors"
                >
                  <span>{t('ctaTalkAstrologer')}</span>
                </a>
              </div>
            </div>

            {/* Interactive Rotating Navagraha Planetary Orbit (First on Mobile) */}
            <div className="order-1 lg:order-2 lg:col-span-6">
              <PlanetaryOrbitHero transits={transits} />
            </div>
          </div>

          {/* Compact Horizontal Instant Janam Kundli Bar */}
          <form
            onSubmit={handleQuickKundliSubmit}
            className="relative bg-[#FFF9EF] text-[#29231F] rounded-2xl p-5 sm:p-6 border border-[#E5D5B8] shadow-xl space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-bold text-[#641E16]">Instant Janam Kundli</h2>
              <span className="text-xs font-mono text-[#6B5E54]">
                Swiss Ephemeris · D1–D60 · KP · Ashtakvarga
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-start">
              <div className="min-w-0 lg:col-span-3">
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={quickName}
                  onChange={(e) => setQuickName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4C3A8] rounded-lg focus:outline-none focus:border-[#D35400]"
                />
              </div>

              <div className="min-w-0 lg:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
                  Birth Date
                </label>
                <input
                  type="date"
                  required
                  value={quickDate}
                  onChange={(e) => setQuickDate(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4C3A8] rounded-lg font-mono tabular-nums"
                />
              </div>

              <div className="min-w-0 lg:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
                  Birth Time
                </label>
                <input
                  type="time"
                  required
                  value={quickTime}
                  onChange={(e) => setQuickTime(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#D4C3A8] rounded-lg font-mono tabular-nums"
                />
              </div>

              <div className="min-w-0 sm:col-span-2 lg:col-span-3">
                <PlaceAutocomplete value={quickPlace} onChange={setQuickPlace} allowManualOverride={false} label="Birth Place" />
              </div>

              <div className="min-w-0 sm:col-span-2 lg:col-span-2 lg:pt-5">
                <button
                  type="submit"
                  className="w-full min-h-[44px] py-2.5 px-4 bg-[#641E16] hover:bg-[#D35400] text-white font-semibold rounded-lg transition-colors text-sm"
                >
                  Compute Kundli
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* 2. Trust Highlights Strip */}
      <section className="bg-white border-b border-[#E8DAC3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
          <div className="flex items-start gap-3">
            <Compass className="w-5 h-5 text-[#D35400] shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-[#641E16]">Local Swiss Ephemeris C Engine</div>
              <div className="text-xs text-[#6B5E54] mt-0.5">Deterministic Drik Ganita astronomy, never AI guesswork</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#D35400] shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-[#641E16]">Private Birth Data Isolation</div>
              <div className="text-xs text-[#6B5E54] mt-0.5">Encrypted sessions and authenticated Kundli PDF exports</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MessageSquare className="w-5 h-5 text-[#D35400] shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-[#641E16]">Live Chat, Voice & Video</div>
              <div className="text-xs text-[#6B5E54] mt-0.5">Real-time consultations with transparent wallet billing</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-[#D35400] shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-[#641E16]">Global Consultation Desk</div>
              <div className="text-xs text-[#6B5E54] mt-0.5">Direct line {settings.contactPhone} · Open to everyone online</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2B. Quick Daily Horoscope (Rashifal) Preview Widget */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-4 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
              Daily Sidereal Chandra Rashifal
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1 text-balance">
              Quick Daily Horoscope Preview
            </h2>
          </div>
          <a
            href="/horoscope"
            onClick={(e) => {
              e.preventDefault();
              navigate('/horoscope');
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#641E16] hover:text-[#D35400] whitespace-nowrap shrink-0"
          >
            <span>Explore Full Horoscope Hub</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div role="tablist" aria-label="Select Zodiac Rashi for Daily Horoscope Preview" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {RASHI_SEO_LIST.map((rashi) => {
            const isSelected = activePreviewRashi.key === rashi.key;
            return (
              <button
                key={rashi.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setPreviewRashiKey(rashi.key)}
                className={`px-3 py-2.5 rounded-xl border text-left transition-colors ${
                  isSelected
                    ? 'bg-[#641E16] text-white border-[#641E16]'
                    : 'bg-white text-[#29231F] border-[#E5D5B8] hover:border-[#D35400]'
                }`}
              >
                <div className="text-xs font-bold truncate">
                  {rashi.sanskritName}
                </div>
                <div className={`text-[11px] truncate ${isSelected ? 'text-[#FFCC80]' : 'text-[#6B5E54]'}`}>
                  {rashi.englishName} · {rashi.symbol}
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 lg:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#F2E6D0]">
            <div className="space-y-1 min-w-0">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#641E16]">
                {activePreviewRashi.sanskritName} ({activePreviewRashi.englishName}) — Today&apos;s Rashifal
              </h3>
              <p className="text-xs text-[#6B5E54]">
                {liveDailyEntry ? (
                  <>
                    <span className="font-semibold text-[#D35400]">{liveDailyEntry.dateWindow}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{liveDailyEntry.keyTransitSummary}</span>
                    <span aria-hidden="true"> · </span>
                    <span>Gochara {liveDailyEntry.favorabilityScore}/100</span>
                  </>
                ) : (
                  <>
                    Ruling Graha: {activePreviewRashi.rulingGraha}
                    <span aria-hidden="true"> · </span>
                    Lucky Day: {activePreviewRashi.luckyDay}
                    {moonTransit && (
                      <>
                        <span aria-hidden="true"> · </span>
                        Live Moon: {moonTransit.signName} ({moonTransit.degreeInSign.toFixed(1)}°)
                      </>
                    )}
                  </>
                )}
              </p>
            </div>
            <a
              href={activePreviewRashi.path}
              onClick={(e) => {
                e.preventDefault();
                navigate(activePreviewRashi.path);
              }}
              className="inline-flex items-center justify-center gap-2 w-full md:w-auto min-h-[44px] px-5 py-2.5 bg-[#D35400] hover:bg-[#641E16] text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Read Full {activePreviewRashi.sanskritName} Rashifal</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          {activePreviewEntry && (
            <div className="space-y-4">
              <p className="text-sm sm:text-base text-[#29231F] leading-relaxed">{activePreviewEntry.general}</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                <div className="p-4 bg-[#FFFDF9] border border-[#F0E3CC] rounded-xl space-y-1">
                  <div className="text-xs font-semibold text-[#641E16]">Love &amp; Relationships</div>
                  <p className="text-xs text-[#4B3F36] leading-relaxed">{activePreviewEntry.love}</p>
                </div>
                <div className="p-4 bg-[#FFFDF9] border border-[#F0E3CC] rounded-xl space-y-1">
                  <div className="text-xs font-semibold text-[#641E16]">Career &amp; Vocation</div>
                  <p className="text-xs text-[#4B3F36] leading-relaxed">{activePreviewEntry.career}</p>
                </div>
                <div className="p-4 bg-[#FFFDF9] border border-[#F0E3CC] rounded-xl space-y-1">
                  <div className="text-xs font-semibold text-[#641E16]">Finance &amp; Remedy</div>
                  <p className="text-xs text-[#4B3F36] leading-relaxed">{activePreviewEntry.finance}</p>
                </div>
              </div>
            </div>
          )}

          {activePreviewEntry && (
            <HoroscopeShareBar
              signKey={activePreviewRashi.key}
              sanskritName={activePreviewRashi.sanskritName}
              englishName={activePreviewRashi.englishName}
              rashiPath={activePreviewRashi.path}
              period="daily"
              periodLabel="Today"
              dateWindow={liveDailyEntry?.dateWindow}
              keyTransitSummary={liveDailyEntry?.keyTransitSummary}
              generalText={activePreviewEntry.general}
              luckyColor={liveDailyEntry?.luckyColor || activePreviewRashi.luckyColor}
              favorabilityScore={liveDailyEntry?.favorabilityScore}
              compact
            />
          )}

          <div className="pt-4 border-t border-[#F2E6D0] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <span className="font-semibold text-[#6B5E54]">Detailed Rashifal Pages:</span>
            {RASHI_SEO_LIST.map((rashi) => (
              <a
                key={rashi.key}
                href={rashi.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(rashi.path);
                }}
                className={`font-medium hover:text-[#D35400] hover:underline ${
                  activePreviewRashi.key === rashi.key ? 'text-[#D35400] font-semibold' : 'text-[#641E16]'
                }`}
              >
                {rashi.sanskritName} ({rashi.englishName})
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Astrologers Showcase (Ms. Bala & Mr. Rajesh Kaushik) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
              Featured Jyotish Practitioners
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1">
              Consult Experienced Vedic Astrologers
            </h2>
          </div>
          <a
            href="/astrologers"
            onClick={(e) => {
              e.preventDefault();
              navigate('/astrologers');
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#641E16] hover:text-[#D35400] whitespace-nowrap shrink-0"
          >
            <span>Browse All Practitioners</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {astrologers.slice(0, 4).map((astro) => (
            <div
              key={astro.id}
              className="bg-white border border-[#E5D5B8] rounded-2xl overflow-hidden flex flex-col sm:flex-row md:flex-col xl:flex-row"
            >
              <div className="w-full aspect-[4/3] sm:aspect-auto sm:w-44 md:w-full md:aspect-[4/3] xl:aspect-auto xl:w-48 shrink-0 bg-[#F5EBD6]">
                <img
                  src={astro.imageUrl}
                  alt={astro.displayName}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="p-4 sm:p-5 lg:p-6 flex-1 min-w-0 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <h3 className="font-display text-2xl font-bold text-[#641E16] min-w-0">{astro.displayName}</h3>
                    <span className={`text-xs font-semibold shrink-0 ${astro.isOnline ? 'text-[#1E6B3A]' : 'text-[#6B5E54]'}`}>
                      {astro.isOnline ? 'Available Now' : 'By Appointment'}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B5E54] font-medium">
                    {astro.specializations.slice(0, 4).join(' · ')}
                  </p>
                  <p className="text-xs text-[#4B3F36]">
                    Languages: {astro.languages.join(' · ')}
                    {astro.experienceYears ? ` · ${astro.experienceYears} yrs verified` : ''}
                  </p>
                  <p className="text-sm text-[#4B3F36] leading-relaxed line-clamp-3">{astro.bio}</p>
                </div>

                <div className="pt-3 border-t border-[#F2E6D0] space-y-3">
                  <div className="space-y-1 text-xs">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums font-semibold text-[#29231F]">
                      <span>Chat ₹{astro.chatPricePerMin}/min</span>
                      <span>Voice ₹{astro.callPricePerMin}/min</span>
                      <span>Video ₹{astro.videoPricePerMin}/min</span>
                    </div>
                    <div className="text-[#6B5E54]">
                      {astro.ratingCount > 0 && astro.ratingAvg
                        ? `${astro.ratingAvg.toFixed(1)}/5 (${astro.ratingCount} reviews)`
                        : 'No reviews submitted yet'}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                    <a
                      href={`/consultations?astrologer=${astro.id}&channel=chat`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/consultations?astrologer=${astro.id}&channel=chat`);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-2 text-xs font-semibold bg-[#D35400] hover:bg-[#641E16] text-white rounded-lg transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                      <span>Chat</span>
                    </a>
                    <a
                      href={`/consultations?astrologer=${astro.id}&channel=voice`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/consultations?astrologer=${astro.id}&channel=voice`);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-2 text-xs font-semibold border border-[#D4C3A8] hover:border-[#D35400] text-[#641E16] rounded-lg transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      <span>Voice</span>
                    </a>
                    <a
                      href={`/consultations?astrologer=${astro.id}&channel=video`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/consultations?astrologer=${astro.id}&channel=video`);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-2 text-xs font-semibold border border-[#D4C3A8] hover:border-[#D35400] text-[#641E16] rounded-lg transition-colors"
                    >
                      <Video className="w-3.5 h-3.5 shrink-0" />
                      <span>Video</span>
                    </a>
                    <a
                      href={`/appointments?astrologer=${astro.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/appointments?astrologer=${astro.id}`);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-2 text-xs font-semibold border border-[#D4C3A8] hover:border-[#D35400] text-[#641E16] rounded-lg transition-colors"
                    >
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>Book Slot</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Expertise Areas */}
      <section className="bg-[#F8EFE0] border-y border-[#E8DAC3] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <h2 className="font-display text-3xl font-bold text-[#641E16]">Explore Consultation Disciplines</h2>
            <p className="text-sm text-[#6B5E54]">Select a specialization to filter available astrologers</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {ASTROLOGER_CATEGORIES.map((cat) => (
              <a
                key={cat}
                href={`/astrologers?category=${encodeURIComponent(cat)}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/astrologers?category=${encodeURIComponent(cat)}`);
                }}
                className="bg-white hover:bg-[#641E16] hover:text-white text-[#29231F] border border-[#E5D5B8] rounded-xl px-3 py-3 text-xs font-semibold text-center transition-colors flex items-center justify-center"
              >
                {cat}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Today's Panchang & Live Gochar Transits */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D35400]">Drik Siddhanta Panchang</p>
              <h2 className="font-display text-2xl font-bold text-[#641E16]">Today&apos;s Vedic Panchang (IST)</h2>
            </div>
            <Sun className="w-6 h-6 text-[#D35400]" />
          </div>
          {todayPanchang ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
              <div className="p-3 bg-[#FFFDF9] border border-[#F0E3CC] rounded-lg">
                <div className="text-xs text-[#6B5E54]">Sunrise · Sunset</div>
                <div className="font-mono tabular-nums font-semibold text-[#641E16] mt-0.5">
                  {todayPanchang.sunrise || '—'} · {todayPanchang.sunset || '—'}
                </div>
              </div>
              <div className="p-3 bg-[#FFFDF9] border border-[#F0E3CC] rounded-lg">
                <div className="text-xs text-[#6B5E54]">Tithi & Paksha</div>
                <div className="font-semibold text-[#29231F] mt-0.5">
                  {todayPanchang.tithi.name} ({todayPanchang.tithi.paksha})
                </div>
              </div>
              <div className="p-3 bg-[#FFFDF9] border border-[#F0E3CC] rounded-lg">
                <div className="text-xs text-[#6B5E54]">Nakshatra · Pada</div>
                <div className="font-semibold text-[#29231F] mt-0.5">
                  {todayPanchang.nakshatra.name} (Pada {todayPanchang.nakshatra.pada})
                </div>
              </div>
              <div className="p-3 bg-[#FFFDF9] border border-[#F0E3CC] rounded-lg">
                <div className="text-xs text-[#6B5E54]">Yoga · Karana</div>
                <div className="font-semibold text-[#29231F] mt-0.5">
                  {todayPanchang.yoga.name} · {todayPanchang.karana.name}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#6B5E54]">Computing local Sunrise &amp; Panchang from Swiss Ephemeris...</p>
          )}
          <a
            href="/panchang"
            onClick={(e) => {
              e.preventDefault();
              navigate('/panchang');
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#D35400] hover:text-[#641E16]"
          >
            <span>View Full Panchang, Rahu Kalam &amp; Choghadiya</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D35400]">Live Sky Snapshot</p>
              <h2 className="font-display text-2xl font-bold text-[#641E16]">Current Planetary Transits (Lahiri)</h2>
            </div>
            <Sparkles className="w-6 h-6 text-[#D35400]" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#E8DAC3] text-[#6B5E54] text-left">
                  <th className="py-2 font-semibold">Graha</th>
                  <th className="py-2 font-semibold">Rashi</th>
                  <th className="py-2 font-semibold">Degree</th>
                  <th className="py-2 font-semibold">Nakshatra</th>
                </tr>
              </thead>
              <tbody>
                {transits.map((tr) => (
                  <tr key={tr.planet} className="border-b border-[#F5EBDC] last:border-none">
                    <td className="py-2 font-semibold text-[#641E16]">
                      {tr.planet} {tr.isRetrograde ? '(R)' : ''}
                    </td>
                    <td className="py-2">{tr.signName}</td>
                    <td className="py-2 font-mono tabular-nums">{tr.degreeInSign.toFixed(2)}°</td>
                    <td className="py-2 text-[#6B5E54]">{tr.nakshatra}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <a
            href="/horoscope"
            onClick={(e) => {
              e.preventDefault();
              navigate('/horoscope');
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#D35400] hover:text-[#641E16]"
          >
            <span>Explore Horoscopes &amp; Transit Guidance</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* 6. Free Tools & Zodiac Horoscope Preview */}
      <section className="bg-[#29231F] text-[#FFF9EF] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FF9933]">Free Vedic Utilities</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold mt-1">
                Kundli, Ashtakoota Matching & Deterministic Calculators
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                title: 'Full Kundli (D1–D60)',
                desc: '20 divisional charts, North/South/East styles, Shadbala, Yogas, Doshas & Vimshottari Dasha.',
                path: '/kundli',
              },
              {
                title: 'Kundli Matching',
                desc: '36-point Ashtakoota Guna Milan with Nadi, Bhakoot & Mangal Dosha cross-verification.',
                path: '/kundli-matching',
              },
              {
                title: 'Panchang & Muhurta',
                desc: 'Swiss Ephemeris Suryodaya, Tithi, Nakshatra, Rahu Kalam, Abhijit Muhurat & Choghadiya.',
                path: '/panchang',
              },
              {
                title: 'Numerology & Lo Shu Grid',
                desc: 'Mulank, Bhagyank, Chaldean/Pythagorean name numbers, Mobile, Vehicle & live Moon Phase.',
                path: '/calculators',
              },
            ].map((tool) => (
              <div key={tool.path} className="bg-[#362E29] border border-[#4D4139] rounded-xl p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="font-display text-xl font-bold text-[#FF9933]">{tool.title}</h3>
                  <p className="text-sm text-[#D7C8B5] leading-relaxed">{tool.desc}</p>
                </div>
                <a
                  href={tool.path}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(tool.path);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFF9EF] hover:text-[#FF9933]"
                >
                  <span>Open Tool</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#473A31] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#D7C8B5]">
              <span className="font-semibold text-[#FF9933]">Detailed Rashifal Pages:</span>
              {RASHI_SEO_LIST.map((rashi) => (
                <a
                  key={rashi.key}
                  href={rashi.path}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(rashi.path);
                  }}
                  className="hover:text-[#FF9933] hover:underline"
                >
                  {rashi.sanskritName}
                </a>
              ))}
            </div>
            <a
              href="/horoscope"
              onClick={(e) => {
                e.preventDefault();
                navigate('/horoscope');
              }}
              className="text-xs font-semibold text-[#FF9933] hover:underline whitespace-nowrap shrink-0"
            >
              All 12 Signs →
            </a>
          </div>
        </div>
      </section>

      {/* 7. Spiritual Services & Consultation Packages */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D35400]">Book Dedicated Time</p>
            <h2 className="font-display text-3xl font-bold text-[#641E16]">Scheduled Consultation Packages</h2>
            <div className="space-y-3">
              {consultationPackages.map((pkg) => (
                <div key={pkg.id} className="bg-white border border-[#E5D5B8] rounded-xl p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#29231F]">{pkg.title}</span>
                      {pkg.isFeatured && (
                        <span className="px-2 py-0.5 rounded bg-[#FFF4E5] text-[#D35400] text-[10px] font-semibold">
                          Popular
                        </span>
                      )}
                    </div>
                    {(pkg.subtitle || pkg.deliveryMode) && (
                      <div className="text-[11px] text-[#D35400] font-medium">
                        {[pkg.subtitle, pkg.deliveryMode].filter(Boolean).join(' · ')}
                      </div>
                    )}
                    <div className="text-xs text-[#6B5E54]">{pkg.description}</div>
                    {pkg.highlights && pkg.highlights.length > 0 && (
                      <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 text-[11px] text-[#4B3F36]">
                        {pkg.highlights.slice(0, 3).map((h) => (
                          <span key={h}>• {h}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="w-full sm:w-auto flex sm:block items-center justify-between pt-2.5 sm:pt-0 border-t sm:border-t-0 border-[#F2E6D0] sm:text-right shrink-0">
                    <div>
                      <div className="font-mono tabular-nums font-bold text-[#641E16]">
                        ₹{pkg.priceInr}
                        {pkg.originalPriceInr && pkg.originalPriceInr > pkg.priceInr && (
                          <span className="ml-1.5 text-xs font-normal line-through text-[#8D7F73]">
                            ₹{pkg.originalPriceInr}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#6B5E54]">{pkg.durationMinutes} mins</div>
                    </div>
                    <a
                      href={`/appointments?packageId=${encodeURIComponent(pkg.id)}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/appointments?packageId=${encodeURIComponent(pkg.id)}`);
                      }}
                      className="inline-block text-xs font-semibold text-[#D35400] hover:underline sm:mt-1"
                    >
                      Book Now
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D35400]">Traditional Offerings</p>
            <h2 className="font-display text-3xl font-bold text-[#641E16]">Spiritual & Vastu Services</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {spiritualServices.map((srv) => (
                <div key={srv.id} className="bg-white border border-[#E5D5B8] rounded-xl p-4 flex flex-col justify-between space-y-2">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#D35400]">
                        {srv.category || 'Spiritual Service'}
                      </span>
                      {srv.isFeatured && (
                        <span className="px-1.5 py-0.5 rounded bg-[#FFF4E5] text-[#D35400] text-[10px] font-semibold">
                          Featured
                        </span>
                      )}
                    </div>
                    <div className="font-semibold text-[#29231F] text-sm mt-0.5">{srv.title}</div>
                    <p className="text-xs text-[#6B5E54] mt-1 leading-relaxed">{srv.description}</p>
                    {srv.highlights && srv.highlights.length > 0 && (
                      <ul className="mt-2 space-y-0.5 text-[11px] text-[#4B3F36]">
                        {srv.highlights.slice(0, 2).map((h) => (
                          <li key={h}>• {h}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#F2E6D0] text-xs">
                    <span className="font-mono tabular-nums font-bold text-[#641E16]">
                      ₹{srv.priceInr}
                      {srv.originalPriceInr && srv.originalPriceInr > srv.priceInr && (
                        <span className="ml-1 font-normal line-through text-[#8D7F73]">₹{srv.originalPriceInr}</span>
                      )}{' '}
                      · {srv.duration}
                    </span>
                    <a
                      href={`/appointments?type=spiritual&serviceId=${encodeURIComponent(srv.id)}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/appointments?type=spiritual&serviceId=${encodeURIComponent(srv.id)}`);
                      }}
                      className="font-semibold text-[#D35400] hover:underline"
                    >
                      {srv.ctaLabel || 'Inquire'}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Featured Sacred Store Products */}
      <section className="bg-[#F8EFE0] border-y border-[#E8DAC3] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D35400]">Sacred Store</p>
              <h2 className="font-display text-3xl font-bold text-[#641E16]">Rudraksha, Yantras & Pooja Samagri</h2>
            </div>
            <a
              href="/shop"
              onClick={(e) => {
                e.preventDefault();
                navigate('/shop');
              }}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#641E16] hover:text-[#D35400]"
            >
              <span>Visit Full Store</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.slice(0, 3).map((p) => {
              const price = p.discountPriceInr ?? p.priceInr;
              return (
                <div key={p.id} className="bg-white border border-[#E5D5B8] rounded-xl overflow-hidden flex flex-col">
                  <a
                    href={`/shop/${p.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/shop/${p.slug}`);
                    }}
                    className="block h-52 bg-[#FFFDF9] overflow-hidden"
                  >
                    <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                  </a>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="text-xs font-semibold text-[#D35400]">{p.category}</div>
                      <a
                        href={`/shop/${p.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/shop/${p.slug}`);
                        }}
                        className="block font-display text-xl font-bold text-[#641E16] hover:text-[#D35400] mt-0.5"
                      >
                        {p.name}
                      </a>
                      <p className="text-xs text-[#6B5E54] mt-1 line-clamp-2">{p.description}</p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-[#F2E6D0]">
                      <div className="font-mono tabular-nums font-bold text-[#29231F]">
                        ₹{price.toLocaleString('en-IN')}
                        {p.discountPriceInr && (
                          <span className="ml-2 text-xs line-through text-[#8A7B6D]">₹{p.priceInr.toLocaleString('en-IN')}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(p, 1)}
                        className="px-3.5 py-2 text-xs font-semibold bg-[#641E16] hover:bg-[#D35400] text-white rounded-lg transition-colors"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Verified Client Reviews (Strictly Genuine Only) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D35400]">Client Feedback</p>
            <h2 className="font-display text-3xl font-bold text-[#641E16]">Verified Consultation Reviews</h2>
          </div>
        </div>
        {approvedReviews.length === 0 ? (
          <div className="bg-white border border-[#E5D5B8] rounded-xl p-6 text-sm text-[#6B5E54]">
            We publish only genuine, verified reviews submitted by signed-in clients after completed consultations or store orders. Once you complete a consultation with Ms. Bala or Mr. Rajesh Kaushik, you may submit your authentic feedback from your account dashboard.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {approvedReviews.map((rev) => (
              <div key={rev.id} className="bg-white border border-[#E5D5B8] rounded-xl p-5 space-y-2">
                <div className="flex items-center justify-between text-xs text-[#6B5E54]">
                  <span className="font-semibold text-[#641E16]">{rev.authorName}</span>
                  <span className="font-mono font-semibold text-[#D35400]">{rev.rating}/5</span>
                </div>
                <p className="text-sm text-[#4B3F36] leading-relaxed">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 10. Journal & FAQs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-3xl font-bold text-[#641E16]">Vedic Astrology Journal</h2>
            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog');
              }}
              className="text-xs font-semibold text-[#D35400] hover:underline"
            >
              All Articles →
            </a>
          </div>
          <div className="space-y-3">
            {blogPosts.slice(0, 3).map((post) => (
              <a
                key={post.id}
                href={`/blog/${post.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/blog/${post.slug}`);
                }}
                className="block w-full text-left bg-white hover:border-[#D35400] border border-[#E5D5B8] rounded-xl p-4 space-y-1 transition-colors"
              >
                <div className="text-xs text-[#D35400] font-semibold">{post.category} · {post.authorName}</div>
                <div className="font-display text-xl font-bold text-[#641E16]">{post.title}</div>
                <p className="text-xs text-[#6B5E54] line-clamp-2">{post.excerpt}</p>
              </a>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-display text-3xl font-bold text-[#641E16]">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {INITIAL_FAQS.map((item, idx) => (
              <div key={idx} className="bg-white border border-[#E5D5B8] rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  aria-expanded={openFaq === idx}
                  className="w-full text-left px-5 py-4 font-semibold text-sm text-[#29231F] flex items-center justify-between gap-4"
                >
                  <span>{item.q}</span>
                  <span className="text-[#D35400] font-mono">{openFaq === idx ? '−' : '+'}</span>
                </button>
                <div
                  hidden={openFaq !== idx}
                  className="px-5 pb-4 text-sm text-[#4B3F36] leading-relaxed border-t border-[#F5EBDC] pt-3"
                >
                  {item.a}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Universal Consultation & Support Desk Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-8">
        <div className="bg-[#641E16] text-[#FFF9EF] rounded-2xl p-5 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 min-w-0">
            <div className="text-xs uppercase tracking-widest text-[#FF9933] font-semibold">
              Dasha Marg Consultation &amp; Support Desk
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">Need Guidance for Your Family or Business?</h2>
            <p className="text-sm text-[#E8DAC3]">
              Open to everyone across India and worldwide online—consult Ms. Bala or Mr. Rajesh Kaushik by chat, call, video, or scheduled in-person sessions.
            </p>
          </div>
          <div className="w-full md:w-auto grid grid-cols-1 sm:flex sm:flex-wrap gap-3 shrink-0">
            <a
              href={`tel:${settings.contactPhone}`}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 bg-[#D35400] hover:bg-[#FF9933] hover:text-[#29231F] text-white font-semibold rounded-lg text-sm transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>Call {settings.contactPhone}</span>
            </a>
            <a
              href="/ask-question"
              onClick={(e) => {
                e.preventDefault();
                navigate('/ask-question');
              }}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 bg-white/10 hover:bg-white/20 border border-[#D4AF37]/50 text-white font-semibold rounded-lg text-sm transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span>Ask a Question</span>
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                navigate('/contact');
              }}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-lg text-sm transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>Contact Desk</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
