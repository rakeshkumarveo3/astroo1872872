import {
  CONSULTATION_PACKAGES,
  INITIAL_ASTROLOGERS,
  INITIAL_BLOG_POSTS,
  INITIAL_FAQS,
  INITIAL_HOROSCOPE_TEMPLATES,
  INITIAL_PRODUCTS,
  QUESTION_PACKAGES,
  SPIRITUAL_SERVICES,
  type AstrologerProfile,
  type BlogPostEntry,
  type ConsultationPackageItem,
  type QuestionPackageItem,
  type SpiritualServiceItem,
  type StoreProduct,
} from '../data/catalog.ts';
import { CALCULATOR_BY_PATH, CALCULATOR_CATALOG } from '../data/calculatorCatalog.ts';
import { FREE_SERVICES_SEO, type FreeServiceKey } from '../data/freeServicesSeo.ts';
import {
  BAGLAMUKHI_HAWAN_FAQS,
  BAGLAMUKHI_HAWAN_PACKAGES,
  BAGLAMUKHI_TEMPLE_HERITAGE,
  HAWAN_VIDHI_STEPS,
  PITAMBARA_SAMAGRI_PILLARS,
  VEDIC_HAWAN_FAQS,
  VEDIC_HAWAN_PACKAGES,
  type HawanRitualPackage,
} from '../data/hawanCatalog.ts';
import { RASHI_BY_PATH, RASHI_SEO_LIST } from '../data/horoscopeSeo.ts';
import {
  TAROT_CARD_BY_PATH,
  TAROT_CARD_SEO_LIST,
  TAROT_SPREAD_BY_PATH,
  TAROT_SPREADS,
} from '../data/tarotCatalog.ts';

export interface SsrStoreContext {
  brandName?: string;
  contactPhone?: string;
  serviceArea?: string;
  heroHeadline?: string;
  heroSubheadline?: string;
  astrologers?: AstrologerProfile[];
  products?: StoreProduct[];
  blogPosts?: BlogPostEntry[];
  consultationPackages?: ConsultationPackageItem[];
  spiritualServices?: SpiritualServiceItem[];
  questionPackages?: QuestionPackageItem[];
  vedicHawanPackages?: HawanRitualPackage[];
  baglamukhiHawanPackages?: HawanRitualPackage[];
}

