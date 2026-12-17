/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { KundliPage } from './pages/KundliPage';
import { MatchingPage } from './pages/MatchingPage';
import { PanchangPage } from './pages/PanchangPage';
import { HoroscopePage } from './pages/HoroscopePage';
import { CalculatorsPage } from './pages/CalculatorsPage';
import { CalculatorDetailPage } from './pages/CalculatorDetailPage';
import { AstrologersPage } from './pages/AstrologersPage';
import { ConsultationRoomPage } from './pages/ConsultationRoomPage';
import { AppointmentsPage, PaidQuestionsPage, SpiritualServicesPage } from './pages/ServicesAndBookingsPage';
import { BaglamukhiHawanPage, HawanLandingPage } from './pages/HawanPages';
import { ShopPage } from './pages/ShopPage';
import { BlogPage, ContactPage, LocalSeoPage, PolicyPage } from './pages/BlogAndSeoPages';
import { DashboardPage } from './pages/DashboardPage';
import { AstrologerPortalPage } from './pages/AstrologerPortalPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { TarotCardDetailPage, TarotPage } from './pages/TarotPage';
import { VedicReportsPage } from './pages/VedicReportsPage';
import { CALCULATOR_BY_PATH } from './data/calculatorCatalog';
import { RASHI_BY_PATH } from './data/horoscopeSeo';
import { resolveRouteSeo } from './data/seoRoutes';
import { TAROT_CARD_BY_PATH, TAROT_SPREAD_BY_PATH } from './data/tarotCatalog';

