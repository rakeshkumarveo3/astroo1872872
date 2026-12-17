import fs from 'fs';
import path from 'path';
import { Resvg } from '@resvg/resvg-js';
import { RASHIS } from '../astrology/constants.ts';
import {
  computeHoroscopeForSignAndPeriod,
  computeTransitsAtDate,
  type HoroscopePeriodKey,
} from '../astrology/horoscope.ts';
import { RASHI_BY_KEY } from '../data/horoscopeSeo.ts';

function escXml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapLines(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxCharsPerLine) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (lines.length < maxLines && current) {
    lines.push(current);
  }
  if (lines.length === maxLines) {
    const reconstructed = lines.join(' ');
    if (reconstructed.length < text.trim().length) {
      lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.,;:\s]+$/, '').slice(0, maxCharsPerLine - 1)}…`;
    }
  }
  return lines;
}

let cachedLogoDataUri: string | null = null;
function getLogoDataUri(): string | null {
  if (cachedLogoDataUri !== null) return cachedLogoDataUri || null;
  try {
    const logoPath = path.resolve(process.cwd(), 'public/assets/aistudio/dashamarg2_66bde574.png');
    if (fs.existsSync(logoPath)) {
      const b64 = fs.readFileSync(logoPath).toString('base64');
      cachedLogoDataUri = `data:image/png;base64,${b64}`;
      return cachedLogoDataUri;
    }
  } catch {
    // Ignore optional logo embed failure
  }
  cachedLogoDataUri = '';
  return null;
}

const ELEMENT_ACCENTS: Record<string, { primary: string; soft: string; glow: string }> = {
  Fire: { primary: '#FF9933', soft: '#FFE0B2', glow: 'rgba(255, 153, 51, 0.24)' },
  Earth: { primary: '#8BC34A', soft: '#DCEDC8', glow: 'rgba(139, 195, 74, 0.22)' },
  Air: { primary: '#4FC3F7', soft: '#B3E5FC', glow: 'rgba(79, 195, 247, 0.22)' },
  Water: { primary: '#F48FB1', soft: '#F8BBD0', glow: 'rgba(244, 143, 177, 0.22)' },
};

function getElementKey(elementStr: string): string {
  if (/fire|agni/i.test(elementStr)) return 'Fire';
  if (/earth|prithvi/i.test(elementStr)) return 'Earth';
  if (/air|vayu/i.test(elementStr)) return 'Air';
  return 'Water';
}

export interface OgHoroscopeCardOptions {
  sign?: string;
  period?: string;
  date?: string;
  domainLabel?: string;
}

export function buildHoroscopeOgSvg(opts: OgHoroscopeCardOptions = {}): string {
  const rawSign = (opts.sign || 'all').trim();
  const validPeriods: HoroscopePeriodKey[] = ['daily', 'tomorrow', 'yesterday', 'weekly', 'monthly', 'yearly'];
  const period: HoroscopePeriodKey = validPeriods.includes((opts.period || '').toLowerCase() as HoroscopePeriodKey)
    ? ((opts.period || '').toLowerCase() as HoroscopePeriodKey)
    : 'daily';
  const domainLabel = (opts.domainLabel || 'dashamarg.com').replace(/^https?:\/\//i, '').replace(/\/+$/, '');

  let refDate = new Date();
  if (opts.date && /^\d{4}-\d{2}-\d{2}$/.test(opts.date)) {
    const parsed = new Date(`${opts.date}T06:30:00.000Z`);
    if (!Number.isNaN(parsed.getTime())) refDate = parsed;
  }

  const logoUri = getLogoDataUri();
  const logoTag = logoUri
    ? `<image href="${logoUri}" x="64" y="48" width="52" height="52" />`
    : `<circle cx="90" cy="74" r="24" fill="#D35400" stroke="#D4AF37" stroke-width="2" />`;

  // Hub Overview Card for /horoscope
  if (!rawSign || rawSign.toLowerCase() === 'all' || rawSign.toLowerCase() === 'overview') {
    const transits = computeTransitsAtDate(refDate);
    const moon = transits.find((t) => t.planet === 'Moon')!;
    const sun = transits.find((t) => t.planet === 'Sun')!;
    const jupiter = transits.find((t) => t.planet === 'Jupiter')!;
    const dateReadable = refDate.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    });

    const signChips = RASHIS.map((r, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = 64 + col * 272;
      const y = 304 + row * 74;
      const seoDef = RASHI_BY_KEY[r.name];
      const glyph = seoDef?.symbol?.split(' ')[0] || '✦';
      return `
        <g transform="translate(${x}, ${y})">
          <rect width="256" height="60" rx="12" fill="rgba(255,249,239,0.06)" stroke="rgba(212,175,55,0.35)" stroke-width="1.2" />
          <text x="18" y="38" fill="#FF9933" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="22" font-weight="700">${escXml(glyph)}</text>
          <text x="52" y="28" fill="#FFF9EF" font-family="DejaVu Serif, Liberation Serif, serif" font-size="18" font-weight="700">${escXml(r.name)}</text>
          <text x="52" y="47" fill="#D7C8B5" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="13">${escXml(r.english)}</text>
        </g>
      `;
    }).join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#211915" />
      <stop offset="55%" stop-color="#3B1410" />
      <stop offset="100%" stop-color="#1E1815" />
    </linearGradient>
    <radialGradient id="glow" cx="82%" cy="22%" r="55%">
      <stop offset="0%" stop-color="rgba(255,153,51,0.28)" />
      <stop offset="100%" stop-color="rgba(255,153,51,0)" />
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)" />
  <rect width="1200" height="630" fill="url(#glow)" />
  <rect x="24" y="24" width="1152" height="582" rx="24" fill="none" stroke="rgba(212,175,55,0.45)" stroke-width="2" />
  <circle cx="1010" cy="145" r="190" fill="none" stroke="rgba(255,153,51,0.12)" stroke-width="1.5" stroke-dasharray="6 8" />
  <circle cx="1010" cy="145" r="135" fill="none" stroke="rgba(212,175,55,0.18)" stroke-width="1.5" />

  ${logoTag}
  <text x="132" y="72" fill="#FF9933" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="22" font-weight="700" letter-spacing="2">DASHA MARG</text>
  <text x="132" y="95" fill="#D7C8B5" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="14">Swiss Ephemeris Sidereal Lahiri Gochara · ${escXml(dateReadable)}</text>

  <rect x="910" y="54" width="226" height="38" rx="19" fill="rgba(255,153,51,0.16)" stroke="#FF9933" stroke-width="1.2" />
  <text x="1023" y="79" text-anchor="middle" fill="#FFCC80" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="14" font-weight="700">12 RASHI RASHIFAL</text>

  <text x="64" y="168" fill="#FFF9EF" font-family="DejaVu Serif, Liberation Serif, serif" font-size="48" font-weight="700">Today&apos;s Vedic Horoscope (All 12 Rashis)</text>
  <text x="64" y="212" fill="#E8DAC3" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="20">Daily, Tomorrow, Yesterday, Weekly, Monthly &amp; Yearly Planetary Predictions</text>

  <rect x="64" y="236" width="1072" height="44" rx="10" fill="rgba(0,0,0,0.28)" stroke="rgba(255,153,51,0.28)" stroke-width="1" />
  <text x="84" y="264" fill="#FFCC80" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="15">
    LIVE SKY: Moon ${escXml(moon.signName)} (${escXml(moon.nakshatra)}) · Sun ${escXml(sun.signName)} · Guru ${escXml(jupiter.signName)}
  </text>

  ${signChips}

  <line x1="64" y1="544" x2="1136" y2="544" stroke="rgba(212,175,55,0.28)" stroke-width="1" />
  <text x="64" y="576" fill="#FFCC80" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="17" font-weight="700">${escXml(domainLabel)}/horoscope</text>
  <text x="1136" y="576" text-anchor="end" fill="#D7C8B5" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="15">Free Kundli · Panchang · Verified Vedic Astrologers</text>
</svg>`;
  }

  // Specific Rashi & Period Card
  const matchedRashi =
    RASHIS.find((r) => r.name.toLowerCase() === rawSign.toLowerCase() || r.english.toLowerCase() === rawSign.toLowerCase()) ||
    RASHIS[0];
  const rashiSeo = RASHI_BY_KEY[matchedRashi.name];
  const forecast = computeHoroscopeForSignAndPeriod(matchedRashi.name, period, refDate);
  const elemAccent = ELEMENT_ACCENTS[getElementKey(rashiSeo?.element || 'Fire')] || ELEMENT_ACCENTS.Fire;
  const glyph = rashiSeo?.symbol?.split(' ')[0] || '✦';
  const rashiPath = rashiSeo?.path || '/horoscope';

  const summaryLines = wrapLines(forecast.general, 62, 3);
  const linesSvg = summaryLines
    .map(
      (line, idx) =>
        `<text x="64" y="${305 + idx * 36}" fill="#F5EBDC" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="24">${escXml(line)}</text>`,
    )
    .join('\n  ');

  const moon = forecast.transits.find((t) => t.planet === 'Moon');
  const sun = forecast.transits.find((t) => t.planet === 'Sun');
  const jup = forecast.transits.find((t) => t.planet === 'Jupiter');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#221915" />
      <stop offset="55%" stop-color="#4A1712" />
      <stop offset="100%" stop-color="#1E1714" />
    </linearGradient>
    <radialGradient id="aura" cx="85%" cy="32%" r="48%">
      <stop offset="0%" stop-color="${elemAccent.glow}" />
      <stop offset="100%" stop-color="rgba(0,0,0,0)" />
    </radialGradient>
  </defs>

  <rect width="1200" height="630" fill="url(#bg)" />
  <rect width="1200" height="630" fill="url(#aura)" />
  <rect x="24" y="24" width="1152" height="582" rx="26" fill="none" stroke="rgba(212,175,55,0.48)" stroke-width="2" />

  <!-- Decorative Sacred Mandala Ring on Right -->
  <circle cx="995" cy="240" r="155" fill="rgba(255,249,239,0.03)" stroke="rgba(212,175,55,0.26)" stroke-width="1.5" stroke-dasharray="7 7" />
  <circle cx="995" cy="240" r="118" fill="none" stroke="${elemAccent.primary}" stroke-opacity="0.45" stroke-width="2" />
  <text x="995" y="232" text-anchor="middle" fill="${elemAccent.primary}" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="68" font-weight="700">${escXml(glyph)}</text>
  <text x="995" y="274" text-anchor="middle" fill="#FFF9EF" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="28" font-weight="700">${forecast.favorabilityScore}/100</text>
  <text x="995" y="298" text-anchor="middle" fill="#D7C8B5" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="13" letter-spacing="1.5">GOCHARA SCORE</text>

  <!-- Brand Header -->
  ${logoTag}
  <text x="132" y="72" fill="#FF9933" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="21" font-weight="700" letter-spacing="2">DASHA MARG · SWISS EPHEMERIS RASHIFAL</text>
  <text x="132" y="95" fill="#D7C8B5" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="14">${escXml(forecast.periodLabel)} Prediction · ${escXml(forecast.dateWindow)}</text>

  <!-- Rashi Headline -->
  <text x="64" y="176" fill="#FFF9EF" font-family="DejaVu Serif, Liberation Serif, serif" font-size="54" font-weight="700">${escXml(forecast.sign)} Rashi (${escXml(forecast.englishName)})</text>
  <text x="64" y="218" fill="${elemAccent.soft}" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="20" font-weight="600">${escXml(forecast.keyTransitSummary)}</text>

  <line x1="64" y1="246" x2="800" y2="246" stroke="rgba(212,175,55,0.32)" stroke-width="1.5" />

  <!-- Forecast Excerpt -->
  ${linesSvg}

  <!-- Highlights Row -->
  <g transform="translate(64, 428)">
    <rect width="340" height="78" rx="14" fill="rgba(255,249,239,0.07)" stroke="rgba(212,175,55,0.3)" stroke-width="1" />
    <text x="18" y="28" fill="#FF9933" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="13" font-weight="700">LUCKY COLOR</text>
    <text x="18" y="56" fill="#FFF9EF" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="18" font-weight="600">${escXml(forecast.luckyColor)}</text>
  </g>
  <g transform="translate(422, 428)">
    <rect width="340" height="78" rx="14" fill="rgba(255,249,239,0.07)" stroke="rgba(212,175,55,0.3)" stroke-width="1" />
    <text x="18" y="28" fill="#FF9933" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="13" font-weight="700">BEST WINDOW</text>
    <text x="18" y="56" fill="#FFF9EF" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="17" font-weight="600">${escXml(forecast.luckyWindow.slice(0, 32))}</text>
  </g>
  <g transform="translate(780, 428)">
    <rect width="356" height="78" rx="14" fill="rgba(255,249,239,0.07)" stroke="rgba(212,175,55,0.3)" stroke-width="1" />
    <text x="18" y="28" fill="#FF9933" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="13" font-weight="700">SIDEREAL GRAHAS</text>
    <text x="18" y="56" fill="#FFF9EF" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="15">Mo:${escXml(moon?.signName || '-')} · Su:${escXml(sun?.signName || '-')} · Ju:${escXml(jup?.signName || '-')}</text>
  </g>

  <!-- Footer CTA -->
  <line x1="64" y1="538" x2="1136" y2="538" stroke="rgba(212,175,55,0.28)" stroke-width="1" />
  <text x="64" y="574" fill="#FFCC80" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="18" font-weight="700">${escXml(domainLabel)}${escXml(rashiPath)}</text>
  <text x="1136" y="574" text-anchor="end" fill="#D7C8B5" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="15">Ruling Graha: ${escXml(rashiSeo?.rulingGraha || 'Vedic Jyotish')} · Read Love, Career &amp; Remedies</text>
</svg>`;
}

export function renderHoroscopeOgPng(opts: OgHoroscopeCardOptions = {}): Buffer {
  const svg = buildHoroscopeOgSvg(opts);
  const resvg = new Resvg(svg, {
    fitTo: {
      mode: 'width',
      value: 1200,
    },
  });
  return resvg.render().asPng();
}
