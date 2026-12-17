import type {
  FreeServiceFaq,
  FreeServiceSeoSectionData,
  FreeServiceTableRow,
} from './freeServicesSeo.ts';

export type TarotSuit = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles';

export interface TarotCard {
  id: string;
  slug: string;
  name: string;
  roman: string;
  arcana: 'major' | 'minor';
  suit: TarotSuit;
  element: string;
  astrology: string;
  keywordsUpright: string[];
  keywordsReversed: string[];
  uprightMeaning: string;
  reversedMeaning: string;
  loveUpright: string;
  loveReversed: string;
  careerAdvice: string;
  yesNoUpright: string;
  yesNoReversed: string;
  sacredAffirmation: string;
}

export interface TarotCardSeoEntry {
  card: TarotCard;
  slug: string;
  path: string;
  h1: string;
  seoTitle: string;
  seoDescription: string;
  faqs: FreeServiceFaq[];
}

export interface TarotSpreadDefinition {
  id: 'hub' | 'yes-no' | 'one-card' | 'three-card' | 'love-tarot';
  path: string;
  shortTitle: string;
  badgeLabel: string;
  h1: string;
  heroSubtitle: string;
  summaryCardText: string;
  questionPlaceholder: string;
  cardCount: number;
  slotLabels: string[];
  seoTitle: string;
  seoDescription: string;
  editorialSections: FreeServiceSeoSectionData[];
  referenceTitle: string;
  referenceColumns: [string, string, string];
  referenceRows: FreeServiceTableRow[];
  faqHeading: string;
  faqs: FreeServiceFaq[];
  relatedPaths: string[];
}

export interface DrawnTarotCard {
  card: TarotCard;
  isReversed: boolean;
  slotLabel: string;
}

