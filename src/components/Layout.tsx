import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Menu, ShoppingBag, Tag, Trash2, User, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import type { SupportedLanguage } from '../i18n/translations';
import { CALCULATOR_CATALOG, CALCULATOR_CATEGORIES } from '../data/calculatorCatalog';
import { TAROT_SPREADS } from '../data/tarotCatalog';
import { AuthModal } from './AuthModal';

interface LayoutProps {
  currentPath: string;
  navigate: (path: string) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentPath, navigate, children }) => {
  const {
    isAuthenticated,
    isProfileComplete,
    userDoc,
    isAdmin,
    settings,
    activeCampaigns,
    t,
    language,
    setLanguage,
    cart,
    cartOpen,
    setCartOpen,
    removeFromCart,
    updateCartQty,
    openAuthModal,
    signOutUser,
    toast,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileFreeOpen, setMobileFreeOpen] = useState(true);
  const [mobileCalcOpen, setMobileCalcOpen] = useState(false);
  const [freeDropdownOpen, setFreeDropdownOpen] = useState(false);
  const [calcDropdownOpen, setCalcDropdownOpen] = useState(false);
  const [promoDismissed, setPromoDismissed] = useState(false);
  const freeMenuRef = useRef<HTMLDivElement | null>(null);
  const freePanelRef = useRef<HTMLDivElement | null>(null);
  const freeCloseTimerRef = useRef<number | null>(null);
  const calcMenuRef = useRef<HTMLDivElement | null>(null);
  const calcPanelRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const featuredCampaign = activeCampaigns[0];

  const openFreeDropdown = () => {
    if (freeCloseTimerRef.current !== null) {
      window.clearTimeout(freeCloseTimerRef.current);
      freeCloseTimerRef.current = null;
    }
    setCalcDropdownOpen(false);
    setFreeDropdownOpen(true);
  };

  const scheduleCloseFreeDropdown = () => {
    if (freeCloseTimerRef.current !== null) {
      window.clearTimeout(freeCloseTimerRef.current);
    }
    freeCloseTimerRef.current = window.setTimeout(() => {
      setFreeDropdownOpen(false);
      freeCloseTimerRef.current = null;
    }, 220);
  };

  const openCalcDropdown = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setFreeDropdownOpen(false);
    setCalcDropdownOpen(true);
  };

  const scheduleCloseCalcDropdown = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setCalcDropdownOpen(false);
      closeTimerRef.current = null;
    }, 220);
  };

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      const inFree = freeMenuRef.current?.contains(target) || freePanelRef.current?.contains(target);
      const inCalc = calcMenuRef.current?.contains(target) || calcPanelRef.current?.contains(target);
      if (!inFree) setFreeDropdownOpen(false);
      if (!inCalc) setCalcDropdownOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFreeDropdownOpen(false);
        setCalcDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
      if (freeCloseTimerRef.current !== null) window.clearTimeout(freeCloseTimerRef.current);
    };
  }, []);

  const navLinks = [
    { label: t('navConsultations'), path: '/astrologers' },
    { label: 'Free Services', path: '/free-services' },
    { label: t('navHawan'), path: '/hawan' },
    { label: t('navBaglamukhiHawan'), path: '/baglamukhi-hawan' },
    { label: t('navCalculators'), path: '/calculators' },
    { label: t('navShop'), path: '/shop' },
    { label: t('navBlog'), path: '/blog' },
  ];

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce(
    (acc, item) => acc + (item.product.discountPriceInr ?? item.product.priceInr) * item.quantity,
    0,
  );

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    setFreeDropdownOpen(false);
    setCalcDropdownOpen(false);
    navigate(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9EF] text-[#29231F] overflow-x-clip">
      {featuredCampaign && !promoDismissed && (
        <div className="bg-[#641E16] text-[#FFF9EF] border-b border-[#8E2A1F] text-xs px-3 sm:px-4 py-1.5 sm:py-2">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#D35400] text-white font-semibold uppercase tracking-wider text-[10px]">
                <Tag className="w-3 h-3" />
                <span>{featuredCampaign.badge}</span>
              </span>
              <span className="font-medium break-words">{featuredCampaign.message}</span>
              {featuredCampaign.couponCode && (
                <span className="font-mono font-bold text-[#FACC15] border border-[#FACC15]/40 px-1.5 py-0.5 rounded">
                  Code: {featuredCampaign.couponCode}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 sm:gap-3 ml-auto shrink-0">
              <a
                href={featuredCampaign.ctaPath || '/shop'}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(featuredCampaign.ctaPath || '/shop');
                }}
                className="font-semibold text-[#FF9933] hover:underline whitespace-nowrap"
              >
                {featuredCampaign.ctaLabel || 'Explore Offer'} →
              </a>
              <button
                type="button"
                onClick={() => setPromoDismissed(true)}
                aria-label="Dismiss promotion"
                className="min-w-[28px] min-h-[28px] inline-flex items-center justify-center text-[#E8DAC3] hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Strictly conforms to 3-Zone Top Bar Contract: [Brand] — [links] — [1 primary action] */}
      <header className="sticky top-0 z-40 bg-[#FFF9EF]/95 backdrop-blur border-b border-[#E8DAC3]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3 xl:gap-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            className="inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 group min-w-0"
          >
            <img
              src="/assets/aistudio/dashamarg2_66bde574.png"
              alt={`${settings.brandName} emblem`}
              className="w-9 h-9 sm:w-11 sm:h-11 object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
            />
            <span className="flex flex-col leading-none">
              <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#641E16]">
                {settings.brandName}
              </span>
              <span className="text-[8px] sm:text-[9px] font-semibold uppercase tracking-[0.18em] sm:tracking-[0.2em] text-[#D35400] mt-0.5">
                Vedic Jyotish
              </span>
            </span>
          </a>

          <nav className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-sm font-medium text-[#4B3F36] h-16">
            {navLinks.map((link) => {
              if (link.path === '/free-services') {
                const isFreeActive =
                  currentPath === '/kundli' ||
                  currentPath === '/kundli-matching' ||
                  currentPath === '/panchang' ||
                  currentPath === '/horoscope' ||
                  currentPath.startsWith('/horoscope/') ||
                  currentPath === '/sade-sati-report' ||
                  currentPath === '/varshaphal' ||
                  currentPath === '/lal-kitab' ||
                  currentPath === '/tarot' ||
                  currentPath.startsWith('/tarot/');
                return (
                  <div
                    key={link.path}
                    ref={freeMenuRef}
                    className="h-full flex items-center gap-0.5"
                    onMouseEnter={openFreeDropdown}
                    onMouseLeave={scheduleCloseFreeDropdown}
                  >
                    <a
                      href="/kundli"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav('/kundli');
                      }}
                      className={`inline-flex items-center whitespace-nowrap shrink-0 h-full border-b-2 transition-colors ${
                        isFreeActive || freeDropdownOpen
                          ? 'border-[#D35400] text-[#641E16] font-semibold'
                          : 'border-transparent hover:text-[#D35400]'
                      }`}
                    >
                      <span>{link.label}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => (freeDropdownOpen ? setFreeDropdownOpen(false) : openFreeDropdown())}
                      aria-expanded={freeDropdownOpen}
                      aria-haspopup="true"
                      aria-label="Toggle Free Services menu"
                      className={`p-1 rounded hover:text-[#D35400] transition-colors ${
                        isFreeActive || freeDropdownOpen ? 'text-[#641E16]' : 'text-[#4B3F36]'
                      }`}
                    >
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${freeDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                );
              }
              if (link.path === '/calculators') {
                const isCalcActive = currentPath === '/calculators' || currentPath.startsWith('/calculators/');
                return (
                  <div
                    key={link.path}
                    ref={calcMenuRef}
                    className="h-full flex items-center gap-0.5"
                    onMouseEnter={openCalcDropdown}
                    onMouseLeave={scheduleCloseCalcDropdown}
                  >
                    <a
                      href="/calculators"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav('/calculators');
                      }}
                      className={`inline-flex items-center whitespace-nowrap shrink-0 h-full border-b-2 transition-colors ${
                        isCalcActive || calcDropdownOpen
                          ? 'border-[#D35400] text-[#641E16] font-semibold'
                          : 'border-transparent hover:text-[#D35400]'
                      }`}
                    >
                      <span>{link.label}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => (calcDropdownOpen ? setCalcDropdownOpen(false) : openCalcDropdown())}
                      aria-expanded={calcDropdownOpen}
                      aria-haspopup="true"
                      aria-label="Toggle Calculators menu"
                      className={`p-1 rounded hover:text-[#D35400] transition-colors ${
                        isCalcActive || calcDropdownOpen ? 'text-[#641E16]' : 'text-[#4B3F36]'
                      }`}
                    >
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${calcDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                );
              }
              return (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(link.path);
                  }}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    currentPath === link.path
                      ? 'border-[#D35400] text-[#641E16] font-semibold'
                      : 'border-transparent hover:text-[#D35400]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:inline-flex items-center rounded-lg border border-[#D4C3A8] bg-white p-0.5 text-[11px] font-semibold shrink-0">
              {(['en', 'hi'] as SupportedLanguage[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    language === lang ? 'bg-[#641E16] text-white' : 'text-[#4B3F36] hover:text-[#D35400]'
                  }`}
                >
                  {lang === 'en' ? 'EN' : 'हिन्दी'}
                </button>
              ))}
            </div>
            {cartCount > 0 && (
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label="Open shopping bag"
                className="relative p-2 text-[#641E16] hover:text-[#D35400] transition-colors shrink-0"
              >
                <ShoppingBag className="w-5 h-5" />
                <span className="ml-1 text-xs font-mono tabular-nums font-semibold">{cartCount}</span>
              </button>
            )}

            {isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <a
                  href="/dashboard"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('/dashboard');
                  }}
                  title={userDoc?.email || 'My Account'}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    currentPath === '/dashboard'
                      ? 'bg-[#D35400] text-white'
                      : 'bg-[#641E16] hover:bg-[#D35400] text-[#FFF9EF]'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>My Account</span>
                  {!isProfileComplete && (
                    <span className="w-2 h-2 rounded-full bg-[#FACC15]" aria-label="Profile incomplete" />
                  )}
                </a>
                <button
                  type="button"
                  onClick={() => {
                    signOutUser();
                    if (currentPath === '/admin' || currentPath === '/astrologer') {
                      handleNav('/');
                    }
                  }}
                  aria-label="Logout"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#641E16] bg-white hover:bg-[#641E16] hover:text-white border border-[#D4C3A8] hover:border-[#641E16] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="hidden sm:inline-flex items-center px-4 py-2 text-sm font-semibold text-[#FFF9EF] bg-[#641E16] hover:bg-[#D35400] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Register / Sign In
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 text-[#641E16] rounded-lg border border-[#E8DAC3]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Free Services Mega-Dropdown (mounted in DOM for crawlability; visually revealed on hover/open) */}
        <div
          ref={freePanelRef}
          aria-hidden={!freeDropdownOpen}
          onMouseEnter={openFreeDropdown}
          onMouseLeave={scheduleCloseFreeDropdown}
          className={`hidden lg:block absolute left-1/2 -translate-x-1/2 top-full w-[min(96vw,920px)] z-50 pt-1.5 transition-opacity duration-150 ${
            freeDropdownOpen ? 'visible opacity-100 pointer-events-auto' : 'invisible opacity-0 pointer-events-none'
          }`}
        >
          <div className="bg-white border border-[#E5D5B8] rounded-2xl shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#EFE3CE] pb-3">
              <div>
                <div className="font-display text-lg font-bold text-[#641E16]">
                  Free Vedic Astrology &amp; Tarot Services
                </div>
                <div className="text-xs text-[#6B5E54]">
                  Swiss Ephemeris Kundli, 36-Point Matching, Daily Panchang, Rashifal &amp; 78-Card Tarot
                </div>
              </div>
              <a
                href="/kundli"
                tabIndex={freeDropdownOpen ? 0 : -1}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('/kundli');
                }}
                className="text-xs font-semibold text-[#D35400] hover:underline whitespace-nowrap shrink-0"
              >
                Open Free Kundli →
              </a>
            </div>

            <div className="grid grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#D35400] border-b border-[#F5EBDC] pb-1">
                  Kundli &amp; Compatibility
                </div>
                <div className="space-y-1">
                  {[
                    { path: '/kundli', title: 'Free Janam Kundli', desc: 'D1–D60 charts, KP, Ashtakvarga & PDF' },
                    { path: '/kundli-matching', title: 'Kundli Matching', desc: '36-point Ashtakoota & Mangal check' },
                    { path: '/sade-sati-report', title: 'Shani Sade Sati Report', desc: 'Past, Present & Future 3 phases' },
                    { path: '/varshaphal', title: 'Varshaphal (Tajika)', desc: 'Solar Return, Muntha & Mudda Dasha' },
                    { path: '/lal-kitab', title: 'Lal Kitab & Remedies', desc: 'Pakka Ghar, Rins & daylight Upaya' },
                    { path: '/calculators', title: 'All 25 Calculators', desc: 'Dasha, Dosha, Rashi, Lo Shu & Love' },
                  ].map((item) => (
                    <a
                      key={item.path}
                      href={item.path}
                      tabIndex={freeDropdownOpen ? 0 : -1}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav(item.path);
                      }}
                      className={`block py-1.5 px-2.5 rounded-lg transition-colors ${
                        currentPath === item.path
                          ? 'bg-[#FFF4E5] text-[#641E16]'
                          : 'hover:bg-[#FAF4E8]'
                      }`}
                    >
                      <div className="text-xs font-semibold text-[#641E16]">{item.title}</div>
                      <div className="text-[11px] text-[#6B5E54]">{item.desc}</div>
                    </a>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#D35400] border-b border-[#F5EBDC] pb-1">
                  Daily Guidance &amp; Timings
                </div>
                <div className="space-y-1">
                  {[
                    { path: '/panchang', title: "Today's Panchang", desc: 'Tithi, Nakshatra, Rahu Kalam & Hora' },
                    { path: '/horoscope', title: 'Daily & Weekly Horoscopes', desc: 'All 12 Rashis + live transits' },
                  ].map((item) => (
                    <a
                      key={item.path}
                      href={item.path}
                      tabIndex={freeDropdownOpen ? 0 : -1}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav(item.path);
                      }}
                      className={`block py-1.5 px-2.5 rounded-lg transition-colors ${
                        currentPath === item.path
                          ? 'bg-[#FFF4E5] text-[#641E16]'
                          : 'hover:bg-[#FAF4E8]'
                      }`}
                    >
                      <div className="text-xs font-semibold text-[#641E16]">{item.title}</div>
                      <div className="text-[11px] text-[#6B5E54]">{item.desc}</div>
                    </a>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#D35400] border-b border-[#F5EBDC] pb-1">
                  Free Tarot Reading
                </div>
                <div className="space-y-1">
                  {TAROT_SPREADS.map((spread) => (
                    <a
                      key={spread.id}
                      href={spread.path}
                      tabIndex={freeDropdownOpen ? 0 : -1}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav(spread.path);
                      }}
                      className={`block py-1.5 px-2.5 rounded-lg text-xs transition-colors ${
                        currentPath === spread.path
                          ? 'bg-[#FFF4E5] text-[#641E16] font-semibold'
                          : 'text-[#4B3F36] hover:bg-[#FAF4E8] hover:text-[#641E16]'
                      }`}
                    >
                      {spread.shortTitle}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Calculators Mega-Dropdown (mounted in DOM for crawlability; visually revealed on hover/open) */}
        <div
          ref={calcPanelRef}
          aria-hidden={!calcDropdownOpen}
          onMouseEnter={openCalcDropdown}
          onMouseLeave={scheduleCloseCalcDropdown}
          className={`hidden lg:block absolute left-1/2 -translate-x-1/2 top-full w-[min(96vw,1060px)] z-50 pt-1.5 transition-opacity duration-150 ${
            calcDropdownOpen ? 'visible opacity-100 pointer-events-auto' : 'invisible opacity-0 pointer-events-none'
          }`}
        >
          <div className="bg-white border border-[#E5D5B8] rounded-2xl shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#EFE3CE] pb-3">
              <div>
                <div className="font-display text-lg font-bold text-[#641E16]">
                  25 Free Vedic Astrology &amp; Numerology Calculators
                </div>
                <div className="text-xs text-[#6B5E54]">
                  Every calculator has its own dedicated SEO page powered by Swiss Ephemeris &amp; Chaldean math
                </div>
              </div>
              <a
                href="/calculators"
                tabIndex={calcDropdownOpen ? 0 : -1}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('/calculators');
                }}
                className="text-xs font-semibold text-[#D35400] hover:underline whitespace-nowrap shrink-0"
              >
                View All 25 Calculators →
              </a>
            </div>

            <div className="grid grid-cols-4 gap-5">
              {CALCULATOR_CATEGORIES.map((cat) => {
                const items = CALCULATOR_CATALOG.filter((c) => c.category === cat.id);
                return (
                  <div key={cat.id} className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#D35400] border-b border-[#F5EBDC] pb-1">
                      {cat.label}
                    </div>
                    <div className="space-y-1">
                      {items.map((item) => (
                        <a
                          key={item.id}
                          href={item.path}
                          tabIndex={calcDropdownOpen ? 0 : -1}
                          onClick={(e) => {
                            e.preventDefault();
                            handleNav(item.path);
                          }}
                          className={`block py-1 px-2 rounded-md text-xs transition-colors ${
                            currentPath === item.path
                              ? 'bg-[#FFF4E5] text-[#641E16] font-semibold'
                              : 'text-[#4B3F36] hover:bg-[#FAF4E8] hover:text-[#641E16]'
                          }`}
                        >
                          {item.shortTitle}
                        </a>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E8DAC3] bg-[#FFF9EF] max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain shadow-xl">
            <div className="px-4 py-4 space-y-5">
              {/* Primary Mobile Links */}
              <div className="space-y-1">
                <div className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#D35400]">
                  Explore Dasha Marg
                </div>
                {navLinks.map((link) => {
                  const isActive =
                    link.path === '/free-services'
                      ? currentPath === '/kundli' ||
                        currentPath === '/kundli-matching' ||
                        currentPath === '/panchang' ||
                        currentPath === '/horoscope' ||
                        currentPath === '/tarot' ||
                        currentPath.startsWith('/tarot/')
                      : link.path === '/calculators'
                      ? currentPath === '/calculators' || currentPath.startsWith('/calculators/')
                      : currentPath === link.path;

                  if (link.path === '/free-services') {
                    return (
                      <div key={link.path} className="rounded-xl border border-[#E8DAC3] bg-white/80 overflow-hidden">
                        <div className="flex items-center">
                          <a
                            href="/kundli"
                            onClick={(e) => {
                              e.preventDefault();
                              handleNav('/kundli');
                            }}
                            className={`flex-1 min-h-[44px] flex items-center text-left px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                              isActive ? 'text-[#641E16] bg-[#FFF4E5]' : 'text-[#29231F]'
                            }`}
                          >
                            Free Services (Kundli, Tarot &amp; More)
                          </a>
                          <button
                            type="button"
                            onClick={() => setMobileFreeOpen((v) => !v)}
                            aria-expanded={mobileFreeOpen}
                            aria-label="Toggle free services"
                            className="min-h-[44px] px-3.5 py-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#D35400] border-l border-[#EFE3CE]"
                          >
                            <span>{mobileFreeOpen ? 'Hide' : 'Open'}</span>
                            <ChevronDown
                              className={`w-4 h-4 transition-transform ${mobileFreeOpen ? 'rotate-180' : ''}`}
                            />
                          </button>
                        </div>

                        {mobileFreeOpen && (
                          <div className="px-3 pb-3 pt-2 border-t border-[#EFE3CE] space-y-3 bg-[#FFFDF9]">
                            <div className="grid grid-cols-2 gap-1.5">
                              {[
                                ['Free Kundli', '/kundli'],
                                ['Kundli Matching', '/kundli-matching'],
                                ['Sade Sati Report', '/sade-sati-report'],
                                ['Varshaphal Tajika', '/varshaphal'],
                                ['Lal Kitab Remedies', '/lal-kitab'],
                                ["Today's Panchang", '/panchang'],
                                ['Horoscopes', '/horoscope'],
                              ].map(([lbl, p]) => (
                                <a
                                  key={p}
                                  href={p}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleNav(p);
                                  }}
                                  className={`min-h-[40px] flex items-center text-left px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors ${
                                    currentPath === p
                                      ? 'bg-[#FFF4E5] border-[#D35400] text-[#641E16] font-semibold'
                                      : 'bg-white border-[#EFE3CE] text-[#4B3F36]'
                                  }`}
                                >
                                  {lbl}
                                </a>
                              ))}
                            </div>
                            <div className="space-y-1.5">
                              <div className="text-[11px] font-bold uppercase tracking-wider text-[#D35400] px-1">
                                Free Tarot Reading
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                {TAROT_SPREADS.map((spread) => (
                                  <a
                                    key={spread.id}
                                    href={spread.path}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      handleNav(spread.path);
                                    }}
                                    className={`min-h-[40px] flex items-center text-left px-2.5 py-2 text-xs rounded-lg border transition-colors ${
                                      currentPath === spread.path
                                        ? 'bg-[#FFF4E5] border-[#D35400] text-[#641E16] font-semibold'
                                        : 'bg-white border-[#EFE3CE] text-[#4B3F36]'
                                    }`}
                                  >
                                    {spread.shortTitle}
                                  </a>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  }

                  if (link.path === '/calculators') {
                    return (
                      <div key={link.path} className="rounded-xl border border-[#E8DAC3] bg-white/80 overflow-hidden">
                        <div className="flex items-center">
                          <a
                            href="/calculators"
                            onClick={(e) => {
                              e.preventDefault();
                              handleNav('/calculators');
                            }}
                            className={`flex-1 min-h-[44px] flex items-center text-left px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                              isActive ? 'text-[#641E16] bg-[#FFF4E5]' : 'text-[#29231F]'
                            }`}
                          >
                            All 25 {link.label}
                          </a>
                          <button
                            type="button"
                            onClick={() => setMobileCalcOpen((v) => !v)}
                            aria-expanded={mobileCalcOpen}
                            aria-label="Toggle all 25 calculators"
                            className="min-h-[44px] px-3.5 py-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#D35400] border-l border-[#EFE3CE]"
                          >
                            <span>{mobileCalcOpen ? 'Hide' : 'Browse'}</span>
                            <ChevronDown
                              className={`w-4 h-4 transition-transform ${mobileCalcOpen ? 'rotate-180' : ''}`}
                            />
                          </button>
                        </div>

                        {mobileCalcOpen && (
                          <div className="px-3 pb-3 pt-2 border-t border-[#EFE3CE] space-y-3 bg-[#FFFDF9]">
                            {CALCULATOR_CATEGORIES.map((cat) => (
                              <div key={cat.id} className="space-y-1.5">
                                <div className="text-[11px] font-bold uppercase tracking-wider text-[#D35400] px-1">
                                  {cat.label}
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                                  {CALCULATOR_CATALOG.filter((c) => c.category === cat.id).map((item) => (
                                    <a
                                      key={item.id}
                                      href={item.path}
                                      onClick={(e) => {
                                        e.preventDefault();
                                        handleNav(item.path);
                                      }}
                                      className={`w-full min-h-[40px] flex items-center text-left px-2.5 py-2 text-xs rounded-lg border transition-colors ${
                                        currentPath === item.path
                                          ? 'bg-[#FFF4E5] border-[#D35400] text-[#641E16] font-semibold'
                                          : 'bg-white border-[#EFE3CE] text-[#4B3F36] hover:border-[#D4C3A8]'
                                      }`}
                                    >
                                      {item.shortTitle}
                                    </a>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <a
                      key={link.path}
                      href={link.path}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav(link.path);
                      }}
                      className={`w-full min-h-[44px] flex items-center text-left px-3.5 py-2.5 text-sm font-medium rounded-xl transition-colors ${
                        isActive
                          ? 'bg-[#FFF4E5] text-[#641E16] font-semibold border border-[#F0D3AE]'
                          : 'text-[#29231F] hover:bg-[#F5EBD6]'
                      }`}
                    >
                      {link.label}
                    </a>
                  );
                })}
              </div>

              {/* Free Astrology & Services Quick Links */}
              <div className="pt-3 border-t border-[#E8DAC3] space-y-2">
                <div className="px-2 text-[11px] font-bold uppercase tracking-wider text-[#6B5E54]">
                  Services &amp; Horoscopes
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs font-medium">
                  {[
                    ['Kundli Matching', '/kundli-matching'],
                    ["Today's Panchang", '/panchang'],
                    ['Horoscopes', '/horoscope'],
                    ['Ask Astrologer', '/ask-question'],
                    ['Book Appointment', '/appointments'],
                    ['Spiritual Services', '/spiritual-services'],
                    ['Mohali Jyotish', '/astrologer-in-mohali'],
                    ['Contact Us', '/contact'],
                  ].map(([label, path]) => (
                    <a
                      key={path}
                      href={path}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav(path);
                      }}
                      className={`min-h-[42px] flex items-center text-left px-3 py-2 rounded-xl border transition-colors ${
                        currentPath === path
                          ? 'bg-[#FFF4E5] border-[#D35400] text-[#641E16] font-semibold'
                          : 'bg-white border-[#E8DAC3] text-[#4B3F36] hover:border-[#D4C3A8]'
                      }`}
                    >
                      {label}
                    </a>
                  ))}
                </div>
              </div>

              {/* Language & Account Actions */}
              <div className="pt-3 border-t border-[#E8DAC3] space-y-3">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-[#6B5E54]">Language</span>
                  <div className="flex items-center gap-1.5">
                    {(['en', 'hi'] as SupportedLanguage[]).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setLanguage(lang)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                          language === lang
                            ? 'bg-[#641E16] border-[#641E16] text-white'
                            : 'bg-white border-[#D4C3A8] text-[#4B3F36]'
                        }`}
                      >
                        {lang === 'en' ? 'EN' : 'हिन्दी'}
                      </button>
                    ))}
                  </div>
                </div>

                {isAuthenticated ? (
                  <div className="space-y-2.5">
                    <div className="px-3 py-2.5 bg-white border border-[#E5D5B8] rounded-xl">
                      <div className="text-sm font-semibold text-[#641E16] truncate">
                        {userDoc?.displayName || 'Devotee'}
                      </div>
                      {userDoc?.email && (
                        <div className="text-xs text-[#6B5E54] truncate">
                          {userDoc.email}
                        </div>
                      )}
                    </div>

                    {!isProfileComplete && (
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          openAuthModal('complete');
                        }}
                        className="w-full min-h-[42px] py-2 px-3 text-xs font-semibold text-[#6E2C00] bg-[#FFF4E5] border border-[#F5B041] rounded-xl"
                      >
                        Action Needed: Add Mobile Number →
                      </button>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href="/dashboard"
                        onClick={(e) => {
                          e.preventDefault();
                          handleNav('/dashboard');
                        }}
                        className="min-h-[44px] py-2.5 px-3 inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-white bg-[#641E16] hover:bg-[#D35400] rounded-xl transition-colors"
                      >
                        <User className="w-4 h-4" />
                        <span>My Account</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          signOutUser();
                          if (currentPath === '/admin' || currentPath === '/astrologer') {
                            navigate('/');
                          }
                        }}
                        className="min-h-[44px] py-2.5 px-3 inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-[#641E16] bg-white border border-[#D4C3A8] hover:bg-[#FAF4E8] rounded-xl transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Logout</span>
                      </button>
                    </div>

                    {isAdmin && (
                      <a
                        href="/admin"
                        onClick={(e) => {
                          e.preventDefault();
                          handleNav('/admin');
                        }}
                        className="block w-full text-center text-xs font-semibold text-[#641E16] hover:underline py-1"
                      >
                        Admin Console
                      </a>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal('register');
                    }}
                    className="w-full min-h-[46px] py-2.5 px-4 text-sm font-semibold text-white bg-[#641E16] hover:bg-[#D35400] rounded-xl transition-colors"
                  >
                    Register / Sign In
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Quiet Editorial Footer with Complete Navigation, Language Switcher, Mohali & Chandigarh Info, & Policies */}
      <footer className="bg-[#29231F] text-[#E8DAC3] mt-16 border-t border-[#473A31]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="sm:col-span-2 lg:col-span-2 space-y-3">
            <div className="flex items-center gap-3.5">
              <img
                src="/assets/aistudio/dashamarg2_66bde574.png"
                alt={`${settings.brandName} emblem`}
                className="w-14 h-14 object-contain shrink-0 drop-shadow-[0_2px_10px_rgba(212,175,55,0.28)]"
              />
              <div>
                <div className="font-display text-2xl font-bold text-[#FFF9EF] leading-tight">
                  {settings.brandName}
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
                  Vedic Astrology · Swiss Ephemeris
                </div>
              </div>
            </div>
            <p className="text-sm text-[#C7B8A5] max-w-md leading-relaxed">
              Vedic astrology, Swiss Ephemeris Kundli calculations, Ashtakoota matching, Panchang, and live consultations featuring Ms. Bala and Mr. Rajesh Kaushik.
            </p>
            <p className="text-sm text-[#FF9933] font-medium">
              Consultation Line: {settings.contactPhone} · {settings.serviceArea}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#A89885]">Language:</span>
              {(['en', 'hi'] as SupportedLanguage[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`min-h-[34px] px-3 py-1 text-xs rounded border transition-colors ${
                    language === lang
                      ? 'bg-[#D35400] border-[#D35400] text-white'
                      : 'border-[#473A31] text-[#C7B8A5] hover:border-[#FF9933]'
                  }`}
                >
                  {lang === 'en' ? 'English' : 'हिन्दी'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <h4 className="font-semibold text-[#FFF9EF] mb-3">Free Astrology</h4>
            {[
              ['Free Kundli', '/kundli'],
              ['Kundli Matching', '/kundli-matching'],
              ['Sade Sati Report', '/sade-sati-report'],
              ['Varshaphal Tajika', '/varshaphal'],
              ['Lal Kitab & Upaya', '/lal-kitab'],
              ["Today's Panchang", '/panchang'],
              ['Zodiac Horoscopes', '/horoscope'],
              ['Free Tarot Reading', '/tarot'],
              ['Numerology & Tools', '/calculators'],
            ].map(([label, p]) => (
              <a
                key={p}
                href={p}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(p);
                }}
                className="block text-left text-[#C7B8A5] hover:text-[#FF9933]"
              >
                {label}
              </a>
            ))}
          </div>

          <div className="space-y-2 text-sm">
            <h4 className="font-semibold text-[#FFF9EF] mb-3">Consult, Hawan &amp; Shop</h4>
            {[
              ['Vedic Hawan (Online & Offline)', '/hawan'],
              ['Maa Baglamukhi Hawan', '/baglamukhi-hawan'],
              ['Talk to Astrologers', '/astrologers'],
              ['Live Consultation Room', '/consultations'],
              ['Ask a Paid Question', '/ask-question'],
              ['Book Appointment', '/appointments'],
              ['Spiritual Services', '/spiritual-services'],
              ['Rudraksha & Yantra Shop', '/shop'],
            ].map(([label, p]) => (
              <a
                key={p}
                href={p}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(p);
                }}
                className="block text-left text-[#C7B8A5] hover:text-[#FF9933]"
              >
                {label}
              </a>
            ))}
          </div>

          <div className="space-y-2 text-sm">
            <h4 className="font-semibold text-[#FFF9EF] mb-3">Locations &amp; Policies</h4>
            {[
              ['Astrologer in Mohali', '/astrologer-in-mohali'],
              ['Astrologer in Chandigarh', '/astrologer-in-chandigarh'],
              ['Contact Us', '/contact'],
              ['Privacy Policy', '/privacy-policy'],
              ['Terms & Disclaimer', '/terms'],
              ['Refund & Shipping', '/refund-policy'],
            ].map(([label, p]) => (
              <a
                key={p}
                href={p}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(p);
                }}
                className="block text-left text-[#C7B8A5] hover:text-[#FF9933]"
              >
                {label}
              </a>
            ))}
            {userDoc?.role === 'astrologer' && (
              <a
                href="/astrologer"
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('/astrologer');
                }}
                className="block text-left text-[#FF9933] hover:underline pt-1"
              >
                Astrologer Portal
              </a>
            )}
          </div>
        </div>

        <div className="border-t border-[#473A31] py-4 px-4 sm:px-6 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#A89885]">
          <span>© {new Date().getFullYear()} {settings.brandName}. Calculations powered locally by Swiss Ephemeris.</span>
          <span>Astrology guidance is cultural and advisory; not a substitute for medical, legal, or financial counsel.</span>
        </div>
      </footer>

      {/* Slide-over Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="w-full max-w-md bg-[#FFF9EF] h-full flex flex-col border-l border-[#E8DAC3]">
            <div className="px-6 py-4 border-b border-[#E8DAC3] flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#641E16]">Your Sacred Cart ({cartCount})</h3>
              <button type="button" onClick={() => setCartOpen(false)} className="p-1.5 text-[#6B5E54] hover:text-[#641E16]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cart.length === 0 ? (
                <p className="text-sm text-[#6B5E54]">Your cart is empty. Browse Rudraksha, Yantras, and Pooja Samagri in the shop.</p>
              ) : (
                cart.map((item) => {
                  const unit = item.product.discountPriceInr ?? item.product.priceInr;
                  return (
                    <div key={item.product.id} className="flex gap-4 pb-4 border-b border-[#E8DAC3]">
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-lg object-cover border border-[#E8DAC3] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-[#29231F] truncate">{item.product.name}</div>
                        <div className="text-xs text-[#6B5E54] font-mono tabular-nums mt-0.5">₹{unit.toLocaleString('en-IN')} each</div>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="w-8 h-8 rounded border border-[#D4C3A8] text-xs font-semibold"
                          >
                            -
                          </button>
                          <span className="text-xs font-mono tabular-nums px-1.5">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="w-8 h-8 rounded border border-[#D4C3A8] text-xs font-semibold"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.product.id)}
                            className="ml-auto p-1.5 text-[#6B5E54] hover:text-[#641E16]"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            {cart.length > 0 && (
              <div className="p-6 border-t border-[#E8DAC3] bg-white space-y-3">
                <div className="flex justify-between text-sm font-semibold">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums text-[#641E16]">₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    navigate('/shop?checkout=1');
                  }}
                  className="w-full py-3 bg-[#D35400] hover:bg-[#641E16] text-white font-semibold rounded-lg transition-colors"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <AuthModal />

      {/* Toast Banner */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-50 sm:max-w-sm px-4 py-3 rounded-lg border text-sm font-medium shadow-lg ${
            toast.kind === 'error'
              ? 'bg-[#641E16] text-white border-[#8E2A1F]'
              : toast.kind === 'success'
              ? 'bg-[#29231F] text-[#FFF9EF] border-[#D4AF37]'
              : 'bg-white text-[#29231F] border-[#D4C3A8]'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
};
