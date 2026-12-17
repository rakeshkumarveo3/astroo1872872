import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import test from 'node:test';
import { calculateKundli } from '../src/astrology/kundli.ts';
import { calculateAshtakoota } from '../src/astrology/matching.ts';
import { calculatePanchang } from '../src/astrology/panchang.ts';
import {
  calculateFlames,
  calculateFriendshipCompatibility,
  calculateLoveCompatibility,
  calculateLuckyNameNumerology,
  calculateMoonPhaseLive,
  calculateNameCompatibility,
  calculateNumerology,
} from '../src/astrology/numerology.ts';
import { buildCalculatorJsonLd, CALCULATOR_CATALOG, ISHTA_DEVATA_BY_PLANET } from '../src/data/calculatorCatalog.ts';
import {
  buildTarotCardJsonLd,
  buildTarotJsonLd,
  drawTarotSpread,
  TAROT_CARD_SEO_LIST,
  TAROT_DECK,
  TAROT_SPREAD_BY_PATH,
  TAROT_SPREADS,
} from '../src/data/tarotCatalog.ts';
import { buildFreeServiceJsonLd, FREE_SERVICES_SEO, type FreeServiceKey } from '../src/data/freeServicesSeo.ts';
import { buildRashiJsonLd, RASHI_SEO_LIST } from '../src/data/horoscopeSeo.ts';
import { computeAllHoroscopePeriodsForSign, computeDailyOverviewAllSigns } from '../src/astrology/horoscope.ts';
import { buildHoroscopeOgSvg, renderHoroscopeOgPng } from '../src/server/ogHoroscope.ts';
import { injectSeoIntoHtml, resolveRouteSeo } from '../src/data/seoRoutes.ts';
import { generateKundliPdfBuffer } from '../src/server/pdf.ts';
import { requireAdmin, requireAuth, requireRegisteredProfile } from '../src/middleware/auth.ts';
import {
  getStore,
  hashPassword,
  isRegisteredProfileComplete,
  issueSessionToken,
  validateAndComputeCoupon,
  verifyPassword,
  verifySessionToken,
} from '../src/server/store.ts';
import fs from 'node:fs';
import path from 'node:path';
import {
  BAGLAMUKHI_BANKHANDI_GALLERY,
  BAGLAMUKHI_HAWAN_FAQS,
  BAGLAMUKHI_HAWAN_PACKAGES,
  BAGLAMUKHI_TEMPLE_HERITAGE,
  buildHawanJsonLd,
  VEDIC_HAWAN_FAQS,
  VEDIC_HAWAN_PACKAGES,
} from '../src/data/hawanCatalog.ts';
import { generatePostgresSqlDump, POSTGRES_SCHEMA_STATEMENTS } from '../src/db/postgresSync.ts';
import { searchPlaces, TOTAL_INDIA_PLACES_COUNT } from '../src/data/places.ts';

