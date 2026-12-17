import React, { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Compass, Heart, Search, ShieldCheck, Sparkles } from 'lucide-react';
import {
  CALCULATOR_CATALOG,
  CALCULATOR_CATEGORIES,
  type CalculatorCategoryId,
} from '../data/calculatorCatalog';
import { useApp } from '../contexts/AppContext';
import { CALCULATOR_CATEGORY_HI, CALCULATOR_TRANSLATIONS_HI } from '../i18n/astrologyHindi';

interface CalculatorsPageProps {
  navigate: (path: string) => void;
}

export const CalculatorsPage: React.FC<CalculatorsPageProps> = ({ navigate }) => {
  const { language, t } = useApp();
  const isHi = language === 'hi';
  const [selectedCategory, setSelectedCategory] = useState<CalculatorCategoryId | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState(() => new URLSearchParams(window.location.search).get('q') || '');

  const filteredByCategory = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return CALCULATOR_CATEGORIES.filter((cat) => selectedCategory === 'all' || cat.id === selectedCategory)
      .map((cat) => ({
        ...cat,
        items: CALCULATOR_CATALOG.filter((c) => {
          if (c.category !== cat.id) return false;
          if (!q) return true;
          const hi = CALCULATOR_TRANSLATIONS_HI[c.id];
          return (
            c.title.toLowerCase().includes(q) ||
            c.subtitle.toLowerCase().includes(q) ||
            c.keywords.toLowerCase().includes(q) ||
            (hi?.title.toLowerCase().includes(q) ?? false) ||
            (hi?.subtitle.toLowerCase().includes(q) ?? false)
          );
        }),
      }))
      .filter((group) => group.items.length > 0);
  }, [selectedCategory, searchTerm]);

  const categoryIcon = (id: CalculatorCategoryId) => {
    switch (id) {
      case 'vedic_charts':
        return <Compass className="w-5 h-5 text-[#D35400]" />;
      case 'dasha_dosha_jaimini':
        return <ShieldCheck className="w-5 h-5 text-[#D35400]" />;
      case 'numerology_utilities':
        return <Calculator className="w-5 h-5 text-[#D35400]" />;
      case 'compatibility_lunar':
        return <Heart className="w-5 h-5 text-[#D35400]" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
            {isHi
              ? '25 वैदिक ज्योतिष व अंकज्योतिष कैलकुलेटर · स्विस एफेमेरिस द्वारा संचालित'
              : '25 Dedicated Vedic & Numerology Calculators · Powered Locally by Swiss Ephemeris'}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16]" style={{ textWrap: 'balance' }}>
            {t('calculatorsPageTitle')}
          </h1>
          <p className="text-sm sm:text-base text-[#4B3F36] leading-relaxed">
            {isHi
              ? 'प्रत्येक कैलकुलेटर अपने अलग पेज पर संपूर्ण वैदिक विधि, सटीक गणित और सामान्य प्रश्नों (FAQ) के साथ खुलता है। अपनी गणना हेतु कोई भी टूल चुनें।'
              : 'Every calculator below opens on its own dedicated page with complete Vedic methodology, local astronomical or Chaldean math, and FAQs. Select any tool to calculate your result.'}
          </p>
        </div>

        <div className="relative w-full lg:w-80 shrink-0">
          <Search className="w-4 h-4 text-[#6B5E54] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={isHi ? 'कैलकुलेटर खोजें (जैसे मंगल, साढ़ेसाती)...' : 'Find a calculator (e.g. Mangal, Lo Shu)...'}
            aria-label="Search Vedic calculators"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#D4C3A8] rounded-xl focus:outline-none focus:border-[#641E16]"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex overflow-x-auto gap-2 border-b border-[#E8DAC3] pb-3">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
            selectedCategory === 'all'
              ? 'bg-[#641E16] text-white'
              : 'bg-white border border-[#E5D5B8] text-[#4B3F36] hover:border-[#641E16]'
          }`}
        >
          {isHi ? 'सभी 25 कैलकुलेटर' : 'All 25 Calculators'}
        </button>
        {CALCULATOR_CATEGORIES.map((cat) => {
          const count = CALCULATOR_CATALOG.filter((c) => c.category === cat.id).length;
          const label = isHi ? CALCULATOR_CATEGORY_HI[cat.id]?.label || cat.label : cat.label;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-[#641E16] text-white'
                  : 'bg-white border border-[#E5D5B8] text-[#4B3F36] hover:border-[#641E16]'
              }`}
            >
              {label} ({count})
            </button>
          );
        })}
      </div>

      {/* Categorized Dedicated Calculator Grid */}
      {filteredByCategory.length === 0 ? (
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-10 text-center text-sm text-[#6B5E54]">
          {isHi
            ? `“${searchTerm}” से संबंधित कोई कैलकुलेटर नहीं मिला। नक्षत्र, दशा, प्रेम या मूलांक खोजकर देखें।`
            : `No calculators matched “${searchTerm}”. Try searching for Nakshatra, Dasha, Love, or Mulank.`}
        </div>
      ) : (
        <div className="space-y-10">
          {filteredByCategory.map((group) => {
            const groupHi = CALCULATOR_CATEGORY_HI[group.id];
            return (
              <section key={group.id} className="space-y-4">
                <div className="flex items-center gap-2.5 border-b border-[#EFE3CE] pb-2">
                  {categoryIcon(group.id)}
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#641E16]">
                      {isHi && groupHi ? groupHi.label : group.label}
                    </h2>
                    <p className="text-xs text-[#6B5E54]">
                      {isHi && groupHi ? groupHi.description : group.description}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {group.items.map((calc) => {
                    const hiItem = CALCULATOR_TRANSLATIONS_HI[calc.id];
                    return (
                      <a
                        key={calc.id}
                        href={calc.path}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(calc.path);
                        }}
                        className="group bg-white border border-[#E5D5B8] hover:border-[#D35400] rounded-2xl p-5 flex flex-col justify-between gap-3 transition-colors"
                      >
                        <div className="space-y-2">
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D35400]">
                            {calc.kind === 'birth_ephemeris' || calc.kind === 'live_ephemeris'
                              ? isHi
                                ? 'स्विस एफेमेरिस गणित'
                                : 'Swiss Ephemeris'
                              : isHi
                                ? 'वैदिक व कैल्डियन गणित'
                                : 'Vedic & Chaldean Math'}
                          </div>
                          <h3 className="font-display text-xl font-bold text-[#641E16] group-hover:text-[#D35400] transition-colors">
                            {isHi && hiItem ? hiItem.title : calc.title}
                          </h3>
                          <p className="text-xs text-[#4B3F36] leading-relaxed line-clamp-2">
                            {isHi && hiItem ? hiItem.subtitle : calc.subtitle}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-[#F5EBDC] flex items-center justify-between text-xs font-semibold text-[#641E16]">
                          <span>{isHi ? 'कैलकुलेटर खोलें' : 'Open Calculator'}</span>
                          <ArrowRight className="w-4 h-4 text-[#D35400] transition-transform group-hover:translate-x-1" />
                        </div>
                      </a>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Quick Cross-Navigation */}
      <div className="bg-[#FFFDF9] border border-[#E5D5B8] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D35400]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isHi ? 'व्यक्तिगत परामर्श चाहिए?' : 'Need Personalized Guidance?'}</span>
          </div>
          <p className="text-sm text-[#4B3F36]">
            {isHi
              ? 'अपनी संपूर्ण D1–D60 कुंडली PDF डाउनलोड करें या सुश्री बाला व श्री राजेश कौशिक जी से परामर्श लें।'
              : 'Generate your complete D1–D60 Kundli PDF or speak with Ms. Bala & Mr. Rajesh Kaushik.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href="/kundli"
            onClick={(e) => {
              e.preventDefault();
              navigate('/kundli');
            }}
            className="px-4 py-2 bg-[#641E16] text-white text-xs font-semibold rounded-lg"
          >
            {isHi ? 'संपूर्ण कुंडली व PDF' : 'Full Kundli & PDF'}
          </a>
          <a
            href="/sade-sati-report"
            onClick={(e) => {
              e.preventDefault();
              navigate('/sade-sati-report');
            }}
            className="px-4 py-2 bg-white border border-[#D4C3A8] text-[#641E16] text-xs font-semibold rounded-lg"
          >
            {isHi ? 'साढ़ेसाती रिपोर्ट' : 'Sade Sati Report'}
          </a>
          <a
            href="/varshaphal"
            onClick={(e) => {
              e.preventDefault();
              navigate('/varshaphal');
            }}
            className="px-4 py-2 bg-white border border-[#D4C3A8] text-[#641E16] text-xs font-semibold rounded-lg"
          >
            {isHi ? 'वर्षफल कुंडली' : 'Varshaphal'}
          </a>
          <a
            href="/lal-kitab"
            onClick={(e) => {
              e.preventDefault();
              navigate('/lal-kitab');
            }}
            className="px-4 py-2 bg-white border border-[#D4C3A8] text-[#641E16] text-xs font-semibold rounded-lg"
          >
            {isHi ? 'लाल किताब व उपाय' : 'Lal Kitab Remedies'}
          </a>
          <a
            href="/astrologers"
            onClick={(e) => {
              e.preventDefault();
              navigate('/astrologers');
            }}
            className="px-4 py-2 bg-[#D35400] text-white text-xs font-semibold rounded-lg"
          >
            {isHi ? 'ज्योतिषी से बात करें' : 'Consult Astrologers'}
          </a>
        </div>
      </div>
    </div>
  );
};