const MAJOR_SEEDS: Array<{
  roman: string;
  name: string;
  slug: string;
  element: string;
  astrology: string;
  kwU: [string, string, string];
  kwR: [string, string, string];
  up: string;
  rev: string;
  loveUp: string;
  loveRev: string;
  career: string;
  ynU: string;
  ynR: string;
  aff: string;
}> = [
  {
    roman: '0',
    name: 'The Fool',
    slug: 'the-fool',
    element: 'Air',
    astrology: 'Uranus / Rahu',
    kwU: ['Fresh Beginnings', 'Faith', 'Open Road'],
    kwR: ['Hesitation', 'Unchecked Risk', 'Naivety'],
    up: 'A clean slate invites you to step forward with beginner’s curiosity, trust, and willingness to learn along the path.',
    rev: 'Pause before leaping blindly; check practical logistics, budget boundaries, and hidden commitments first.',
    loveUp: 'Playful spontaneity and an open-hearted fresh chapter enter your romantic world.',
    loveRev: 'Mixed signals or fear of commitment delay vulnerability; state intentions gently.',
    career: 'Say yes to an innovative pilot or learning stretch while backing enthusiasm with a written checklist.',
    ynU: 'Yes',
    ynR: 'Maybe — Verify Details',
    aff: 'I step into new horizons with clear eyes and fearless trust.',
  },
  {
    roman: 'I',
    name: 'The Magician',
    slug: 'the-magician',
    element: 'Air',
    astrology: 'Mercury (Budha)',
    kwU: ['Skillful Action', 'Focus', 'Manifestation'],
    kwR: ['Scattered Energy', 'Doubt', 'Illusion'],
    up: 'Every tool you require—skill, speech, timing, and resourcefulness—already rests in your hands; act decisively.',
    rev: 'Realign scattered intentions and watch out for flashy promises lacking real substance.',
    loveUp: 'Magnetic charm and direct, articulate affection bring chemistry to life.',
    loveRev: 'Overthinking or guarded communication muddies genuine attraction.',
    career: 'Ideal moment to pitch, negotiate, launch, or showcase specialized mastery.',
    ynU: 'Yes',
    ynR: 'No — Realign Focus',
    aff: 'My thoughts, words, and actions unite in purposeful creation.',
  },
  {
    roman: 'II',
    name: 'The High Priestess',
    slug: 'the-high-priestess',
    element: 'Water',
    astrology: 'Moon (Chandra)',
    kwU: ['Intuition', 'Inner Knowing', 'Quietude'],
    kwR: ['Ignored Gut', 'Secrets', 'Restlessness'],
    up: 'Step back from noisy advice and listen to calm inner stillness; hidden truths reveal themselves naturally in time.',
    rev: 'Stop overriding your subtle intuition for external approval; pause before deciding.',
    loveUp: 'Deep soulful resonance, quiet empathy, and unspoken emotional depth mark this connection.',
    loveRev: 'Withheld feelings or emotional distance call for honest, calm conversation.',
    career: 'Observe team dynamics quietly, research deeply, and keep confidential plans private.',
    ynU: 'Maybe — Trust Intuition',
    ynR: 'No — Wait for Clarity',
    aff: 'In stillness, I hear the quiet truth of my own wisdom.',
  },
  {
    roman: 'III',
    name: 'The Empress',
    slug: 'the-empress',
    element: 'Earth',
    astrology: 'Venus (Shukra)',
    kwU: ['Abundance', 'Nurturing', 'Creativity'],
    kwR: ['Overgiving', 'Creative Block', 'Neglect'],
    up: 'Fertile growth, comfort, aesthetic beauty, and patient nurturing ripen your projects and home life.',
    rev: 'Replenish your own energy first rather than pouring out care to the point of depletion.',
    loveUp: 'Warmth, tenderness, devotion, and shared domestic joy flourish effortlessly.',
    loveRev: 'Possessiveness or neglecting self-care dampens natural warmth.',
    career: 'Creative ventures, design, hospitality, and long-term brand building blossom smoothly.',
    ynU: 'Yes',
    ynR: 'Maybe — Nurture Patience',
    aff: 'I receive and cultivate abundance with calm gratitude.',
  },
  {
    roman: 'IV',
    name: 'The Emperor',
    slug: 'the-emperor',
    element: 'Fire',
    astrology: 'Aries (Mesha)',
    kwU: ['Structure', 'Authority', 'Stability'],
    kwR: ['Rigidity', 'Control Issues', 'Inconsistency'],
    up: 'Clear boundaries, disciplined planning, and steady leadership build a fortress that outlasts temporary storms.',
    rev: 'Soften overly rigid stances or rebuild scattered daily routines before expanding commitments.',
    loveUp: 'Dependable protection, loyal commitment, and serious long-term reliability anchor the relationship.',
    loveRev: 'Stubbornness or power struggles require listening with humility.',
    career: 'Take ownership, formalize agreements in writing, and lead with composed authority.',
    ynU: 'Yes',
    ynR: 'No — Needs Structure',
    aff: 'Disciplined clarity turns steady effort into lasting strength.',
  },
  {
    roman: 'V',
    name: 'The Hierophant',
    slug: 'the-hierophant',
    element: 'Earth',
    astrology: 'Taurus (Vrishabha)',
    kwU: ['Tradition', 'Mentorship', 'Dharma'],
    kwR: ['Dogma', 'Unconventional', 'Restless'],
    up: 'Classical wisdom, respected teachers, family values, and proven ethical institutions offer dependable guidance now.',
    rev: 'Honor living spirit over empty rules while checking whether rebellion is truly constructive.',
    loveUp: 'Shared cultural values, family blessing, and committed companionship take center stage.',
    loveRev: 'Clashing lifestyle expectations ask for respectful compromise.',
    career: 'Certifications, mentorship, teaching, legal compliance, and institutional trust bring gains.',
    ynU: 'Yes',
    ynR: 'Maybe — Review Values',
    aff: 'I honor timeless wisdom while walking my dharmic path.',
  },
  {
    roman: 'VI',
    name: 'The Lovers',
    slug: 'the-lovers',
    element: 'Air',
    astrology: 'Gemini (Mithuna)',
    kwU: ['Harmony', 'Aligned Choice', 'Union'],
    kwR: ['Indecision', 'Misalignment', 'Temptation'],
    up: 'A wholehearted union of shared values and sincere affection asks you to choose clearly from integrity.',
    rev: 'Resolve inner ambivalence and make sure actions match spoken promises.',
    loveUp: 'Mutual attraction, deep emotional choice, and joyful partnership thrive together.',
    loveRev: 'Unresolved mixed feelings or third-party noise require clean boundaries.',
    career: 'Favorable partnerships and mission-aligned collaborations flourish when terms are transparent.',
    ynU: 'Yes',
    ynR: 'Maybe — Choose Wholeheartedly',
    aff: 'I choose connections and paths rooted in truth and love.',
  },
  {
    roman: 'VII',
    name: 'The Chariot',
    slug: 'the-chariot',
    element: 'Water',
    astrology: 'Cancer (Karka)',
    kwU: ['Momentum', 'Victory', 'Self-Control'],
    kwR: ['Stalled Drive', 'Impulse', 'Drift'],
    up: 'Focused willpower harnesses opposing forces into decisive forward motion and earned triumph.',
    rev: 'Stop forcing speed without steering; pause to reset direction and emotional composure.',
    loveUp: 'Purposeful momentum moves a connection past hesitation into shared adventure.',
    loveRev: 'Rushing past emotional pacing creates avoidable friction.',
    career: 'Execute bold deadlines, travel projects, or competitive bids with steady discipline.',
    ynU: 'Yes',
    ynR: 'No — Recalibrate Direction',
    aff: 'Steady focus carries me victoriously through every turn.',
  },
  {
    roman: 'VIII',
    name: 'Strength',
    slug: 'strength',
    element: 'Fire',
    astrology: 'Leo (Simha)',
    kwU: ['Gentle Courage', 'Patience', 'Inner Poise'],
    kwR: ['Self-Doubt', 'Fatigue', 'Impatience'],
    up: 'Quiet compassion and unshakeable patience tame fierce challenges far more effectively than brute force.',
    rev: 'Notice exhaustion before it turns into frustration; restore steady self-belief gently.',
    loveUp: 'Tender patience, deep loyalty, and forgiving warmth heal past roughness.',
    loveRev: 'Insecurity or reactive pride benefits from calm reassurance.',
    career: 'Handle high-pressure clients or long marathons with calm grace and resilience.',
    ynU: 'Yes',
    ynR: 'Maybe — Steady Patience',
    aff: 'Calm courage and compassion are my quiet superpower.',
  },
  {
    roman: 'IX',
    name: 'The Hermit',
    slug: 'the-hermit',
    element: 'Earth',
    astrology: 'Virgo (Kanya)',
    kwU: ['Solitude', 'Reflection', 'Lamp of Truth'],
    kwR: ['Isolation', 'Avoidance', 'Rushing'],
    up: 'Intentional quietude and self-inquiry illuminate your next authentic step better than crowded opinion.',
    rev: 'Do not mistake lonely withdrawal for peaceful wisdom; reconnect with trusted counsel.',
    loveUp: 'Thoughtful space helps both partners reflect honestly on deeper emotional needs.',
    loveRev: 'Emotional shutting down widens distance unnecessarily.',
    career: 'Ideal for deep research, writing, auditing, architecture, and strategic review.',
    ynU: 'Maybe — Reflect First',
    ynR: 'No — Reconnect Gently',
    aff: 'My inner lantern lights one true step at a time.',
  },
  {
    roman: 'X',
    name: 'Wheel of Fortune',
    slug: 'wheel-of-fortune',
    element: 'Fire',
    astrology: 'Jupiter (Brihaspati)',
    kwU: ['Turning Point', 'Timing', 'Serendipity'],
    kwR: ['Delay', 'Resistance', 'Repeating Cycle'],
    up: 'A timely shift in circumstances turns the wheel upward—stay flexible and ready to welcome helpful synchronicity.',
    rev: 'Temporary delays protect you while an old pattern finishes clearing; avoid stubborn resistance.',
    loveUp: 'Fated meetings or refreshing turning points enliven your love story.',
    loveRev: 'Repeating old relationship arguments asks for a conscious change of habit.',
    career: 'Industry shifts, unexpected openings, or Dasha-like timing pivots favor adaptability.',
    ynU: 'Yes',
    ynR: 'Maybe — Wait for Shift',
    aff: 'I flow gracefully with life’s turning seasons of growth.',
  },
  {
    roman: 'XI',
    name: 'Justice',
    slug: 'justice',
    element: 'Air',
    astrology: 'Libra (Tula)',
    kwU: ['Fairness', 'Truth', 'Balance'],
    kwR: ['Bias', 'Imbalance', 'Unaccounted Fact'],
    up: 'Clear truth, karma in equilibrium, and objective fairness govern outcomes—honesty stands on solid ground.',
    rev: 'Double-check fine print, admit blind spots, and restore fairness before expecting resolution.',
    loveUp: 'Mutual respect, equal effort, and clear commitment establish healthy balance.',
    loveRev: 'Unspoken scorekeeping or lopsided effort creates quiet resentment.',
    career: 'Contracts, legal documentation, compliance, and merit-based reviews turn cleanly.',
    ynU: 'Yes — Fair Outcome',
    ynR: 'No — Review Balance',
    aff: 'Truth, fairness, and integrity guide every choice I make.',
  },
  {
    roman: 'XII',
    name: 'The Hanged Man',
    slug: 'the-hanged-man',
    element: 'Water',
    astrology: 'Neptune / Ketu',
    kwU: ['New Perspective', 'Pause', 'Surrender'],
    kwR: ['Stuckness', 'Martyrdom', 'Indecision'],
    up: 'Viewing a standstill upside down unlocks an insight invisible while rushing forward—embrace a brief pause.',
    rev: 'Endless waiting without action drains momentum; spot where you are ready to release control.',
    loveUp: 'Stepping into your partner’s shoes brings a sudden breakthrough in empathy.',
    loveRev: 'Lingering in limbo prevents clear emotional closure or progress.',
    career: 'Wait before forcing a stalled negotiation; reframe the problem completely.',
    ynU: 'Maybe — Pause & Reframe',
    ynR: 'No — Break Stagnation',
    aff: 'When I release force, clearer perspective arrives effortlessly.',
  },
  {
    roman: 'XIII',
    name: 'Death',
    slug: 'death',
    element: 'Water',
    astrology: 'Scorpio (Vrishchika)',
    kwU: ['Transformation', 'Clean Ending', 'Renewal'],
    kwR: ['Clinging', 'Fear of Change', 'Slow Release'],
    up: 'An outdated chapter completes naturally so genuine renewal and brighter energy can enter.',
    rev: 'Resisting an inevitable transition only prolongs fatigue; let go with dignity.',
    loveUp: 'Outgrowing old patterns revitalizes intimacy or clears space for true alignment.',
    loveRev: 'Holding onto faded attachments keeps new warmth at the door.',
    career: 'Pivot roles, retire legacy methods, and step cleanly into a next-stage identity.',
    ynU: 'No — Transition Needed',
    ynR: 'No — Release the Old',
    aff: 'Every graceful ending opens room for vibrant renewal.',
  },
  {
    roman: 'XIV',
    name: 'Temperance',
    slug: 'temperance',
    element: 'Fire',
    astrology: 'Sagittarius (Dhanu)',
    kwU: ['Balance', 'Healing Blend', 'Patience'],
    kwR: ['Excess', 'Impatience', 'Friction'],
    up: 'Measured moderation blends contrasting needs into calm healing, steady peace, and lasting synthesis.',
    rev: 'Rebalance work-rest extremes and step away from all-or-nothing urgency.',
    loveUp: 'Gentle compromise, peaceful companionship, and emotional healing deepen trust.',
    loveRev: 'Hot-and-cold swings settle once calm pacing returns.',
    career: 'Steady diplomacy and cross-team synthesis yield durable progress.',
    ynU: 'Yes',
    ynR: 'Maybe — Seek Moderation',
    aff: 'Balance, patience, and quiet harmony flow through my day.',
  },
  {
    roman: 'XV',
    name: 'The Devil',
    slug: 'the-devil',
    element: 'Earth',
    astrology: 'Capricorn (Makara)',
    kwU: ['Attachment', 'Shadow Check', 'Ambition'],
    kwR: ['Liberation', 'Breaking Habit', 'Clarity'],
    up: 'Recognize where fear, unhealthy habits, or over-attachment hold invisible chains—awareness already holds the key.',
    rev: 'A timely awakening empowers you to step cleanly out of limiting loops and reclaiming agency.',
    loveUp: 'Passionate magnetism benefits from healthy boundaries over jealousy or dependency.',
    loveRev: 'Releasing toxic dynamics brings profound emotional relief.',
    career: 'Channel intense ambition ethically while auditing stressful overwork or golden handcuffs.',
    ynU: 'No — Watch Attachments',
    ynR: 'Yes — Break Free',
    aff: 'Awareness frees me from every illusion of limitation.',
  },
  {
    roman: 'XVI',
    name: 'The Tower',
    slug: 'the-tower',
    element: 'Fire',
    astrology: 'Mars (Mangala)',
    kwU: ['Sudden Truth', 'Shake-Up', 'Liberation'],
    kwR: ['Softened Shock', 'Resisted Truth', 'Aftermath'],
    up: 'A sudden revelation clears fragile illusions at once, leaving honest bedrock where real life can stand.',
    rev: 'Address warning signs proactively so necessary adjustments happen calmly rather than abruptly.',
    loveUp: 'Clear truth clears stagnant pretense and reveals where real devotion lives.',
    loveRev: 'Avoid bottling unspoken truths only to preserve surface calm.',
    career: 'Contingency plans and adaptability protect you during sudden organizational changes.',
    ynU: 'No',
    ynR: 'No — Rebuild Carefully',
    aff: 'I stand steady on truth as old illusions fall away.',
  },
  {
    roman: 'XVII',
    name: 'The Star',
    slug: 'the-star',
    element: 'Air',
    astrology: 'Aquarius (Kumbha)',
    kwU: ['Hope', 'Renewal', 'Grace'],
    kwR: ['Discouragement', 'Low Faith', 'Disconnection'],
    up: 'Quiet serenity, healing hope, and inspired guidance shine brightly after past uncertainty.',
    rev: 'Reconnect with simple daily joys and rest rather than judging progress harshly.',
    loveUp: 'Sincere warmth, healing honesty, and luminous optimism uplift your heart.',
    loveRev: 'Past disappointment clouds present openness—go gently.',
    career: 'Long-term vision, authentic creativity, and supportive mentors illuminate your road.',
    ynU: 'Yes',
    ynR: 'Maybe — Keep Faith',
    aff: 'Hope and calm healing light every step ahead.',
  },
  {
    roman: 'XVIII',
    name: 'The Moon',
    slug: 'the-moon',
    element: 'Water',
    astrology: 'Pisces (Meena)',
    kwU: ['Subconscious', 'Dreams', 'Mist'],
    kwR: ['Clearing Fog', 'Truth Emerges', 'Calm'],
    up: 'Not all facts are visible in moonlight yet; move thoughtfully, journal dreams, and avoid fear-driven assumptions.',
    rev: 'Confusion begins dissolving as hidden realities surface cleanly into daylight.',
    loveUp: 'Sensitive moods and unspoken hopes need gentle clarity instead of guesswork.',
    loveRev: 'Misunderstandings clear up quickly once honest questions are asked.',
    career: 'Verify assumptions with written facts before finalizing major commitments.',
    ynU: 'Maybe — Fog Present',
    ynR: 'Yes — Clarity Returning',
    aff: 'I walk calmly through uncertainty until clear dawn arrives.',
  },
  {
    roman: 'XIX',
    name: 'The Sun',
    slug: 'the-sun',
    element: 'Fire',
    astrology: 'Sun (Surya)',
    kwU: ['Joy', 'Clarity', 'Vital Success'],
    kwR: ['Brief Cloud', 'Ego Check', 'Delayed Shine'],
    up: 'Radiant clarity, warmth, vitality, and honest achievement illuminate your path with unmistakable positivity.',
    rev: 'Success remains within reach; simply clear minor impatience or overstatement to enjoy it fully.',
    loveUp: 'Openhearted happiness, warmth, laughter, and shared sunshine bless your bond.',
    loveRev: 'Small misunderstandings fade fast once genuine appreciation is voiced.',
    career: 'Recognition, leadership clarity, exam success, and confident launches shine brightly.',
    ynU: 'Yes',
    ynR: 'Yes — Stay Humble',
    aff: 'Solar clarity, warmth, and joy illuminate my life.',
  },
  {
    roman: 'XX',
    name: 'Judgement',
    slug: 'judgement',
    element: 'Fire',
    astrology: 'Pluto / Awakening',
    kwU: ['Awakening', 'Calling', 'Absolution'],
    kwR: ['Self-Criticism', 'Hesitation', 'Delay'],
    up: 'A clear inner calling invites you to forgive past missteps, gather hard-won wisdom, and rise into renewal.',
    rev: 'Release harsh self-judgment so you can answer the next opportunity cleanly.',
    loveUp: 'Meaningful reconciliation or elevated mutual purpose renews commitment.',
    loveRev: 'Lingering guilt or past comparisons hold back present affection.',
    career: 'Evaluations, promotions, or meaningful vocation pivots reward steady integrity.',
    ynU: 'Yes',
    ynR: 'Maybe — Forgive & Act',
    aff: 'I rise renewed, wiser from every lesson walked.',
  },
  {
    roman: 'XXI',
    name: 'The World',
    slug: 'the-world',
    element: 'Earth',
    astrology: 'Saturn (Shani)',
    kwU: ['Completion', 'Fulfillment', 'Global Reach'],
    kwR: ['Unfinished Loop', 'Almost There', 'Final Step'],
    up: 'A major cycle reaches proud, harmonious completion—celebrate your growth before opening the next chapter.',
    rev: 'Tie up one or two remaining loose ends so you finish cleanly and completely.',
    loveUp: 'Deep wholeness, milestone commitments, and harmonious companionship crown your bond.',
    loveRev: 'A small unresolved conversation needs closure before taking the next leap.',
    career: 'Graduations, international scope, project completions, and respected milestones arrive.',
    ynU: 'Yes',
    ynR: 'Maybe — Finish Last Step',
    aff: 'I celebrate wholeness as every cycle completes in grace.',
  },
];