function RouterView() {
  const { settings, products, blogPosts, language } = useApp();
  const [fullPath, setFullPath] = useState(() => window.location.pathname + window.location.search);

  const navigate = (nextPath: string) => {
    if (nextPath === fullPath) return;
    window.history.pushState({}, '', nextPath);
    setFullPath(nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onPop = () => setFullPath(window.location.pathname + window.location.search);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const qIndex = fullPath.indexOf('?');
  const rawPathname = qIndex >= 0 ? fullPath.slice(0, qIndex) : fullPath;
  const search = qIndex >= 0 ? fullPath.slice(qIndex) : '';
  const pathname = (rawPathname || '/').replace(/\/+$/, '') || '/';

  useEffect(() => {
    document.documentElement.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
  }, [language]);

  useEffect(() => {
    const origin = window.location.origin;
    const seo = resolveRouteSeo(pathname, search, origin, settings.brandName, { products, blogPosts });

    document.title = seo.title;

    const setMetaTag = (selector: string, attrName: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    // Remove deprecated keywords tag if present
    document.querySelector('meta[name="keywords"]')?.remove();

    setMetaTag('meta[name="description"]', 'name', 'description', seo.description);
    setMetaTag('meta[name="robots"]', 'name', 'robots', seo.robots);
    setMetaTag('meta[property="og:type"]', 'property', 'og:type', seo.ogType);
    setMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', settings.brandName);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', seo.title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', seo.description);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', seo.canonicalUrl);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', seo.ogImage);
    setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', seo.title);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', seo.description);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', seo.ogImage);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', seo.canonicalUrl);

    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((node) => node.remove());
    if (!seo.isNotFound && seo.robots === 'index, follow') {
      for (const langCode of ['en-IN', 'hi-IN', 'x-default']) {
        const alt = document.createElement('link');
        alt.setAttribute('rel', 'alternate');
        alt.setAttribute('hreflang', langCode);
        alt.setAttribute('href', seo.canonicalUrl);
        document.head.appendChild(alt);
      }
    }

    const existingRouteLd = document.getElementById('route-jsonld');
    if (seo.jsonLd) {
      document.getElementById('base-org-jsonld')?.remove();
      const ldEl = existingRouteLd || document.createElement('script');
      ldEl.id = 'route-jsonld';
      ldEl.setAttribute('type', 'application/ld+json');
      ldEl.textContent = JSON.stringify(seo.jsonLd);
      if (!existingRouteLd) document.head.appendChild(ldEl);
    } else if (existingRouteLd) {
      existingRouteLd.remove();
    }
  }, [pathname, search, settings.brandName, products, blogPosts]);

  const renderPage = () => {
    const calcDef = CALCULATOR_BY_PATH[pathname];
    if (calcDef) {
      return <CalculatorDetailPage calculator={calcDef} navigate={navigate} />;
    }

    const rashiDef = RASHI_BY_PATH[pathname];
    if (rashiDef) {
      return <HoroscopePage selectedRashi={rashiDef} navigate={navigate} />;
    }

    const tarotDef = TAROT_SPREAD_BY_PATH[pathname];
    if (tarotDef) {
      return <TarotPage spread={tarotDef} navigate={navigate} />;
    }

    const tarotCardDef = TAROT_CARD_BY_PATH[pathname];
    if (tarotCardDef) {
      return <TarotCardDetailPage entry={tarotCardDef} navigate={navigate} />;
    }

    if (pathname.startsWith('/shop/')) {
      const slug = pathname.slice('/shop/'.length);
      if (products.some((p) => p.slug === slug && p.isActive)) {
        return <ShopPage productSlug={slug} navigate={navigate} />;
      }
    }

    if (pathname.startsWith('/blog/')) {
      const slug = pathname.slice('/blog/'.length);
      if (blogPosts.some((b) => b.slug === slug && b.published)) {
        return <BlogPage postSlug={slug} navigate={navigate} />;
      }
    }

    switch (pathname) {
      case '/':
        return <HomePage navigate={navigate} />;
      case '/kundli':
        return <KundliPage navigate={navigate} />;
      case '/kundli-matching':
        return <MatchingPage navigate={navigate} />;
      case '/panchang':
        return <PanchangPage navigate={navigate} />;
      case '/horoscope':
        return <HoroscopePage navigate={navigate} />;
      case '/sade-sati-report':
        return <VedicReportsPage reportType="sade-sati" navigate={navigate} />;
      case '/varshaphal':
        return <VedicReportsPage reportType="varshaphal" navigate={navigate} />;
      case '/lal-kitab':
        return <VedicReportsPage reportType="lal-kitab" navigate={navigate} />;
      case '/calculators':
        return <CalculatorsPage navigate={navigate} />;
      case '/hawan':
        return <HawanLandingPage navigate={navigate} />;
      case '/baglamukhi-hawan':
        return <BaglamukhiHawanPage navigate={navigate} />;
      case '/astrologers':
        return <AstrologersPage navigate={navigate} />;
      case '/consultations':
        return <ConsultationRoomPage navigate={navigate} />;
      case '/ask-question':
        return <PaidQuestionsPage navigate={navigate} />;
      case '/appointments':
        return <AppointmentsPage navigate={navigate} />;
      case '/spiritual-services':
        return <SpiritualServicesPage navigate={navigate} />;
      case '/shop':
        return <ShopPage navigate={navigate} />;
      case '/blog':
        return <BlogPage navigate={navigate} />;
      case '/astrologer-in-mohali':
        return <LocalSeoPage city="Mohali" navigate={navigate} />;
      case '/astrologer-in-chandigarh':
        return <LocalSeoPage city="Chandigarh" navigate={navigate} />;
      case '/contact':
        return <ContactPage />;
      case '/privacy-policy':
        return <PolicyPage kind="privacy" />;
      case '/terms':
        return <PolicyPage kind="terms" />;
      case '/refund-policy':
        return <PolicyPage kind="refund" />;
      case '/dashboard':
        return <DashboardPage navigate={navigate} />;
      case '/astrologer':
        return <AstrologerPortalPage navigate={navigate} />;
      case '/admin':
        return <AdminDashboardPage />;
      default:
        return (
          <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
            <h1 className="font-display text-4xl font-bold text-[#641E16]">Page Not Found</h1>
            <p className="text-sm text-[#4B3F36]">
              The requested Vedic astrology page could not be found.
            </p>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="inline-block px-5 py-2.5 bg-[#641E16] text-white text-sm font-semibold rounded-lg"
            >
              Return to Homepage
            </a>
          </div>
        );
    }
  };

  return (
    <Layout currentPath={pathname} navigate={navigate}>
      {renderPage()}
    </Layout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <RouterView />
      </AppProvider>
    </ErrorBoundary>
  );
}
