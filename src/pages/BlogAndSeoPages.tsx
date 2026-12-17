import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, MapPin, Phone } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export const BlogPage: React.FC<{ postSlug?: string; navigate: (path: string) => void }> = ({
  postSlug,
  navigate,
}) => {
  const { blogPosts } = useApp();
  const legacyQuerySlug = new URLSearchParams(window.location.search).get('post');
  const effectiveSlug = postSlug || legacyQuerySlug || '';

  useEffect(() => {
    if (!postSlug && legacyQuerySlug) {
      window.history.replaceState({}, '', `/blog/${legacyQuerySlug}`);
    }
  }, [postSlug, legacyQuerySlug]);

  const activePost = effectiveSlug ? blogPosts.find((b) => b.slug === effectiveSlug) : undefined;

  if (effectiveSlug && activePost) {
    const relatedPosts = blogPosts.filter((b) => b.slug !== activePost.slug).slice(0, 3);
    return (
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#6B5E54]">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="hover:text-[#641E16]"
          >
            Home
          </a>
          <span aria-hidden="true">/</span>
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              navigate('/blog');
            }}
            className="hover:text-[#641E16]"
          >
            Blog
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#641E16] truncate">{activePost.title}</span>
        </nav>

        <a
          href="/blog"
          onClick={(e) => {
            e.preventDefault();
            navigate('/blog');
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D35400] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Articles</span>
        </a>

        <header className="space-y-2">
          <div className="text-xs font-semibold uppercase text-[#D35400]">
            {activePost.category} · {activePost.authorName} · {activePost.publishedAt}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] text-balance">
            {activePost.title}
          </h1>
          <p className="text-sm sm:text-base text-[#4B3F36] leading-relaxed">{activePost.excerpt}</p>
        </header>

        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-4 text-sm sm:text-[15px] text-[#29231F] leading-relaxed whitespace-pre-line">
          {activePost.content}
        </div>

        <div className="bg-[#FAF4E8] border border-[#E5D5B8] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#641E16]">Apply This Guidance to Your Chart</h2>
            <p className="text-xs sm:text-sm text-[#4B3F36]">
              Generate your Swiss Ephemeris Kundli or book a live session with Ms. Bala &amp; Mr. Rajesh Kaushik.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href="/kundli"
              onClick={(e) => {
                e.preventDefault();
                navigate('/kundli');
              }}
              className="px-4 py-2 bg-[#641E16] hover:bg-[#D35400] text-white text-xs font-semibold rounded-lg transition-colors"
            >
              Free Kundli
            </a>
            <a
              href="/astrologers"
              onClick={(e) => {
                e.preventDefault();
                navigate('/astrologers');
              }}
              className="px-4 py-2 bg-white border border-[#D4C3A8] hover:border-[#D35400] text-[#641E16] text-xs font-semibold rounded-lg transition-colors"
            >
              Consult Astrologers
            </a>
          </div>
        </div>

        {relatedPosts.length > 0 && (
          <section className="space-y-3 pt-2">
            <h2 className="font-display text-2xl font-bold text-[#641E16]">More Vedic Jyotish Articles</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedPosts.map((rel) => (
                <a
                  key={rel.id}
                  href={`/blog/${rel.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/blog/${rel.slug}`);
                  }}
                  className="bg-white border border-[#E5D5B8] hover:border-[#D35400] rounded-xl p-4 space-y-1.5 transition-colors"
                >
                  <div className="text-[11px] font-semibold text-[#D35400]">{rel.category}</div>
                  <div className="font-display text-base font-bold text-[#641E16] leading-snug">{rel.title}</div>
                  <div className="text-xs text-[#6B5E54]">By {rel.authorName}</div>
                </a>
              ))}
            </div>
          </section>
        )}
      </article>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">Vedic Jyotish Knowledge</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1">Astrology Journal &amp; Guides</h1>
        <p className="text-sm text-[#4B3F36] mt-2 max-w-2xl">
          In-depth articles on Swiss Ephemeris Kundli calculation, Ashtakoota marriage matching, Panchang Muhurta, Mangal Dosha rules, and Maa Baglamukhi Hawan traditions.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogPosts.map((post) => (
          <article
            key={post.id}
            className="bg-white border border-[#E5D5B8] rounded-2xl p-6 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#D35400]">
                {post.category} · {post.publishedAt}
              </div>
              <h2 className="font-display text-2xl font-bold text-[#641E16]">
                <a
                  href={`/blog/${post.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/blog/${post.slug}`);
                  }}
                  className="hover:text-[#D35400] transition-colors"
                >
                  {post.title}
                </a>
              </h2>
              <p className="text-sm text-[#4B3F36]">{post.excerpt}</p>
            </div>
            <div className="pt-3 border-t border-[#F2E6D0] flex items-center justify-between text-xs">
              <span className="text-[#6B5E54]">By {post.authorName}</span>
              <a
                href={`/blog/${post.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/blog/${post.slug}`);
                }}
                className="font-semibold text-[#D35400] hover:underline inline-flex items-center gap-1"
              >
                <span>Read Article</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export const LocalSeoPage: React.FC<{ city: 'Mohali' | 'Chandigarh'; navigate: (path: string) => void }> = ({
  city,
  navigate,
}) => {
  const { settings, astrologers } = useApp();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const isMohali = city === 'Mohali';

  const localDetails = isMohali
    ? {
        eyebrow: 'SAS Nagar (Mohali), Punjab · Online & In-Person Jyotish Desk',
        lead: 'Serving families, entrepreneurs, and homeowners across Phase 1–11, Sectors 66–82, Aerocity, IT City, Kharar, and Zirakpur with authentic Parashari Kundli reading, Ashtakoota marriage matching, and Vastu guidance.',
        neighborhoods: 'Phase 3B2, Phase 7, Phase 10, Sector 68, Sector 70, Sector 79, Aerocity, Airport Road & Kharar',
        specialFocus:
          'Homeowners building in Mohali Sectors and Aerocity routinely consult Mr. Rajesh Kaushik for Griha Pravesh Muhurta, plot Vastu orientation, and Vastu Shanti Hawan, while families consult Ms. Bala for marriage Kundli matching and child naming Nakshatra syllables.',
        faqs: [
          {
            q: 'Can I book an in-person or video astrology consultation in Mohali (SAS Nagar)?',
            a: `Yes. You can book a scheduled appointment online through Dasha Marg or call our consultation desk at ${settings.contactPhone} to arrange a video, voice, or in-person session across Mohali and Tricity.`,
          },
          {
            q: 'Are Offline Griha Pravesh & Navagraha Hawan Pandits available in Mohali?',
            a: 'Yes. Verified Vedic Pandits perform offline Griha Pravesh, Vastu Shanti, Navagraha Shanti, and Maa Baglamukhi Hawan at residences and offices across Mohali, Kharar, and Zirakpur using Mohali-exact Swiss Ephemeris Muhurta.',
          },
          {
            q: 'How accurate is the Mohali Panchang & Janam Kundli calculation?',
            a: 'Every chart and Panchang for Mohali uses exact SAS Nagar coordinates (30.7046° N, 76.7179° E) with the Swiss Ephemeris C library and Chitrapaksha (Lahiri) Ayanamsa.',
          },
        ],
      }
    : {
        eyebrow: 'Chandigarh Tricity · Sectors 1–47, Panchkula & Online Worldwide',
        lead: 'Authentic Vedic astrology, Navamsa (D9) marriage analysis, Vimshottari Dasha career timing, and residential/commercial Vastu consultation across Chandigarh Sectors, Panchkula, and worldwide video sessions.',
        neighborhoods: 'Sector 8, Sector 9, Sector 17, Sector 22, Sector 34, Sector 35, Sector 44, Manimajra & Panchkula',
        specialFocus:
          'Professionals, civil-service aspirants, business owners, and families across Chandigarh Tricity consult Dasha Marg for career Dasha transitions, Gemstone (Ratna) suitability verification, and traditional Vedic remedies without fear-based upsells.',
        faqs: [
          {
            q: 'How do I consult a Vedic astrologer in Chandigarh on Dasha Marg?',
            a: `Start a live chat, voice, or video consultation directly with Ms. Bala or Mr. Rajesh Kaushik, book a scheduled 15–60 minute slot, or call ${settings.contactPhone} for Chandigarh appointments.`,
          },
          {
            q: 'Do you compute Chandigarh-specific Rahu Kalam and Choghadiya?',
            a: 'Yes. Today’s Panchang computes Chandigarh local Sunrise, Sunset, Tithi, Nakshatra, Rahu Kalam, Abhijit Muhurat, and Day/Night Choghadiya dynamically from Swiss Ephemeris solar equations.',
          },
          {
            q: 'Can NRIs originally from Chandigarh & Punjab consult online?',
            a: 'Yes. NRI families across Canada, the UK, USA, and Australia routinely book online video Kundli reviews and live-streamed Sankalpa Hawans scheduled around their preferred timezone.',
          },
        ],
      };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
          {localDetails.eyebrow}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] text-balance">
          Vedic Astrologer in {city} — Ms. Bala &amp; Mr. Rajesh Kaushik
        </h1>
        <p className="text-sm sm:text-base text-[#4B3F36] leading-relaxed">{localDetails.lead}</p>
      </div>

      <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-4 text-sm text-[#4B3F36] leading-relaxed">
        <h2 className="font-display text-2xl font-bold text-[#641E16]">
          Jyotish, Kundli &amp; Vastu Services Across {city}
        </h2>
        <p>{localDetails.specialFocus}</p>
        <p>
          <strong>Service Areas Covered:</strong> {localDetails.neighborhoods}. Every Janam Kundli, Navamsa (D9), Vimshottari Dasha, and Panchang chart is computed deterministically for {city} coordinates using the Swiss Ephemeris C library and Lahiri Ayanamsa.
        </p>
        <div className="pt-2 grid grid-cols-1 sm:flex sm:flex-wrap gap-3">
          <a
            href={`tel:${settings.contactPhone}`}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#641E16] hover:bg-[#D35400] text-white text-xs font-semibold rounded-lg transition-colors"
          >
            <Phone className="w-4 h-4 shrink-0" />
            <span>Consultation Line: {settings.contactPhone}</span>
          </a>
          <a
            href="/appointments"
            onClick={(e) => {
              e.preventDefault();
              navigate('/appointments');
            }}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 bg-[#D35400] hover:bg-[#641E16] text-white text-xs font-semibold rounded-lg transition-colors"
          >
            Book Appointment
          </a>
          <a
            href="/kundli"
            onClick={(e) => {
              e.preventDefault();
              navigate('/kundli');
            }}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 border border-[#D4C3A8] hover:border-[#D35400] text-[#641E16] text-xs font-semibold rounded-lg transition-colors"
          >
            Generate Free {city} Kundli
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {astrologers.slice(0, 2).map((a) => (
          <div key={a.id} className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#641E16]">{a.displayName}</h2>
            <p className="text-xs text-[#D35400] font-semibold">{a.specializations.join(' · ')}</p>
            <p className="text-sm text-[#4B3F36]">{a.bio}</p>
            <a
              href="/astrologers"
              onClick={(e) => {
                e.preventDefault();
                navigate('/astrologers');
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#641E16] hover:text-[#D35400]"
            >
              <span>Consult {a.displayName}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        ))}
      </div>

      {/* City FAQs */}
      <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#641E16]">
          Frequently Asked Questions — {city} Astrology Desk
        </h2>
        <div className="divide-y divide-[#F0E3CC]">
          {localDetails.faqs.map((f, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={f.q} className="py-3 first:pt-1 last:pb-1">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left py-1 min-h-[44px]"
                >
                  <span className="font-semibold text-sm text-[#29231F]">{f.q}</span>
                  <ChevronDown className={`w-4 h-4 text-[#D35400] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <div hidden={!isOpen} className="pt-1.5 text-xs sm:text-sm text-[#4B3F36] leading-relaxed">
                  <p>{f.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Helpful Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Free Janam Kundli', path: '/kundli', desc: 'D1–D60 charts & Dasha' },
          { label: 'Kundli Matching', path: '/kundli-matching', desc: '36-point Ashtakoota Milan' },
          { label: "Today's Panchang", path: '/panchang', desc: `${city} sunrise & Rahu Kalam` },
          { label: 'Book Vedic Hawan', path: '/hawan', desc: 'Online & on-site Pandits' },
        ].map((item) => (
          <a
            key={item.path}
            href={item.path}
            onClick={(e) => {
              e.preventDefault();
              navigate(item.path);
            }}
            className="bg-white border border-[#E5D5B8] hover:border-[#D35400] rounded-xl p-4 space-y-1 transition-colors"
          >
            <div className="text-sm font-semibold text-[#641E16]">{item.label}</div>
            <div className="text-xs text-[#6B5E54]">{item.desc}</div>
          </a>
        ))}
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { settings } = useApp();
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16]">Contact {settings.brandName}</h1>
      <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-8 space-y-4 text-sm text-[#4B3F36]">
        <div className="flex items-start gap-3">
          <Phone className="w-5 h-5 text-[#D35400] shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-[#641E16]">Global Consultation &amp; Support Desk</div>
            <a href={`tel:${settings.contactPhone}`} className="font-mono text-base font-bold text-[#D35400]">
              {settings.contactPhone}
            </a>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <MapPin className="w-5 h-5 text-[#D35400] shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-[#641E16]">Service Availability</div>
            <div>Open to everyone across India and worldwide online · {settings.serviceArea}</div>
          </div>
        </div>
        <p className="text-xs text-[#6B5E54] pt-2 border-t border-[#F2E6D0]">
          Featured Practitioners: Ms. Bala &amp; Mr. Rajesh Kaushik. In-person appointments are confirmed by booking slot or phone call prior to visit.
        </p>
      </div>
    </div>
  );
};

export const PolicyPage: React.FC<{ kind: 'privacy' | 'terms' | 'refund' }> = ({ kind }) => {
  const { settings } = useApp();
  const title =
    kind === 'privacy'
      ? 'Privacy Policy & Birth Data Protection'
      : kind === 'terms'
      ? 'Terms of Service & Astrology Disclaimer'
      : 'Refund, Cancellation & Shipping Policy';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16]">{title}</h1>
      <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-8 space-y-4 text-sm text-[#4B3F36] leading-relaxed">
        {kind === 'privacy' && (
          <>
            <p>
              {settings.brandName} treats your birth date, exact birth time, birthplace, saved Kundli charts, and consultation transcripts as strictly private records accessible only to your authenticated account and assigned consultation practitioner.
            </p>
            <p>
              You may export your personal birth profiles, Kundli metadata, and account records in JSON format or request account deletion at any time from your Account Dashboard.
            </p>
          </>
        )}
        {kind === 'terms' && (
          <>
            <p>
              Vedic astrology, Panchang, Kundli matching, numerology, and spiritual remedies are provided for cultural, educational, and personal advisory purposes. They do not substitute for licensed medical, legal, psychological, or financial advice.
            </p>
            <p>
              Planetary longitudes, houses, and Panchang events are computed deterministically via the Swiss Ephemeris library on our servers.
            </p>
          </>
        )}
        {kind === 'refund' && (
          <>
            <p>
              Scheduled consultations cancelled prior to start time may be rescheduled or refunded to your wallet. Unused physical items from the Spiritual Store may be returned within 7 days of delivery in original condition with intact seals.
            </p>
            <p>
              For assistance with orders or bookings, call our support desk at {settings.contactPhone}.
            </p>
          </>
        )}
      </div>
    </div>
  );
};