const SUIT_META: Record<
  Exclude<TarotSuit, 'major'>,
  { label: string; element: string; astrology: string; theme: string; loveTheme: string; careerTheme: string }
> = {
  wands: {
    label: 'Wands',
    element: 'Fire',
    astrology: 'Agni · Aries / Leo / Sagittarius',
    theme: 'inspired drive, bold initiative, creative spark, and purposeful action',
    loveTheme: 'passionate enthusiasm, shared adventure, and expressive warmth',
    careerTheme: 'entrepreneurship, pitches, energetic momentum, and visible leadership',
  },
  cups: {
    label: 'Cups',
    element: 'Water',
    astrology: 'Jala · Cancer / Scorpio / Pisces',
    theme: 'heartfelt intuition, emotional flow, empathy, and creative imagination',
    loveTheme: 'tender devotion, emotional openness, romance, and healing connection',
    careerTheme: 'counseling, healing arts, creative collaboration, and supportive rapport',
  },
  swords: {
    label: 'Swords',
    element: 'Air',
    astrology: 'Vayu · Gemini / Libra / Aquarius',
    theme: 'discriminating intellect, clear truth, boundaries, and decisive communication',
    loveTheme: 'honest dialogue, clear expectations, and mental clarity',
    careerTheme: 'strategy, writing, law, engineering logic, and crisp problem-solving',
  },
  pentacles: {
    label: 'Pentacles',
    element: 'Earth',
    astrology: 'Prithvi · Taurus / Virgo / Capricorn',
    theme: 'tangible stability, craftsmanship, health routines, and steady prosperity',
    loveTheme: 'grounded loyalty, practical care, home security, and dependable devotion',
    careerTheme: 'finances, long-term assets, disciplined execution, and steady revenue',
  },
};

