import React from 'react';
import type { TarotCard } from '../data/tarotCatalog';

interface TarotCardVisualProps {
  card?: TarotCard;
  isReversed?: boolean;
  faceDown?: boolean;
  compact?: boolean;
}

const SUIT_ACCENT: Record<TarotCard['suit'], { stroke: string; fill: string; bg: string }> = {
  major: { stroke: '#B8860B', fill: '#641E16', bg: '#FFF7E8' },
  wands: { stroke: '#D35400', fill: '#7E2F00', bg: '#FFF5EB' },
  cups: { stroke: '#1F618D', fill: '#154360', bg: '#F2F8FC' },
  swords: { stroke: '#4A5568', fill: '#2D3748', bg: '#F7FAFC' },
  pentacles: { stroke: '#1E6B3A', fill: '#145A32', bg: '#F2FBF5' },
};

function renderSuitEmblem(suit: TarotCard['suit'], stroke: string, fill: string) {
  switch (suit) {
    case 'wands':
      return (
        <g>
          <path d="M60 32 L60 108" stroke={fill} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M60 22 C66 28 67 35 60 40 C53 35 54 28 60 22 Z" fill={stroke} />
          <path d="M52 54 C46 50 44 43 49 41 C54 45 55 50 52 54 Z" fill={stroke} />
          <path d="M68 72 C74 68 76 61 71 59 C66 63 65 68 68 72 Z" fill={stroke} />
          <circle cx="60" cy="70" r="22" fill="none" stroke={stroke} strokeWidth="1" strokeDasharray="3 3" />
        </g>
      );
    case 'cups':
      return (
        <g>
          <path
            d="M42 44 H78 C77 65 70 76 60 79 C50 76 43 65 42 44 Z"
            fill="none"
            stroke={fill}
            strokeWidth="2.5"
          />
          <path d="M60 79 V98 M46 98 H74" stroke={fill} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M60 28 C64 33 65 37 60 40 C55 37 56 33 60 28 Z" fill={stroke} />
          <circle cx="60" cy="64" r="24" fill="none" stroke={stroke} strokeWidth="1" strokeDasharray="3 3" />
        </g>
      );
    case 'swords':
      return (
        <g>
          <path d="M60 24 L65 82 H55 Z" fill="none" stroke={fill} strokeWidth="2.2" />
          <path d="M44 82 H76" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <path d="M60 82 V102" stroke={fill} strokeWidth="3" strokeLinecap="round" />
          <circle cx="60" cy="105" r="3.5" fill={stroke} />
          <circle cx="60" cy="64" r="23" fill="none" stroke={stroke} strokeWidth="1" strokeDasharray="3 3" />
        </g>
      );
    case 'pentacles':
      return (
        <g>
          <circle cx="60" cy="68" r="24" fill="none" stroke={fill} strokeWidth="2.4" />
          <polygon
            points="60,46 66,62 82,62 69,71 74,87 60,77 46,87 51,71 38,62 54,62"
            fill="none"
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      );
    default:
      return (
        <g>
          <circle cx="60" cy="68" r="25" fill="none" stroke={stroke} strokeWidth="1.8" />
          <circle cx="60" cy="68" r="15" fill="none" stroke={fill} strokeWidth="1.5" strokeDasharray="3 2" />
          <polygon
            points="60,36 65,63 92,68 65,73 60,100 55,73 28,68 55,63"
            fill="none"
            stroke={fill}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="60" cy="68" r="4" fill={stroke} />
        </g>
      );
  }
}

export const TarotCardVisual: React.FC<TarotCardVisualProps> = ({
  card,
  isReversed = false,
  faceDown = false,
  compact = false,
}) => {
  if (faceDown || !card) {
    return (
      <div
        className={`relative rounded-xl border-2 border-[#D4AF37] bg-[#641E16] shadow-md overflow-hidden select-none ${
          compact ? 'w-16 h-24' : 'w-full aspect-[2/3]'
        }`}
      >
        <svg viewBox="0 0 120 180" className="w-full h-full" aria-hidden="true">
          <rect x="7" y="7" width="106" height="166" rx="8" fill="none" stroke="#D4AF37" strokeWidth="1.2" strokeOpacity="0.8" />
          <rect x="13" y="13" width="94" height="154" rx="5" fill="none" stroke="#FF9933" strokeWidth="0.7" strokeOpacity="0.5" />
          <circle cx="60" cy="90" r="32" fill="none" stroke="#D4AF37" strokeWidth="1.2" />
          <circle cx="60" cy="90" r="20" fill="none" stroke="#FF9933" strokeWidth="1" strokeDasharray="3 2" />
          <polygon
            points="60,50 67,83 100,90 67,97 60,130 53,97 20,90 53,83"
            fill="none"
            stroke="#D4AF37"
            strokeWidth="1.2"
          />
          <circle cx="60" cy="90" r="4" fill="#FACC15" />
          <circle cx="60" cy="28" r="2.2" fill="#D4AF37" />
          <circle cx="60" cy="152" r="2.2" fill="#D4AF37" />
        </svg>
      </div>
    );
  }

  const palette = SUIT_ACCENT[card.suit];

  return (
    <div
      className="relative w-full max-w-[190px] mx-auto aspect-[2/3] rounded-xl border-2 border-[#D4AF37] shadow-md overflow-hidden flex flex-col justify-between p-2.5 select-none"
      style={{ backgroundColor: palette.bg }}
    >
      <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[#641E16] border-b border-[#E5D5B8] pb-1">
        <span>{card.roman}</span>
        <span>{isReversed ? 'REVERSED' : 'UPRIGHT'}</span>
      </div>

      <div className={`flex-1 flex items-center justify-center transition-transform ${isReversed ? 'rotate-180' : ''}`}>
        <svg viewBox="0 0 120 136" className="w-full h-full max-h-[140px]" aria-label={card.name}>
          <rect x="8" y="8" width="104" height="120" rx="6" fill="none" stroke={palette.stroke} strokeOpacity="0.3" strokeWidth="1" />
          {renderSuitEmblem(card.suit, palette.stroke, palette.fill)}
        </svg>
      </div>

      <div className="border-t border-[#E5D5B8] pt-1.5 text-center">
        <div className="font-display text-sm font-bold text-[#641E16] leading-tight">{card.name}</div>
        <div className="text-[10px] text-[#6B5E54] mt-0.5">{card.astrology}</div>
      </div>
    </div>
  );
};
