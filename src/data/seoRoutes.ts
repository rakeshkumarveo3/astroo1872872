import {
  INITIAL_ASTROLOGERS,
  INITIAL_BLOG_POSTS,
  INITIAL_PRODUCTS,
  type BlogPostEntry,
  type StoreProduct,
} from './catalog.ts';
import { buildCalculatorJsonLd, CALCULATOR_BY_PATH, CALCULATOR_CATALOG } from './calculatorCatalog.ts';
import { buildFreeServiceJsonLd, FREE_SERVICES_SEO } from './freeServicesSeo.ts';
import { buildHawanJsonLd } from './hawanCatalog.ts';
import { buildRashiJsonLd, RASHI_BY_PATH } from './horoscopeSeo.ts';
import { buildTarotCardJsonLd, buildTarotJsonLd, TAROT_CARD_BY_PATH, TAROT_SPREAD_BY_PATH } from './tarotCatalog.ts';

export interface ResolvedSeoMeta {
  pathname: string;
  title: string;
  description: string;
  canonicalUrl: string;
  ogImage: string;
  ogType: string;
  robots: 'index, follow' | 'noindex, nofollow';
  isNotFound: boolean;
  jsonLd?: Record<string, unknown>;
}

export interface DynamicSeoCatalog {
  products?: StoreProduct[];
  blogPosts?: BlogPostEntry[];
  contactPhone?: string;
}

const DEFAULT_OG_IMAGE_PATH = '/src/assets/images/hero_celestial_mandala_1797346457221.jpg';

export function clampSeoTitle(rawTitle: string): string {
  const clean = rawTitle.replace(/\s+/g, ' ').trim();
  if (clean.length <= 60) return clean;
  const cut = clean.slice(0, 59);
  const lastSpace = cut.lastIndexOf(' ');
  const candidate = lastSpace > 24 ? cut.slice(0, lastSpace) : cut;
  return candidate.replace(/[|–\-·:\s]+$/, '').trim();
}

export function clampSeoDescription(rawDescription: string): string {
  const clean = rawDescription.replace(/\s+/g, ' ').trim();
  if (clean.length >= 120 && clean.length <= 165) return clean;
  if (clean.length > 165) {
    const cut = clean.slice(0, 161);
    const lastSpace = cut.lastIndexOf(' ');
    const base = (lastSpace > 110 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:\-\s]+$/, '').trim();
    return `${base}.`;
  }
  const padded = `${clean} Authentic Vedic Jyotish & Swiss Ephemeris guidance by Dasha Marg.`;
  return padded.length <= 165 ? padded : `${padded.slice(0, 161).trim()}.`;
}