const MINOR_RANKS: Array<{
  rank: string;
  roman: string;
  slugPart: string;
  ynU: string;
  ynR: string;
  essenceU: string;
  essenceR: string;
}> = [
  {
    rank: 'Ace',
    roman: 'A',
    slugPart: 'ace',
    ynU: 'Yes',
    ynR: 'Maybe — Prepare First',
    essenceU: 'A bright seed of new opportunity opens cleanly before you',
    essenceR: 'Potential is real, though timing or clarity needs nurturing first',
  },
  {
    rank: 'Two',
    roman: 'II',
    slugPart: 'two',
    ynU: 'Yes',
    ynR: 'Maybe — Weigh Balance',
    essenceU: 'Thoughtful balance, partnership choice, and poised planning align two paths',
    essenceR: 'Indecision or uneven coordination calls for calm prioritization',
  },
  {
    rank: 'Three',
    roman: 'III',
    slugPart: 'three',
    ynU: 'Yes',
    ynR: 'Maybe — Pace Growth',
    essenceU: 'Initial momentum expands visibly through collaboration, craft, or joyful expression',
    essenceR: 'Slow down slightly to repair misunderstandings or misaligned effort',
  },
  {
    rank: 'Four',
    roman: 'IV',
    slugPart: 'four',
    ynU: 'Yes',
    ynR: 'No — Break Stagnation',
    essenceU: 'Stable structure, rest, and protective consolidation anchor your progress',
    essenceR: 'Excess rigidity or restlessness warns against holding too tightly',
  },
  {
    rank: 'Five',
    roman: 'V',
    slugPart: 'five',
    ynU: 'No',
    ynR: 'Maybe — Easing Friction',
    essenceU: 'Healthy challenge or constructive friction tests conviction and builds resilience',
    essenceR: 'Conflict begins settling once ego and worry step aside',
  },
  {
    rank: 'Six',
    roman: 'VI',
    slugPart: 'six',
    ynU: 'Yes',
    ynR: 'Maybe — Check Reciprocity',
    essenceU: 'Harmonious flow, recognition, and fair exchange reward sincere effort',
    essenceR: 'Imbalanced giving or delayed praise asks for self-respecting boundaries',
  },
  {
    rank: 'Seven',
    roman: 'VII',
    slugPart: 'seven',
    ynU: 'Maybe — Stay Steadfast',
    ynR: 'No — Reassess Strategy',
    essenceU: 'Steady evaluation and quiet perseverance protect hard-won ground',
    essenceR: 'Overthinking or scattered defenses waste precious focus',
  },
  {
    rank: 'Eight',
    roman: 'VIII',
    slugPart: 'eight',
    ynU: 'Yes',
    ynR: 'No — Slow Down',
    essenceU: 'Swift mastery, dedicated skill, and focused motion deliver visible results',
    essenceR: 'Frustration or impatience signals time to refine your method',
  },
  {
    rank: 'Nine',
    roman: 'IX',
    slugPart: 'nine',
    ynU: 'Yes',
    ynR: 'Maybe — Release Worry',
    essenceU: 'Mature resilience and earned fulfillment bring you near completion',
    essenceR: 'Guard against burnout or needless anxiety near the finish line',
  },
  {
    rank: 'Ten',
    roman: 'X',
    slugPart: 'ten',
    ynU: 'Yes — Cycle Complete',
    ynR: 'No — Lighten Load',
    essenceU: 'A full cycle reaches lasting fruition, legacy, or deep culmination',
    essenceR: 'Delegate heavy burdens rather than carrying every obligation alone',
  },
  {
    rank: 'Page',
    roman: 'P',
    slugPart: 'page',
    ynU: 'Yes',
    ynR: 'Maybe — Stay Curious',
    essenceU: 'Fresh messages, eager study, and sincere curiosity spark joyful learning',
    essenceR: 'Immature impulses or half-formed plans benefit from patient grounding',
  },
  {
    rank: 'Knight',
    roman: 'Kn',
    slugPart: 'knight',
    ynU: 'Yes',
    ynR: 'No — Curb Haste',
    essenceU: 'Dedicated pursuit and gallant momentum carry your mission forward',
    essenceR: 'Restless haste or stubbornness needs clear direction before charging ahead',
  },
  {
    rank: 'Queen',
    roman: 'Q',
    slugPart: 'queen',
    ynU: 'Yes',
    ynR: 'Maybe — Restore Poise',
    essenceU: 'Warm inner mastery, magnetic calm, and intuitive maturity guide outcomes gracefully',
    essenceR: 'Over-sensitivity or depleted boundaries calls for quiet self-care',
  },
  {
    rank: 'King',
    roman: 'K',
    slugPart: 'king',
    ynU: 'Yes',
    ynR: 'No — Lead Fairly',
    essenceU: 'Seasoned authority, strategic foresight, and ethical stewardship govern wisely',
    essenceR: 'Controlling inflexibility softens when paired with active listening',
  },
];

