import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import { PlanetKey, RASHIS } from '../astrology/constants.ts';
import { DivisionalCode } from '../astrology/divisional.ts';
import { KundliReportData } from '../astrology/kundli.ts';
import {
  trPlanet,
  trRashi,
  trNakshatra,
  trDignity,
  trPanchangTerm,
  PLANET_HI,
  PLANET_SHORT_HI,
  RASHI_SHORT_HI,
  KUNDLI_YOGA_NAME_HI,
} from '../i18n/astrologyHindi.ts';
import type { SupportedLanguage } from '../i18n/translations.ts';

const COLORS = {
  maroon: '#641E16',
  saffron: '#D35400',
  gold: '#B7891D',
  goldBorder: '#E5D5B8',
  creamBg: '#FFFDF9',
  tintHeader: '#F6EAD7',
  tintRow: '#FBF6EE',
  tintHighlight: '#FFF4E5',
  ink: '#29231F',
  muted: '#6B5E54',
  green: '#1E6B3A',
};

const PLANET_ABBR_EN: Record<PlanetKey, string> = {
  Sun: 'Su',
  Moon: 'Mo',
  Mars: 'Ma',
  Mercury: 'Me',
  Jupiter: 'Ju',
  Venus: 'Ve',
  Saturn: 'Sa',
  Rahu: 'Ra',
  Ketu: 'Ke',
};

const RASHI_SHORT_EN = ['Mes', 'Vri', 'Mit', 'Kar', 'Sim', 'Kan', 'Tul', 'Vrs', 'Dha', 'Mak', 'Kum', 'Mee'];

interface ChartPlacement {
  planet: PlanetKey;
  signIndex: number;
  isRetrograde?: boolean;
}

type DocType = InstanceType<typeof PDFDocument>;

const PAGE_MARGIN_X = 40;
const PAGE_TOP_Y = 56;
const PAGE_MAX_Y = 784;
const CONTENT_W = 595.28 - PAGE_MARGIN_X * 2; // 515.28 pt on A4

interface PdfStyleContext {
  language: SupportedLanguage;
  isHi: boolean;
  fontRegular: string;
  fontBold: string;
}

function ensureSpace(doc: DocType, neededHeight: number): number {
  if (doc.y + neededHeight > PAGE_MAX_Y) {
    doc.addPage();
    doc.y = PAGE_TOP_Y;
  }
  return doc.y;
}

function drawSectionHeading(doc: DocType, ctx: PdfStyleContext, title: string, subtitle?: string): void {
  ensureSpace(doc, subtitle ? 36 : 24);
  const y = doc.y;
  doc.rect(PAGE_MARGIN_X, y + 2, 3.5, 13).fill(COLORS.saffron);
  doc.fillColor(COLORS.maroon).font(ctx.fontBold).fontSize(11.5).text(title, PAGE_MARGIN_X + 9, y, {
    width: CONTENT_W - 10,
  });
  if (subtitle) {
    doc.fillColor(COLORS.muted).font(ctx.fontRegular).fontSize(8).text(subtitle, PAGE_MARGIN_X + 9, doc.y + 1, {
      width: CONTENT_W - 10,
    });
  }
  doc.y = doc.y + 6;
}

function drawNorthIndianChart(
  doc: DocType,
  ctx: PdfStyleContext,
  x: number,
  y: number,
  size: number,
  title: string,
  ascSignIndex: number,
  placements: ChartPlacement[],
  subtitle?: string,
): void {
  doc.save();
  doc.fillColor(COLORS.maroon).font(ctx.fontBold).fontSize(8.5).text(title, x, y, {
    width: size,
    align: 'center',
  });
  const chartY = y + 13;
  doc.rect(x, chartY, size, size).fillAndStroke(COLORS.creamBg, COLORS.saffron);
  doc.lineWidth(0.9).strokeColor(COLORS.saffron);
  doc.moveTo(x, chartY).lineTo(x + size, chartY + size).stroke();
  doc.moveTo(x + size, chartY).lineTo(x, chartY + size).stroke();
  const half = size / 2;
  doc
    .moveTo(x + half, chartY)
    .lineTo(x + size, chartY + half)
    .lineTo(x + half, chartY + size)
    .lineTo(x, chartY + half)
    .closePath()
    .stroke();

  const hCoords: Record<number, [number, number]> = {
    1: [0.5, 0.23],
    2: [0.25, 0.09],
    3: [0.09, 0.25],
    4: [0.23, 0.5],
    5: [0.09, 0.75],
    6: [0.25, 0.9],
    7: [0.5, 0.75],
    8: [0.75, 0.9],
    9: [0.91, 0.75],
    10: [0.76, 0.5],
    11: [0.91, 0.25],
    12: [0.75, 0.09],
  };

  const getPlanetAbbr = (p: PlanetKey) => {
    if (ctx.isHi) {
      return PLANET_SHORT_HI[p] || PLANET_ABBR_EN[p];
    }
    return PLANET_ABBR_EN[p];
  };

  for (let h = 1; h <= 12; h++) {
    const signIdx = (ascSignIndex + h - 1) % 12;
    const pls = placements
      .filter((p) => p.signIndex === signIdx)
      .map((p) => `${getPlanetAbbr(p.planet)}${p.isRetrograde && p.planet !== 'Rahu' && p.planet !== 'Ketu' ? '*' : ''}`);
    const [rx, ry] = hCoords[h];
    const cx = x + rx * size;
    const cy = chartY + ry * size;

    doc.fillColor(COLORS.gold).font(ctx.fontBold).fontSize(6.5).text(String(signIdx + 1), cx - 15, cy - 8, {
      width: 30,
      align: 'center',
      lineBreak: false,
    });
    if (pls.length > 0) {
      const line1 = pls.slice(0, 3).join(' ');
      const line2 = pls.slice(3).join(' ');
      doc.fillColor(COLORS.maroon).font(ctx.fontBold).fontSize(6.8).text(line1, cx - 26, cy, {
        width: 52,
        align: 'center',
        lineBreak: false,
      });
      if (line2) {
        doc.text(line2, cx - 26, cy + 7.5, {
          width: 52,
          align: 'center',
          lineBreak: false,
        });
      }
    }
  }
  if (subtitle) {
    doc.fillColor(COLORS.muted).font(ctx.fontRegular).fontSize(7).text(subtitle, x, chartY + size + 3, {
      width: size,
      align: 'center',
    });
  }
  doc.restore();
}

interface TableColumn {
  label: string;
  width: number;
  align?: 'left' | 'center' | 'right';
}

function drawTable(
  doc: DocType,
  ctx: PdfStyleContext,
  columns: TableColumn[],
  rows: Array<{ cells: string[]; highlight?: boolean }>,
  options?: { fontSize?: number; rowHeight?: number; repeatHeader?: boolean },
): void {
  const fontSize = options?.fontSize ?? (ctx.isHi ? 7.4 : 7.8);
  const rowHeight = options?.rowHeight ?? (ctx.isHi ? 16 : 15);
  const headerHeight = ctx.isHi ? 18 : 17;
  const repeatHeader = options?.repeatHeader !== false;

  const drawHeader = (y: number) => {
    doc.rect(PAGE_MARGIN_X, y, CONTENT_W, headerHeight).fill(COLORS.tintHeader);
    doc.moveTo(PAGE_MARGIN_X, y + headerHeight).lineTo(PAGE_MARGIN_X + CONTENT_W, y + headerHeight).lineWidth(0.6).strokeColor(COLORS.goldBorder).stroke();
    let cx = PAGE_MARGIN_X;
    doc.fillColor(COLORS.maroon).font(ctx.fontBold).fontSize(fontSize);
    for (const col of columns) {
      doc.text(col.label, cx + 4, y + 4, {
        width: col.width - 8,
        align: col.align ?? 'left',
        lineBreak: false,
      });
      cx += col.width;
    }
    return y + headerHeight;
  };

  ensureSpace(doc, headerHeight + rowHeight + 4);
  let y = drawHeader(doc.y);

  rows.forEach((row, idx) => {
    if (y + rowHeight > PAGE_MAX_Y) {
      doc.addPage();
      y = PAGE_TOP_Y;
      if (repeatHeader) {
        y = drawHeader(y);
      }
    }

    if (row.highlight) {
      doc.rect(PAGE_MARGIN_X, y, CONTENT_W, rowHeight).fill(COLORS.tintHighlight);
    } else if (idx % 2 === 1) {
      doc.rect(PAGE_MARGIN_X, y, CONTENT_W, rowHeight).fill(COLORS.tintRow);
    }

    let cx = PAGE_MARGIN_X;
    doc.fillColor(row.highlight ? COLORS.maroon : COLORS.ink)
      .font(row.highlight ? ctx.fontBold : ctx.fontRegular)
      .fontSize(fontSize);

    for (let c = 0; c < columns.length; c++) {
      const col = columns[c];
      const txt = row.cells[c] ?? '';
      doc.text(txt, cx + 4, y + (rowHeight - fontSize) / 2 - 0.5, {
        width: col.width - 8,
        align: col.align ?? 'left',
        lineBreak: false,
        ellipsis: true,
      });
      cx += col.width;
    }

    doc
      .moveTo(PAGE_MARGIN_X, y + rowHeight)
      .lineTo(PAGE_MARGIN_X + CONTENT_W, y + rowHeight)
      .lineWidth(0.3)
      .strokeColor('#EFE4D2')
      .stroke();

    y += rowHeight;
  });

  doc.y = y + 10;
}

