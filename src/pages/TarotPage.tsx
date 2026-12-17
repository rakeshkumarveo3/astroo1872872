import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, RefreshCw, Shuffle } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  drawTarotSpread,
  getTarotCardPath,
  TAROT_CARD_SEO_LIST,
  TAROT_DECK,
  TAROT_SPREADS,
  type DrawnTarotCard,
  type TarotCardSeoEntry,
  type TarotSpreadDefinition,
} from '../data/tarotCatalog';
import { FreeServiceSeoSection } from '../components/FreeServiceSeoSection';
import { TarotCardVisual } from '../components/TarotCardVisual';

interface TarotPageProps {
  spread: TarotSpreadDefinition;
  navigate: (path: string) => void;
}

const DECK_PICK_INDICES = Array.from({ length: 15 }, (_, i) => i);

export const TarotPage: React.FC<TarotPageProps> = ({ spread, navigate }) => {
  const { notify } = useApp();

  const [question, setQuestion] = useState('');
  const [allowReversals, setAllowReversals] = useState(true);
  const [shuffleSeed, setShuffleSeed] = useState(() => Date.now() % 997);
  const [isShuffling, setIsShuffling] = useState(false);
  const [pickedSlots, setPickedSlots] = useState<number[]>([]);
  const [drawnCards, setDrawnCards] = useState<DrawnTarotCard[] | null>(null);

  useEffect(() => {
    setPickedSlots([]);
    setDrawnCards(null);
    setQuestion('');
    setShuffleSeed((Date.now() % 997) + spread.cardCount * 11);
  }, [spread.path, spread.cardCount]);

  const handleShuffleDeck = () => {
    setIsShuffling(true);
    setPickedSlots([]);
    setDrawnCards(null);
    setShuffleSeed((prev) => (prev + Math.floor(Math.random() * 53) + 19) % 1009);
    setTimeout(() => setIsShuffling(false), 320);
  };

  const revealReading = (slotNumbers: number[], currentSeed: number) => {
    const mappedDeckIndices = slotNumbers.map((slot) => (slot * 11 + currentSeed * 7) % TAROT_DECK.length);
    const result = drawTarotSpread(mappedDeckIndices, spread.slotLabels, allowReversals, currentSeed);
    setDrawnCards(result);
    notify(`${spread.shortTitle} reading revealed.`, 'success');
  };

  const handlePickFaceDownCard = (slotIndex: number) => {
    if (isShuffling || drawnCards) return;
    if (pickedSlots.includes(slotIndex)) return;
    const nextPicked = [...pickedSlots, slotIndex];
    setPickedSlots(nextPicked);
    if (nextPicked.length >= spread.cardCount) {
      revealReading(nextPicked, shuffleSeed);
    }
  };

  const handleInstantDraw = () => {
    const freshSeed = (shuffleSeed + Math.floor(Math.random() * 79) + 13) % 1009;
    setShuffleSeed(freshSeed);
    const autoSlots: number[] = [];
    for (let i = 0; autoSlots.length < spread.cardCount; i += 1) {
      const candidate = (freshSeed + i * 5) % DECK_PICK_INDICES.length;
      if (!autoSlots.includes(candidate)) autoSlots.push(candidate);
    }
    setPickedSlots(autoSlots);
    revealReading(autoSlots, freshSeed);
  };

  const isHub = spread.id === 'hub';
  const subSpreads = TAROT_SPREADS.filter((s) => s.id !== 'hub');

  const relatedLinks = spread.relatedPaths
    .map((p) => {
      const targetSpread = TAROT_SPREADS.find((s) => s.path === p);
      if (targetSpread) {
        return {
          label: targetSpread.shortTitle,
          path: targetSpread.path,
          subtitle: targetSpread.summaryCardText,
        };
      }
      const fallbackMap: Record<string, { label: string; subtitle: string }> = {
        '/kundli': { label: 'Free Janam Kundli', subtitle: 'Full Swiss Ephemeris birth chart' },
        '/kundli-matching': { label: 'Kundli Matching', subtitle: '36-point Ashtakoota marriage check' },
        '/panchang': { label: "Today's Panchang", subtitle: 'Tithi, Nakshatra, Rahu Kalam & Hora' },
        '/horoscope': { label: 'Vedic Horoscopes', subtitle: 'Daily, weekly & monthly Rashifal' },
        '/calculators/love-calculator': { label: 'Love Compatibility Calculator', subtitle: 'Zodiac & Nakshatra love match' },
        '/calculators/dasha-calculator': { label: 'Vimshottari Dasha Calculator', subtitle: 'Planetary timelines & sub-periods' },
        '/astrologers': { label: 'Live Astrologer Consultation', subtitle: 'Consult Ms. Bala & Mr. Rajesh Kaushik' },
      };
      const hit = fallbackMap[p];
      return hit ? { label: hit.label, path: p, subtitle: hit.subtitle } : null;
    })
    .filter((v): v is { label: string; path: string; subtitle: string } => v !== null);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Breadcrumb & Hero Header */}
      <div className="space-y-4">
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
          {!isHub ? (
            <>
              <a
                href="/tarot"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/tarot');
                }}
                className="hover:text-[#641E16]"
              >
                Free Tarot Reading
              </a>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-[#641E16]">{spread.shortTitle}</span>
            </>
          ) : (
            <span className="font-semibold text-[#641E16]">Free Tarot Reading</span>
          )}
        </nav>

        <div className="space-y-2 max-w-4xl">
          <div className="text-xs font-semibold text-[#D35400]">
            {spread.badgeLabel} <span aria-hidden="true" className="mx-1 text-[#D4C3A8]">·</span> 78 Major &amp; Minor Arcana
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#641E16] leading-tight text-balance">
            {spread.h1}
          </h1>
          <p className="text-sm sm:text-base text-[#4B3F36] leading-relaxed max-w-3xl">
            {spread.heroSubtitle}
          </p>
        </div>
      </div>

      {/* Attractive Spread Navigation Cards on Main Tarot Hub */}
      {isHub && (
        <section className="space-y-4" aria-label="Dedicated Free Tarot Spreads">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#641E16]">
                Choose Your Free Tarot Reading
              </h2>
              <p className="text-xs sm:text-sm text-[#6B5E54] mt-0.5">
                Each reading has its own dedicated spread, upright/reversed interpretations, and guide.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {subSpreads.map((item) => (
              <a
                key={item.id}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path);
                }}
                className="group bg-white border border-[#E5D5B8] hover:border-[#D35400] rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors shadow-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#D35400]">
                      {item.cardCount === 1 ? '1-Card Draw' : '3-Card Spread'}
                    </span>
                    <div className="flex items-center -space-x-2">
                      {Array.from({ length: item.cardCount }).map((_, cIdx) => (
                        <div
                          key={cIdx}
                          className="w-5 h-7 rounded border border-[#D4AF37] bg-[#641E16] shadow-xs"
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#641E16] group-hover:text-[#D35400] transition-colors">
                      {item.shortTitle}
                    </h3>
                    <p className="text-xs text-[#4B3F36] mt-1 leading-relaxed">
                      {item.summaryCardText}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#F5EBDC] flex items-center justify-between text-xs font-semibold text-[#641E16] group-hover:text-[#D35400]">
                  <span>Open {item.shortTitle}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Interactive Spread Workspace */}
        <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#EFE3CE] pb-5">
            <div className="flex-1 space-y-2">
              <label htmlFor="tarot-question" className="block text-xs font-semibold text-[#6B5E54]">
                Your Question or Intention (Optional)
              </label>
              <input
                id="tarot-question"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={spread.questionPlaceholder}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D4C3A8] rounded-xl bg-[#FFFDF9]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#4B3F36] cursor-pointer px-3 py-2 border border-[#E5D5B8] rounded-xl bg-[#FFFDF9]">
                <input
                  type="checkbox"
                  checked={allowReversals}
                  onChange={(e) => setAllowReversals(e.target.checked)}
                  className="rounded border-[#D4C3A8]"
                />
                <span>Include Reversed Cards</span>
              </label>

              <button
                type="button"
                onClick={handleShuffleDeck}
                className="min-h-[42px] px-4 py-2 border border-[#D4C3A8] hover:border-[#D35400] bg-white text-[#641E16] text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 transition-colors"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Shuffle Deck</span>
              </button>

              {!drawnCards && (
                <button
                  type="button"
                  onClick={handleInstantDraw}
                  className="min-h-[42px] px-5 py-2 bg-[#D35400] hover:bg-[#641E16] text-white text-xs font-semibold rounded-xl transition-colors"
                >
                  Draw {spread.cardCount === 1 ? 'My Card' : `${spread.cardCount} Cards`}
                </button>
              )}
            </div>
          </div>

          {!drawnCards ? (
            <div className="space-y-5 py-2">
              <div className="text-center space-y-1">
                <div className="font-display text-xl sm:text-2xl font-bold text-[#641E16]">
                  Select {spread.cardCount - pickedSlots.length} {spread.cardCount - pickedSlots.length === 1 ? 'Card' : 'Cards'} From the Shuffled Deck
                </div>
                <p className="text-xs text-[#6B5E54]">
                  {spread.slotLabels.map((lbl, idx) => (
                    <span key={lbl}>
                      {idx > 0 && <span className="mx-1.5">·</span>}
                      <span className={pickedSlots[idx] !== undefined ? 'text-[#1E6B3A] font-semibold' : ''}>
                        {idx + 1}. {lbl}
                      </span>
                    </span>
                  ))}
                </p>
              </div>

              <div
                className={`flex flex-wrap justify-center gap-2.5 sm:gap-3 transition-opacity duration-300 ${
                  isShuffling ? 'opacity-40 scale-[0.99]' : 'opacity-100'
                }`}
              >
                {DECK_PICK_INDICES.map((slotIdx) => {
                  const selectedOrder = pickedSlots.indexOf(slotIdx);
                  const isPicked = selectedOrder !== -1;
                  return (
                    <button
                      key={slotIdx}
                      type="button"
                      onClick={() => handlePickFaceDownCard(slotIdx)}
                      aria-label={`Select card ${slotIdx + 1}`}
                      className={`group relative transition-transform duration-200 ${
                        isPicked
                          ? '-translate-y-2 ring-2 ring-[#D35400] rounded-xl'
                          : 'hover:-translate-y-1.5 focus-visible:-translate-y-1.5'
                      }`}
                    >
                      <TarotCardVisual faceDown compact />
                      {isPicked && (
                        <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#D35400] text-white text-[10px] font-bold flex items-center justify-center shadow">
                          {selectedOrder + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {question.trim() && (
                <div className="px-4 py-3 bg-[#FAF4E8] border border-[#E5D5B8] rounded-xl text-xs sm:text-sm text-[#4B3F36]">
                  <strong className="text-[#641E16]">Question Focus:</strong> {question.trim()}
                </div>
              )}

              {/* Prominent Verdict Strip for Yes/No Spread */}
              {spread.id === 'yes-no' && drawnCards[0] && (
                <div className="p-4 bg-[#FAF4E8] border border-[#E5D5B8] rounded-xl flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-[#6B5E54]">Instant Spread Verdict</div>
                    <div className="font-display text-2xl sm:text-3xl font-bold text-[#641E16]">
                      {drawnCards[0].isReversed ? drawnCards[0].card.yesNoReversed : drawnCards[0].card.yesNoUpright}
                    </div>
                  </div>
                  <div className="text-xs text-[#4B3F36] max-w-md">
                    Card Drawn: <strong className="text-[#641E16]">{drawnCards[0].card.name}</strong> (
                    {drawnCards[0].isReversed ? 'Reversed' : 'Upright'}) · Element: {drawnCards[0].card.element}
                  </div>
                </div>
              )}

              <div
                className={`grid grid-cols-1 ${
                  drawnCards.length === 1 ? 'max-w-2xl mx-auto' : 'lg:grid-cols-3'
                } gap-6`}
              >
                {drawnCards.map(({ card, isReversed, slotLabel }) => {
                  const kws = isReversed ? card.keywordsReversed : card.keywordsUpright;
                  const generalText = isReversed ? card.reversedMeaning : card.uprightMeaning;
                  const loveText = isReversed ? card.loveReversed : card.loveUpright;
                  const yesNoAnswer = isReversed ? card.yesNoReversed : card.yesNoUpright;

                  return (
                    <article
                      key={`${slotLabel}-${card.id}`}
                      className="bg-[#FFFDF9] border border-[#E5D5B8] rounded-2xl p-5 flex flex-col gap-4"
                    >
                      <div className="text-center space-y-0.5">
                        <div className="text-xs font-semibold text-[#D35400]">{slotLabel}</div>
                        <h3 className="font-display text-2xl font-bold text-[#641E16]">{card.name}</h3>
                        <div className="text-xs text-[#6B5E54]">
                          {isReversed ? 'Reversed' : 'Upright'} · {card.element} · Polarity: {yesNoAnswer}
                        </div>
                      </div>

                      <TarotCardVisual card={card} isReversed={isReversed} />

                      <div className="text-center text-xs font-medium text-[#641E16]">
                        {kws.join(' · ')}
                      </div>

                      <div className="space-y-3 text-xs sm:text-sm text-[#4B3F36] leading-relaxed border-t border-[#EFE3CE] pt-3">
                        <div>
                          <div className="font-semibold text-[#641E16] mb-0.5">
                            {spread.id === 'love-tarot' ? 'Heart & Love Interpretation' : 'Core Message'}
                          </div>
                          <p>{spread.id === 'love-tarot' ? loveText : generalText}</p>
                        </div>

                        {spread.id !== 'love-tarot' ? (
                          <div>
                            <div className="font-semibold text-[#641E16] mb-0.5">Love &amp; Relationships</div>
                            <p className="text-xs">{loveText}</p>
                          </div>
                        ) : (
                          <div>
                            <div className="font-semibold text-[#641E16] mb-0.5">Overall Guidance</div>
                            <p className="text-xs">{generalText}</p>
                          </div>
                        )}

                        <div>
                          <div className="font-semibold text-[#641E16] mb-0.5">Career &amp; Practical Advice</div>
                          <p className="text-xs">{card.careerAdvice}</p>
                        </div>

                        <div className="p-3 bg-white border border-[#EFE3CE] rounded-xl text-xs text-[#641E16] italic">
                          “{card.sacredAffirmation}”
                        </div>
                        <a
                          href={getTarotCardPath(card)}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(getTarotCardPath(card));
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#D35400] hover:underline pt-1"
                        >
                          <span>Full {card.name} Card Meaning Guide</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EFE3CE]">
                <button
                  type="button"
                  onClick={handleShuffleDeck}
                  className="min-h-[42px] px-5 py-2.5 bg-[#641E16] hover:bg-[#D35400] text-white text-xs font-semibold rounded-xl inline-flex items-center gap-2 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Draw New {spread.shortTitle}</span>
                </button>
                <a
                  href="/astrologers"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/astrologers');
                  }}
                  className="text-xs font-semibold text-[#D35400] hover:underline"
                >
                  Want a live Jyotish &amp; Tarot consultation with Ms. Bala or Mr. Rajesh Kaushik? →
                </a>
              </div>
            </div>
          )}
        </section>

      {/* Complete 78-Card Tarot Meaning Library Directory on Hub */}
      {isHub && (
        <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-6" aria-label="78 Tarot Card Meanings">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#641E16]">
              Complete 78-Card Tarot Meaning Library
            </h2>
            <p className="text-xs sm:text-sm text-[#6B5E54]">
              Browse upright &amp; reversed meanings, Yes/No polarities, love advice, and planetary correspondences for every Major &amp; Minor Arcana card.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
            {(
              [
                ['major', 'Major Arcana (22)'],
                ['wands', 'Wands · Fire (14)'],
                ['cups', 'Cups · Water (14)'],
                ['swords', 'Swords · Air (14)'],
                ['pentacles', 'Pentacles · Earth (14)'],
              ] as const
            ).map(([suitKey, heading]) => {
              const items = TAROT_CARD_SEO_LIST.filter((c) => c.card.suit === suitKey);
              return (
                <div key={suitKey} className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#D35400] border-b border-[#F2E6D0] pb-1.5">
                    {heading}
                  </h3>
                  <ul className="space-y-1">
                    {items.map((entry) => (
                      <li key={entry.slug}>
                        <a
                          href={entry.path}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(entry.path);
                          }}
                          className="block text-xs text-[#4B3F36] hover:text-[#D35400] py-0.5 transition-colors"
                        >
                          {entry.card.roman}. {entry.card.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Always-Crawlable Deep SEO Editorial Sections, Tables, FAQs & Links */}
      <FreeServiceSeoSection
        title={isHub ? 'Complete Tarot Card Reading Guide (Major & Minor Arcana)' : `${spread.shortTitle} — Meaning & Reading Guide`}
        subtitle={spread.heroSubtitle}
        sections={spread.editorialSections}
        tableTitle={spread.referenceTitle}
        tableColumns={spread.referenceColumns}
        tableRows={spread.referenceRows}
        faqHeading={spread.faqHeading}
        faqs={spread.faqs}
        relatedLinks={relatedLinks}
        navigate={navigate}
      />
    </div>
  );
};

export const TarotCardDetailPage: React.FC<{
  entry: TarotCardSeoEntry;
  navigate: (path: string) => void;
}> = ({ entry, navigate }) => {
  const { card } = entry;
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [expandAll, setExpandAll] = useState(false);

  const currentIndex = TAROT_CARD_SEO_LIST.findIndex((c) => c.slug === entry.slug);
  const siblings = TAROT_CARD_SEO_LIST.filter((_, i) => i !== currentIndex).slice(
    Math.max(0, currentIndex - 2),
    Math.max(0, currentIndex - 2) + 6,
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-3">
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
            href="/tarot"
            onClick={(e) => {
              e.preventDefault();
              navigate('/tarot');
            }}
            className="hover:text-[#641E16]"
          >
            Free Tarot Reading
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#641E16]">{card.name}</span>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#D35400]">
              {card.arcana === 'major' ? 'Major Arcana' : `Minor Arcana · Suit of ${card.suit}`} · Element: {card.element} ·{' '}
              {card.astrology}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1 text-balance">
              {entry.h1}
            </h1>
          </div>
          <a
            href="/tarot"
            onClick={(e) => {
              e.preventDefault();
              navigate('/tarot');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D35400] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All 78 Cards &amp; Spreads</span>
          </a>
        </div>
      </div>

      {/* Main Card Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
          <TarotCardVisual card={card} />
          <div className="grid grid-cols-2 gap-2 text-xs text-center">
            <div className="p-2.5 bg-[#FFFDF9] border border-[#EFE3CE] rounded-xl">
              <div className="text-[#6B5E54]">Upright Yes/No</div>
              <div className="font-bold text-[#1E6B3A] mt-0.5">{card.yesNoUpright}</div>
            </div>
            <div className="p-2.5 bg-[#FFFDF9] border border-[#EFE3CE] rounded-xl">
              <div className="text-[#6B5E54]">Reversed Yes/No</div>
              <div className="font-bold text-[#922B21] mt-0.5">{card.yesNoReversed}</div>
            </div>
          </div>
          <div className="p-3 bg-[#FAF4E8] border border-[#E5D5B8] rounded-xl text-xs text-center text-[#641E16] italic">
            “{card.sacredAffirmation}”
          </div>
          <a
            href="/tarot/yes-no"
            onClick={(e) => {
              e.preventDefault();
              navigate('/tarot/yes-no');
            }}
            className="w-full py-2.5 px-4 bg-[#641E16] hover:bg-[#D35400] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>Draw a Free Yes/No Tarot Card</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="lg:col-span-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-2">
              <div className="text-xs font-bold uppercase text-[#1E6B3A]">Upright Meaning</div>
              <div className="text-xs font-semibold text-[#641E16]">{card.keywordsUpright.join(' · ')}</div>
              <p className="text-sm text-[#4B3F36] leading-relaxed">{card.uprightMeaning}</p>
            </div>
            <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-2">
              <div className="text-xs font-bold uppercase text-[#922B21]">Reversed Meaning</div>
              <div className="text-xs font-semibold text-[#641E16]">{card.keywordsReversed.join(' · ')}</div>
              <p className="text-sm text-[#4B3F36] leading-relaxed">{card.reversedMeaning}</p>
            </div>
          </div>

          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#641E16]">
              {card.name} in Love, Career &amp; Everyday Choices
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-[#4B3F36]">
              <div className="p-4 bg-[#FFFDF9] border border-[#EFE3CE] rounded-xl space-y-1.5">
                <h3 className="font-semibold text-[#641E16]">Love Upright</h3>
                <p className="text-xs sm:text-sm leading-relaxed">{card.loveUpright}</p>
              </div>
              <div className="p-4 bg-[#FFFDF9] border border-[#EFE3CE] rounded-xl space-y-1.5">
                <h3 className="font-semibold text-[#641E16]">Love Reversed</h3>
                <p className="text-xs sm:text-sm leading-relaxed">{card.loveReversed}</p>
              </div>
            </div>
            <div className="p-4 bg-[#FFFDF9] border border-[#EFE3CE] rounded-xl space-y-1.5">
              <h3 className="font-semibold text-[#641E16]">Career, Business &amp; Practical Guidance</h3>
              <p className="text-xs sm:text-sm text-[#4B3F36] leading-relaxed">{card.careerAdvice}</p>
            </div>
          </div>

          {/* Card FAQ Accordion */}
          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-bold text-[#641E16]">
                {card.name} — Frequently Asked Questions
              </h2>
              <button
                type="button"
                onClick={() => setExpandAll((v) => !v)}
                className="text-xs font-semibold text-[#D35400] hover:underline"
              >
                {expandAll ? 'Collapse All' : 'Expand All'}
              </button>
            </div>
            <div className="divide-y divide-[#F0E3CC]">
              {entry.faqs.map((faq, idx) => {
                const isOpen = expandAll || openFaq === idx;
                return (
                  <div key={faq.question} className="py-3 first:pt-1 last:pb-1">
                    <button
                      type="button"
                      onClick={() => {
                        setExpandAll(false);
                        setOpenFaq(openFaq === idx && !expandAll ? null : idx);
                      }}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-left py-1 min-h-[44px]"
                    >
                      <h3 className="text-sm font-semibold text-[#29231F]">{faq.question}</h3>
                      <ChevronDown className={`w-4 h-4 text-[#D35400] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    <div hidden={!isOpen} className="pt-1.5 text-xs sm:text-sm text-[#4B3F36] leading-relaxed">
                      <p>{faq.answer}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Sibling Card & Spread Internal Links */}
      <div className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#641E16]">Explore Related Tarot Cards &amp; Spreads</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {TAROT_SPREADS.filter((s) => s.id !== 'hub').map((sp) => (
            <a
              key={sp.id}
              href={sp.path}
              onClick={(e) => {
                e.preventDefault();
                navigate(sp.path);
              }}
              className="bg-white border border-[#E5D5B8] hover:border-[#D35400] rounded-xl p-4 flex items-center justify-between transition-colors"
            >
              <div>
                <div className="text-sm font-semibold text-[#641E16]">{sp.shortTitle}</div>
                <div className="text-xs text-[#6B5E54]">{sp.summaryCardText}</div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#D35400] shrink-0" />
            </a>
          ))}
          {siblings.slice(0, 3).map((sib) => (
            <a
              key={sib.slug}
              href={sib.path}
              onClick={(e) => {
                e.preventDefault();
                navigate(sib.path);
              }}
              className="bg-[#FFFDF9] border border-[#E5D5B8] hover:border-[#D35400] rounded-xl p-4 flex items-center justify-between transition-colors"
            >
              <div>
                <div className="text-sm font-semibold text-[#641E16]">
                  {sib.card.roman}. {sib.card.name}
                </div>
                <div className="text-xs text-[#6B5E54]">
                  {sib.card.keywordsUpright.join(' · ')}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#D35400] shrink-0" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