const majorCards: TarotCard[] = MAJOR_SEEDS.map((m, idx) => ({
  id: `major_${String(idx).padStart(2, '0')}_${m.slug}`,
  slug: m.slug,
  name: m.name,
  roman: m.roman,
  arcana: 'major',
  suit: 'major',
  element: m.element,
  astrology: m.astrology,
  keywordsUpright: m.kwU,
  keywordsReversed: m.kwR,
  uprightMeaning: m.up,
  reversedMeaning: m.rev,
  loveUpright: m.loveUp,
  loveReversed: m.loveRev,
  careerAdvice: m.career,
  yesNoUpright: m.ynU,
  yesNoReversed: m.ynR,
  sacredAffirmation: m.aff,
}));

const minorCards: TarotCard[] = (['wands', 'cups', 'swords', 'pentacles'] as const).flatMap((suit) => {
  const sm = SUIT_META[suit];
  return MINOR_RANKS.map((rk) => {
    const name = `${rk.rank} of ${sm.label}`;
    const slug = `${rk.slugPart}-of-${suit}`;
    return {
      id: `minor_${suit}_${rk.slugPart}`,
      slug,
      name,
      roman: rk.roman,
      arcana: 'minor',
      suit,
      element: sm.element,
      astrology: sm.astrology,
      keywordsUpright: [sm.element, rk.rank, sm.label],
      keywordsReversed: ['Pause', 'Recalibrate', sm.label],
      uprightMeaning: `${rk.essenceU} through ${sm.theme}.`,
      reversedMeaning: `${rk.essenceR} regarding ${sm.theme}.`,
      loveUpright: `${name} brings ${sm.loveTheme}; ${rk.essenceU.toLowerCase()}.`,
      loveReversed: `${name} reversed cautions around impatience or mixed tone in ${sm.loveTheme}.`,
      careerAdvice: `Focus on ${sm.careerTheme} with deliberate daily follow-through.`,
      yesNoUpright: rk.ynU,
      yesNoReversed: rk.ynR,
      sacredAffirmation: `I honor the clarity and ${sm.element.toLowerCase()} wisdom of ${name}.`,
    };
  });
});

export const TAROT_DECK: TarotCard[] = [...majorCards, ...minorCards];

export function getTarotCardPath(card: TarotCard): string {
  return `/tarot/cards/${card.slug}`;
}

function clampTitle(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= 60) return clean;
  const cut = clean.slice(0, 59);
  const idx = cut.lastIndexOf(' ');
  return (idx > 25 ? cut.slice(0, idx) : cut).trim();
}

function clampDesc(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length >= 120 && clean.length <= 165) return clean;
  if (clean.length > 165) {
    const cut = clean.slice(0, 162);
    const idx = cut.lastIndexOf(' ');
    return `${(idx > 110 ? cut.slice(0, idx) : cut).trim()}.`;
  }
  return `${clean} Read upright, reversed, love, career & Yes/No meanings on Dasha Marg.`.slice(0, 162);
}

export const TAROT_CARD_SEO_LIST: TarotCardSeoEntry[] = TAROT_DECK.map((card) => {
  const path = getTarotCardPath(card);
  return {
    card,
    slug: card.slug,
    path,
    h1: `${card.name} Tarot Card Meaning — Upright, Reversed & Love`,
    seoTitle: clampTitle(`${card.name} Tarot Meaning, Love & Yes/No | Dasha Marg`),
    seoDescription: clampDesc(
      `${card.name} (${card.arcana === 'major' ? 'Major Arcana' : `Suit of ${card.suit}`}) Tarot meaning: ${card.uprightMeaning}`,
    ),
    faqs: [
      {
        question: `What does ${card.name} mean upright in a Tarot reading?`,
        answer: `${card.name} upright highlights ${card.keywordsUpright.join(', ')}: ${card.uprightMeaning}`,
      },
      {
        question: `Is ${card.name} a Yes or No Tarot card?`,
        answer: `Upright, ${card.name} leans "${card.yesNoUpright}". Reversed, it indicates "${card.yesNoReversed}".`,
      },
      {
        question: `What does ${card.name} signify for love and career?`,
        answer: `In love, it points to: ${card.loveUpright} In career, ${card.careerAdvice}`,
      },
    ],
  };
});

export const TAROT_CARD_BY_PATH: Record<string, TarotCardSeoEntry> = TAROT_CARD_SEO_LIST.reduce(
  (acc, item) => {
    acc[item.path] = item;
    return acc;
  },
  {} as Record<string, TarotCardSeoEntry>,
);