function esc(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderFaqSection(heading: string, faqs: Array<{ q?: string; question?: string; a?: string; answer?: string }>): string {
  const items = faqs
    .map((f) => {
      const q = esc(f.q ?? f.question ?? '');
      const a = esc(f.a ?? f.answer ?? '');
      return `<article><h3>${q}</h3><p>${a}</p></article>`;
    })
    .join('');
  return `<section aria-label="${esc(heading)}"><h2>${esc(heading)}</h2>${items}</section>`;
}

function renderBreadcrumbs(crumbs: Array<{ label: string; href?: string }>): string {
  const parts = crumbs
    .map((c, idx) =>
      c.href && idx < crumbs.length - 1
        ? `<a href="${esc(c.href)}">${esc(c.label)}</a>`
        : `<span>${esc(c.label)}</span>`,
    )
    .join(' / ');
  return `<nav aria-label="Breadcrumb">${parts}</nav>`;
}

export function renderSsrBodyHtml(rawPathname: string, ctx: SsrStoreContext = {}): string {
  const pathname = (rawPathname || '/').replace(/\/+$/, '') || '/';
  const brandName = ctx.brandName || 'Dasha Marg';
  const contactPhone = ctx.contactPhone || '+91-73801-23661';
  const serviceArea = ctx.serviceArea || 'India & Worldwide Online';
  const astrologers = (ctx.astrologers?.length ? ctx.astrologers : INITIAL_ASTROLOGERS).filter((a) => a.isActive);
  const products = (ctx.products?.length ? ctx.products : INITIAL_PRODUCTS).filter((p) => p.isActive);
  const blogPosts = (ctx.blogPosts?.length ? ctx.blogPosts : INITIAL_BLOG_POSTS).filter((b) => b.published);
  const consultationPackages = (ctx.consultationPackages ?? CONSULTATION_PACKAGES).filter((c) => c.isActive !== false);
  const spiritualServices = (ctx.spiritualServices ?? SPIRITUAL_SERVICES).filter((s) => s.isActive !== false);
  const questionPackages = (ctx.questionPackages ?? QUESTION_PACKAGES).filter((q) => q.isActive !== false);
  const vedicHawanPackages = (ctx.vedicHawanPackages ?? VEDIC_HAWAN_PACKAGES).filter((h) => h.isActive !== false);
  const baglamukhiHawanPackages = (ctx.baglamukhiHawanPackages ?? BAGLAMUKHI_HAWAN_PACKAGES).filter((h) => h.isActive !== false);

  const headerHtml = `<header>
    <a href="/">${esc(brandName)} — Vedic Astrology &amp; Swiss Ephemeris</a>
    <nav aria-label="Primary Navigation">
      <a href="/kundli">Free Kundli</a>
      <a href="/kundli-matching">Kundli Matching</a>
      <a href="/panchang">Today&apos;s Panchang</a>
      <a href="/horoscope">Zodiac Horoscopes</a>
      <a href="/sade-sati-report">Sade Sati Report</a>
      <a href="/varshaphal">Varshaphal Tajika</a>
      <a href="/lal-kitab">Lal Kitab</a>
      <a href="/tarot">Free Tarot Reading</a>
      <a href="/calculators">25 Calculators</a>
      <a href="/hawan">Vedic Hawan</a>
      <a href="/baglamukhi-hawan">Maa Baglamukhi Hawan</a>
      <a href="/astrologers">Talk to Astrologers</a>
      <a href="/shop">Spiritual Store</a>
      <a href="/blog">Astrology Blog</a>
    </nav>
  </header>`;

  const footerHtml = `<footer>
    <p>${esc(brandName)} · ${esc(serviceArea)} · ${esc(contactPhone)}</p>
    <nav aria-label="Footer Navigation">
      <a href="/kundli">Free Kundli</a>
      <a href="/kundli-matching">Kundli Matching</a>
      <a href="/panchang">Panchang</a>
      <a href="/horoscope">Horoscopes</a>
      <a href="/sade-sati-report">Sade Sati Report</a>
      <a href="/varshaphal">Varshaphal</a>
      <a href="/lal-kitab">Lal Kitab</a>
      <a href="/tarot">Tarot Reading</a>
      <a href="/calculators">Calculators</a>
      <a href="/astrologer-in-mohali">Astrologer in Mohali</a>
      <a href="/astrologer-in-chandigarh">Astrologer in Chandigarh</a>
      <a href="/contact">Contact</a>
      <a href="/privacy-policy">Privacy Policy</a>
      <a href="/terms">Terms</a>
      <a href="/refund-policy">Refund Policy</a>
    </nav>
  </footer>`;

  let mainHtml = '';

  const calc = CALCULATOR_BY_PATH[pathname];
  const rashi = RASHI_BY_PATH[pathname];
  const spread = TAROT_SPREAD_BY_PATH[pathname];
  const tarotCard = TAROT_CARD_BY_PATH[pathname];

  if (pathname === '/') {
    const rashiLinks = RASHI_SEO_LIST.map(
      (r) => `<li><a href="${esc(r.path)}">${esc(r.sanskritName)} (${esc(r.englishName)}) Horoscope</a></li>`,
    ).join('');
    const calcLinks = CALCULATOR_CATALOG.slice(0, 12)
      .map((c) => `<li><a href="${esc(c.path)}">${esc(c.title)}</a></li>`)
      .join('');
    const astroHtml = astrologers
      .map(
        (a) =>
          `<article><h3>${esc(a.displayName)}</h3><p>${esc(a.bio)}</p><p>Specializations: ${esc(a.specializations.join(', '))} · Chat ₹${a.chatPricePerMin}/min</p></article>`,
      )
      .join('');
    const prodHtml = products
      .map(
        (p) =>
          `<article><h3><a href="/shop/${esc(p.slug)}">${esc(p.name)}</a></h3><p>${esc(p.description)}</p><p>Price: ₹${p.discountPriceInr ?? p.priceInr}</p></article>`,
      )
      .join('');
    const blogHtml = blogPosts
      .slice(0, 6)
      .map(
        (b) =>
          `<article><h3><a href="/blog/${esc(b.slug)}">${esc(b.title)}</a></h3><p>${esc(b.excerpt)}</p></article>`,
      )
      .join('');

    mainHtml = `<main>
      <section>
        <h1>${esc(ctx.heroHeadline || 'Authentic Vedic Jyotish Powered by Swiss Ephemeris')}</h1>
        <p>${esc(ctx.heroSubheadline || 'Generate your free D1–D60 Janam Kundli, 36-point Ashtakoota matching, Daily Panchang, Rashi Horoscopes, 25 deterministic calculators, and consult live with verified Vedic astrologers Ms. Bala and Mr. Rajesh Kaushik.')}</p>
        <p><a href="/kundli">Generate Free Janam Kundli</a> · <a href="/kundli-matching">Free Kundli Matching</a> · <a href="/panchang">Today&apos;s Panchang</a> · <a href="/astrologers">Consult Astrologers</a></p>
      </section>
      <section><h2>12 Zodiac Rashi Horoscopes</h2><ul>${rashiLinks}</ul></section>
      <section><h2>25 Free Vedic &amp; Numerology Calculators</h2><ul>${calcLinks}</ul><p><a href="/calculators">View All 25 Calculators</a></p></section>
      <section><h2>Verified Vedic Astrologers</h2>${astroHtml}</section>
      <section><h2>Spiritual Store &amp; Sacred Remedies</h2>${prodHtml}</section>
      <section><h2>Vedic Astrology Journal &amp; Guides</h2>${blogHtml}</section>
      ${renderFaqSection('Frequently Asked Questions', INITIAL_FAQS)}
    </main>`;
  } else if (
    pathname === '/kundli' ||
    pathname === '/kundli-matching' ||
    pathname === '/panchang' ||
    pathname === '/horoscope' ||
    pathname === '/sade-sati-report' ||
    pathname === '/varshaphal' ||
    pathname === '/lal-kitab'
  ) {
    const keyMap: Record<string, FreeServiceKey> = {
      '/kundli': 'kundli',
      '/kundli-matching': 'kundli-matching',
      '/panchang': 'panchang',
      '/horoscope': 'horoscope',
      '/sade-sati-report': 'sade-sati',
      '/varshaphal': 'varshaphal',
      '/lal-kitab': 'lal-kitab',
    };
    const key = keyMap[pathname];
    const seo = FREE_SERVICES_SEO[key];
    const sections = seo.sections
      .map(
        (s) =>
          `<article><h3>${esc(s.heading)}</h3>${s.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}${
            s.bullets?.length ? `<ul>${s.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''
          }</article>`,
      )
      .join('');
    const rows = seo.tableRows
      .map((r) => `<tr><td>${esc(r.col1)}</td><td>${esc(r.col2)}</td><td>${esc(r.col3)}</td></tr>`)
      .join('');
    const rashiNav =
      pathname === '/horoscope'
        ? `<nav aria-label="12 Zodiac Rashis"><ul>${RASHI_SEO_LIST.map(
            (r) => `<li><a href="${esc(r.path)}">${esc(r.sanskritName)} (${esc(r.englishName)})</a></li>`,
          ).join('')}</ul></nav>`
        : '';
    const links = seo.relatedLinks
      .map((l) => `<li><a href="${esc(l.path)}">${esc(l.label)} — ${esc(l.subtitle)}</a></li>`)
      .join('');
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: seo.h1 }])}
      <h1>${esc(seo.h1)}</h1>
      <p>${esc(seo.editorialSubtitle)}</p>
      ${rashiNav}
      <section><h2>${esc(seo.editorialTitle)}</h2>${sections}</section>
      <section><h2>${esc(seo.tableTitle)}</h2><table><thead><tr><th>${esc(seo.tableColumns[0])}</th><th>${esc(seo.tableColumns[1])}</th><th>${esc(seo.tableColumns[2])}</th></tr></thead><tbody>${rows}</tbody></table></section>
      ${renderFaqSection(`${seo.h1} FAQs`, seo.faqs)}
      <section><h2>Related Astrology Tools</h2><ul>${links}</ul></section>
    </main>`;
  } else if (rashi) {
    const template = INITIAL_HOROSCOPE_TEMPLATES[rashi.key];
    const allRashiLinks = RASHI_SEO_LIST.map(
      (r) => `<li><a href="${esc(r.path)}">${esc(r.sanskritName)} (${esc(r.englishName)})</a></li>`,
    ).join('');
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Vedic Horoscopes', href: '/horoscope' }, { label: `${rashi.sanskritName} (${rashi.englishName})` }])}
      <h1>${esc(rashi.h1)}</h1>
      <p>${esc(rashi.overview)}</p>
      ${
        template
          ? `<section><h2>Today&apos;s ${esc(rashi.sanskritName)} Rashifal</h2><p><strong>General:</strong> ${esc(template.general)}</p><p><strong>Love:</strong> ${esc(template.love)}</p><p><strong>Career:</strong> ${esc(template.career)}</p><p><strong>Finance:</strong> ${esc(template.finance)}</p></section>`
          : ''
      }
      <section><h2>${esc(rashi.sanskritName)} Love, Career &amp; Vedic Remedies</h2><p>${esc(rashi.loveGuidance)}</p><p>${esc(rashi.careerGuidance)}</p><p><strong>Ruling Graha:</strong> ${esc(rashi.rulingGraha)} · <strong>Nakshatras:</strong> ${esc(rashi.nakshatras)} · <strong>Lucky Day:</strong> ${esc(rashi.luckyDay)} · <strong>Mantra:</strong> ${esc(rashi.mantra)}</p><p>${esc(rashi.remedyNote)}</p></section>
      ${renderFaqSection(`${rashi.sanskritName} Horoscope FAQs`, rashi.faqs)}
      <nav aria-label="All 12 Rashis"><h2>Explore All 12 Rashis</h2><ul>${allRashiLinks}</ul></nav>
    </main>`;
  } else if (pathname === '/calculators') {
    const items = CALCULATOR_CATALOG.map(
      (c) => `<li><a href="${esc(c.path)}">${esc(c.title)}</a> — ${esc(c.subtitle)}</li>`,
    ).join('');
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: '25 Free Vedic & Numerology Calculators' }])}
      <h1>25 Free Vedic Astrology &amp; Numerology Calculators</h1>
      <p>Instant deterministic calculators powered by Swiss Ephemeris C libraries and Chaldean/Anka Jyotish mathematics—no signup required.</p>
      <ul>${items}</ul>
    </main>`;
  } else if (calc) {
    const siblings = CALCULATOR_CATALOG.filter((c) => c.category === calc.category && c.id !== calc.id)
      .slice(0, 6)
      .map((c) => `<li><a href="${esc(c.path)}">${esc(c.title)}</a></li>`)
      .join('');
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Calculators', href: '/calculators' }, { label: calc.shortTitle }])}
      <h1>${esc(calc.h1)}</h1>
      <p>${esc(calc.subtitle)}</p>
      <section><h2>How ${esc(calc.shortTitle)} Works</h2><p>${esc(calc.overview)}</p><p>${esc(calc.deepGuide)}</p><ul>${calc.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul><p>${esc(calc.formulaNote)}</p></section>
      ${renderFaqSection(`${calc.shortTitle} FAQs`, calc.faqs)}
      <section><h2>Related Calculators</h2><ul>${siblings}</ul></section>
    </main>`;
  } else if (spread) {
    const spreadLinks = TAROT_SPREADS.filter((s) => s.id !== spread.id)
      .map((s) => `<li><a href="${esc(s.path)}">${esc(s.shortTitle)} — ${esc(s.summaryCardText)}</a></li>`)
      .join('');
    const cardLinks =
      spread.id === 'hub'
        ? `<section><h2>78 Tarot Card Meanings</h2><ul>${TAROT_CARD_SEO_LIST.map(
            (c) => `<li><a href="${esc(c.path)}">${esc(c.card.roman)}. ${esc(c.card.name)} Meaning</a></li>`,
          ).join('')}</ul></section>`
        : '';
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Free Tarot Reading', href: '/tarot' }, ...(spread.id === 'hub' ? [] : [{ label: spread.shortTitle }])])}
      <h1>${esc(spread.h1)}</h1>
      <p>${esc(spread.heroSubtitle)}</p>
      <section>${spread.editorialSections.map((s) => `<article><h2>${esc(s.heading)}</h2>${s.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}</article>`).join('')}</section>
      ${renderFaqSection(spread.faqHeading, spread.faqs)}
      <section><h2>More Tarot Readings</h2><ul>${spreadLinks}</ul></section>
      ${cardLinks}
    </main>`;
  } else if (tarotCard) {
    const { card } = tarotCard;
    const idx = TAROT_CARD_SEO_LIST.findIndex((c) => c.slug === tarotCard.slug);
    const siblings = TAROT_CARD_SEO_LIST.filter((_, i) => i !== idx)
      .slice(Math.max(0, idx - 2), Math.max(0, idx - 2) + 6)
      .map((s) => `<li><a href="${esc(s.path)}">${esc(s.card.name)} Tarot Meaning</a></li>`)
      .join('');
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Free Tarot Reading', href: '/tarot' }, { label: card.name }])}
      <h1>${esc(tarotCard.h1)}</h1>
      <p>${esc(tarotCard.seoDescription)}</p>
      <section><h2>Upright &amp; Reversed Meanings</h2><p><strong>Upright:</strong> ${esc(card.uprightMeaning)}</p><p><strong>Reversed:</strong> ${esc(card.reversedMeaning)}</p></section>
      <section><h2>Love, Career &amp; Yes/No Polarity</h2><p><strong>Love Upright:</strong> ${esc(card.loveUpright)}</p><p><strong>Love Reversed:</strong> ${esc(card.loveReversed)}</p><p><strong>Career:</strong> ${esc(card.careerAdvice)}</p><p>Upright Yes/No: ${esc(card.yesNoUpright)} · Reversed Yes/No: ${esc(card.yesNoReversed)}</p></section>
      ${renderFaqSection(`${card.name} FAQs`, tarotCard.faqs)}
      <section><h2>Related Tarot Cards</h2><ul>${siblings}</ul></section>
    </main>`;
  } else if (pathname === '/hawan' || pathname === '/baglamukhi-hawan') {
    const isBagla = pathname === '/baglamukhi-hawan';
    const pkgs = isBagla ? baglamukhiHawanPackages : vedicHawanPackages;
    const faqs = isBagla ? BAGLAMUKHI_HAWAN_FAQS : VEDIC_HAWAN_FAQS;
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: isBagla ? 'Maa Baglamukhi Hawan' : 'Vedic Hawan' }])}
      <h1>${esc(isBagla ? 'Shri Maa Baglamukhi Pitambara Hawan (Bankhandi Vidhi)' : 'Authentic Vedic Hawan, Navagraha Shanti & Griha Pravesh Yagya')}</h1>
      <p>${esc(isBagla ? 'Authentic Pitambara Hawan rooted in Bankhandi Kangra Vidhi with Haridra, Peela Sarso & live Sankalpa or on-site Pandit ritual in Mohali & Chandigarh.' : 'Book Vedic Navagraha Shanti, Maha Mrityunjaya, Vastu Shanti & Griha Pravesh Hawans online via live video Sankalpa or offline across Mohali & Chandigarh.')}</p>
      <section><h2>Hawan Packages &amp; Dakshina</h2><ul>${pkgs.map((p) => `<li><strong>${esc(p.title)}</strong> — Online ₹${p.onlinePriceInr} / On-Site ₹${p.offlinePriceInr} (${esc(p.duration)}) — ${esc(p.traditionalPurpose)}</li>`).join('')}</ul></section>
      ${isBagla ? `<section><h2>Bankhandi Temple Heritage &amp; Pitambara Samagri</h2>${BAGLAMUKHI_TEMPLE_HERITAGE.map((h) => `<p><strong>${esc(h.title)}:</strong> ${esc(h.detail)}</p>`).join('')}${PITAMBARA_SAMAGRI_PILLARS.map((s) => `<p><strong>${esc(s.item)}:</strong> ${esc(s.significance)}</p>`).join('')}</section>` : `<section><h2>Vedic Hawan Steps</h2><ol>${HAWAN_VIDHI_STEPS.map((st) => `<li><strong>${esc(st.step)} — ${esc(st.title)}:</strong> ${esc(st.detail)}</li>`).join('')}</ol></section>`}
      ${renderFaqSection(isBagla ? 'Maa Baglamukhi Hawan FAQs' : 'Vedic Hawan FAQs', faqs)}
    </main>`;
  } else if (pathname === '/astrologers' || pathname === '/astrologer-in-mohali' || pathname === '/astrologer-in-chandigarh') {
    const heading =
      pathname === '/astrologer-in-mohali'
        ? 'Best Vedic Astrologer in Mohali (SAS Nagar) — Ms. Bala & Mr. Rajesh Kaushik'
        : pathname === '/astrologer-in-chandigarh'
        ? 'Best Vedic Astrologer in Chandigarh Tricity — Ms. Bala & Mr. Rajesh Kaushik'
        : 'Talk to Verified Vedic Astrologers Online — Chat, Voice & Video';
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: heading }])}
      <h1>${esc(heading)}</h1>
      <p>Consult verified Vedic astrologers Ms. Bala and Mr. Rajesh Kaushik by live chat, voice, video, or scheduled in-person session across Mohali, Chandigarh, and worldwide. Consultation Line: ${esc(contactPhone)}.</p>
      <section><h2>Astrologer Profiles</h2>${astrologers
        .map(
          (a) =>
            `<article><h3>${esc(a.displayName)}</h3><p>${esc(a.bio)}</p><p>Experience: ${a.experienceYears || 15}+ years · Languages: ${esc(a.languages.join(', '))} · Chat ₹${a.chatPricePerMin}/min · Call ₹${a.callPricePerMin}/min · Video ₹${a.videoPricePerMin}/min</p></article>`,
        )
        .join('')}</section>
    </main>`;
  } else if (pathname === '/shop') {
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Vedic Spiritual Store' }])}
      <h1>Vedic Spiritual Store — Certified Rudraksha, Yantras &amp; Gemstones</h1>
      <p>Lab-checked Nepal Rudraksha malas, Ashtadhatu Meru Sri Yantras, and certified Jyotish gemstones shipped across India and worldwide.</p>
      <ul>${products.map((p) => `<li><a href="/shop/${esc(p.slug)}">${esc(p.name)}</a> — ₹${p.discountPriceInr ?? p.priceInr} (${esc(p.category)}) — ${esc(p.description)}</li>`).join('')}</ul>
    </main>`;
  } else if (pathname.startsWith('/shop/')) {
    const slug = pathname.slice('/shop/'.length);
    const product = products.find((p) => p.slug === slug);
    if (product) {
      const price = product.discountPriceInr ?? product.priceInr;
      const related = products
        .filter((p) => p.slug !== product.slug)
        .map((p) => `<li><a href="/shop/${esc(p.slug)}">${esc(p.name)}</a> — ₹${p.discountPriceInr ?? p.priceInr}</li>`)
        .join('');
      mainHtml = `<main>
        ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Spiritual Store', href: '/shop' }, { label: product.name }])}
        <h1>${esc(product.name)}</h1>
        <p>${esc(product.category)} · SKU: ${esc(product.sku)} · Price: ₹${price} · ${product.stock > 0 ? 'In Stock' : 'Out of Stock'}</p>
        <p>${esc(product.description)}</p>
        <ul>
          <li>Material: ${esc(product.material)}</li>
          <li>Origin: ${esc(product.origin)}</li>
          <li>Weight: ${esc(product.weight)}</li>
          <li>Dimensions: ${esc(product.dimensions)}</li>
          <li>Shipping: ${esc(product.shippingInfo)}</li>
          <li>Returns: ${esc(product.returnPolicy)}</li>
        </ul>
        <section><h2>Related Spiritual Remedies</h2><ul>${related}</ul></section>
      </main>`;
    }
  } else if (pathname === '/blog') {
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Vedic Astrology Blog' }])}
      <h1>Astrology Journal &amp; Vedic Jyotish Guides</h1>
      <p>In-depth articles on Swiss Ephemeris Kundli precision, 36 Gun Milan, Shani Sade Sati, Vimshottari Dasha, Numerology, and Maa Baglamukhi Hawan traditions.</p>
      ${blogPosts
        .map(
          (b) =>
            `<article><h2><a href="/blog/${esc(b.slug)}">${esc(b.title)}</a></h2><p>${esc(b.category)} · By ${esc(b.authorName)} · ${esc(b.publishedAt)}</p><p>${esc(b.excerpt)}</p></article>`,
        )
        .join('')}
    </main>`;
  } else if (pathname.startsWith('/blog/')) {
    const slug = pathname.slice('/blog/'.length);
    const post = blogPosts.find((b) => b.slug === slug);
    if (post) {
      const paras = post.content
        .split(/\n{2,}/)
        .map((p) => `<p>${esc(p)}</p>`)
        .join('');
      const related = blogPosts
        .filter((b) => b.slug !== post.slug)
        .slice(0, 4)
        .map((b) => `<li><a href="/blog/${esc(b.slug)}">${esc(b.title)}</a></li>`)
        .join('');
      mainHtml = `<main>
        <article>
          ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Blog', href: '/blog' }, { label: post.title }])}
          <h1>${esc(post.title)}</h1>
          <p>${esc(post.category)} · By ${esc(post.authorName)} · Published ${esc(post.publishedAt)}</p>
          <p>${esc(post.excerpt)}</p>
          ${paras}
        </article>
        <section><h2>More Vedic Astrology Guides</h2><ul>${related}</ul></section>
      </main>`;
    }
  } else if (pathname === '/appointments' || pathname === '/ask-question' || pathname === '/spiritual-services') {
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: pathname.slice(1).replace('-', ' ') }])}
      <h1>${esc(pathname === '/appointments' ? 'Book Vedic Astrology Appointment (Video & In-Person)' : pathname === '/ask-question' ? 'Ask an Astrologer — Written Kundli Question' : 'Vastu, Muhurta, Baby Naming & Gemstone Services')}</h1>
      <ul>
        ${consultationPackages.map((c) => `<li>${esc(c.title)} — ₹${c.priceInr}: ${esc(c.description)}</li>`).join('')}
        ${questionPackages.map((q) => `<li>${esc(q.title)} — ₹${q.priceInr} (${esc(q.sla)}): ${esc(q.description)}</li>`).join('')}
        ${spiritualServices.map((s) => `<li>${esc(s.title)} — ₹${s.priceInr}: ${esc(s.description)}</li>`).join('')}
      </ul>
    </main>`;
  } else if (pathname === '/contact' || pathname === '/privacy-policy' || pathname === '/terms' || pathname === '/refund-policy') {
    const titles: Record<string, string> = {
      '/contact': `Contact ${brandName} — Global Consultation Desk`,
      '/privacy-policy': `Privacy Policy & Birth Data Security — ${brandName}`,
      '/terms': `Terms of Service & Traditional Astrology Disclaimer — ${brandName}`,
      '/refund-policy': `Refund, Cancellation & Shipping Policy — ${brandName}`,
    };
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: titles[pathname] }])}
      <h1>${esc(titles[pathname])}</h1>
      <p>Consultation Helpline: ${esc(contactPhone)} · Service Area: ${esc(serviceArea)}.</p>
    </main>`;
  }

  if (!mainHtml) {
    mainHtml = `<main><h1>${esc(brandName)}</h1><p><a href="/">Return to Home</a> · <a href="/kundli">Free Kundli</a> · <a href="/calculators">Calculators</a></p></main>`;
  }

  return `<div data-ssr-seo="true">${headerHtml}${mainHtml}${footerHtml}</div>`;
}