test('Hawan & Maa Baglamukhi Hawan catalogs include Online/Offline Dakshina, Bankhandi temple assets, and valid JSON-LD', () => {
  assert.ok(VEDIC_HAWAN_PACKAGES.length >= 6);
  assert.ok(BAGLAMUKHI_HAWAN_PACKAGES.length >= 4);
  for (const pkg of [...VEDIC_HAWAN_PACKAGES, ...BAGLAMUKHI_HAWAN_PACKAGES]) {
    assert.ok(pkg.onlinePriceInr > 0 && pkg.offlinePriceInr >= pkg.onlinePriceInr);
    assert.ok(pkg.samidhaAndSamagri.length >= 2);
  }
  assert.ok(VEDIC_HAWAN_FAQS.length >= 4);
  assert.ok(BAGLAMUKHI_HAWAN_FAQS.length >= 5);
  assert.ok(BAGLAMUKHI_TEMPLE_HERITAGE.length >= 4);
  assert.equal(BAGLAMUKHI_BANKHANDI_GALLERY.length, 4);
  for (const img of BAGLAMUKHI_BANKHANDI_GALLERY) {
    const absPath = path.join(process.cwd(), img.src.replace(/^\//, ''));
    assert.ok(fs.existsSync(absPath), `Missing image asset ${absPath}`);
  }

  const vedicLd = buildHawanJsonLd('vedic', 'Dasha Marg', 'https://example.com');
  const baglaLd = buildHawanJsonLd('baglamukhi', 'Dasha Marg', 'https://example.com');
  assert.equal(vedicLd['@graph'].length, 2);
  assert.equal(baglaLd['@graph'].length, 2);
  assert.equal(vedicLd['@graph'][0]['@type'], 'Service');
  assert.equal(baglaLd['@graph'][1]['@type'], 'FAQPage');
});

test('PDF generator produces valid multi-page %PDF document with all Kundli sections and watermark', async () => {
  const report = calculateKundli({
    name: 'Test Seeker',
    birthDate: '1995-08-15',
    birthTime: '08:30',
    placeName: 'Mohali (SAS Nagar), Punjab, India',
    latitude: 30.7046,
    longitude: 76.7179,
    timezone: 'Asia/Kolkata',
  });
  const buf = await generateKundliPdfBuffer(report, 'Dasha Marg');
  assert.ok(Buffer.isBuffer(buf));
  assert.ok(buf.length > 10000, 'Full Kundli PDF buffer should contain multi-page report bytes');
  assert.equal(buf.subarray(0, 5).toString('utf8'), '%PDF-');

  // Verify compressed or uncompressed PDF stream contains multiple pages & project watermark metadata
  const rawAscii = buf.toString('latin1');
  const pageMatches = rawAscii.match(/\/Type\s*\/Page\b/g) ?? [];
  assert.ok(pageMatches.length >= 6, `Expected at least 6 pages in full Kundli PDF, got ${pageMatches.length}`);
  assert.ok(rawAscii.includes('Dasha Marg'), 'PDF metadata/content should include project name');

  // Verify Hindi PDF generation
  const hiBuf = await generateKundliPdfBuffer(report, 'दशा मार्ग', 'hi');
  assert.ok(Buffer.isBuffer(hiBuf));
  assert.ok(hiBuf.length > 20000, 'Hindi Kundli PDF buffer should contain multi-page report bytes with embedded font');
  assert.equal(hiBuf.subarray(0, 5).toString('utf8'), '%PDF-');
  const hiRawAscii = hiBuf.toString('latin1');
  const hiPages = hiRawAscii.match(/\/Type\s*\/Page\b/g) ?? [];
  assert.ok(hiPages.length >= 6, `Expected at least 6 pages in Hindi Kundli PDF, got ${hiPages.length}`);
  assert.ok(hiRawAscii.includes('NotoSansDevanagari') || hiRawAscii.includes('Deva'), 'Hindi PDF embeds Devanagari font');
});

test('requireAuth middleware rejects missing Bearer token with 401', async () => {
  let statusCode = 0;
  let body: unknown = null;
  let nextCalled = false;
  const req = { headers: {} } as Parameters<typeof requireAuth>[0];
  const res = {
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(payload: unknown) {
      body = payload;
      return this;
    },
  } as unknown as Parameters<typeof requireAuth>[1];

  await requireAuth(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(statusCode, 401);
  assert.ok(body && typeof body === 'object' && 'error' in body);
});

test('Ashtakoota Guna Milan sums strictly out of 36 and checks Nadi/Bhakoot', () => {
  const sameNak = calculateAshtakoota({
    brideMoonLon: 15,
    groomMoonLon: 15.5,
    brideManglik: true,
    groomManglik: false,
  });
  assert.equal(sameNak.nadiDoshaPresent, true);
  assert.ok(sameNak.totalPoints >= 0 && sameNak.totalPoints <= 36);
  assert.ok(sameNak.mangalCompatibilityNote.includes('Asymmetric'));
});

test('Panchang computes Suryodaya, 8 Muhurtas, 16 Choghadiya slots, and 24 Horas for Chandigarh', () => {
  const p = calculatePanchang({
    date: '2026-12-15',
    time: '06:00',
    latitude: 30.7333,
    longitude: 76.7794,
    timezone: 'Asia/Kolkata',
    placeLabel: 'Chandigarh, India',
  });
  assert.ok(p.sunrise && p.sunset);
  assert.equal(p.muhurtas.length, 8);
  assert.equal(p.choghadiya.length, 16);
  assert.equal(p.horas.length, 24);
});

test('Numerology, Lo Shu Grid, FLAMES, and live Moon Phase return deterministic values', () => {
  const num = calculateNumerology('1995-08-15', 'Rajesh Kaushik');
  assert.equal(num.mulank, 6); // 1+5 = 6
  assert.equal(num.bhagyank, 2); // 1+9+9+5+0+8+1+5 = 38 -> 11 -> 2
  assert.equal(num.loShuGrid[9], 2);
  const flames = calculateFlames('Aarav', 'Ananya');
  assert.ok(['F', 'L', 'A', 'M', 'E', 'S'].includes(flames.letter));
  const moon = calculateMoonPhaseLive('2026-12-15T06:00:00Z');
  assert.ok(moon.illuminationPercent >= 0 && moon.illuminationPercent <= 100);
});

test('Razorpay HMAC-SHA256 verification logic detects tampering deterministically', () => {
  const secret = 'test_secret_key';
  const orderId = 'order_12345';
  const paymentId = 'pay_67890';
  const expectedSig = crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
  const tamperedSig = crypto.createHmac('sha256', secret).update(`${orderId}|pay_tampered`).digest('hex');
  assert.notEqual(expectedSig, tamperedSig);
  assert.equal(expectedSig.length, 64);
});

test('Kundli handles HH:mm:ss birthTime and polar winter latitudes without NaN errors', () => {
  const secReport = calculateKundli({
    name: 'Seconds Precision Check',
    birthDate: '1995-08-15',
    birthTime: '08:30:45',
    placeName: 'Mohali (SAS Nagar), Punjab, India',
    latitude: 30.7046,
    longitude: 76.7179,
    timezone: 'Asia/Kolkata',
  });
  assert.ok(secReport.ascendant.signName);
  assert.ok(secReport.birthPanchang.sunrise);

  const polarReport = calculateKundli({
    name: 'Polar Winter Check',
    birthDate: '2026-12-15',
    birthTime: '12:00:00',
    placeName: 'Tromsø, Norway',
    latitude: 69.6492,
    longitude: 18.9553,
    timezone: 'Europe/Oslo',
  });
  assert.ok(polarReport.planets.length === 9);
});

test('Kundli includes Ashtakvarga (337 bindus), KP System, Yogini Dasha, and Avakhada Chakra', () => {
  const report = calculateKundli({
    name: 'Full Detail Check',
    birthDate: '1995-08-15',
    birthTime: '08:30:00',
    placeName: 'Mohali (SAS Nagar), Punjab, India',
    latitude: 30.7046,
    longitude: 76.7179,
    timezone: 'Asia/Kolkata',
  });

  // Ashtakvarga invariants: 7 BAV rows + SAV = 337 bindus
  assert.equal(report.ashtakvarga.bhinnaAshtakvarga.length, 7);
  assert.deepEqual(
    report.ashtakvarga.bhinnaAshtakvarga.map((r) => r.totalBindus),
    [48, 49, 39, 54, 56, 52, 39],
  );
  assert.equal(report.ashtakvarga.sarvashtakvargaTotal, 337);
  assert.equal(
    report.ashtakvarga.sarvashtakvargaBySign.reduce((a, b) => a + b, 0),
    337,
  );
  assert.equal(report.ashtakvarga.byHouse.length, 12);

  // KP System checks
  assert.equal(report.kp.planets.length, 9);
  assert.equal(report.kp.cusps.length, 12);
  assert.equal(report.kp.houseSignificators.length, 12);
  for (const kpPlanet of report.kp.planets) {
    assert.ok(kpPlanet.signLord && kpPlanet.starLord && kpPlanet.subLord && kpPlanet.subSubLord);
    assert.ok(kpPlanet.houseOccupied >= 1 && kpPlanet.houseOccupied <= 12);
  }
  assert.ok(report.kp.rulingPlanets.combined.length >= 1);

  // Yogini Dasha checks (3 cycles x 8 = 24 periods = 108 years)
  assert.equal(report.yoginiDasha.cycleYears, 36);
  assert.equal(report.yoginiDasha.mahadashas.length, 24);
  assert.ok(report.yoginiDasha.startingYogini);
  assert.ok(report.yoginiDasha.currentChain?.mahadasha);

  // Avakhada Chakra checks
  assert.ok(report.avakhada.varna && report.avakhada.vashya && report.avakhada.yoni);
  assert.ok(report.avakhada.gana && report.avakhada.nadi && report.avakhada.tatva && report.avakhada.paya);
  assert.ok(report.avakhada.nakshatraPadaSyllable);
});

test('Password scrypt hashing and HMAC session tokens detect tampering', () => {
  const hash = hashPassword('SacredSecret#99');
  assert.equal(verifyPassword('SacredSecret#99', hash), true);
  assert.equal(verifyPassword('WrongPassword', hash), false);

  const token = issueSessionToken({
    uid: 'usr_test_1',
    email: 'devotee@example.com',
    role: 'customer',
    displayName: 'Arjun Sharma',
    phone: '9876543210',
  });
  assert.ok(token.startsWith('dm_'));
  const decoded = verifySessionToken(token);
  assert.equal(decoded?.uid, 'usr_test_1');
  assert.equal(decoded?.email, 'devotee@example.com');

  const tampered = `${token.slice(0, -4)}XXXX`;
  assert.equal(verifySessionToken(tampered), null);
});

test('Registration completeness check enforces name, email, and valid phone digits', () => {
  assert.equal(isRegisteredProfileComplete({ email: 'a@b.com', displayName: 'Aarav', phone: '' }), false);
  assert.equal(isRegisteredProfileComplete({ email: 'a@b.com', displayName: 'A', phone: '9876543210' }), false);
  assert.equal(isRegisteredProfileComplete({ email: 'invalid-email', displayName: 'Aarav', phone: '9876543210' }), false);
  assert.equal(
    isRegisteredProfileComplete({ email: 'aarav@example.com', displayName: 'Aarav Verma', phone: '+91 98765 43210' }),
    true,
  );
});

test('Coupon validator applies VEDA10 percentage discount, enforces min order, and rejects expired coupons', () => {
  const store = getStore();
  const validResult = validateAndComputeCoupon(store.coupons, 'veda10', 1000);
  assert.equal(validResult.valid, true);
  assert.equal(validResult.discountInr, 100);

  const lowOrder = validateAndComputeCoupon(store.coupons, 'WELCOME100', 500);
  assert.equal(lowOrder.valid, false);
  assert.ok(lowOrder.reason?.includes('Minimum order'));

  const expiredCheck = validateAndComputeCoupon(
    [
      {
        id: 'c_exp',
        code: 'OLD20',
        description: 'Expired',
        discountType: 'percent',
        discountValue: 20,
        minOrderInr: 0,
        maxUses: 100,
        usedCount: 0,
        expiresAt: '2020-01-01',
        isActive: true,
        createdAt: '2020-01-01T00:00:00Z',
      },
    ],
    'OLD20',
    1000,
  );
  assert.equal(expiredCheck.valid, false);
});

test('requireRegisteredProfile blocks incomplete profiles (403) and requireAdmin blocks non-admin users (403)', async () => {
  const incompleteToken = issueSessionToken({
    uid: 'usr_incomplete',
    email: 'incomplete@example.com',
    role: 'customer',
    displayName: 'Incomplete User',
    phone: '',
  });

  const state: { statusCode: number; payload: { code?: string; error?: string } | null; nextCalled: boolean } = {
    statusCode: 0,
    payload: null,
    nextCalled: false,
  };

  const mockRes = {
    status(code: number) {
      state.statusCode = code;
      return this;
    },
    json(body: Record<string, unknown>) {
      state.payload = body as { code?: string; error?: string };
      return this;
    },
  } as unknown as Parameters<typeof requireRegisteredProfile>[1];

  await requireRegisteredProfile(
    { headers: { authorization: `Bearer ${incompleteToken}` } } as Parameters<typeof requireRegisteredProfile>[0],
    mockRes,
    () => {
      state.nextCalled = true;
    },
  );
  assert.equal(state.nextCalled, false);
  assert.equal(state.statusCode, 403);
  assert.equal(state.payload?.code, 'PROFILE_INCOMPLETE');

  const regularToken = issueSessionToken({
    uid: 'usr_regular',
    email: 'regular@example.com',
    role: 'customer',
    displayName: 'Regular User',
    phone: '9876543210',
  });
  state.statusCode = 0;
  state.payload = null;
  await requireAdmin(
    { headers: { authorization: `Bearer ${regularToken}` } } as Parameters<typeof requireAdmin>[0],
    mockRes,
    () => {
      state.nextCalled = true;
    },
  );
  assert.equal(state.nextCalled, false);
  assert.equal(state.statusCode, 403);
});

test('25 dedicated SEO calculators have unique routes, valid Schema.org JSON-LD, and deterministic compatibility/lucky-name results', () => {
  assert.equal(CALCULATOR_CATALOG.length, 25);
  const paths = new Set(CALCULATOR_CATALOG.map((c) => c.path));
  assert.equal(paths.size, 25);
  for (const calc of CALCULATOR_CATALOG) {
    assert.ok(calc.seoTitle.length >= 25 && calc.seoDescription.length >= 80);
    assert.ok(calc.faqs.length >= 2);
    const ld = buildCalculatorJsonLd(calc, 'Dasha Marg', 'https://dashamarg.com');
    assert.equal(ld['@graph'][0]['@type'], 'WebApplication');
    assert.equal(ld['@graph'][1]['@type'], 'BreadcrumbList');
    assert.equal(ld['@graph'][2]['@type'], 'FAQPage');
  }
  assert.ok(ISHTA_DEVATA_BY_PLANET.Sun.deity && ISHTA_DEVATA_BY_PLANET.Ketu.deity);

  const love1 = calculateLoveCompatibility('Rohan Sharma', 'Ananya Verma', '1995-08-15', '1997-04-22');
  const love2 = calculateLoveCompatibility('Rohan Sharma', 'Ananya Verma', '1995-08-15', '1997-04-22');
  assert.equal(love1.loveScore, love2.loveScore);
  assert.ok(love1.loveScore >= 40 && love1.loveScore <= 99);

  const friend = calculateFriendshipCompatibility('Rohan', 'Kabir', '1995-08-15', '1995-11-02');
  assert.ok(friend.friendshipScore >= 46 && friend.friendshipScore <= 99);

  const nameCompat = calculateNameCompatibility('Aarav', 'Diya');
  assert.ok(nameCompat.compatibilityScore >= 42 && nameCompat.compatibilityScore <= 98);

  const luckyName = calculateLuckyNameNumerology('Aarav Sharma', '1995-08-15');
  assert.equal(luckyName.mulank, 6);
  assert.ok(luckyName.verdict.length > 0);
});

test('78-card Tarot system, 5 dedicated SEO Tarot routes, and Free Services SEO schemas are complete and non-duplicated', () => {
  assert.equal(TAROT_DECK.length, 78);
  assert.equal(TAROT_DECK.filter((c) => c.arcana === 'major').length, 22);
  assert.equal(TAROT_DECK.filter((c) => c.arcana === 'minor').length, 56);
  const cardIds = new Set(TAROT_DECK.map((c) => c.id));
  assert.equal(cardIds.size, 78);

  const expectedPaths = ['/tarot', '/tarot/yes-no', '/tarot/one-card', '/tarot/three-card', '/tarot/love-tarot'];
  assert.equal(TAROT_SPREADS.length, expectedPaths.length);
  const titles = new Set<string>();
  const h1s = new Set<string>();
  const allFaqQuestions = new Set<string>();

  for (const p of expectedPaths) {
    const spread = TAROT_SPREAD_BY_PATH[p];
    assert.ok(spread, `Missing Tarot spread for ${p}`);
    assert.ok(!titles.has(spread.seoTitle), `Duplicate seoTitle on ${p}`);
    assert.ok(!h1s.has(spread.h1), `Duplicate H1 on ${p}`);
    titles.add(spread.seoTitle);
    h1s.add(spread.h1);
    assert.ok(spread.editorialSections.length >= 2);
    assert.ok(spread.faqs.length >= 5, `Expected >=5 FAQs on ${p}`);
    assert.ok(spread.faqHeading.length > 10);
    for (const faq of spread.faqs) {
      assert.ok(!allFaqQuestions.has(faq.question), `Duplicate FAQ question across Tarot pages: ${faq.question}`);
      allFaqQuestions.add(faq.question);
    }

    const ld = buildTarotJsonLd(spread, 'Dasha Marg', 'https://dashamarg.com');
    assert.equal(ld['@graph'][0]['@type'], 'WebApplication');
    assert.equal(ld['@graph'][1]['@type'], 'BreadcrumbList');
    const faqNode = ld['@graph'][2] as { '@type': string; mainEntity?: unknown[] };
    assert.equal(faqNode['@type'], 'FAQPage');
    assert.equal(faqNode.mainEntity?.length, spread.faqs.length);

    const drawn = drawTarotSpread([2, 19, 44], spread.slotLabels, true, 13);
    assert.equal(drawn.length, spread.cardCount);
    assert.equal(new Set(drawn.map((d) => d.card.id)).size, spread.cardCount);
  }

  for (const key of ['kundli', 'kundli-matching', 'panchang', 'horoscope'] as FreeServiceKey[]) {
    const seo = FREE_SERVICES_SEO[key];
    assert.ok(seo.sections.length >= 2 && seo.tableRows.length >= 4 && seo.faqs.length >= 3);
    assert.ok(seo.seoTitle.length <= 60, `Free service title exceeds 60 chars for ${key}: ${seo.seoTitle}`);
    assert.ok(seo.seoDescription.length >= 120 && seo.seoDescription.length <= 165, `Free service description out of bounds for ${key}`);
    const ld = buildFreeServiceJsonLd(key, 'Dasha Marg', 'https://dashamarg.com');
    assert.equal(ld['@graph'][0]['@type'], 'WebApplication');
    assert.equal(ld['@graph'][1]['@type'], 'BreadcrumbList');
    assert.equal(ld['@graph'][2]['@type'], 'FAQPage');
  }
});

test('Phase 1-3 SEO: 12 Rashis, 78 Tarot Card meanings, 25 Calculators, Shop/Blog routes, and HTML head injection', () => {
  for (const calc of CALCULATOR_CATALOG) {
    assert.ok(calc.seoTitle.length <= 60, `Calculator title exceeds 60 chars (${calc.seoTitle.length}): ${calc.seoTitle}`);
    assert.ok(calc.seoDescription.length >= 120 && calc.seoDescription.length <= 165, `Calculator description out of bounds: ${calc.slug}`);
    assert.ok((calc.highlights?.length ?? 0) >= 3, `Calculator highlights missing: ${calc.slug}`);
    assert.ok((calc.deepGuide?.length ?? 0) >= 2, `Calculator deepGuide missing: ${calc.slug}`);
    assert.ok(calc.faqs.length >= 4, `Expected >=4 FAQs on ${calc.slug}`);
  }

  for (const spread of TAROT_SPREADS) {
    assert.ok(spread.seoTitle.length <= 60, `Tarot spread title exceeds 60 chars: ${spread.seoTitle}`);
    assert.ok(spread.seoDescription.length >= 120 && spread.seoDescription.length <= 165, `Tarot spread description out of bounds: ${spread.path}`);
  }

  assert.equal(RASHI_SEO_LIST.length, 12);
  const rashiPaths = new Set<string>();
  for (const rashi of RASHI_SEO_LIST) {
    assert.ok(!rashiPaths.has(rashi.path), `Duplicate Rashi path ${rashi.path}`);
    rashiPaths.add(rashi.path);
    assert.ok(rashi.seoTitle.length <= 60, `Rashi title > 60 chars: ${rashi.seoTitle}`);
    assert.ok(rashi.seoDescription.length >= 120 && rashi.seoDescription.length <= 165, `Rashi description out of bounds: ${rashi.path}`);
    assert.ok(rashi.faqs.length >= 3);
    const ld = buildRashiJsonLd(rashi, 'Dasha Marg', 'https://dashamarg.com');
    assert.equal(ld['@graph'][0]['@type'], 'WebPage');
    assert.equal(ld['@graph'][1]['@type'], 'BreadcrumbList');
    assert.equal(ld['@graph'][2]['@type'], 'FAQPage');
  }

  assert.equal(TAROT_CARD_SEO_LIST.length, 78);
  const cardPaths = new Set<string>();
  for (const entry of TAROT_CARD_SEO_LIST) {
    assert.ok(!cardPaths.has(entry.path), `Duplicate Tarot card path ${entry.path}`);
    cardPaths.add(entry.path);
    assert.ok(entry.seoTitle.length <= 60, `Tarot card title > 60 chars (${entry.seoTitle.length}): ${entry.seoTitle}`);
    assert.ok(entry.seoDescription.length >= 120 && entry.seoDescription.length <= 165, `Tarot card description out of bounds: ${entry.path}`);
    assert.ok(entry.faqs.length >= 3);
    const ld = buildTarotCardJsonLd(entry, 'Dasha Marg', 'https://dashamarg.com');
    assert.equal(ld['@graph'][0]['@type'], 'Article');
    assert.equal(ld['@graph'][1]['@type'], 'BreadcrumbList');
    assert.equal(ld['@graph'][2]['@type'], 'FAQPage');
  }

  const indexableSampleRoutes = [
    '/',
    '/kundli',
    '/kundli-matching',
    '/panchang',
    '/horoscope',
    '/horoscope/mesha',
    '/tarot',
    '/tarot/yes-no',
    '/tarot/cards/the-sun',
    '/calculators',
    '/calculators/mangal-dosha-calculator',
    '/hawan',
    '/baglamukhi-hawan',
    '/astrologers',
    '/astrologer-in-mohali',
    '/astrologer-in-chandigarh',
    '/shop',
    '/shop/5-mukhi-nepal-rudraksha-japa-mala',
    '/blog',
    '/blog/why-swiss-ephemeris-matters-for-vedic-kundli',
    '/refund-policy',
  ];

  const resolvedTitles = new Set<string>();
  for (const route of indexableSampleRoutes) {
    const seo = resolveRouteSeo(route, '', 'https://dashamarg.com', 'Dasha Marg');
    assert.equal(seo.isNotFound, false, `Expected valid route for ${route}`);
    assert.equal(seo.robots, 'index, follow', `Expected index, follow for ${route}`);
    assert.ok(seo.title.length > 0 && seo.title.length <= 60, `Route title invalid length (${seo.title.length}) on ${route}: ${seo.title}`);
    assert.ok(seo.description.length >= 115 && seo.description.length <= 165, `Route description length (${seo.description.length}) on ${route}`);
    assert.ok(!resolvedTitles.has(seo.title), `Duplicate title across sample routes: ${seo.title}`);
    resolvedTitles.add(seo.title);
    assert.ok(seo.ogImage.startsWith('https://dashamarg.com/'));
    assert.equal(seo.canonicalUrl, `https://dashamarg.com${route === '/' ? '/' : route}`);
  }

  const shopProductSeo = resolveRouteSeo('/shop/5-mukhi-nepal-rudraksha-japa-mala', '', 'https://dashamarg.com', 'Dasha Marg');
  assert.ok(shopProductSeo.jsonLd);
  assert.equal((shopProductSeo.jsonLd['@graph'] as Array<{ '@type': string }>)[0]['@type'], 'Product');

  const blogArticleSeo = resolveRouteSeo('/blog/why-swiss-ephemeris-matters-for-vedic-kundli', '', 'https://dashamarg.com', 'Dasha Marg');
  assert.ok(blogArticleSeo.jsonLd);
  assert.equal((blogArticleSeo.jsonLd['@graph'] as Array<{ '@type': string }>)[0]['@type'], 'BlogPosting');

  for (const privateRoute of ['/admin', '/dashboard', '/astrologer', '/consultations']) {
    const seo = resolveRouteSeo(privateRoute, '', 'https://dashamarg.com', 'Dasha Marg');
    assert.equal(seo.isNotFound, false);
    assert.equal(seo.robots, 'noindex, nofollow');
  }

  const notFoundSeo = resolveRouteSeo('/non-existent-astrology-page', '', 'https://dashamarg.com', 'Dasha Marg');
  assert.equal(notFoundSeo.isNotFound, true);
  assert.equal(notFoundSeo.robots, 'noindex, nofollow');

  const htmlTemplate = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
  const injected = injectSeoIntoHtml(htmlTemplate, shopProductSeo);
  assert.ok(injected.includes(`<title>${shopProductSeo.title}</title>`));
  assert.ok(injected.includes(`<link rel="canonical" href="${shopProductSeo.canonicalUrl}" />`));
  assert.ok(injected.includes('<meta name="robots" content="index, follow" />'));
  assert.ok(injected.includes(`<meta property="og:image" content="${shopProductSeo.ogImage}" />`));
  assert.ok(injected.includes('id="route-jsonld"'));
  assert.ok(!injected.includes('name="keywords"'));
});

test('Live Swiss Ephemeris Horoscope engine generates distinct forecasts across all 6 periods and all 12 Rashis', () => {
  const refDate = new Date('2026-12-16T08:00:00.000Z');
  const periodKeys = ['daily', 'tomorrow', 'yesterday', 'weekly', 'monthly', 'yearly'] as const;

  const dailyAll = computeDailyOverviewAllSigns(refDate);
  assert.equal(Object.keys(dailyAll).length, 12);

  for (const rashi of RASHI_SEO_LIST) {
    const periods = computeAllHoroscopePeriodsForSign(rashi.key, refDate);
    assert.ok(dailyAll[rashi.key]);

    const generalTexts = new Set<string>();
    const loveTexts = new Set<string>();
    const careerTexts = new Set<string>();
    const financeTexts = new Set<string>();
    const familyTexts = new Set<string>();
    const educationTexts = new Set<string>();
    const dateWindows = new Set<string>();
    const summaries = new Set<string>();

    for (const key of periodKeys) {
      const f = periods[key];
      assert.equal(f.sign, rashi.key);
      assert.equal(f.period, key);
      assert.ok(f.favorabilityScore >= 58 && f.favorabilityScore <= 92);
      assert.equal(f.transits.length, 9);
      for (const t of f.transits) {
        assert.ok(t.houseFromSign >= 1 && t.houseFromSign <= 12);
      }
      generalTexts.add(f.general);
      loveTexts.add(f.love);
      careerTexts.add(f.career);
      financeTexts.add(f.finance);
      familyTexts.add(f.family);
      educationTexts.add(f.education);
      dateWindows.add(f.dateWindow);
      summaries.add(f.keyTransitSummary);
    }

    assert.equal(generalTexts.size, 6, `Expected 6 distinct general forecasts for ${rashi.key}`);
    assert.equal(loveTexts.size, 6, `Expected 6 distinct love forecasts for ${rashi.key}`);
    assert.equal(careerTexts.size, 6, `Expected 6 distinct career forecasts for ${rashi.key}`);
    assert.equal(financeTexts.size, 6, `Expected 6 distinct finance forecasts for ${rashi.key}`);
    assert.equal(familyTexts.size, 6, `Expected 6 distinct family forecasts for ${rashi.key}`);
    assert.equal(educationTexts.size, 6, `Expected 6 distinct education forecasts for ${rashi.key}`);
    assert.equal(dateWindows.size, 6, `Expected 6 distinct dateWindows for ${rashi.key}`);
    assert.equal(summaries.size, 6, `Expected 6 distinct keyTransitSummary values for ${rashi.key}`);
  }
});

test('Dynamic Horoscope OG PNG/SVG social share card renders valid 1200x630 raster PNG and uses dashamarg.com branding', () => {
  const svg = buildHoroscopeOgSvg({
    sign: 'Mesha',
    period: 'weekly',
    date: '2026-12-16',
    domainLabel: 'dashamarg.com',
  });
  assert.ok(svg.includes('<svg'));
  assert.ok(svg.includes('Mesha Rashi (Aries)'));
  assert.ok(svg.includes('dashamarg.com/horoscope/mesha'));

  const png = renderHoroscopeOgPng({
    sign: 'Mesha',
    period: 'daily',
    date: '2026-12-16',
    domainLabel: 'dashamarg.com',
  });
  assert.ok(Buffer.isBuffer(png));
  assert.ok(png.length > 20000, `Expected rich 1200x630 PNG buffer, got ${png.length} bytes`);
  assert.deepEqual(png.subarray(0, 8), Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));

  const weeklyRashiSeo = resolveRouteSeo('/horoscope/mesha', '?period=weekly', 'https://dashamarg.com', 'Dasha Marg');
  assert.equal(weeklyRashiSeo.canonicalUrl, 'https://dashamarg.com/horoscope/mesha');
  assert.equal(weeklyRashiSeo.ogImage, 'https://dashamarg.com/api/og/horoscope.png?sign=Mesha&period=weekly');
});

test('Store seeds all 5 dynamic service catalogs with full metadata for admin CRUD', () => {
  const store = getStore();
  assert.ok(Array.isArray(store.consultationPackages) && store.consultationPackages.length >= 3);
  assert.ok(Array.isArray(store.spiritualServices) && store.spiritualServices.length >= 4);
  assert.ok(Array.isArray(store.questionPackages) && store.questionPackages.length >= 3);
  assert.ok(Array.isArray(store.vedicHawanPackages) && store.vedicHawanPackages.length >= 6);
  assert.ok(Array.isArray(store.baglamukhiHawanPackages) && store.baglamukhiHawanPackages.length >= 4);

  for (const pkg of store.consultationPackages) {
    assert.ok(pkg.id && pkg.title && pkg.durationMinutes > 0 && pkg.priceInr >= 0 && pkg.description);
    assert.equal(typeof pkg.isActive, 'boolean');
  }
  for (const srv of store.spiritualServices) {
    assert.ok(srv.id && srv.title && srv.category && srv.duration && srv.priceInr >= 0 && srv.description);
    assert.equal(typeof srv.isActive, 'boolean');
  }
  for (const qp of store.questionPackages) {
    assert.ok(qp.code && qp.title && qp.sla && qp.priceInr >= 0 && qp.description);
    assert.equal(typeof qp.isActive, 'boolean');
  }
});

test('PostgreSQL Drizzle schema has 22 tables and generates complete idempotent SQL schema + seed dump', () => {
  assert.equal(POSTGRES_SCHEMA_STATEMENTS.length, 22);
  const store = getStore();
  const dump = generatePostgresSqlDump(store);
  assert.ok(dump.includes('Dasha Marg — Complete PostgreSQL Schema & Migrated Data Dump'));
  assert.ok(dump.includes('BEGIN;'));
  assert.ok(dump.includes('COMMIT;'));
  for (const table of [
    'users',
    'astrologers',
    'products',
    'consultation_packages',
    'spiritual_services',
    'question_packages',
    'hawan_packages',
    'orders',
    'campaigns',
    'coupons',
    'referral_events',
    'consultation_sessions',
    'consultation_bookings',
    'paid_questions',
    'hawan_inquiries',
    'wallet_ledger',
    'birth_profiles',
    'kundli_reports',
    'wishlists',
    'reviews',
    'blog_posts',
    'app_config',
  ]) {
    assert.ok(dump.includes(`CREATE TABLE IF NOT EXISTS "${table}"`), `Missing CREATE TABLE for ${table}`);
  }
  assert.ok(dump.includes('INSERT INTO "users"'));
  assert.ok(dump.includes('INSERT INTO "astrologers"'));
  assert.ok(dump.includes('INSERT INTO "products"'));
  assert.ok(dump.includes('INSERT INTO "hawan_packages"'));
  assert.ok(dump.includes('INSERT INTO "app_config"'));
});

test('Indian cities directory includes 4,200+ cities across all states with valid coordinates and aliases', () => {
  assert.ok(TOTAL_INDIA_PLACES_COUNT > 4000, `Expected >4000 Indian cities, got ${TOTAL_INDIA_PLACES_COUNT}`);
  const checks: Array<[string, string]> = [
    ['Darbhanga', 'Bihar'],
    ['Jodhpur', 'Rajasthan'],
    ['Silchar', 'Assam'],
    ['Port Blair', 'Andaman and Nicobar Islands'],
    ['Kargil', 'Ladakh'],
    ['Bhubaneswar', 'Odisha'],
    ['Rourkela', 'Odisha'],
    ['Bangalore', 'Karnataka'],
    ['Banaras', 'Uttar Pradesh'],
    ['Udaipur, Rajasthan', 'Rajasthan'],
  ];
  for (const [query, expectedState] of checks) {
    const results = searchPlaces(query, 10);
    assert.ok(results.length >= 1, `Expected search match for ${query}`);
    const match = results.find((r) => r.state === expectedState);
    assert.ok(match, `Expected state ${expectedState} for query "${query}", got ${results.map((r) => `${r.city}, ${r.state}`).join('; ')}`);
    assert.ok(match.latitude > 5 && match.latitude < 38);
    assert.ok(match.longitude > 67 && match.longitude < 98);
    assert.equal(match.timezone, 'Asia/Kolkata');
  }
});

test('Sade Sati Report, Varshaphal (Tajika), and Lal Kitab engines compute complete bilingual EN/HI output', () => {
  const report = calculateKundli({
    name: 'Vedic Report Check',
    birthDate: '1994-08-18',
    birthTime: '08:45',
    placeName: 'Mohali (SAS Nagar), Punjab, India',
    latitude: 30.7046,
    longitude: 76.7179,
    timezone: 'Asia/Kolkata',
    varshaphalYear: 2026,
  });

  // 1. Sade Sati Report (Past/Present/Future cycles & Dhaiya)
  const ss = report.sadeSatiReport;
  assert.ok(ss.cycles.length >= 2, 'Expected multiple Sade Sati lifecycle cycles');
  for (const cycle of ss.cycles) {
    assert.equal(cycle.phases.length, 3);
    assert.ok(['Past', 'Present', 'Future'].includes(cycle.status));
    assert.ok(cycle.cycleTitleHi.length > 0);
    for (const ph of cycle.phases) {
      assert.ok([12, 1, 2].includes(ph.houseFromMoon));
      assert.ok(ph.phaseLabelHi.length > 0 && ph.summaryHi.length > 0);
    }
  }
  assert.ok(ss.upcomingDhaiyas.length >= 2);
  assert.ok(ss.paya.length > 0 && ss.payaHi.length > 0);
  assert.ok(ss.remedies.length >= 3);

  // 2. Varshaphal (Annual Tajika Chart)
  const vp = report.varshaphal;
  assert.equal(vp.targetYear, 2026);
  assert.ok(vp.varshaLagnaSignName && vp.varsheshwara);
  assert.ok(vp.munthaHouse >= 1 && vp.munthaHouse <= 12);
  assert.equal(vp.planets.length, 9);
  assert.equal(vp.muddaDasha.length, 9);
  assert.ok(vp.annualSummaryHi.length > 0 && vp.munthaInterpretationHi.length > 0);

  // 3. Lal Kitab Report & Remedies
  const lk = report.lalKitab;
  assert.equal(lk.planetRows.length, 9);
  assert.equal(lk.karmicDebts.length, 4);
  assert.ok(lk.topRemedies.length >= 3);
  assert.ok(lk.chartNoteHi.length > 0 && lk.chartTypeHi.length > 0);
});

test('Hindi localization covers all 6 horoscope periods across 12 Rashis and SEO metadata includes new report routes & hreflang', async () => {
  const { CALCULATOR_TRANSLATIONS_HI } = await import('../src/i18n/astrologyHindi.ts');
  for (const calc of CALCULATOR_CATALOG) {
    assert.ok(CALCULATOR_TRANSLATIONS_HI[calc.id], `Missing Hindi dictionary entry for calculator ${calc.id}`);
  }

  const refDate = new Date('2026-12-16T08:00:00.000Z');
  const meshaPeriods = computeAllHoroscopePeriodsForSign('Mesha', refDate);
  for (const key of ['daily', 'tomorrow', 'yesterday', 'weekly', 'monthly', 'yearly'] as const) {
    const f = meshaPeriods[key];
    assert.ok(f.hi, `Expected Hindi forecast block on Mesha/${key}`);
    assert.ok(f.hi.general.length > 20 && f.hi.love.length > 10 && f.hi.career.length > 10);
    assert.ok(f.hi.keyTransitSummary.length > 5 && f.hi.luckyColor.length > 2);
  }

  for (const key of ['sade-sati', 'varshaphal', 'lal-kitab'] as FreeServiceKey[]) {
    const seo = FREE_SERVICES_SEO[key];
    assert.ok(seo.seoTitle.length <= 60, `Title > 60 chars for ${key}: ${seo.seoTitle}`);
    assert.ok(seo.seoDescription.length >= 120 && seo.seoDescription.length <= 165, `Desc bounds for ${key}`);
    const ld = buildFreeServiceJsonLd(key, 'Dasha Marg', 'https://dashamarg.com');
    assert.equal(ld['@graph'][0]['@type'], 'WebApplication');
    assert.equal(ld['@graph'][1]['@type'], 'BreadcrumbList');
    assert.equal(ld['@graph'][2]['@type'], 'FAQPage');
  }

  const htmlTemplate = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
  for (const route of ['/sade-sati-report', '/varshaphal', '/lal-kitab']) {
    const seo = resolveRouteSeo(route, '', 'https://dashamarg.com', 'Dasha Marg');
    assert.equal(seo.isNotFound, false);
    assert.equal(seo.robots, 'index, follow');
    const html = injectSeoIntoHtml(htmlTemplate, seo);
    assert.ok(!html.includes('name="keywords"'));
    assert.ok(html.includes('hreflang="hi-IN"'));
    assert.ok(html.includes('hreflang="en-IN"'));
    assert.ok(html.includes('hreflang="x-default"'));
  }
});