export const TAROT_SPREADS: TarotSpreadDefinition[] = [
  {
    id: 'hub',
    path: '/tarot',
    shortTitle: 'Tarot Hub (78 Cards)',
    badgeLabel: 'Free Vedic-Aligned Tarot Desk',
    h1: 'Free Online Tarot Card Reading (78-Card Major & Minor Arcana)',
    heroSubtitle:
      'Shuffle our complete 78-card Rider-Waite-inspired deck, choose three face-down cards for Past–Present–Future clarity, or explore dedicated Yes/No, Daily One-Card, Three-Card & Love spreads.',
    summaryCardText: 'Full 78-card interactive 3-card hub & meaning library',
    questionPlaceholder: 'What energy or clarity do I need most right now?',
    cardCount: 3,
    slotLabels: ['Current Energy', 'Hidden Block or Lesson', 'Next Practical Step'],
    seoTitle: 'Free Tarot Card Reading Online – 78-Card Deck | Dasha Marg',
    seoDescription:
      'Draw a free Tarot reading from our 78-card Major & Minor Arcana deck, browse all card meanings, or open Yes/No, One-Card, Three-Card & Love Tarot spreads.',
    editorialSections: [
      {
        heading: 'How Tarot & Vedic Jyotish Complement Each Other',
        paragraphs: [
          'While your Swiss Ephemeris Janam Kundli maps structural planetary karma across years and Vimshottari Dashas, Tarot acts like a responsive Prashna mirror for immediate decisions and emotional clarity.',
          'Each of the 78 cards on Dasha Marg pairs classical Rider-Waite archetypes with Vedic elements (Agni, Jala, Vayu, Prithvi) and planetary correspondences.',
        ],
        bullets: [
          'Complete 22 Major Arcana + 56 Minor Arcana (Wands, Cups, Swords, Pentacles)',
          'Optional upright & reversed card orientation toggle before shuffling',
          'Individual meaning guide pages for every single card in the 78-card deck',
        ],
      },
      {
        heading: 'How to Frame a Focused Tarot Question',
        paragraphs: [
          'Open-ended questions like "What do I need to understand about this career shift?" or "How can I harmonize this relationship?" yield richer nuance than passive fatalistic prompts.',
          'Pause for three slow breaths, press Shuffle Deck, and select face-down cards intuitively.',
        ],
      },
    ],
    referenceTitle: '78-Card Deck Structure & Element Correspondences',
    referenceColumns: ['Arcana / Suit', 'Vedic Element', 'Primary Life Domain'],
    referenceRows: [
      { col1: 'Major Arcana (0–XXI)', col2: 'All Elements', col3: 'Major karmic milestones, spiritual awakenings & turning points' },
      { col1: 'Suit of Wands (14)', col2: 'Agni (Fire)', col3: 'Passion, drive, entrepreneurship, initiative & courage' },
      { col1: 'Suit of Cups (14)', col2: 'Jala (Water)', col3: 'Love, intuition, family warmth, healing & creative flow' },
      { col1: 'Suit of Swords (14)', col2: 'Vayu (Air)', col3: 'Discernment, speech, agreements, truth & mental clarity' },
      { col1: 'Suit of Pentacles (14)', col2: 'Prithvi (Earth)', col3: 'Finances, property, steady work, health & craftsmanship' },
    ],
    faqHeading: 'Free Tarot Reading Hub — Frequently Asked Questions',
    faqs: [
      {
        question: 'Does Dasha Marg use all 78 Tarot cards in online draws?',
        answer: 'Yes. Both the 22 Major Arcana and all 56 Minor Arcana cards across Wands, Cups, Swords, and Pentacles participate in every shuffle.',
      },
      {
        question: 'Should I keep Reversed Cards enabled or disabled?',
        answer: 'Keeping reversals on adds nuance about inner blocks or timing delays; toggling them off focuses purely on upright archetype advice.',
      },
      {
        question: 'How is an online Tarot reading different from a Horoscope?',
        answer: 'Horoscopes reflect macro Moon and Graha transits, while Tarot reflects present-moment intention (Prashna) on a specific question.',
      },
      {
        question: 'Can I browse meanings for all 78 cards without drawing?',
        answer: 'Yes. Scroll directly below the spread workspace to browse every Major and Minor Arcana meaning page.',
      },
      {
        question: 'When should I consult a human astrologer alongside Tarot?',
        answer: 'For long-term marriage matching, Vimshottari Dasha timing, or business Vastu decisions, pair Tarot with a live session with Ms. Bala or Mr. Rajesh Kaushik.',
      },
    ],
    relatedPaths: ['/tarot/yes-no', '/tarot/one-card', '/tarot/three-card', '/tarot/love-tarot'],
  },
  {
    id: 'yes-no',
    path: '/tarot/yes-no',
    shortTitle: 'Yes / No Tarot',
    badgeLabel: 'Instant Single-Card Verdict',
    h1: 'Free Yes or No Tarot Card Reading (Instant Answer)',
    heroSubtitle:
      'Focus on one clear binary question and draw a single card for an immediate Yes, No, or Maybe polarity verdict with deeper context.',
    summaryCardText: 'Instant Yes, No, or Maybe polarity verdict from 1 card',
    questionPlaceholder: 'Will taking this new role / step align well for me right now?',
    cardCount: 1,
    slotLabels: ['Yes / No Verdict Card'],
    seoTitle: 'Free Yes or No Tarot Reading Online – Instant Answer',
    seoDescription:
      'Ask a direct question and draw a free Yes or No Tarot card online for an immediate upright or reversed polarity verdict, love & career insight.',
    editorialSections: [
      {
        heading: 'How Yes / No Tarot Polarity Works',
        paragraphs: [
          'Every card in our 78-card deck carries a classical upright and reversed polarity—Yes (affirmative flow), No (caution or delay), or Maybe (conditional on preparation).',
          'Rather than leaving you with a one-word reply, the reading explains why energy currently leans yes or asks you to wait.',
        ],
      },
      {
        heading: 'Best Practices Before Drawing a Yes/No Card',
        paragraphs: [
          'Ask one well-defined question at a time rather than re-drawing repeatedly for the same topic in the same minute.',
          'If a card returns "Maybe", check what action step it highlights to tilt the situation cleanly in your favor.',
        ],
      },
    ],
    referenceTitle: 'Reading Your Yes / No Polarity Signals',
    referenceColumns: ['Verdict Polarity', 'Typical Card Orientation', 'Suggested Next Move'],
    referenceRows: [
      { col1: 'Yes (Affirmative)', col2: 'The Sun, Ace of Wands, Star, Cups', col3: 'Proceed steadily with clear practical follow-through' },
      { col1: 'Maybe / Conditional', col2: 'High Priestess, Hermit, Seven Cups', col3: 'Gather missing facts or wait for timing alignment' },
      { col1: 'No / Caution', col2: 'Tower, Five Swords, Reversed Chariot', col3: 'Pause, protect boundaries, and rethink assumptions' },
      { col1: 'Timing Nuance', col2: 'Wheel of Fortune, Temperance', col3: 'Pair with Today’s Panchang or Dasha check' },
    ],
    faqHeading: 'Yes or No Tarot Reading — Frequently Asked Questions',
    faqs: [
      {
        question: 'How accurate is a 1-card Yes or No Tarot reading?',
        answer: 'It captures the immediate momentum surrounding your question best when asked once with calm, sincere focus.',
      },
      {
        question: 'What does a "Maybe" Yes/No verdict mean?',
        answer: 'It signals that the outcome is not yet fixed—small choices, conversations, or patience will decide the final result.',
      },
      {
        question: 'Can I re-draw immediately if I dislike a "No" card?',
        answer: 'Wait at least a day or reframe the question toward "What lesson or adjustment should I make?" instead of forcing a second draw.',
      },
      {
        question: 'Do reversals change a Yes card into No or Maybe?',
        answer: 'Often yes—reversed cards can indicate delays, internal blocks, or hidden details that turn an immediate Yes into Wait/No.',
      },
      {
        question: 'Is Yes/No Tarot helpful for job or travel timing?',
        answer: 'Yes, especially when cross-checked against Rahu Kalam in Today’s Panchang and your active Vimshottari Dasha.',
      },
    ],
    relatedPaths: ['/tarot/one-card', '/tarot/three-card', '/panchang', '/calculators/dasha-calculator'],
  },
  {
    id: 'one-card',
    path: '/tarot/one-card',
    shortTitle: 'Daily 1-Card Draw',
    badgeLabel: 'Morning Mindfulness Pull',
    h1: 'Free Daily One-Card Tarot Draw & Guidance',
    heroSubtitle:
      'Pull one focused card to set your daily theme, affirmation, work posture, and emotional tone.',
    summaryCardText: 'Focused 1-card daily theme, advice & affirmation',
    questionPlaceholder: 'What mindset will serve me best today?',
    cardCount: 1,
    slotLabels: ['Daily Guidance Card'],
    seoTitle: 'Free Daily One-Card Tarot Reading | Morning Pull',
    seoDescription:
      'Draw your free daily one-card Tarot reading for clear morning guidance, love & work focus, and a grounded spiritual affirmation from 78 cards.',
    editorialSections: [
      {
        heading: 'Why a Single Card Daily Pull Builds Clarity',
        paragraphs: [
          'A single card keeps daily reflection uncluttered and memorable—offering one clear theme to observe across work, conversations, and evening reflection.',
          'Pairing your daily card with Today’s Panchang Nakshatra gives both inner mindfulness and outer Muhurta awareness.',
        ],
      },
      {
        heading: 'Journaling Your One-Card Insights',
        paragraphs: [
          'Notice whether Major Arcana cards (deep turning points) or Minor Arcana suits (day-to-day Fire, Water, Air, or Earth themes) appear across your week.',
        ],
      },
    ],
    referenceTitle: 'Interpreting Your Daily Card Suit at a Glance',
    referenceColumns: ['Suit / Arcana Drawn', 'Daily Tone', 'Practical Focus'],
    referenceRows: [
      { col1: 'Major Arcana Card', col2: 'High Significance', col3: 'Pay close attention to life-level themes and values today' },
      { col1: 'Wands (Fire)', col2: 'Action & Courage', col3: 'Launch tasks, speak boldly, stay active' },
      { col1: 'Cups (Water)', col2: 'Heart & Empathy', col3: 'Nurture loved ones, listen deeply, honor creative calm' },
      { col1: 'Swords & Pentacles', col2: 'Logic & Execution', col3: 'Clear paperwork, budget steadily, finish practical tasks' },
    ],
    faqHeading: 'Daily One-Card Tarot — Frequently Asked Questions',
    faqs: [
      {
        question: 'When is the best time to pull a daily 1-card Tarot draw?',
        answer: 'Many seekers draw right after morning prayers or coffee before checking messages, keeping the day’s theme fresh.',
      },
      {
        question: 'Can I pull a 1-card draw without typing a question?',
        answer: 'Yes. Leave the intention box blank to draw simply for "General guidance for today."',
      },
      {
        question: 'What if I draw the same card multiple days in a row?',
        answer: 'Repeated cards highlight an ongoing archetype or habit that truly deserves calm attention right now.',
      },
      {
        question: 'Does a daily Tarot card replace my Vedic Rashifal?',
        answer: 'No, both work wonderfully together: Rashifal tracks planetary transits while the 1-card pull reflects personal mindset.',
      },
      {
        question: 'Where can I read the full guide for the card I pulled?',
        answer: 'Click "Full Card Meaning Guide" directly beneath your revealed card to open its dedicated 78-card reference page.',
      },
    ],
    relatedPaths: ['/tarot/three-card', '/tarot/yes-no', '/horoscope', '/panchang'],
  },
  {
    id: 'three-card',
    path: '/tarot/three-card',
    shortTitle: '3-Card Past–Present–Future',
    badgeLabel: 'Classic Timeline Spread',
    h1: 'Free 3-Card Tarot Reading (Past, Present & Future)',
    heroSubtitle:
      'Pick three face-down cards to see how recent roots shape today’s crossroads and where current momentum leads.',
    summaryCardText: 'Past, Present & Future trajectory across 3 cards',
    questionPlaceholder: 'How is this situation evolving from past choices to upcoming outcomes?',
    cardCount: 3,
    slotLabels: ['1. Past Foundation', '2. Present Situation', '3. Likely Path Ahead'],
    seoTitle: 'Free 3-Card Tarot Reading (Past, Present, Future)',
    seoDescription:
      'Draw a free 3-Card Past, Present, and Future Tarot spread online to understand root causes, today’s choices, and likely next outcomes clearly.',
    editorialSections: [
      {
        heading: 'Reading the Narrative Arc of Three Cards',
        paragraphs: [
          'The Past–Present–Future spread is Tarot’s most versatile diagnostic layout because it treats the future as dynamic momentum shaped by present choices rather than rigid fate.',
          'Observe how elements transition from Slot 1 to Slot 3—for instance, moving from tense Swords into grounded Pentacles signals gradual practical stabilization.',
        ],
      },
      {
        heading: 'Applying Slot 2 & Slot 3 Together',
        paragraphs: [
          'If Slot 3 shows an obstacle card, look back at Slot 2 to see which mindset shift or conversation today transforms the trajectory.',
        ],
      },
    ],
    referenceTitle: 'Three-Card Spread Positions Explained',
    referenceColumns: ['Spread Slot', 'Timeframe Focus', 'Reflective Question'],
    referenceRows: [
      { col1: 'Card 1 · Past Foundation', col2: 'Recent Roots', col3: 'What past decision or habit created today’s setup?' },
      { col1: 'Card 2 · Present Situation', col2: 'Active Crossroads', col3: 'What core truth or choice stands directly before me now?' },
      { col1: 'Card 3 · Likely Path Ahead', col2: 'Near Trajectory', col3: 'Where does current momentum naturally lead if unchanged?' },
      { col1: 'Combined Element Flow', col2: 'Synthesis', col3: 'Do cards shift from turmoil toward clarity and stability?' },
    ],
    faqHeading: 'Three-Card Tarot Spread — Frequently Asked Questions',
    faqs: [
      {
        question: 'How far into the future does a 3-Card Future slot look?',
        answer: 'Typically 3-card spreads cover the next few weeks to 3 months unless your question explicitly defines a longer window.',
      },
      {
        question: 'Can a negative Card 3 outcome still be changed?',
        answer: 'Always. Tarot shows current trajectory, so proactive adjustments in Card 2 change what actually unfolds.',
      },
      {
        question: 'Is the 3-card spread good for career and business decisions?',
        answer: 'Yes, it clearly highlights prior efforts, current market/workplace dynamics, and near-term trajectory.',
      },
      {
        question: 'What if all three cards belong to the same Minor Arcana suit?',
        answer: 'A dominant suit emphasizes that element strongly—e.g., three Cups highlight deep emotional focus.',
      },
      {
        question: 'Can I compare my 3-card career trajectory with my Vimshottari Dasha?',
        answer: 'Yes. Open our Free Kundli or Dasha Calculator to check which planetary period currently governs long-term results.',
      },
    ],
    relatedPaths: ['/tarot/love-tarot', '/tarot/one-card', '/kundli', '/astrologers'],
  },
  {
    id: 'love-tarot',
    path: '/tarot/love-tarot',
    shortTitle: 'Love Tarot Spread',
    badgeLabel: 'Relationships & Heart Clarity',
    h1: 'Free Love Tarot Reading (You, Partner & Bond Path)',
    heroSubtitle:
      'Draw three dedicated relationship cards exploring your heart space, partner energy, and the next chapter together.',
    summaryCardText: '3-card relationship reading: Your Heart, Partner & Bond',
    questionPlaceholder: 'What do I need to understand about our romantic connection right now?',
    cardCount: 3,
    slotLabels: ['1. Your Heart & Needs', '2. Partner Energy', '3. Bond Direction'],
    seoTitle: 'Free Love Tarot Reading Online – 3-Card Relationship Spread',
    seoDescription:
      'Draw a free 3-card Love Tarot reading to explore your feelings, partner energy, and relationship direction with upright & reversed guidance.',
    editorialSections: [
      {
        heading: 'How to Read Your 3-Card Love Tarot Spread',
        paragraphs: [
          'Slot 1 reflects your own emotional posture and unspoken needs; Slot 2 illuminates how your partner (or prospective love) perceives the moment; Slot 3 reveals the natural potential between you.',
          'Each card automatically prioritizes dedicated Love Upright & Love Reversed interpretations first.',
        ],
      },
      {
        heading: 'Combining Love Tarot with Vedic Kundli Matching',
        paragraphs: [
          'Tarot excels at clarifying present-day feelings and communication blocks, while 36-point Ashtakoota & Navamsa (D9) matching evaluates lifelong marriage durability.',
        ],
      },
    ],
    referenceTitle: 'Love Tarot Card Signals & Meanings',
    referenceColumns: ['Spread Slot', 'Heart Focus', 'Key Signifiers'],
    referenceRows: [
      { col1: 'Your Heart & Needs', col2: 'Self-Awareness', col3: 'Emotional readiness, boundaries & unspoken hopes' },
      { col1: 'Partner Energy', col2: 'Reciprocity', col3: 'Cups show warmth; Pentacles steadiness; Swords caution' },
      { col1: 'Bond Direction', col2: 'Shared Path', col3: 'Lovers, Two of Cups & Ten of Pentacles signal commitment' },
      { col1: 'Reversed Cards', col2: 'Gentle Repair', col3: 'Point to delayed talks, pride, or past hurts needing honesty' },
    ],
    faqHeading: 'Love Tarot Reading — Frequently Asked Questions',
    faqs: [
      {
        question: 'Can singles also draw from the Free Love Tarot spread?',
        answer: 'Yes. For singles, Slot 2 reflects the kind of romantic energy you are currently attracting and Slot 3 shows readiness for a new bond.',
      },
      {
        question: 'Does Love Tarot predict exact marriage dates?',
        answer: 'Tarot highlights relationship dynamics and emotional readiness; for marriage timing dates, inspect your D9 Navamsa and Vimshottari Dasha in Free Kundli.',
      },
      {
        question: 'Why did my Love Tarot reading show a Swords card?',
        answer: 'Swords emphasize clear communication, honest boundaries, and clearing misunderstandings rather than lack of care.',
      },
      {
        question: 'How does Love Tarot pair with 36-point Kundli Matching?',
        answer: 'Use Love Tarot for day-to-day emotional clarity and our free Ashtakoota tool or Ms. Bala’s consultation for marriage horoscope compatibility.',
      },
      {
        question: 'Can I check Love Compatibility by name too?',
        answer: 'Yes. Try our Chaldean Love Compatibility Calculator right alongside your Tarot spread.',
      },
    ],
    relatedPaths: ['/kundli-matching', '/calculators/love-calculator', '/tarot/three-card', '/astrologers'],
  },
];