function drawKeyValueGrid(
  doc: DocType,
  ctx: PdfStyleContext,
  pairs: Array<[string, string]>,
  colsPerRow: 2 | 3 = 3,
): void {
  const colW = CONTENT_W / colsPerRow;
  const boxH = ctx.isHi ? 31 : 29;
  const totalRows = Math.ceil(pairs.length / colsPerRow);

  for (let r = 0; r < totalRows; r++) {
    ensureSpace(doc, boxH + 4);
    const y = doc.y;
    for (let c = 0; c < colsPerRow; c++) {
      const idx = r * colsPerRow + c;
      if (idx >= pairs.length) break;
      const [label, value] = pairs[idx];
      const x = PAGE_MARGIN_X + c * colW;
      doc
        .roundedRect(x + 2, y, colW - 4, boxH - 3, 4)
        .fillAndStroke(COLORS.creamBg, COLORS.goldBorder);
      doc
        .fillColor(COLORS.muted)
        .font(ctx.fontRegular)
        .fontSize(ctx.isHi ? 6.8 : 7)
        .text(label, x + 7, y + 4.5, { width: colW - 14, lineBreak: false, ellipsis: true });
      doc
        .fillColor(COLORS.maroon)
        .font(ctx.fontBold)
        .fontSize(ctx.isHi ? 7.8 : 8.2)
        .text(value || '—', x + 7, y + (ctx.isHi ? 15 : 14), { width: colW - 14, lineBreak: false, ellipsis: true });
    }
    doc.y = y + boxH;
  }
  doc.y += 6;
}