function toAbsImage(imgPath: string, origin: string): string {
  if (!imgPath) return `${origin}${DEFAULT_OG_IMAGE_PATH}`;
  if (/^https?:\/\//i.test(imgPath)) return imgPath;
  return `${origin}${imgPath.startsWith('/') ? '' : '/'}${imgPath}`;
}

export const CANONICAL_SITE_URL = 'https://dashamarg.com';

export function resolveRouteSeo(
  rawPathname: string,
  rawSearch: string,
  rawOrigin: string,
  brandName = 'Dasha Marg',
  dynamicCatalog?: DynamicSeoCatalog,
): ResolvedSeoMeta {
  const origin = (rawOrigin || CANONICAL_SITE_URL).replace(/\/+$/, '');
  const pathname = (rawPathname || '/').replace(/\/+$/, '') || '/';
  const canonicalUrl = `${origin}${pathname === '/' ? '/' : pathname}`;
  const params = new URLSearchParams(rawSearch || '');
  const rawPeriod = (params.get('period') || 'daily').toLowerCase();
  const safePeriod = ['daily', 'tomorrow', 'yesterday', 'weekly', 'monthly', 'yearly'].includes(rawPeriod)
    ? rawPeriod
    : 'daily';
  const defaultOgImage = `${origin}${DEFAULT_OG_IMAGE_PATH}`;
  const catalogProducts = dynamicCatalog?.products?.length ? dynamicCatalog.products : INITIAL_PRODUCTS;
  const catalogBlogs = dynamicCatalog?.blogPosts?.length ? dynamicCatalog.blogPosts : INITIAL_BLOG_POSTS;
  const contactPhone = dynamicCatalog?.contactPhone || '+91-73801-23661';

  // Private / App-only routes -> noindex, nofollow
  if (
    pathname === '/admin' ||
    pathname === '/dashboard' ||
    pathname === '/astrologer' ||
    pathname === '/consultations'
  ) {
    const privateTitles: Record<string, string> = {
      '/admin': `Admin Console | ${brandName}`,
      '/dashboard': `My Account & Saved Kundlis | ${brandName}`,
      '/astrologer': `Astrologer Workbench | ${brandName}`,
      '/consultations': `Live Consultation Room | ${brandName}`,
    };
    return {
      pathname,
      title: clampSeoTitle(privateTitles[pathname] || `${brandName} Workspace`),
      description: clampSeoDescription(`Private authenticated workspace for managing your ${brandName} astrology records and live consultations.`),
      canonicalUrl,
      ogImage: defaultOgImage,
      ogType: 'website',
      robots: 'noindex, nofollow',
      isNotFound: false,
    };
  }

  // Dedicated 25 Calculator Pages
  const calc = CALCULATOR_BY_PATH[pathname];
  if (calc) {
    return {
      pathname,
      title: clampSeoTitle(calc.seoTitle),
      description: clampSeoDescription(calc.seoDescription),
      canonicalUrl,
      ogImage: defaultOgImage,
      ogType: 'website',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: buildCalculatorJsonLd(calc, brandName, origin),
    };
  }

  // Dedicated 12 Rashi Pages
  const rashi = RASHI_BY_PATH[pathname];
  if (rashi) {
    return {
      pathname,
      title: clampSeoTitle(rashi.seoTitle),
      description: clampSeoDescription(rashi.seoDescription),
      canonicalUrl,
      ogImage: `${origin}/api/og/horoscope.png?sign=${encodeURIComponent(rashi.key)}&period=${encodeURIComponent(safePeriod)}`,
      ogType: 'website',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: buildRashiJsonLd(rashi, brandName, origin),
    };
  }

  // Dedicated 5 Tarot Spread Pages
  const spread = TAROT_SPREAD_BY_PATH[pathname];
  if (spread) {
    return {
      pathname,
      title: clampSeoTitle(spread.seoTitle),
      description: clampSeoDescription(spread.seoDescription),
      canonicalUrl,
      ogImage: defaultOgImage,
      ogType: 'website',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: buildTarotJsonLd(spread, brandName, origin),
    };
  }

  // Dedicated 78 Tarot Card Pages
  const tarotCardEntry = TAROT_CARD_BY_PATH[pathname];
  if (tarotCardEntry) {
    return {
      pathname,
      title: clampSeoTitle(tarotCardEntry.seoTitle),
      description: clampSeoDescription(tarotCardEntry.seoDescription),
      canonicalUrl,
      ogImage: defaultOgImage,
      ogType: 'article',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: buildTarotCardJsonLd(tarotCardEntry, brandName, origin),
    };
  }

  // Product Detail Pages (supports both initial & CMS-added products)
  if (pathname.startsWith('/shop/')) {
    const slug = pathname.slice('/shop/'.length);
    const product = catalogProducts.find((p) => p.slug === slug && p.isActive);
    if (product) {
      const price = product.discountPriceInr ?? product.priceInr;
      const productImg = toAbsImage(product.imageUrl, origin);
      return {
        pathname,
        title: clampSeoTitle(`${product.name} | ${brandName}`),
        description: clampSeoDescription(product.description),
        canonicalUrl,
        ogImage: productImg,
        ogType: 'product',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Product',
              name: product.name,
              sku: product.sku,
              description: product.description,
              image: productImg,
              brand: {
                '@type': 'Brand',
                name: brandName,
              },
              offers: {
                '@type': 'Offer',
                url: canonicalUrl,
                priceCurrency: 'INR',
                price: String(price),
                availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Spiritual Store', item: `${origin}/shop` },
                { '@type': 'ListItem', position: 3, name: product.name, item: canonicalUrl },
              ],
            },
          ],
        },
      };
    }
  }

  // Blog Post Pages (supports both initial & CMS-added blog posts)
  if (pathname.startsWith('/blog/')) {
    const slug = pathname.slice('/blog/'.length);
    const post = catalogBlogs.find((b) => b.slug === slug && b.published);
    if (post) {
      const wordCount = post.content.trim().split(/\s+/).length;
      return {
        pathname,
        title: clampSeoTitle(post.seoTitle || `${post.title} | ${brandName}`),
        description: clampSeoDescription(post.metaDescription || post.excerpt),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'article',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'BlogPosting',
              headline: post.title,
              description: post.metaDescription || post.excerpt,
              articleSection: post.category,
              wordCount,
              datePublished: post.publishedAt,
              dateModified: post.publishedAt,
              author: {
                '@type': 'Person',
                name: post.authorName,
              },
              publisher: {
                '@type': 'Organization',
                name: brandName,
                url: `${origin}/`,
                logo: {
                  '@type': 'ImageObject',
                  url: `${origin}/assets/aistudio/dashamarg2_66bde574.png`,
                },
              },
              mainEntityOfPage: canonicalUrl,
              image: defaultOgImage,
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Blog', item: `${origin}/blog` },
                { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl },
              ],
            },
          ],
        },
      };
    }
  }

  // Free Core Services & Specialized Reports
  const FREE_SERVICE_PATH_MAP: Record<
    string,
    'kundli' | 'kundli-matching' | 'panchang' | 'horoscope' | 'sade-sati' | 'varshaphal' | 'lal-kitab'
  > = {
    '/kundli': 'kundli',
    '/kundli-matching': 'kundli-matching',
    '/panchang': 'panchang',
    '/horoscope': 'horoscope',
    '/sade-sati-report': 'sade-sati',
    '/varshaphal': 'varshaphal',
    '/lal-kitab': 'lal-kitab',
  };
  if (FREE_SERVICE_PATH_MAP[pathname]) {
    const key = FREE_SERVICE_PATH_MAP[pathname];
    const def = FREE_SERVICES_SEO[key];
    return {
      pathname,
      title: clampSeoTitle(def.seoTitle),
      description: clampSeoDescription(def.seoDescription),
      canonicalUrl,
      ogImage:
        key === 'horoscope'
          ? `${origin}/api/og/horoscope.png?sign=all&period=${encodeURIComponent(safePeriod)}`
          : defaultOgImage,
      ogType: 'website',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: buildFreeServiceJsonLd(key, brandName, origin),
    };
  }

  // Static Indexable Routes
  switch (pathname) {
    case '/':
      return {
        pathname,
        title: clampSeoTitle(`${brandName} – Vedic Astrology, Kundli & Consultations`),
        description: clampSeoDescription(
          'Generate your Swiss Ephemeris Kundli, explore Panchang, Tarot & 25 Vedic calculators, and consult live with Ms. Bala and Mr. Rajesh Kaushik.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebSite',
              '@id': `${origin}/#website`,
              name: brandName,
              url: `${origin}/`,
              potentialAction: {
                '@type': 'SearchAction',
                target: `${origin}/calculators?q={search_term_string}`,
                'query-input': 'required name=search_term_string',
              },
            },
            {
              '@type': 'ProfessionalService',
              '@id': `${origin}/#organization`,
              name: brandName,
              url: `${origin}/`,
              logo: `${origin}/assets/aistudio/dashamarg2_66bde574.png`,
              image: defaultOgImage,
              telephone: contactPhone,
              areaServed: ['Mohali', 'Chandigarh', 'Panchkula', 'Punjab', 'India'],
              description:
                'Vedic Astrology platform powered by Swiss Ephemeris offering Free Janam Kundli, 36-point Kundli Matching, Panchang, Horoscopes, 25 Calculators, and live astrologer consultations.',
            },
          ],
        },
      };
    case '/calculators':
      return {
        pathname,
        title: clampSeoTitle(`25 Free Vedic & Numerology Calculators | ${brandName}`),
        description: clampSeoDescription(
          'Explore 25 free Swiss Ephemeris and Chaldean calculators including Birth Chart, Nakshatra, Dasha, Mangal Dosha, Sade Sati, Lo Shu Grid & Love.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: `25 Free Vedic Astrology & Numerology Calculators | ${brandName}`,
              url: canonicalUrl,
              mainEntity: {
                '@type': 'ItemList',
                itemListElement: CALCULATOR_CATALOG.map((c, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  name: c.title,
                  url: `${origin}${c.path}`,
                })),
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Free Calculators', item: canonicalUrl },
              ],
            },
          ],
        },
      };
    case '/hawan':
      return {
        pathname,
        title: clampSeoTitle(`Vedic Hawan & Navagraha Yagya Online/Offline | ${brandName}`),
        description: clampSeoDescription(
          'Book authentic Navagraha Shanti, Griha Pravesh, Vastu & Maha Mrityunjaya Hawan live online via video Sankalpa or with Pandits in Mohali & Chandigarh.',
        ),
        canonicalUrl,
        ogImage: toAbsImage('/src/assets/images/hawan_sacred_fire_1797386978942.jpg', origin),
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: buildHawanJsonLd('vedic', brandName, origin),
      };
    case '/baglamukhi-hawan':
      return {
        pathname,
        title: clampSeoTitle(`Maa Baglamukhi Hawan & Pitambara Puja | ${brandName}`),
        description: clampSeoDescription(
          'Book Maa Baglamukhi Pitambara Hawan rooted in Bankhandi Kangra Vidhi with Haridra & Peela Sarso—live online Sankalpa or in Mohali & Chandigarh.',
        ),
        canonicalUrl,
        ogImage: toAbsImage('/src/assets/images/baglamukhi_temple_bankhandi_havan.jpg', origin),
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: buildHawanJsonLd('baglamukhi', brandName, origin),
      };
    case '/astrologers':
      return {
        pathname,
        title: clampSeoTitle(`Verified Vedic Astrologers Online – Chat & Call | ${brandName}`),
        description: clampSeoDescription(
          'Consult live by chat, voice, or video with verified Jyotish practitioners Ms. Bala and Mr. Rajesh Kaushik for Kundli, marriage, career & Vastu.',
        ),
        canonicalUrl,
        ogImage: toAbsImage('/src/assets/images/astrologer_ms_bala_1797346457086.jpg', origin),
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: `Verified Vedic Astrologers | ${brandName}`,
              url: canonicalUrl,
              mainEntity: {
                '@type': 'ItemList',
                itemListElement: INITIAL_ASTROLOGERS.map((a, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  name: a.displayName,
                  url: canonicalUrl,
                })),
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Astrologers', item: canonicalUrl },
              ],
            },
          ],
        },
      };
    case '/astrologer-in-mohali':
      return {
        pathname,
        title: clampSeoTitle(`Best Astrologer in Mohali – Ms. Bala & Rajesh Kaushik`),
        description: clampSeoDescription(
          'Consult Ms. Bala & Mr. Rajesh Kaushik in Mohali (SAS Nagar) for authentic Vedic Kundli, marriage matching, Griha Pravesh Vastu & Hawan Muhurta.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'ProfessionalService',
              name: `${brandName} — Vedic Astrologer in Mohali`,
              url: canonicalUrl,
              image: defaultOgImage,
              telephone: contactPhone,
              areaServed: ['Mohali', 'SAS Nagar', 'Kharar', 'Zirakpur', 'Punjab'],
              address: {
                '@type': 'PostalAddress',
                addressLocality: 'Mohali (SAS Nagar)',
                addressRegion: 'Punjab',
                addressCountry: 'IN',
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Astrologer in Mohali', item: canonicalUrl },
              ],
            },
          ],
        },
      };
    case '/astrologer-in-chandigarh':
      return {
        pathname,
        title: clampSeoTitle(`Best Astrologer in Chandigarh – Kundli & Vastu Desk`),
        description: clampSeoDescription(
          'Authentic Vedic astrology, Navamsa marriage matching, Dasha career timing & Vastu consultations across Chandigarh Tricity, Panchkula & online.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'ProfessionalService',
              name: `${brandName} — Vedic Astrologer in Chandigarh`,
              url: canonicalUrl,
              image: defaultOgImage,
              telephone: contactPhone,
              areaServed: ['Chandigarh', 'Panchkula', 'Mohali', 'Tricity'],
              address: {
                '@type': 'PostalAddress',
                addressLocality: 'Chandigarh',
                addressRegion: 'Chandigarh',
                addressCountry: 'IN',
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Astrologer in Chandigarh', item: canonicalUrl },
              ],
            },
          ],
        },
      };
    case '/shop':
      return {
        pathname,
        title: clampSeoTitle(`Vedic Spiritual Store – Rudraksha & Yantras | ${brandName}`),
        description: clampSeoDescription(
          'Shop lab-verified Nepal Rudraksha malas, Ashtadhatu Sri Yantras & certified gemstones dispatched across India and worldwide.',
        ),
        canonicalUrl,
        ogImage: toAbsImage('/src/assets/images/product_rudraksha_mala_1797346460799.jpg', origin),
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: `Vedic Spiritual Store | ${brandName}`,
              url: canonicalUrl,
              mainEntity: {
                '@type': 'ItemList',
                itemListElement: catalogProducts.map((p, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  name: p.name,
                  url: `${origin}/shop/${p.slug}`,
                })),
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Spiritual Store', item: canonicalUrl },
              ],
            },
          ],
        },
      };
    case '/blog':
      return {
        pathname,
        title: clampSeoTitle(`Vedic Astrology Blog & Jyotish Guides | ${brandName}`),
        description: clampSeoDescription(
          'Read expert articles on Swiss Ephemeris Kundli precision, 36 Gun Milan, Navamsa compatibility, Panchang Muhurta & Maa Baglamukhi Hawan.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: `Vedic Astrology Blog & Jyotish Guides | ${brandName}`,
              url: canonicalUrl,
              mainEntity: {
                '@type': 'ItemList',
                itemListElement: catalogBlogs.map((b, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  name: b.title,
                  url: `${origin}/blog/${b.slug}`,
                })),
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Blog', item: canonicalUrl },
              ],
            },
          ],
        },
      };
    case '/ask-question':
      return {
        pathname,
        title: clampSeoTitle(`Ask an Astrologer – Written Kundli Question | ${brandName}`),
        description: clampSeoDescription(
          'Submit your birth details and career, marriage, or business question for a detailed written Vedic analysis by Ms. Bala or Mr. Rajesh Kaushik.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
      };
    case '/appointments':
      return {
        pathname,
        title: clampSeoTitle(`Book Astrology Appointment – Video & In-Person | ${brandName}`),
        description: clampSeoDescription(
          'Reserve a fixed 15, 30, or 60-minute Vedic astrology or Vastu appointment with Ms. Bala & Mr. Rajesh Kaushik online worldwide or in person.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
      };
    case '/spiritual-services':
      return {
        pathname,
        title: clampSeoTitle(`Spiritual, Vastu & Muhurta Services | ${brandName}`),
        description: clampSeoDescription(
          'Explore residential Vastu consultations, Griha Pravesh Muhurta selection, Vedic baby naming Nakshatras, and gemstone audits across India & worldwide.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
      };
    case '/contact':
      return {
        pathname,
        title: clampSeoTitle(`Contact ${brandName} – Vedic Consultation Desk`),
        description: clampSeoDescription(
          'Reach Dasha Marg consultation desk on +91-73801-23661 for global online and in-person Vedic astrology, Kundli, Vastu & Hawan inquiries.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
      };
    case '/privacy-policy':
      return {
        pathname,
        title: clampSeoTitle(`Privacy Policy & Birth Data Security | ${brandName}`),
        description: clampSeoDescription(
          'Learn how Dasha Marg protects your birth date, birth time, birthplace coordinates, Kundli charts, and consultation history.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
      };
    case '/terms':
      return {
        pathname,
        title: clampSeoTitle(`Terms of Service & Astrology Disclaimer | ${brandName}`),
        description: clampSeoDescription(
          'Review Dasha Marg terms of service, Swiss Ephemeris calculation standards, consultation policies, and traditional advisory guidelines.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
      };
    case '/refund-policy':
      return {
        pathname,
        title: clampSeoTitle(`Refund, Cancellation & Shipping Policy | ${brandName}`),
        description: clampSeoDescription(
          'Read Dasha Marg policies for consultation rescheduling, wallet refunds, Hawan cancellations, and 7-day Spiritual Store product returns.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
      };
    default:
      return {
        pathname,
        title: clampSeoTitle(`Page Not Found | ${brandName}`),
        description: clampSeoDescription(
          `The requested page could not be found on ${brandName}. Explore Free Janam Kundli, Panchang, Tarot, and Vedic astrology consultations.`,
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'noindex, nofollow',
        isNotFound: true,
      };
  }
}

function escapeHtmlAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function injectSeoIntoHtml(html: string, seo: ResolvedSeoMeta, ssrBodyHtml?: string): string {
  let out = html;
  const safeTitle = escapeHtmlAttr(seo.title);
  const safeDesc = escapeHtmlAttr(seo.description);
  const safeUrl = escapeHtmlAttr(seo.canonicalUrl);
  const safeImg = escapeHtmlAttr(seo.ogImage);
  const safeRobots = escapeHtmlAttr(seo.robots);
  const safeType = escapeHtmlAttr(seo.ogType);

  // Remove any deprecated meta keywords
  out = out.replace(/<meta[^>]*name=["']keywords["'][^>]*>\s*/gi, '');

  // Replace <title>
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);

  const upsertMeta = (attr: 'name' | 'property', key: string, content: string) => {
    const regex = new RegExp(`<meta[^>]*${attr}=["']${key}["'][^>]*>`, 'i');
    const tag = `<meta ${attr}="${key}" content="${content}" />`;
    if (regex.test(out)) {
      out = out.replace(regex, tag);
    } else {
      out = out.replace('</head>', `  ${tag}\n  </head>`);
    }
  };

  upsertMeta('name', 'description', safeDesc);
  upsertMeta('name', 'robots', safeRobots);
  upsertMeta('property', 'og:type', safeType);
  upsertMeta('property', 'og:title', safeTitle);
  upsertMeta('property', 'og:description', safeDesc);
  upsertMeta('property', 'og:url', safeUrl);
  upsertMeta('property', 'og:image', safeImg);
  upsertMeta('name', 'twitter:title', safeTitle);
  upsertMeta('name', 'twitter:description', safeDesc);
  upsertMeta('name', 'twitter:image', safeImg);

  // Upsert canonical
  const canonicalTag = `<link rel="canonical" href="${safeUrl}" />`;
  if (/<link[^>]*rel=["']canonical["'][^>]*>/i.test(out)) {
    out = out.replace(/<link[^>]*rel=["']canonical["'][^>]*>/i, canonicalTag);
  } else {
    out = out.replace('</head>', `  ${canonicalTag}\n  </head>`);
  }

  // Upsert hreflang tags for India / global English & Hindi support
  out = out.replace(/<link[^>]*rel=["']alternate["'][^>]*hreflang=["'][^"']+["'][^>]*>\s*/gi, '');
  if (!seo.isNotFound && seo.robots === 'index, follow') {
    out = out.replace(
      '</head>',
      `  <link rel="alternate" hreflang="en-IN" href="${safeUrl}" />\n  <link rel="alternate" hreflang="hi-IN" href="${safeUrl}" />\n  <link rel="alternate" hreflang="x-default" href="${safeUrl}" />\n  </head>`,
    );
  }

  // Replace base static JSON-LD cleanly when a route provides its own structured @graph
  out = out.replace(/<script[^>]*id=["']route-jsonld["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  if (seo.jsonLd) {
    out = out.replace(/<script[^>]*id=["']base-org-jsonld["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
    const jsonString = JSON.stringify(seo.jsonLd).replace(/<\/script/gi, '<\\/script');
    out = out.replace(
      '</head>',
      `  <script id="route-jsonld" type="application/ld+json">${jsonString}</script>\n  </head>`,
    );
  }

  // Inject pre-rendered semantic HTML body inside #root for crawler visibility
  if (ssrBodyHtml) {
    out = out.replace(/<div id=["']root["']>[\s\S]*?<\/div>/i, `<div id="root">${ssrBodyHtml}</div>`);
  }

  return out;
}
