import React from 'react';
import type { PlanetKey } from '../astrology/constants';
import { useApp } from '../contexts/AppContext';
import { PLANET_SHORT_HI } from '../i18n/astrologyHindi';

export type ChartStyle = 'north' | 'south' | 'east';

const PLANET_ABBR: Record<PlanetKey, string> = {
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

const RASHI_SHORT = ['Ar', 'Ta', 'Ge', 'Ca', 'Le', 'Vi', 'Li', 'Sc', 'Sg', 'Cp', 'Aq', 'Pi'];
const RASHI_SHORT_HI = ['मेष', 'वृष', 'मिथु', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चि', 'धनु', 'मकर', 'कुंभ', 'मीन'];

export interface ChartPlacementInput {
  planet: PlanetKey;
  signIndex: number;
  isRetrograde?: boolean;
}

interface KundliChartSvgProps {
  title: string;
  styleType: ChartStyle;
  ascendantSignIndex: number;
  placements: ChartPlacementInput[];
}

export const KundliChartSvg: React.FC<KundliChartSvgProps> = ({
  title,
  styleType,
  ascendantSignIndex,
  placements,
}) => {
  const { language } = useApp();
  const isHi = language === 'hi';
  const rashiLabel = (idx: number) => (isHi ? RASHI_SHORT_HI[idx] : RASHI_SHORT[idx]);
  const formatPlanet = (p: ChartPlacementInput) =>
    `${isHi ? (PLANET_SHORT_HI[p.planet] || PLANET_ABBR[p.planet]) : PLANET_ABBR[p.planet]}${p.isRetrograde && p.planet !== 'Rahu' && p.planet !== 'Ketu' ? (isHi ? '(व)' : '*') : ''}`;

  const planetsInHouse = (house1to12: number) => {
    const targetSign = (ascendantSignIndex + house1to12 - 1) % 12;
    return placements.filter((p) => p.signIndex === targetSign).map(formatPlanet);
  };

  const planetsInSign = (signIdx: number) =>
    placements.filter((p) => p.signIndex === signIdx).map(formatPlanet);

  // North Indian Diamond Layout (Houses 1..12 fixed positions)
  if (styleType === 'north') {
    const houseCenters: Record<number, [number, number]> = {
      1: [160, 74],
      2: [80, 32],
      3: [34, 80],
      4: [76, 160],
      5: [34, 240],
      6: [80, 286],
      7: [160, 244],
      8: [240, 286],
      9: [286, 240],
      10: [244, 160],
      11: [286, 80],
      12: [240, 32],
    };

    return (
      <div className="bg-white border border-[#E5D5B8] rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-display text-lg font-semibold text-[#641E16]">{title}</h4>
          <span className="text-xs text-[#6B5E54]">{isHi ? 'उत्तर भारतीय (लग्न शीर्ष)' : 'North Indian (Lagna Top)'}</span>
        </div>
        <svg viewBox="0 0 320 320" className="w-full max-w-[340px] mx-auto block" role="img" aria-label={title}>
          <rect x="4" y="4" width="312" height="312" fill="#FFFDF9" stroke="#D35400" strokeWidth="1.6" />
          <line x1="4" y1="4" x2="316" y2="316" stroke="#D35400" strokeWidth="1.2" />
          <line x1="316" y1="4" x2="4" y2="316" stroke="#D35400" strokeWidth="1.2" />
          <polygon points="160,4 316,160 160,316 4,160" fill="none" stroke="#D35400" strokeWidth="1.2" />

          {Array.from({ length: 12 }, (_, idx) => {
            const h = idx + 1;
            const signIdx = (ascendantSignIndex + h - 1) % 12;
            const [cx, cy] = houseCenters[h];
            const pls = planetsInHouse(h);
            return (
              <g key={h}>
                <text
                  x={cx}
                  y={cy - 9}
                  textAnchor="middle"
                  className="fill-[#B7891D] text-[10px] font-mono font-semibold"
                >
                  {signIdx + 1} {rashiLabel(signIdx)}
                </text>
                <text
                  x={cx}
                  y={cy + 8}
                  textAnchor="middle"
                  className="fill-[#641E16] text-[11px] font-semibold"
                >
                  {pls.slice(0, 3).join(' ')}
                </text>
                {pls.length > 3 && (
                  <text
                    x={cx}
                    y={cy + 21}
                    textAnchor="middle"
                    className="fill-[#641E16] text-[11px] font-semibold"
                  >
                    {pls.slice(3).join(' ')}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  // South Indian Square Fixed-Rashi Grid (Pisces top-left, clockwise)
  if (styleType === 'south') {
    const southBoxes: Array<{ signIdx: number; col: number; row: number }> = [
      { signIdx: 11, col: 0, row: 0 },
      { signIdx: 0, col: 1, row: 0 },
      { signIdx: 1, col: 2, row: 0 },
      { signIdx: 2, col: 3, row: 0 },
      { signIdx: 3, col: 3, row: 1 },
      { signIdx: 4, col: 3, row: 2 },
      { signIdx: 5, col: 3, row: 3 },
      { signIdx: 6, col: 2, row: 3 },
      { signIdx: 7, col: 1, row: 3 },
      { signIdx: 8, col: 0, row: 3 },
      { signIdx: 9, col: 0, row: 2 },
      { signIdx: 10, col: 0, row: 1 },
    ];

    return (
      <div className="bg-white border border-[#E5D5B8] rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-display text-lg font-semibold text-[#641E16]">{title}</h4>
          <span className="text-xs text-[#6B5E54]">{isHi ? 'दक्षिण भारतीय (स्थिर राशि)' : 'South Indian (Fixed Rasi)'}</span>
        </div>
        <svg viewBox="0 0 320 320" className="w-full max-w-[340px] mx-auto block" role="img" aria-label={title}>
          <rect x="4" y="4" width="312" height="312" fill="#FFFDF9" stroke="#D35400" strokeWidth="1.6" />
          <rect x="82" y="82" width="156" height="156" fill="#FFF9EF" stroke="#D35400" strokeWidth="1.2" />
          <text x="160" y="155" textAnchor="middle" className="fill-[#641E16] text-[13px] font-semibold">
            {title}
          </text>
          <text x="160" y="175" textAnchor="middle" className="fill-[#6B5E54] text-[10px]">
            {isHi ? 'लग्न' : 'Lagna'}: {rashiLabel(ascendantSignIndex)}
          </text>

          {southBoxes.map(({ signIdx, col, row }) => {
            const x = 4 + col * 78;
            const y = 4 + row * 78;
            const pls = planetsInSign(signIdx);
            const isAsc = signIdx === ascendantSignIndex;
            return (
              <g key={signIdx}>
                <rect x={x} y={y} width="78" height="78" fill="none" stroke="#D35400" strokeWidth="1" />
                {isAsc && (
                  <line x1={x} y1={y + 18} x2={x + 18} y2={y} stroke="#D4AF37" strokeWidth="1.6" />
                )}
                <text x={x + 6} y={y + 14} className="fill-[#B7891D] text-[10px] font-mono font-semibold">
                  {rashiLabel(signIdx)}{isAsc ? (isHi ? ' · लग्न' : ' · Asc') : ''}
                </text>
                <text x={x + 39} y={y + 42} textAnchor="middle" className="fill-[#641E16] text-[11px] font-semibold">
                  {pls.slice(0, 3).join(' ')}
                </text>
                {pls.length > 3 && (
                  <text x={x + 39} y={y + 58} textAnchor="middle" className="fill-[#641E16] text-[11px] font-semibold">
                    {pls.slice(3).join(' ')}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  // East Indian Counter-Clockwise Fixed Rashi Grid (Aries top-center)
  const eastBoxes: Array<{ signIdx: number; col: number; row: number }> = [
    { signIdx: 0, col: 1, row: 0 },
    { signIdx: 1, col: 0, row: 0 },
    { signIdx: 2, col: 0, row: 0 }, // shared corner cell convention
    { signIdx: 3, col: 0, row: 1 },
    { signIdx: 4, col: 0, row: 2 },
    { signIdx: 5, col: 0, row: 2 },
    { signIdx: 6, col: 1, row: 2 },
    { signIdx: 7, col: 2, row: 2 },
    { signIdx: 8, col: 2, row: 2 },
    { signIdx: 9, col: 2, row: 1 },
    { signIdx: 10, col: 2, row: 0 },
    { signIdx: 11, col: 2, row: 0 },
  ];

  return (
    <div className="bg-white border border-[#E5D5B8] rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-display text-lg font-semibold text-[#641E16]">{title}</h4>
        <span className="text-xs text-[#6B5E54]">{isHi ? 'पूर्व भारतीय (बंगाली / मैथिल)' : 'East Indian (Maithil/Bengali)'}</span>
      </div>
      <svg viewBox="0 0 320 320" className="w-full max-w-[340px] mx-auto block" role="img" aria-label={title}>
        <rect x="4" y="4" width="312" height="312" fill="#FFFDF9" stroke="#D35400" strokeWidth="1.6" />
        <line x1="108" y1="4" x2="108" y2="316" stroke="#D35400" strokeWidth="1.2" />
        <line x1="212" y1="4" x2="212" y2="316" stroke="#D35400" strokeWidth="1.2" />
        <line x1="4" y1="108" x2="316" y2="108" stroke="#D35400" strokeWidth="1.2" />
        <line x1="4" y1="212" x2="316" y2="212" stroke="#D35400" strokeWidth="1.2" />
        {/* Corner diagonals */}
        <line x1="4" y1="4" x2="108" y2="108" stroke="#D35400" strokeWidth="1" />
        <line x1="316" y1="4" x2="212" y2="108" stroke="#D35400" strokeWidth="1" />
        <line x1="4" y1="316" x2="108" y2="212" stroke="#D35400" strokeWidth="1" />
        <line x1="316" y1="316" x2="212" y2="212" stroke="#D35400" strokeWidth="1" />
        <text x="160" y="160" textAnchor="middle" className="fill-[#641E16] text-[12px] font-semibold">
          {title}
        </text>
        {eastBoxes.map(({ signIdx, col, row }, i) => {
          const baseCol = col * 104 + 56;
          const baseRow = row * 104 + 56;
          const isSplitTop = [1, 2, 10, 11].includes(signIdx);
          const isSplitBot = [4, 5, 7, 8].includes(signIdx);
          let cx = baseCol;
          let cy = baseRow;
          if (isSplitTop) {
            const first = i === 1 || i === 11;
            cx = col * 104 + (first ? 74 : 34);
            cy = first ? 32 : 76;
          } else if (isSplitBot) {
            const first = i === 4 || i === 8;
            cx = col * 104 + (first ? 34 : 74);
            cy = 212 + (first ? 32 : 76);
          }
          const pls = planetsInSign(signIdx);
          const isAsc = signIdx === ascendantSignIndex;
          return (
            <g key={signIdx}>
              <text x={cx} y={cy - 6} textAnchor="middle" className="fill-[#B7891D] text-[9px] font-mono font-semibold">
                {rashiLabel(signIdx)}{isAsc ? (isHi ? '·ल' : '*') : ''}
              </text>
              <text x={cx} y={cy + 9} textAnchor="middle" className="fill-[#641E16] text-[10px] font-semibold">
                {pls.join(' ')}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