export const TAROT_SPREAD_BY_PATH: Record<string, TarotSpreadDefinition> = TAROT_SPREADS.reduce(
  (acc, item) => {
    acc[item.path] = item;
    return acc;
  },
  {} as Record<string, TarotSpreadDefinition>,
);

export function drawTarotSpread(
  deckIndices: number[],
  slotLabels: string[],
  allowReversals: boolean,
  seed: number,
): DrawnTarotCard[] {
  const total = TAROT_DECK.length;
  const usedIndices = new Set<number>();
  const result: DrawnTarotCard[] = [];

  for (let i = 0; i < slotLabels.length; i += 1) {
    const raw = deckIndices[i] ?? (seed + i * 17);
    let candidate = ((Math.trunc(raw) % total) + total) % total;
    while (usedIndices.has(candidate)) {
      candidate = (candidate + 1) % total;
    }
    usedIndices.add(candidate);
    const card = TAROT_DECK[candidate];
    const isReversed = allowReversals ? ((seed + candidate + i * 3) % 4 === 0) : false;
    result.push({
      card,
      isReversed,
      slotLabel: slotLabels[i],
    });
  }

  return result;
}

export function buildTarotJsonLd(spread: TarotSpreadDefinition, brandName: string, origin: string) {
  const url = `${origin}${spread.path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: spread.seoTitle,
        description: spread.seoDescription,
        url,
        applicationCategory: 'LifestyleApplication',
        operatingSystem: 'All',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'INR',
        },
        provider: {
          '@type': 'Organization',
          name: brandName,
          url: `${origin}/`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          ...(spread.id === 'hub'
            ? [{ '@type': 'ListItem', position: 2, name: 'Free Tarot Reading', item: url }]
            : [
                { '@type': 'ListItem', position: 2, name: 'Free Tarot Reading', item: `${origin}/tarot` },
                { '@type': 'ListItem', position: 3, name: spread.shortTitle, item: url },
              ]),
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: spread.faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      },
    ],
  };
}

export function buildTarotCardJsonLd(entry: TarotCardSeoEntry, brandName: string, origin: string) {
  const url = `${origin}${entry.path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: entry.h1,
        description: entry.seoDescription,
        url,
        author: {
          '@type': 'Organization',
          name: brandName,
        },
        publisher: {
          '@type': 'Organization',
          name: brandName,
          url: `${origin}/`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Free Tarot Reading', item: `${origin}/tarot` },
          { '@type': 'ListItem', position: 3, name: entry.card.name, item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: entry.faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      },
    ],
  };
}