export async function generateKundliPdfBuffer(
  report: KundliReportData,
  brandName = 'Dasha Marg',
  language: SupportedLanguage = 'en',
): Promise<Buffer> {
  const isHi = language === 'hi';
  const cleanBrand = (brandName || (isHi ? 'दशा मार्ग' : 'Dasha Marg')).trim();

  // Resolve TrueType fonts for Devanagari Hindi text rendering
  const devaRegularPath = path.resolve(process.cwd(), 'src/assets/fonts/NotoSansDevanagari-Regular.ttf');
  const devaBoldPath = path.resolve(process.cwd(), 'src/assets/fonts/NotoSansDevanagari-Bold.ttf');
  const hasDevaFonts = fs.existsSync(devaRegularPath) && fs.existsSync(devaBoldPath);

  const fontRegular = isHi && hasDevaFonts ? 'Deva' : 'Helvetica';
  const fontBold = isHi && hasDevaFonts ? 'DevaBold' : 'Helvetica-Bold';
  const ctx: PdfStyleContext = { language, isHi, fontRegular, fontBold };

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 44, bottom: 42, left: PAGE_MARGIN_X, right: PAGE_MARGIN_X },
      bufferPages: true,
      info: {
        Title: isHi ? `जन्म कुंडली विवरण - ${report.input.name}` : `Janam Kundli Dossier - ${report.input.name}`,
        Author: cleanBrand,
        Subject: isHi
          ? 'संपूर्ण वैदिक एवं केपी कुंडली विश्लेषण (स्विस एफेमेरिस)'
          : 'Complete Vedic & KP Kundli Report (Swiss Ephemeris)',
      },
    });

    if (hasDevaFonts) {
      doc.registerFont('Deva', devaRegularPath);
      doc.registerFont('DevaBold', devaBoldPath);
    }

    const chunks: Buffer[] = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const moon = report.planets.find((p) => p.planet === 'Moon')!;
    const sun = report.planets.find((p) => p.planet === 'Sun')!;

    // Helper translation getters
    const pName = (p: string) => trPlanet(p, language);
    const rName = (r: string, short = false) => trRashi(r, language, short);
    const nName = (n: string) => trNakshatra(n, language);
    const dName = (d: string) => trDignity(d, language);

    // =========================================================================
    // PAGE 1: BANNER, BIRTH DETAILS, CORE SNAPSHOT + D1 CHART, AVAKHADA, PANCHANG
    // =========================================================================
    doc.rect(0, 0, doc.page.width, 74).fill(COLORS.maroon);
    doc.rect(0, 74, doc.page.width, 2.5).fill(COLORS.gold);

    doc.fillColor('#FFF9EF').font(ctx.fontBold).fontSize(19).text(cleanBrand, PAGE_MARGIN_X, 18, {
      width: 340,
      lineBreak: false,
    });
    doc
      .fillColor('#FFD699')
      .font(ctx.fontRegular)
      .fontSize(9)
      .text(
        isHi
          ? 'संपूर्ण वैदिक, केपी, अष्टकवर्ग एवं दशा विवरण · स्विस एफेमेरिस'
          : 'Complete Vedic, KP, Ashtakvarga & Dasha Report · Swiss Ephemeris',
        PAGE_MARGIN_X,
        44,
        {
          width: 350,
          lineBreak: false,
        },
      );

    doc.fillColor('#FFF9EF').font(ctx.fontBold).fontSize(8.5).text(
      `${isHi ? 'दिनांक' : 'Generated'}: ${new Date().toISOString().slice(0, 10)}`,
      390,
      22,
      {
        width: 165,
        align: 'right',
        lineBreak: false,
      },
    );
    doc.font(ctx.fontRegular).fontSize(8).fillColor('#FFD699').text(
      isHi ? `स्विस एफेमेरिस v${report.ephemerisVersion}` : `Swiss Ephemeris v${report.ephemerisVersion}`,
      390,
      36,
      {
        width: 165,
        align: 'right',
        lineBreak: false,
      },
    );
    doc.text(`Ref: ${report.cacheKey}`, 390, 48, {
      width: 165,
      align: 'right',
      lineBreak: false,
    });

    doc.y = 90;
    drawSectionHeading(
      doc,
      ctx,
      isHi ? `जन्म कुंडली विवरण: ${report.input.name}` : `Janam Kundli Dossier: ${report.input.name}`,
      `${report.input.placeName} · ${report.input.birthDate} at ${report.input.birthTime} (${report.timeInfo.utcOffsetLabel})`,
    );

    drawKeyValueGrid(
      doc,
      ctx,
      [
        [isHi ? 'जन्म तिथि व समय' : 'Date & Local Time', `${report.input.birthDate} · ${report.input.birthTime}`],
        [isHi ? 'जन्म स्थान' : 'Birth Place', report.input.placeName],
        [isHi ? 'अक्षांश / देशांतर' : 'Coordinates', `${report.input.latitude.toFixed(4)}°N, ${report.input.longitude.toFixed(4)}°E`],
        [isHi ? 'UTC समय' : 'UTC Instant', report.timeInfo.utcIso],
        [isHi ? 'अयनांश' : 'Ayanamsa', `${report.ayanamsa.label} (${report.ayanamsa.dmsFormatted})`],
        [
          isHi ? 'भाव प्रणाली व नोड्स' : 'House System & Nodes',
          `${report.houseSystem.key} · ${report.nodeMode === 'true' ? (isHi ? 'सटीक (True)' : 'True') : isHi ? 'औसत (Mean)' : 'Mean'}`,
        ],
        [isHi ? 'जूलियन डे (UT)' : 'Julian Day (UT)', `${report.timeInfo.julianDayUt.toFixed(6)}`],
        [isHi ? 'डेल्टा-T' : 'Delta-T & Calendar', `${report.timeInfo.deltaTSeconds.toFixed(2)}s (${report.timeInfo.calendarUsed})`],
        [
          isHi ? 'लिंग' : 'Gender',
          isHi
            ? report.input.gender === 'female'
              ? 'महिला'
              : report.input.gender === 'male'
                ? 'पुरुष'
                : 'अन्य'
            : (report.input.gender ?? 'unspecified').toUpperCase(),
        ],
      ],
      3,
    );

    // Core Snapshot + D1 Chart Side by Side
    const snapY = doc.y;
    const chartSize = 170;
    const chartX = PAGE_MARGIN_X + CONTENT_W - chartSize;
    const snapW = CONTENT_W - chartSize - 16;

    doc.roundedRect(PAGE_MARGIN_X, snapY, snapW, 184, 6).fillAndStroke(COLORS.creamBg, COLORS.goldBorder);
    doc.fillColor(COLORS.maroon).font(ctx.fontBold).fontSize(10).text(
      isHi ? 'मुख्य खगोलीय एवं ज्योतिषीय सार' : 'Core Astronomical & Jyotish Snapshot',
      PAGE_MARGIN_X + 10,
      snapY + 8,
      {
        width: snapW - 20,
      },
    );

    const snapLines: Array<[string, string]> = [
      [
        isHi ? 'लग्न (Ascendant)' : 'Lagna (Ascendant)',
        `${rName(report.ascendant.signName)} (${report.ascendant.dmsFormatted}) · ${isHi ? 'स्वामी' : 'Lord'} ${pName(report.ascendant.signLord)}`,
      ],
      [
        isHi ? 'चंद्र राशि' : 'Moon Rashi (Chandra)',
        `${rName(moon.signName)} (${moon.signEnglish}) · ${moon.dmsFormatted}`,
      ],
      [
        isHi ? 'सूर्य राशि' : 'Sun Rashi (Surya)',
        `${rName(sun.signName)} (${sun.dmsFormatted})`,
      ],
      [
        isHi ? 'जन्म नक्षत्र' : 'Janma Nakshatra',
        `${nName(moon.nakshatraName)}, ${isHi ? 'चरण' : 'Pada'} ${moon.pada} (${pName(moon.nakshatraLord)})`,
      ],
      [
        isHi ? 'दशा भुक्ति शेष' : 'Vimshottari Balance',
        `${pName(report.dasha.nakshatraLord)} · ${report.dasha.balanceFormatted}`,
      ],
      [
        isHi ? 'सक्रिय विंशोत्तरी' : 'Active Vimshottari',
        report.dasha.currentChain
          ? `${pName(report.dasha.currentChain.mahadasha)} > ${pName(report.dasha.currentChain.antardasha)} > ${pName(report.dasha.currentChain.pratyantardasha)}`
          : isHi ? '120 वर्ष सीमा से परे' : 'Outside 120y window',
      ],
      [
        isHi ? 'सक्रिय योगिनी दशा' : 'Active Yogini Dasha',
        report.yoginiDasha.currentChain
          ? `${report.yoginiDasha.currentChain.mahadasha} (${pName(report.yoginiDasha.currentChain.mahadashaLord)}) > ${report.yoginiDasha.currentChain.antardasha}`
          : '—',
      ],
      [
        isHi ? 'जैमिनी चर-कारक' : 'Jaimini Karakas',
        `AK: ${pName(report.jaimini.atmakaraka)} · AmK: ${pName(report.jaimini.amatyakaraka)} · DK: ${pName(report.jaimini.darakaraka)}`,
      ],
      [
        isHi ? 'कारकांश / इष्ट राशि' : 'Karakamsha / Ishta',
        `${rName(report.jaimini.karakamshaSign)} / ${rName(report.jaimini.ishtaDevataSign)}`,
      ],
      [
        isHi ? 'शनि गोचर स्थिति' : 'Saturn Gochar',
        report.transits.sadeSatiStatus,
      ],
    ];

    let sy = snapY + 24;
    for (const [k, v] of snapLines) {
      doc.fillColor(COLORS.muted).font(ctx.fontRegular).fontSize(7.5).text(`${k}:`, PAGE_MARGIN_X + 10, sy, {
        width: 104,
        lineBreak: false,
      });
      doc.fillColor(COLORS.ink).font(ctx.fontBold).fontSize(7.5).text(v, PAGE_MARGIN_X + 116, sy, {
        width: snapW - 124,
        lineBreak: false,
        ellipsis: true,
      });
      sy += 15;
    }

    const d1Placements: ChartPlacement[] = report.planets.map((p) => ({
      planet: p.planet,
      signIndex: p.signIndex,
      isRetrograde: p.isRetrograde,
    }));
    drawNorthIndianChart(
      doc,
      ctx,
      chartX,
      snapY,
      chartSize,
      isHi ? 'D1 — लग्न (राशि) चक्र' : 'D1 — Lagna (Rasi) Chart',
      report.ascendant.signIndex,
      d1Placements,
    );

    doc.y = snapY + 194;

    // Avakhada Chakra
    drawSectionHeading(
      doc,
      ctx,
      isHi ? 'अवकहड़ा चक्र' : 'Avakhada Chakra',
      isHi
        ? 'जन्म चंद्र राशि, नक्षत्र एवं पाद आधारित शास्त्रीय अवकहड़ा वर्गीकरण।'
        : 'Classical natal classification derived from Moon Rashi, Nakshatra & Pada.',
    );
    drawKeyValueGrid(
      doc,
      ctx,
      [
        [isHi ? 'वर्ण' : 'Varna', report.avakhada.varna],
        [isHi ? 'वश्य' : 'Vashya', report.avakhada.vashya],
        [isHi ? 'योनि' : 'Yoni', report.avakhada.yoni],
        [isHi ? 'गण' : 'Gana', report.avakhada.gana],
        [isHi ? 'नाड़ी' : 'Nadi', report.avakhada.nadi],
        [isHi ? 'तत्व' : 'Tatva (Element)', report.avakhada.tatva],
        [isHi ? 'पाया' : 'Paya (Nakshatra)', report.avakhada.paya],
        [isHi ? 'नामाक्षर' : 'Name Alphabet', `${report.avakhada.nakshatraPadaSyllable} (${isHi ? 'चरण' : 'Pada'} ${report.avakhada.charan})`],
        [isHi ? 'नक्षत्र देवता' : 'Nakshatra Deity', report.avakhada.deity],
      ],
      3,
    );

    // Birth Panchang
    drawSectionHeading(doc, ctx, isHi ? 'जन्म पंचांग एवं संवत् विवरण' : 'Birth Panchang & Samvat Details');
    drawKeyValueGrid(
      doc,
      ctx,
      [
        [
          isHi ? 'वार (दिन)' : 'Vara (Weekday)',
          `${trPanchangTerm(report.birthPanchang.vara.name, 'vara', language)} (${pName(report.birthPanchang.vara.lord)})`,
        ],
        [
          isHi ? 'तिथि' : 'Tithi',
          `${trPanchangTerm(report.birthPanchang.tithi.name, 'tithi', language)} (${trPanchangTerm(report.birthPanchang.tithi.paksha, 'paksha', language)})`,
        ],
        [
          isHi ? 'योग एवं करण' : 'Yoga & Karana',
          `${trPanchangTerm(report.birthPanchang.yoga.name, 'yoga', language)} / ${trPanchangTerm(report.birthPanchang.karana.name, 'karana', language)}`,
        ],
        [
          isHi ? 'सूर्योदय / सूर्यास्त' : 'Sunrise / Sunset',
          `${report.birthPanchang.sunrise || '—'} / ${report.birthPanchang.sunset || '—'}`,
        ],
        [
          isHi ? 'चंद्र मास' : 'Lunar Months',
          `${trPanchangTerm(report.birthPanchang.lunarMonthPurnimanta, 'month', language)} (P) / ${trPanchangTerm(report.birthPanchang.lunarMonthAmanta, 'month', language)} (A)`,
        ],
        [
          isHi ? 'विक्रम / शक संवत्' : 'Vikram / Shaka Samvat',
          `${report.birthPanchang.vikramSamvat} / ${report.birthPanchang.shakaSamvat} (${report.birthPanchang.samvatsara})`,
        ],
      ],
      3,
    );

    // =========================================================================
    // PAGE 2: D1, BHAVA CHALIT, D9 CHARTS + PLANETARY POSITIONS + HOUSE CUSPS
    // =========================================================================
    doc.addPage();
    doc.y = PAGE_TOP_Y;

    drawSectionHeading(
      doc,
      ctx,
      isHi
        ? 'कुंडली चक्र — लग्न (D1), भाव चलित (श्रीपति) एवं नवांश (D9)'
        : 'Natal Charts — Lagna (D1), Bhava Chalit (Sripati) & Navamsa (D9)',
    );
    const threeY = doc.y;
    const triSize = 158;
    const triGap = (CONTENT_W - triSize * 3) / 2;

    const bhavaPlacements: ChartPlacement[] = report.planets.map((p) => ({
      planet: p.planet,
      signIndex: (report.ascendant.signIndex + p.bhavaHouse - 1) % 12,
      isRetrograde: p.isRetrograde,
    }));
    const d9Placements: ChartPlacement[] = (Object.keys(report.divisionalCharts.D9.placements) as PlanetKey[]).map((pk) => ({
      planet: pk,
      signIndex: report.divisionalCharts.D9.placements[pk].signIndex,
      isRetrograde: report.planets.find((p) => p.planet === pk)?.isRetrograde,
    }));

    drawNorthIndianChart(
      doc,
      ctx,
      PAGE_MARGIN_X,
      threeY,
      triSize,
      isHi ? 'D1 — लग्न चक्र' : 'D1 — Rasi (Lagna)',
      report.ascendant.signIndex,
      d1Placements,
    );
    drawNorthIndianChart(
      doc,
      ctx,
      PAGE_MARGIN_X + triSize + triGap,
      threeY,
      triSize,
      isHi ? 'भाव चलित (श्रीपति)' : 'Bhava Chalit (Sripati)',
      report.ascendant.signIndex,
      bhavaPlacements,
    );
    drawNorthIndianChart(
      doc,
      ctx,
      PAGE_MARGIN_X + (triSize + triGap) * 2,
      threeY,
      triSize,
      isHi ? 'D9 — नवांश चक्र' : 'D9 — Navamsa',
      report.divisionalCharts.D9.ascendantSignIndex,
      d9Placements,
    );

    doc.y = threeY + triSize + 24;

    drawSectionHeading(
      doc,
      ctx,
      isHi ? 'निरयण ग्रह स्थिति (Sidereal Planetary Positions)' : 'Sidereal Planetary Positions (Graha Sthiti)',
    );
    drawTable(
      doc,
      ctx,
      [
        { label: isHi ? 'ग्रह' : 'Planet', width: 66 },
        { label: isHi ? 'राशि (स्वामी)' : 'Rashi (Lord)', width: 84 },
        { label: isHi ? 'अंश (DMS)' : 'Degree (DMS)', width: 68 },
        { label: isHi ? 'नक्षत्र / पाद' : 'Nakshatra / Pada', width: 96 },
        { label: isHi ? 'भाव' : 'H / Bhava', width: 52, align: 'center' },
        { label: isHi ? 'स्थिति / बल' : 'Dignity', width: 68 },
        { label: isHi ? 'अवस्था' : 'Status', width: 42 },
        { label: isHi ? 'दृष्टि भाव' : 'Aspects', width: CONTENT_W - 476, align: 'right' },
      ],
      report.planets.map((p) => ({
        cells: [
          pName(p.planet),
          `${rName(p.signName, true)} (${isHi ? PLANET_SHORT_HI[p.signLord] || p.signLord.slice(0, 2) : PLANET_ABBR_EN[p.signLord]})`,
          p.dmsFormatted,
          `${nName(p.nakshatraName)} ${isHi ? 'च' : 'P'}${p.pada}`,
          `H${p.house}/B${p.bhavaHouse}`,
          dName(p.dignity),
          [p.isRetrograde ? (isHi ? 'व' : 'R') : (isHi ? 'मा' : 'D'), p.isCombust ? (isHi ? 'अ' : 'C') : ''].filter(Boolean).join(','),
          p.aspectsHouses.join(','),
        ],
      })),
      { fontSize: 7.4, rowHeight: 15 },
    );

    drawSectionHeading(doc, ctx, isHi ? `भाव संधि विवरण (${report.houseSystem.label})` : `House Cusps (${report.houseSystem.label})`);
    drawTable(
      doc,
      ctx,
      [
        { label: isHi ? 'भाव' : 'House', width: 65 },
        { label: isHi ? 'राशि' : 'Rashi', width: 125 },
        { label: isHi ? 'संधि अंश' : 'Cusp Degree (DMS)', width: 95 },
        { label: isHi ? 'भावेश' : 'House Lord', width: 75 },
        { label: isHi ? 'स्थित ग्रह' : 'Occupying Planets', width: CONTENT_W - 360 },
      ],
      report.houses.map((h) => ({
        cells: [
          isHi ? `भाव ${h.houseNumber}` : `House ${h.houseNumber}`,
          `${rName(h.signName)} (${h.signEnglish})`,
          h.dmsFormatted,
          pName(h.lord),
          h.planetsInHouse.length ? h.planetsInHouse.map((p) => pName(p)).join(', ') : '—',
        ],
      })),
      { fontSize: 7.5, rowHeight: 14.5 },
    );

    // =========================================================================
    // PAGE 3: KP SYSTEM (KRISHNAMURTI PADDHATI)
    // =========================================================================
    doc.addPage();
    doc.y = PAGE_TOP_Y;

    drawSectionHeading(
      doc,
      ctx,
      isHi ? 'कृष्णमूर्ति पद्धति (KP System)' : 'Krishnamurti Paddhati (KP System)',
      `${report.kp.houseSystemLabel} · KP New Ayanamsa: ${report.kp.ayanamsaDms}`,
    );

    drawKeyValueGrid(
      doc,
      ctx,
      [
        [
          isHi ? 'केपी लग्न (RL/NL/SL)' : 'KP Lagna (RL/NL/SL)',
          `${pName(report.kp.rulingPlanets.lagnaSignLord)} / ${pName(report.kp.rulingPlanets.lagnaStarLord)} / ${pName(report.kp.rulingPlanets.lagnaSubLord)}`,
        ],
        [
          isHi ? 'केपी चंद्र (RL/NL/SL)' : 'KP Moon (RL/NL/SL)',
          `${pName(report.kp.rulingPlanets.moonSignLord)} / ${pName(report.kp.rulingPlanets.moonStarLord)} / ${pName(report.kp.rulingPlanets.moonSubLord)}`,
        ],
        [
          isHi ? 'दिन स्वामी एवं शासक ग्रह' : 'Day Lord & Ruling Planets',
          `${pName(report.kp.rulingPlanets.dayLord)} · [${report.kp.rulingPlanets.combined.map((p) => pName(p)).join(', ')}]`,
        ],
      ],
      3,
    );

    drawSectionHeading(doc, ctx, isHi ? 'केपी ग्रह: राशि, नक्षत्र, उप-स्वामी एवं उप-उप स्वामी' : 'KP Planetary Sign, Star, Sub & Sub-Sub Lords');
    drawTable(
      doc,
      ctx,
      [
        { label: isHi ? 'ग्रह' : 'Planet', width: 58 },
        { label: isHi ? 'राशि' : 'Rashi', width: 56 },
        { label: isHi ? 'केपी अंश' : 'KP Degree', width: 62 },
        { label: isHi ? 'नक्षत्र' : 'Nakshatra', width: 76 },
        { label: isHi ? 'रा.स्वा (RL)' : 'RL', width: 42 },
        { label: isHi ? 'न.स्वा (NL)' : 'NL (Star)', width: 48 },
        { label: isHi ? 'उप (SL)' : 'SL (Sub)', width: 48 },
        { label: isHi ? 'उप-उप' : 'SSL', width: 44 },
        { label: isHi ? 'भाव' : 'Bhava', width: 32, align: 'center' },
        { label: isHi ? 'कारक भाव' : 'Signifies', width: CONTENT_W - 466 },
      ],
      report.kp.planets.map((kpP) => ({
        cells: [
          `${pName(kpP.planet)}${kpP.isRetrograde ? (isHi ? ' (व)' : ' (R)') : ''}`,
          rName(kpP.signName, true),
          kpP.dmsFormatted,
          `${nName(kpP.nakshatraName)} P${kpP.pada}`,
          pName(kpP.signLord),
          pName(kpP.starLord),
          pName(kpP.subLord),
          pName(kpP.subSubLord),
          `H${kpP.houseOccupied}`,
          kpP.signifiesHouses.join(',') || '—',
        ],
      })),
      { fontSize: 7.2, rowHeight: 14.5 },
    );

    drawSectionHeading(doc, ctx, isHi ? 'केपी 12 भाव संधि एवं उप-स्वामी' : 'KP 12 Placidus House Cusps');
    drawTable(
      doc,
      ctx,
      [
        { label: isHi ? 'भाव' : 'Cusp', width: 58 },
        { label: isHi ? 'राशि' : 'Rashi', width: 72 },
        { label: isHi ? 'संधि DMS' : 'Cusp DMS', width: 72 },
        { label: isHi ? 'नक्षत्र' : 'Nakshatra', width: 92 },
        { label: isHi ? 'राशि स्वामी' : 'Sign Lord', width: 56 },
        { label: isHi ? 'नक्षत्र स्वामी' : 'Star Lord', width: 56 },
        { label: isHi ? 'उप-स्वामी' : 'Sub Lord', width: 56 },
        { label: isHi ? 'उप-उप' : 'Sub-Sub', width: CONTENT_W - 462 },
      ],
      report.kp.cusps.map((c) => ({
        cells: [
          isHi ? `भाव ${c.houseNumber}` : `Bhava ${c.houseNumber}`,
          rName(c.signName),
          c.dmsFormatted,
          `${nName(c.nakshatraName)} P${c.pada}`,
          pName(c.signLord),
          pName(c.starLord),
          pName(c.subLord),
          pName(c.subSubLord),
        ],
      })),
      { fontSize: 7.3, rowHeight: 14 },
    );

    drawSectionHeading(
      doc,
      ctx,
      isHi
        ? 'केपी 4-स्तरीय भाव कारक (A: नक्षत्र निवासी · B: निवासी · C: नक्षत्र भावेश · D: भावेश)'
        : 'KP 4-Step House Significators (A: Star of Occupants · B: Occupants · C: Star of Lord · D: Lord)',
    );
    drawTable(
      doc,
      ctx,
      [
        { label: isHi ? 'भाव' : 'House', width: 42 },
        { label: isHi ? 'स्तर A' : 'Level A', width: 95 },
        { label: isHi ? 'स्तर B' : 'Level B', width: 88 },
        { label: isHi ? 'स्तर C' : 'Level C', width: 95 },
        { label: isHi ? 'स्तर D' : 'Level D', width: 54 },
        { label: isHi ? 'सर्व कारक ग्रह' : 'All Significators', width: CONTENT_W - 374 },
      ],
      report.kp.houseSignificators.map((hs) => ({
        cells: [
          `H${hs.houseNumber}`,
          hs.levelA.map((p) => pName(p)).join(', ') || '—',
          hs.levelB.map((p) => pName(p)).join(', ') || '—',
          hs.levelC.map((p) => pName(p)).join(', ') || '—',
          hs.levelD.map((p) => pName(p)).join(', '),
          hs.allSignificators.map((p) => pName(p)).join(', '),
        ],
      })),
      { fontSize: 7.2, rowHeight: 14 },
    );

    // =========================================================================
    // PAGE 4: ASHTAKVARGA (BAV & SAV) + SHADBALA + LIVE GOCHAR TRANSIT CHART
    // =========================================================================
    doc.addPage();
    doc.y = PAGE_TOP_Y;

    drawSectionHeading(
      doc,
      ctx,
      isHi ? 'अष्टकवर्ग — भिन्न (BAV) एवं सर्वाष्टकवर्ग (SAV)' : 'Ashtakvarga — Bhinna (BAV) & Sarvashtakvarga (SAV)',
      isHi
        ? `कुल SAV: ${report.ashtakvarga.sarvashtakvargaTotal} बिंदु · सर्वाधिक बली: भाव ${report.ashtakvarga.strongestHouse} (${report.ashtakvarga.byHouse[report.ashtakvarga.strongestHouse - 1]?.savBindus}) · न्यूनतम: भाव ${report.ashtakvarga.weakestHouse} (${report.ashtakvarga.byHouse[report.ashtakvarga.weakestHouse - 1]?.savBindus})`
        : `Total SAV: ${report.ashtakvarga.sarvashtakvargaTotal} Bindus · Strongest: House ${report.ashtakvarga.strongestHouse} (${report.ashtakvarga.byHouse[report.ashtakvarga.strongestHouse - 1]?.savBindus}) · Weakest: House ${report.ashtakvarga.weakestHouse} (${report.ashtakvarga.byHouse[report.ashtakvarga.weakestHouse - 1]?.savBindus})`,
    );

    const rashiColW = 32;
    const bavCols: TableColumn[] = [
      { label: isHi ? 'ग्रह / SAV' : 'Planet / SAV', width: 92 },
      ...RASHIS.map((r) => ({
        label: isHi ? RASHI_SHORT_HI[r.name] || r.name.slice(0, 3) : RASHI_SHORT_EN[r.index],
        width: rashiColW,
        align: 'center' as const,
      })),
      { label: isHi ? 'कुल' : 'Total', width: CONTENT_W - 92 - rashiColW * 12, align: 'right' },
    ];
    const bavRows = [
      ...report.ashtakvarga.bhinnaAshtakvarga.map((row) => ({
        cells: [pName(row.planet), ...row.bindusBySign.map(String), String(row.totalBindus)],
      })),
      {
        cells: [
          isHi ? 'सर्वाष्टकवर्ग (SAV)' : 'Sarvashtakvarga',
          ...report.ashtakvarga.sarvashtakvargaBySign.map(String),
          String(report.ashtakvarga.sarvashtakvargaTotal),
        ],
        highlight: true,
      },
    ];
    drawTable(doc, ctx, bavCols, bavRows, { fontSize: 7.5, rowHeight: 15 });

    drawSectionHeading(doc, ctx, isHi ? 'षड्बल (ग्रहों का छह-स्तरीय बल)' : 'Shadbala (Six-Fold Planetary Strength)');
    drawTable(
      doc,
      ctx,
      [
        { label: isHi ? 'ग्रह' : 'Planet', width: 64 },
        { label: isHi ? 'स्थान' : 'Sthana', width: 54, align: 'right' },
        { label: isHi ? 'दिग्' : 'Dig', width: 48, align: 'right' },
        { label: isHi ? 'काल' : 'Kaala', width: 54, align: 'right' },
        { label: isHi ? 'चेष्टा' : 'Cheshta', width: 54, align: 'right' },
        { label: isHi ? 'नैसर्गिक' : 'Naisarg.', width: 54, align: 'right' },
        { label: isHi ? 'दृग्' : 'Drig', width: 48, align: 'right' },
        { label: isHi ? 'कुल रूप' : 'Total Rupas', width: 66, align: 'right' },
        { label: isHi ? 'आवश्यक बल' : 'Threshold', width: CONTENT_W - 442, align: 'right' },
      ],
      report.shadbala.map((s) => ({
        cells: [
          pName(s.planet),
          String(s.sthanaBala),
          String(s.digBala),
          String(s.kaalaBala),
          String(s.cheshtaBala),
          String(s.naisargikaBala),
          String(s.drigBala),
          s.totalRupas.toFixed(2),
          `${s.requiredRupas} (${s.meetsThreshold ? (isHi ? 'प्रबल' : 'Strong') : isHi ? 'अल्प' : 'Low'})`,
        ],
      })),
      { fontSize: 7.4, rowHeight: 14.5 },
    );

    // Live Gochar Transits Table + Vector Chart
    ensureSpace(doc, 195);
    drawSectionHeading(
      doc,
      ctx,
      isHi ? 'लाइव गोचर स्थिति एवं चक्र' : 'Live Gochar (Transit) Positions & Chart',
      `${report.transits.sadeSatiStatus} · ${report.transits.dhaiyaStatus}`,
    );
    const transitY = doc.y;
    const tChartSize = 156;
    const tTableW = CONTENT_W - tChartSize - 14;
    const transitPlacements: ChartPlacement[] = report.transits.planets.map((t) => ({
      planet: t.planet,
      signIndex: t.currentSignIndex,
      isRetrograde: t.isRetrograde,
    }));

    drawNorthIndianChart(
      doc,
      ctx,
      PAGE_MARGIN_X + tTableW + 14,
      transitY,
      tChartSize,
      isHi ? 'गोचर चक्र (लग्न से)' : 'Gochar Transit (From Lagna)',
      report.ascendant.signIndex,
      transitPlacements,
    );

    const tCols = [
      { label: isHi ? 'ग्रह' : 'Planet', width: 58 },
      { label: isHi ? 'राशि (अंश)' : 'Sign (Deg)', width: 84 },
      { label: isHi ? 'नक्षत्र' : 'Nakshatra', width: 72 },
      { label: isHi ? 'लग्न' : 'Lagna', width: 42 },
      { label: isHi ? 'चंद्र' : 'Moon', width: 42 },
      { label: isHi ? 'SAV' : 'SAV', width: tTableW - 298 },
    ];
    let ty = transitY;
    doc.rect(PAGE_MARGIN_X, ty, tTableW, 16).fill(COLORS.tintHeader);
    let tcx = PAGE_MARGIN_X;
    doc.fillColor(COLORS.maroon).font(ctx.fontBold).fontSize(7.2);
    for (const tc of tCols) {
      doc.text(tc.label, tcx + 3, ty + 4, { width: tc.width - 6, lineBreak: false });
      tcx += tc.width;
    }
    ty += 16;
    report.transits.planets.forEach((tp, idx) => {
      if (idx % 2 === 1) doc.rect(PAGE_MARGIN_X, ty, tTableW, 14.5).fill(COLORS.tintRow);
      const savVal = report.ashtakvarga.sarvashtakvargaBySign[tp.currentSignIndex];
      const cells = [
        `${pName(tp.planet)}${tp.isRetrograde ? (isHi ? ' (व)' : ' (R)') : ''}`,
        `${rName(tp.currentSignName, true)} ${tp.degreeInSign.toFixed(1)}°`,
        nName(tp.currentNakshatra),
        `H${tp.houseFromLagna}`,
        `H${tp.houseFromNatalMoon}`,
        `${savVal} B`,
      ];
      tcx = PAGE_MARGIN_X;
      doc.fillColor(COLORS.ink).font(ctx.fontRegular).fontSize(7.2);
      for (let c = 0; c < tCols.length; c++) {
        doc.text(cells[c], tcx + 3, ty + 3.5, { width: tCols[c].width - 6, lineBreak: false, ellipsis: true });
        tcx += tCols[c].width;
      }
      ty += 14.5;
    });
    doc.y = Math.max(ty, transitY + tChartSize + 18) + 8;

    // =========================================================================
    // PAGE 5: ALL 20 DIVISIONAL CHARTS (SHODASHVARGA D1–D60 SUMMARY TABLE)
    // =========================================================================
    doc.addPage();
    doc.y = PAGE_TOP_Y;
    drawSectionHeading(
      doc,
      ctx,
      isHi ? 'षोडशवर्ग एवं वर्ग कुंडली सारिणी (D1–D60)' : 'Shodashvarga & Divisional Charts Matrix (D1–D60)',
      isHi
        ? 'सभी 20 पराशरी वर्ग कुंडलियों में लग्न एवं ग्रहों की राशि स्थिति।'
        : 'Divisional Ascendant and sign placements across all 20 Parashari vargas.',
    );

    const pKeys: PlanetKey[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
    const pColW = 36;
    const divCols: TableColumn[] = [
      { label: isHi ? 'वर्ग कुंडली' : 'Chart (Varga)', width: 122 },
      { label: isHi ? 'लग्न' : 'Lagna', width: CONTENT_W - 122 - pColW * 9 },
      ...pKeys.map((pk) => ({
        label: isHi ? PLANET_SHORT_HI[pk] || pk.slice(0, 2) : PLANET_ABBR_EN[pk],
        width: pColW,
        align: 'center' as const,
      })),
    ];
    const divCodes = Object.keys(report.divisionalCharts) as DivisionalCode[];
    const divRows = divCodes.map((code) => {
      const div = report.divisionalCharts[code];
      return {
        cells: [
          `${div.meta.code} · ${div.meta.name}`,
          isHi ? RASHI_SHORT_HI[RASHIS[div.ascendantSignIndex]?.name] || '—' : RASHI_SHORT_EN[div.ascendantSignIndex],
          ...pKeys.map((pk) => (isHi ? RASHI_SHORT_HI[RASHIS[div.placements[pk].signIndex]?.name] || '—' : RASHI_SHORT_EN[div.placements[pk].signIndex])),
        ],
      };
    });
    drawTable(doc, ctx, divCols, divRows, { fontSize: 7.3, rowHeight: 15 });

    // =========================================================================
    // PAGE 6: VIMSHOTTARI DASHA (MD + AD), YOGINI DASHA
    // =========================================================================
    doc.addPage();
    doc.y = PAGE_TOP_Y;

    drawSectionHeading(
      doc,
      ctx,
      isHi ? 'विंशोत्तरी महादशा एवं अंतर्दशा काल' : 'Vimshottari Mahadasha & Antardasha Periods',
      isHi
        ? `सिद्धांत: ${report.dasha.conventionLabel} · जन्म नक्षत्र: ${nName(report.dasha.birthNakshatra)} · भुक्ति शेष: ${report.dasha.balanceFormatted}`
        : `Convention: ${report.dasha.conventionLabel} · Birth Nakshatra: ${report.dasha.birthNakshatra} · Balance: ${report.dasha.balanceFormatted}`,
    );

    for (const maha of report.dasha.mahadashas) {
      const antars = maha.children ?? [];
      const antarRows = Math.ceil(antars.length / 3);
      const blockH = 20 + antarRows * 12 + 8;
      ensureSpace(doc, blockH);

      const boxY = doc.y;
      doc
        .roundedRect(PAGE_MARGIN_X, boxY, CONTENT_W, blockH - 4, 4)
        .fillAndStroke(maha.isCurrent ? COLORS.tintHighlight : COLORS.creamBg, maha.isCurrent ? COLORS.saffron : COLORS.goldBorder);

      doc
        .fillColor(maha.isCurrent ? COLORS.saffron : COLORS.maroon)
        .font(ctx.fontBold)
        .fontSize(8.5)
        .text(
          `${pName(maha.planet)} ${isHi ? 'महादशा' : 'Mahadasha'}${maha.isCurrent ? (isHi ? ' [वर्तमान]' : ' [CURRENT]') : ''}`,
          PAGE_MARGIN_X + 8,
          boxY + 5,
          {
            width: 240,
            lineBreak: false,
          },
        );
      doc
        .fillColor(COLORS.muted)
        .font(ctx.fontBold)
        .fontSize(8)
        .text(`${maha.startIso} -> ${maha.endIso}`, PAGE_MARGIN_X + 260, boxY + 5.5, {
          width: CONTENT_W - 268,
          align: 'right',
          lineBreak: false,
        });

      let ay = boxY + 19;
      const cellW = (CONTENT_W - 16) / 3;
      antars.forEach((a, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const ax = PAGE_MARGIN_X + 8 + col * cellW;
        const currY = ay + row * 12;
        const p1 = isHi ? PLANET_SHORT_HI[maha.planet] || maha.planet.slice(0, 2) : maha.planet.slice(0, 2);
        const p2 = isHi ? PLANET_SHORT_HI[a.planet] || a.planet.slice(0, 2) : a.planet.slice(0, 2);
        doc
          .fillColor(a.isCurrent ? COLORS.saffron : COLORS.ink)
          .font(a.isCurrent ? ctx.fontBold : ctx.fontRegular)
          .fontSize(7.1)
          .text(`${p1}/${p2}: ${a.startIso} -> ${a.endIso}`, ax, currY, {
            width: cellW - 4,
            lineBreak: false,
          });
      });

      doc.y = boxY + blockH;
    }

    doc.y += 8;
    drawSectionHeading(
      doc,
      ctx,
      isHi ? 'योगिनी दशा काल (36-वर्षीय चक्र · 108-वर्षीय क्षितिज)' : 'Yogini Dasha Periods (36-Year Cycle · 108-Year Horizon)',
      isHi
        ? `आरंभिक योगिनी: ${report.yoginiDasha.startingYogini} · जन्म समय शेष: ${report.yoginiDasha.balanceFormatted}`
        : `Starting Yogini: ${report.yoginiDasha.startingYogini} · Balance at Birth: ${report.yoginiDasha.balanceFormatted}`,
    );

    drawTable(
      doc,
      ctx,
      [
        { label: isHi ? 'योगिनी (स्वामी · वर्ष)' : 'Yogini (Lord · Yrs)', width: 130 },
        { label: isHi ? 'प्रारंभ तिथि' : 'Start Date', width: 76 },
        { label: isHi ? 'समाप्ति तिथि' : 'End Date', width: 76 },
        { label: isHi ? 'फल एवं प्रभाव' : 'Primary Nature / Significance', width: CONTENT_W - 282 },
      ],
      report.yoginiDasha.mahadashas.map((ym) => ({
        cells: [
          `${ym.yogini} (${pName(ym.lord)} · ${ym.years}y)${ym.isCurrent ? ' *' : ''}`,
          ym.startIso,
          ym.endIso,
          ym.nature,
        ],
        highlight: ym.isCurrent,
      })),
      { fontSize: 7.4, rowHeight: 14.5 },
    );

    // =========================================================================
    // PAGE 7: SADE SATI, VARSHAPHAL & LAL KITAB
    // =========================================================================
    doc.addPage();
    doc.y = PAGE_TOP_Y;

    // Sade Sati Detailed Section
    if (report.sadeSatiReport) {
      drawSectionHeading(
        doc,
        ctx,
        isHi ? 'शनि साढ़ेसाती एवं ढैया संपूर्ण कालचक्र' : 'Shani Sade Sati & Dhaiya Lifecycle Analysis',
        isHi
          ? `जन्म चंद्र राशि: ${rName(report.sadeSatiReport.natalMoonSignName)} · वर्तमान गोचर: ${rName(report.sadeSatiReport.currentSaturnSignName)}`
          : `Natal Moon: ${report.sadeSatiReport.natalMoonSignName} · Current Saturn: ${report.sadeSatiReport.currentSaturnSignName}`,
      );

      drawKeyValueGrid(
        doc,
        ctx,
        [
          [
            isHi ? 'साढ़ेसाती वर्तमान स्थिति' : 'Sade Sati Status',
            isHi ? report.sadeSatiReport.currentStatusLabelHi : report.sadeSatiReport.currentStatusLabel,
          ],
          [
            isHi ? 'शनि ढैया स्थिति' : 'Dhaiya Status',
            isHi ? report.sadeSatiReport.currentDhaiyaLabelHi : report.sadeSatiReport.currentDhaiyaLabel,
          ],
          [
            isHi ? 'शास्त्रीय प्रभाव' : 'Summary',
            isHi ? report.sadeSatiReport.saturnBenevolenceNoteHi : report.sadeSatiReport.saturnBenevolenceNote,
          ],
        ],
        3,
      );

      const allPhases = (report.sadeSatiReport.cycles || []).flatMap((c) => c.phases || []);
      if (allPhases.length > 0) {
        drawTable(
          doc,
          ctx,
          [
            { label: isHi ? 'चरण' : 'Phase', width: 120 },
            { label: isHi ? 'प्रारंभ' : 'Start', width: 75 },
            { label: isHi ? 'समाप्ति' : 'End', width: 75 },
            { label: isHi ? 'शनि राशि' : 'Saturn Sign', width: 95 },
            { label: isHi ? 'स्थिति' : 'Status', width: CONTENT_W - 365 },
          ],
          allPhases.slice(0, 9).map((ph) => ({
            cells: [
              isHi ? ph.phaseLabelHi : ph.phaseLabel,
              ph.startDate,
              ph.endDate,
              rName(ph.saturnSignName),
              ph.status === 'Present'
                ? isHi ? 'वर्तमान सक्रिय' : 'Active Now'
                : ph.status === 'Past'
                  ? isHi ? 'व्यतीत' : 'Past'
                  : isHi ? 'भावी' : 'Upcoming',
            ],
            highlight: ph.status === 'Present',
          })),
          { fontSize: 7.2, rowHeight: 14 },
        );
      }
    }

    // Varshaphal Section
    if (report.varshaphal) {
      drawSectionHeading(
        doc,
        ctx,
        isHi ? 'वार्षिक ताजिक वर्षफल (Varshaphal)' : 'Varshaphal (Annual Tajika Chart, Muntha & Mudda Dasha)',
        isHi
          ? `वर्ष: ${report.varshaphal.targetYear} · वर्ष लग्न: ${rName(report.varshaphal.varshaLagnaSignName)} · वर्षेश: ${pName(report.varshaphal.varsheshwara)}`
          : `Year: ${report.varshaphal.targetYear} · Varsha Lagna: ${report.varshaphal.varshaLagnaSignName} · Varsheshwara: ${report.varshaphal.varsheshwara}`,
      );

      drawKeyValueGrid(
        doc,
        ctx,
        [
          [
            isHi ? 'वर्ष लग्न' : 'Varsha Lagna',
            `${rName(report.varshaphal.varshaLagnaSignName)} (${report.varshaphal.varshaLagnaDegree.toFixed(1)}°) · ${isHi ? 'स्वामी' : 'Lord'} ${pName(report.varshaphal.varshaLagnaLord)}`,
          ],
          [
            isHi ? 'मुंथा राशि व भाव' : 'Muntha Position',
            `${rName(report.varshaphal.munthaSignName)} (${isHi ? `भाव ${report.varshaphal.munthaHouse}` : `House ${report.varshaphal.munthaHouse}`}) · ${isHi ? 'मुंथेश' : 'Lord'} ${pName(report.varshaphal.munthaLord)}`,
          ],
          [
            isHi ? 'वर्षेश (वर्ष स्वामी)' : 'Varsheshwara',
            `${pName(report.varshaphal.varsheshwara)}`,
          ],
        ],
        3,
      );

      if (report.varshaphal.muddaDasha && report.varshaphal.muddaDasha.length > 0) {
        drawTable(
          doc,
          ctx,
          [
            { label: isHi ? 'मुददा ग्रह' : 'Mudda Planet', width: 90 },
            { label: isHi ? 'प्रारंभ' : 'Start', width: 80 },
            { label: isHi ? 'समाप्ति' : 'End', width: 80 },
            { label: isHi ? 'अवधि (दिन)' : 'Days', width: 65, align: 'center' },
            { label: isHi ? 'स्थिति / फल' : 'Status / Theme', width: CONTENT_W - 315 },
          ],
          report.varshaphal.muddaDasha.map((m) => ({
            cells: [
              pName(m.planet),
              m.startDate,
              m.endDate,
              String(Math.round(m.durationDays)),
              isHi ? (m.isCurrent ? `[वर्तमान] ${m.themeHi}` : m.themeHi) : (m.isCurrent ? `[Current] ${m.theme}` : m.theme),
            ],
            highlight: m.isCurrent,
          })),
          { fontSize: 7.2, rowHeight: 14 },
        );
      }
    }

    // Lal Kitab Section
    if (report.lalKitab) {
      ensureSpace(doc, 120);
      const debts = report.lalKitab.karmicDebts || [];
      const remedies = report.lalKitab.topRemedies || [];
      const detectedCount = debts.filter((d) => d.detected).length;

      drawSectionHeading(
        doc,
        ctx,
        isHi ? 'लाल किताब कुंडली एवं ऋण उपाय' : 'Lal Kitab Kundli, Debts & Remedies',
        isHi
          ? `कुंडली प्रकार: ${report.lalKitab.chartTypeHi} · ऋण स्थिति: ${detectedCount ? `${detectedCount} ऋण सक्रिय` : 'कोई गंभीर ऋण नहीं'}`
          : `Chart Type: ${report.lalKitab.chartType} · Karmic Debts: ${detectedCount ? `${detectedCount} Debts detected` : 'No severe debts'}`,
      );

      if (debts.length > 0) {
        drawTable(
          doc,
          ctx,
          [
            { label: isHi ? 'ऋण प्रकार' : 'Debt Name', width: 110 },
            { label: isHi ? 'स्थिति' : 'Status', width: 60, align: 'center' },
            { label: isHi ? 'कारण एवं शंका' : 'Indication Reason', width: 155 },
            { label: isHi ? 'लाल किताब सरल उपाय' : 'Prescribed Remedy', width: CONTENT_W - 325 },
          ],
          debts.map((d) => ({
            cells: [
              isHi ? d.nameHi || d.name : d.name,
              d.detected ? (isHi ? 'सक्रिय' : 'Active') : (isHi ? 'मुक्त' : 'Clear'),
              isHi ? d.reasonHi || d.reason : d.reason,
              isHi ? d.upayHi || d.upay : d.upay,
            ],
            highlight: d.detected,
          })),
          { fontSize: 7.2, rowHeight: 14.5 },
        );
      }

      if (remedies.length > 0) {
        drawTable(
          doc,
          ctx,
          [
            { label: isHi ? 'उपाय' : 'Remedy', width: 130 },
            { label: isHi ? 'संबद्ध ग्रह' : 'Planet', width: 75 },
            { label: isHi ? 'दैनिक निर्देश' : 'Instructions', width: CONTENT_W - 205 },
          ],
          remedies.slice(0, 5).map((r) => ({
            cells: [
              isHi ? r.titleHi || r.title : r.title,
              pName(r.planet),
              isHi ? r.remedyHi || r.remedy : r.remedy,
            ],
          })),
          { fontSize: 7.2, rowHeight: 14 },
        );
      }
    }

    // =========================================================================
    // PAGE 8: YOGAS, DOSHAS & FINAL DISCLAIMER
    // =========================================================================
    ensureSpace(doc, 100);
    drawSectionHeading(doc, ctx, isHi ? 'शास्त्रीय वैदिक योग एवं दोष विश्लेषण' : 'Classical Vedic Yogas & Doshas Evaluation');
    for (const item of [...report.yogas, ...report.doshas]) {
      const translatedName = isHi ? KUNDLI_YOGA_NAME_HI[item.name] || item.name : item.name;
      const catLabel = isHi ? (item.category === 'Yoga' ? 'शुभ योग' : 'दोष') : item.category;
      const textBody = `${item.conditionsTriggered.join(' ')} (${item.traditionNote})`;
      const estH = 38;
      ensureSpace(doc, estH);
      const iy = doc.y;
      doc
        .fillColor(item.present ? COLORS.maroon : COLORS.muted)
        .font(ctx.fontBold)
        .fontSize(8.8)
        .text(`${translatedName} [${catLabel}] — ${item.severityOrStrength}`, PAGE_MARGIN_X, iy, {
          width: CONTENT_W,
        });
      doc
        .fillColor(COLORS.ink)
        .font(ctx.fontRegular)
        .fontSize(7.8)
        .text(textBody, PAGE_MARGIN_X + 8, doc.y + 1, {
          width: CONTENT_W - 12,
        });
      doc.y += 6;
    }

    // Final Disclaimer Box
    ensureSpace(doc, 48);
    const dy = doc.y + 4;
    doc.roundedRect(PAGE_MARGIN_X, dy, CONTENT_W, 40, 4).fillAndStroke(COLORS.tintRow, COLORS.goldBorder);
    doc
      .fillColor(COLORS.muted)
      .font(ctx.fontRegular)
      .fontSize(7.2)
      .text(
        isHi
          ? `अस्वीकरण: इस ${cleanBrand} रिपोर्ट में सभी ग्रह स्थिति, वर्ग कुंडलियां, अष्टकवर्ग, केपी उप-स्वामी एवं दशाएं स्विस एफेमेरिस C लाइब्रेरी (v${report.ephemerisVersion}) द्वारा सटीक गणितीय रूप से आकलित हैं। ज्योतिषीय मार्गदर्शन सांस्कृतिक व आध्यात्मिक चिंतन हेतु है तथा यह किसी चिकित्सीय, विधिक या वित्तीय सलाह का विकल्प नहीं है।`
          : `Disclaimer: All planetary positions, divisional charts, Ashtakvarga bindus, KP sub-lords, and Dashas in this ${cleanBrand} report are computed deterministically via the Swiss Ephemeris C library (v${report.ephemerisVersion}). Astrological guidance is offered for cultural and spiritual reflection and does not replace medical, legal, or financial advice.`,
        PAGE_MARGIN_X + 10,
        dy + 6,
        { width: CONTENT_W - 20 },
      );

    // =========================================================================
    // STAMP PROJECT NAME WATERMARK + RUNNING HEADERS & FOOTERS ON ALL PAGES
    // =========================================================================
    const range = doc.bufferedPageRange();
    const totalPages = range.count;
    const wmText = cleanBrand.toUpperCase();
    const wmFontSize = wmText.length > 22 ? 30 : wmText.length > 15 ? 36 : 42;

    for (let i = range.start; i < range.start + totalPages; i++) {
      doc.switchToPage(i);
      const pw = doc.page.width;
      const ph = doc.page.height;
      const savedBottom = doc.page.margins.bottom;
      const savedTop = doc.page.margins.top;
      doc.page.margins.bottom = 0;
      doc.page.margins.top = 0;

      // Running header on pages 2+
      if (i > 0) {
        doc.save();
        doc.fillColor(COLORS.muted).font(ctx.fontBold).fontSize(7.5).text(cleanBrand, PAGE_MARGIN_X, 24, {
          width: 240,
          lineBreak: false,
        });
        doc
          .font(ctx.fontRegular)
          .text(
            `${report.input.name} · ${rName(report.ascendant.signName, true)} ${isHi ? 'लग्न' : 'Lagna'}`,
            PAGE_MARGIN_X + 240,
            24,
            {
              width: CONTENT_W - 240,
              align: 'right',
              lineBreak: false,
            },
          );
        doc
          .moveTo(PAGE_MARGIN_X, 36)
          .lineTo(PAGE_MARGIN_X + CONTENT_W, 36)
          .lineWidth(0.5)
          .strokeColor(COLORS.goldBorder)
          .stroke();
        doc.restore();
      }

      // Centered diagonal project-name watermark across every page
      doc.save();
      doc.opacity(0.065);
      doc.translate(pw / 2, ph / 2);
      doc.rotate(-35);
      doc
        .fillColor(COLORS.maroon)
        .font(ctx.fontBold)
        .fontSize(wmFontSize)
        .text(wmText, -270, -24, { width: 540, align: 'center', lineBreak: false });
      doc
        .fillColor(COLORS.saffron)
        .font(ctx.fontRegular)
        .fontSize(10)
        .text(
          isHi ? 'वैदिक एवं केपी ज्योतिष कुंडली' : 'VEDIC & KP JYOTISH DOSSIER',
          -270,
          24,
          { width: 540, align: 'center', lineBreak: false },
        );
      doc.restore();

      // Clean footer with project name and page numbering
      doc.save();
      doc
        .moveTo(PAGE_MARGIN_X, ph - 34)
        .lineTo(PAGE_MARGIN_X + CONTENT_W, ph - 34)
        .lineWidth(0.5)
        .strokeColor(COLORS.goldBorder)
        .stroke();
      doc.fillColor(COLORS.muted).font(ctx.fontRegular).fontSize(7.5).text(
        isHi
          ? `${cleanBrand} · भारत एवं विश्वव्यापी वैदिक ज्योतिष सेवा`
          : `${cleanBrand} · India & Worldwide Vedic Astrology`,
        PAGE_MARGIN_X,
        ph - 26,
        {
          width: 300,
          lineBreak: false,
        },
      );
      doc.text(
        isHi ? `पृष्ठ ${i + 1} / ${totalPages}` : `Page ${i + 1} of ${totalPages}`,
        PAGE_MARGIN_X + 300,
        ph - 26,
        {
          width: CONTENT_W - 300,
          align: 'right',
          lineBreak: false,
        },
      );
      doc.restore();

      doc.page.margins.bottom = savedBottom;
      doc.page.margins.top = savedTop;
    }

    doc.end();
  });
}
