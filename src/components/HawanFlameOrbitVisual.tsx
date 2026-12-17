import React, { useMemo, useState } from 'react';
import { RASHIS } from '../astrology/constants';

export type HawanVisualVariant = 'vedic' | 'baglamukhi';

interface HawanFlameOrbitVisualProps {
  variant: HawanVisualVariant;
}

interface SacredOrbitPlanet {
  planet: string;
  sanskrit: string;
  abbr: string;
  radiusPct: number;
  sizePx: number;
  durationSec: number;
  startAngleDeg: number;
  reverse?: boolean;
  coreGradient: string;
  glowColor: string;
  hawanRoleVedic: string;
  hawanRoleBaglamukhi: string;
}

const SACRED_PLANETS: SacredOrbitPlanet[] = [
  {
    planet: 'Sun',
    sanskrit: 'Surya',
    abbr: 'Su',
    radiusPct: 24.5,
    sizePx: 16,
    durationSec: 22,
    startAngleDeg: 315,
    coreGradient: 'radial-gradient(circle at 32% 30%, #FEF3C7, #F59E0B 55%, #B45309 100%)',
    glowColor: 'rgba(245, 158, 11, 0.7)',
    hawanRoleVedic: 'Ark Samidha & Gayatri Ahuti for vitality and leadership clarity.',
    hawanRoleBaglamukhi: 'Strengthens righteous authority, confidence, and clarity in disputes.',
  },
  {
    planet: 'Moon',
    sanskrit: 'Chandra',
    abbr: 'Mo',
    radiusPct: 29.5,
    sizePx: 14,
    durationSec: 27,
    startAngleDeg: 140,
    coreGradient: 'radial-gradient(circle at 32% 30%, #FFFFFF, #E5E7EB 55%, #9CA3AF 100%)',
    glowColor: 'rgba(255, 255, 255, 0.65)',
    hawanRoleVedic: 'Palash Samidha offering for emotional composure and mental peace.',
    hawanRoleBaglamukhi: 'Calms turbulent fear and stabilizes mind during major life challenges.',
  },
  {
    planet: 'Mars',
    sanskrit: 'Mangala',
    abbr: 'Ma',
    radiusPct: 34.5,
    sizePx: 16,
    durationSec: 34,
    startAngleDeg: 65,
    coreGradient: 'radial-gradient(circle at 32% 30%, #FCA5A5, #DC2626 55%, #7F1D1D 100%)',
    glowColor: 'rgba(239, 68, 68, 0.65)',
    hawanRoleVedic: 'Khadira Samidha & Mangal Shanti Ahuti for courage and home harmony.',
    hawanRoleBaglamukhi: 'Primary Mars-aligned protection against conflict, hostility, and legal stress.',
  },
  {
    planet: 'Jupiter',
    sanskrit: 'Brihaspati',
    abbr: 'Ju',
    radiusPct: 40,
    sizePx: 20,
    durationSec: 46,
    startAngleDeg: 225,
    coreGradient: 'radial-gradient(circle at 32% 30%, #FEF08A, #EAB308 55%, #854D0E 100%)',
    glowColor: 'rgba(250, 204, 21, 0.7)',
    hawanRoleVedic: 'Ashvattha (Peepal) Samidha for wisdom, dharma, and auspicious growth.',
    hawanRoleBaglamukhi: 'Pitambara yellow turmeric & cow ghee Ahuti invokes Guru wisdom and grace.',
  },
  {
    planet: 'Saturn',
    sanskrit: 'Shani',
    abbr: 'Sa',
    radiusPct: 45,
    sizePx: 18,
    durationSec: 60,
    startAngleDeg: 12,
    coreGradient: 'radial-gradient(circle at 32% 30%, #CBD5E1, #64748B 55%, #1E293B 100%)',
    glowColor: 'rgba(148, 163, 184, 0.55)',
    hawanRoleVedic: 'Shami Samidha & black sesame Ahuti for karmic steadiness.',
    hawanRoleBaglamukhi: 'Pacifies prolonged delays, Sade Sati obstacles, and hidden opposition.',
  },
  {
    planet: 'Rahu',
    sanskrit: 'Rahu (Node)',
    abbr: 'Ra',
    radiusPct: 48.5,
    sizePx: 14,
    durationSec: 52,
    startAngleDeg: 108,
    reverse: true,
    coreGradient: 'radial-gradient(circle at 35% 35%, #A78BFA, #5B21B6 65%, #1E1B4B 100%)',
    glowColor: 'rgba(139, 92, 246, 0.6)',
    hawanRoleVedic: 'Durva grass Ahuti to clear confusion and stabilize sudden shifts.',
    hawanRoleBaglamukhi: 'Neutralizes Rahu-induced illusion, false accusations, and sharp rivalries.',
  },
  {
    planet: 'Ketu',
    sanskrit: 'Ketu (Node)',
    abbr: 'Ke',
    radiusPct: 48.5,
    sizePx: 14,
    durationSec: 52,
    startAngleDeg: 288,
    reverse: true,
    coreGradient: 'radial-gradient(circle at 35% 35%, #FDBA74, #9A3412 65%, #431407 100%)',
    glowColor: 'rgba(234, 88, 12, 0.6)',
    hawanRoleVedic: 'Kusha grass Ahuti for spiritual discernment and protection.',
    hawanRoleBaglamukhi: 'Anchors intuitive clarity and protection under Pitambara Devi Sadhana.',
  },
];

const EMBERS = [
  { x: 186, y: 184, r: 2.2, dur: '2.8s', delay: '0s', drift: '-7px' },
  { x: 198, y: 180, r: 1.8, dur: '3.4s', delay: '0.4s', drift: '8px' },
  { x: 205, y: 185, r: 2.4, dur: '2.6s', delay: '0.9s', drift: '-5px' },
  { x: 214, y: 182, r: 1.6, dur: '3.1s', delay: '1.3s', drift: '6px' },
  { x: 192, y: 176, r: 1.5, dur: '3.6s', delay: '1.8s', drift: '9px' },
  { x: 209, y: 178, r: 2.0, dur: '2.9s', delay: '2.1s', drift: '-8px' },
  { x: 200, y: 172, r: 1.7, dur: '3.3s', delay: '0.6s', drift: '4px' },
  { x: 183, y: 181, r: 1.4, dur: '3.7s', delay: '1.5s', drift: '-6px' },
];

export const HawanFlameOrbitVisual: React.FC<HawanFlameOrbitVisualProps> = ({ variant }) => {
  const [selectedPlanet, setSelectedPlanet] = useState<string>(variant === 'baglamukhi' ? 'Jupiter' : 'Sun');
  const [isHovered, setIsHovered] = useState(false);

  const isBaglamukhi = variant === 'baglamukhi';
  const activePlanet = useMemo(
    () => SACRED_PLANETS.find((p) => p.planet === selectedPlanet) ?? SACRED_PLANETS[0],
    [selectedPlanet],
  );

  const stars = useMemo(
    () => [
      [14, 17], [86, 15], [20, 84], [81, 82], [9, 50], [91, 49],
      [33, 10], [67, 10], [35, 90], [66, 90],
    ],
    [],
  );

  return (
    <div className="w-full max-w-[340px] sm:max-w-[440px] lg:max-w-[490px] mx-auto select-none">
      <div
        className={`relative aspect-square w-full ${isHovered ? 'orbit-paused' : ''}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Warm Agni + Cosmic Aura */}
        <div
          className="absolute inset-3 rounded-full pointer-events-none"
          style={{
            background: isBaglamukhi
              ? 'radial-gradient(circle at center, rgba(250,204,21,0.34) 0%, rgba(245,158,11,0.16) 36%, rgba(100,30,22,0) 74%)'
              : 'radial-gradient(circle at center, rgba(255,153,51,0.32) 0%, rgba(211,84,0,0.14) 36%, rgba(41,35,31,0) 74%)',
          }}
        />

        {/* Revolving Outer 12-Rashi + 27-Nakshatra Mandala Ring */}
        <svg
          viewBox="0 0 400 400"
          className="absolute inset-0 w-full h-full pointer-events-none orbit-ring"
          style={{ ['--orbit-duration' as string]: '125s', ['--orbit-start' as string]: '0deg' }}
          aria-hidden="true"
        >
          {stars.map(([sx, sy], idx) => (
            <circle
              key={idx}
              cx={sx * 4}
              cy={sy * 4}
              r={idx % 2 === 0 ? 1.4 : 0.9}
              fill={isBaglamukhi ? '#FEF08A' : '#FFE4B5'}
              opacity={0.65}
            />
          ))}

          <circle
            cx="200"
            cy="200"
            r="195"
            fill="none"
            stroke={isBaglamukhi ? '#FACC15' : '#D4AF37'}
            strokeWidth="1"
            strokeOpacity="0.5"
          />
          <circle
            cx="200"
            cy="200"
            r="176"
            fill="none"
            stroke={isBaglamukhi ? '#F59E0B' : '#FF9933'}
            strokeWidth="0.8"
            strokeOpacity="0.4"
            strokeDasharray="3 5"
          />

          {RASHIS.map((r, idx) => {
            const angleDeg = idx * 30;
            const rad = (angleDeg * Math.PI) / 180;
            const x1 = 200 + 176 * Math.cos(rad);
            const y1 = 200 + 176 * Math.sin(rad);
            const x2 = 200 + 195 * Math.cos(rad);
            const y2 = 200 + 195 * Math.sin(rad);
            const midRad = ((angleDeg + 15) * Math.PI) / 180;
            const tx = 200 + 186 * Math.cos(midRad);
            const ty = 200 + 186 * Math.sin(midRad);

            return (
              <g key={r.index}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isBaglamukhi ? '#FACC15' : '#D4AF37'}
                  strokeWidth="0.8"
                  strokeOpacity="0.45"
                />
                <text
                  x={tx}
                  y={ty + 3}
                  textAnchor="middle"
                  fill={isBaglamukhi ? '#FEF08A' : '#FFD699'}
                  fontSize="8.2"
                  fontWeight="600"
                  opacity="0.85"
                  transform={`rotate(${angleDeg + 105}, ${tx}, ${ty})`}
                >
                  {r.name.slice(0, 3).toUpperCase()}
                </text>
              </g>
            );
          })}

          {Array.from({ length: 27 }, (_, i) => {
            const rad = (((i * 360) / 27) * Math.PI) / 180;
            const x1 = 200 + 169 * Math.cos(rad);
            const y1 = 200 + 169 * Math.sin(rad);
            const x2 = 200 + 174 * Math.cos(rad);
            const y2 = 200 + 174 * Math.sin(rad);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isBaglamukhi ? '#FDE047' : '#FF9933'}
                strokeWidth="0.8"
                strokeOpacity="0.45"
              />
            );
          })}
        </svg>

        {/* Counter-Rotating Sacred Yantra Ring (12-Petal Lotus / Pitambara Shatkon) */}
        <svg
          viewBox="0 0 400 400"
          className="absolute inset-0 w-full h-full pointer-events-none orbit-ring-reverse"
          style={{ ['--orbit-duration' as string]: '78s', ['--orbit-start' as string]: '0deg' }}
          aria-hidden="true"
        >
          <circle
            cx="200"
            cy="200"
            r="74"
            fill="none"
            stroke={isBaglamukhi ? '#FACC15' : '#FF9933'}
            strokeWidth="0.9"
            strokeOpacity="0.42"
            strokeDasharray="4 4"
          />
          {Array.from({ length: isBaglamukhi ? 8 : 12 }, (_, i) => {
            const deg = (i * 360) / (isBaglamukhi ? 8 : 12);
            const rad = (deg * Math.PI) / 180;
            const x1 = 200 + 58 * Math.cos(rad);
            const y1 = 200 + 58 * Math.sin(rad);
            const x2 = 200 + 70 * Math.cos(rad);
            const y2 = 200 + 70 * Math.sin(rad);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isBaglamukhi ? '#FDE047' : '#D4AF37'}
                strokeWidth="1"
                strokeOpacity="0.5"
              />
            );
          })}

          {isBaglamukhi ? (
            <>
              <polygon
                points="200,132 259,234 141,234"
                fill="none"
                stroke="#FACC15"
                strokeWidth="1.1"
                strokeOpacity="0.48"
              />
              <polygon
                points="200,268 259,166 141,166"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="1.1"
                strokeOpacity="0.48"
              />
            </>
          ) : (
            <>
              <rect
                x="148"
                y="148"
                width="104"
                height="104"
                fill="none"
                stroke="#D4AF37"
                strokeWidth="0.9"
                strokeOpacity="0.38"
              />
              <rect
                x="148"
                y="148"
                width="104"
                height="104"
                fill="none"
                stroke="#FF9933"
                strokeWidth="0.9"
                strokeOpacity="0.38"
                transform="rotate(45 200 200)"
              />
            </>
          )}
        </svg>

        {/* Orbiting Navagraha Planets */}
        {SACRED_PLANETS.map((body) => {
          const isSelected = selectedPlanet === body.planet;
          const isNode = body.planet === 'Rahu' || body.planet === 'Ketu';
          const diameterPct = body.radiusPct * 2 * 0.88;
          const ringClass = body.reverse ? 'orbit-ring-reverse' : 'orbit-ring';
          const labelClass = body.reverse ? 'orbit-label-reverse' : 'orbit-label';

          return (
            <div
              key={body.planet}
              className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none ${ringClass}`}
              style={{
                width: `${diameterPct}%`,
                height: `${diameterPct}%`,
                border: isNode
                  ? `1px dashed ${isSelected ? 'rgba(250,204,21,0.8)' : 'rgba(212,175,55,0.28)'}`
                  : `1px solid ${isSelected ? 'rgba(255,153,51,0.85)' : 'rgba(212,175,55,0.24)'}`,
                boxShadow: isSelected ? '0 0 18px rgba(255,153,51,0.28)' : 'none',
                ['--orbit-duration' as string]: `${body.durationSec}s`,
                ['--orbit-start' as string]: `${body.startAngleDeg}deg`,
              }}
            >
              <button
                type="button"
                onClick={() => setSelectedPlanet(body.planet)}
                onMouseEnter={() => setSelectedPlanet(body.planet)}
                aria-label={`${body.sanskrit} (${body.planet})`}
                className={`pointer-events-auto absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full focus:outline-none transition-transform duration-200 hover:scale-125 ${labelClass}`}
                style={{
                  width: `${body.sizePx + 10}px`,
                  height: `${body.sizePx + 10}px`,
                  ['--orbit-duration' as string]: `${body.durationSec}s`,
                  ['--orbit-start' as string]: `${body.startAngleDeg}deg`,
                }}
              >
                <span
                  className="rounded-full flex items-center justify-center text-[8px] font-bold tracking-tight text-[#1E140E] border border-white/50"
                  style={{
                    width: `${body.sizePx}px`,
                    height: `${body.sizePx}px`,
                    background: body.coreGradient,
                    boxShadow: `0 0 ${isSelected ? 16 : 10}px ${body.glowColor}`,
                  }}
                >
                  {body.abbr}
                </span>
              </button>
            </div>
          );
        })}

        {/* Central Animated Sacred Havan Kund & Rising Agni Fire Flames */}
        <svg
          viewBox="0 0 400 400"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`agniGlow-${variant}`} cx="50%" cy="46%" r="36%">
              <stop offset="0%" stopColor={isBaglamukhi ? '#FEF08A' : '#FFEDD5'} stopOpacity="0.9" />
              <stop offset="45%" stopColor={isBaglamukhi ? '#F59E0B' : '#FF9933'} stopOpacity="0.45" />
              <stop offset="100%" stopColor="#641E16" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`flameOuter-${variant}`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#DC2626" />
              <stop offset="45%" stopColor={isBaglamukhi ? '#D97706' : '#EA580C'} />
              <stop offset="100%" stopColor={isBaglamukhi ? '#FACC15' : '#FB923C'} />
            </linearGradient>
            <linearGradient id={`flameMid-${variant}`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#EA580C" />
              <stop offset="50%" stopColor={isBaglamukhi ? '#FACC15' : '#F59E0B'} />
              <stop offset="100%" stopColor="#FEF08A" />
            </linearGradient>
            <linearGradient id={`flameInner-${variant}`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="55%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </linearGradient>
            <linearGradient id={`copperKund-${variant}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E07A3F" />
              <stop offset="50%" stopColor="#B45309" />
              <stop offset="100%" stopColor="#641E16" />
            </linearGradient>
          </defs>

          {/* Soft Fire Aura */}
          <circle cx="200" cy="186" r="68" fill={`url(#agniGlow-${variant})`} className="flame-core-pulse" />

          {/* Rising Golden Embers */}
          {EMBERS.map((e, i) => (
            <circle
              key={i}
              cx={e.x}
              cy={e.y}
              r={e.r}
              fill={i % 2 === 0 ? '#FEF08A' : '#FB923C'}
              className="ember-particle"
              style={{
                ['--ember-duration' as string]: e.dur,
                ['--ember-delay' as string]: e.delay,
                ['--ember-drift' as string]: e.drift,
              }}
            />
          ))}

          {/* Multi-layered Animated Agni Flames */}
          {/* Outer Flame Tongue */}
          <path
            d="M200 116 C214 139, 232 155, 229 182 C227 199, 215 208, 200 208 C185 208, 173 199, 171 182 C168 155, 186 139, 200 116 Z"
            fill={`url(#flameOuter-${variant})`}
            opacity="0.92"
            className="flame-flicker-a"
          />

          {/* Side Secondary Flame Left */}
          <path
            d="M182 146 C191 162, 198 175, 194 196 C192 204, 182 207, 176 200 C168 190, 172 164, 182 146 Z"
            fill={`url(#flameMid-${variant})`}
            opacity="0.86"
            className="flame-flicker-b"
          />

          {/* Side Secondary Flame Right */}
          <path
            d="M218 144 C228 164, 231 188, 223 200 C217 207, 207 204, 205 196 C202 175, 209 162, 218 144 Z"
            fill={`url(#flameMid-${variant})`}
            opacity="0.86"
            className="flame-flicker-b"
            style={{ animationDelay: '-0.65s' }}
          />

          {/* Main Inner Golden Flame */}
          <path
            d="M200 130 C210 150, 220 165, 217 188 C215 200, 208 206, 200 206 C192 206, 185 200, 183 188 C180 165, 190 150, 200 130 Z"
            fill={`url(#flameMid-${variant})`}
            className="flame-flicker-b"
          />

          {/* Luminous White-Gold Agni Core */}
          <path
            d="M200 152 C207 166, 211 178, 209 193 C207 201, 204 205, 200 205 C196 205, 193 201, 191 193 C189 178, 193 166, 200 152 Z"
            fill={`url(#flameInner-${variant})`}
            className="flame-core-pulse"
          />

          {/* Sacred Samidha Wood Logs Glowing in the Kund */}
          <rect x="176" y="198" width="48" height="6" rx="2.5" fill="#451A03" transform="rotate(-7 200 201)" />
          <rect x="178" y="199" width="44" height="5.5" rx="2.5" fill="#78350F" transform="rotate(8 200 201)" />

          {/* Stepped Copper Havan Kund Base */}
          {/* Top Rim */}
          <polygon
            points="160,202 240,202 232,216 168,216"
            fill={`url(#copperKund-${variant})`}
            stroke="#FDE68A"
            strokeWidth="0.9"
            strokeOpacity="0.7"
          />
          {/* Middle Step */}
          <polygon
            points="168,216 232,216 225,229 175,229"
            fill="#9A3412"
            stroke="#D4AF37"
            strokeWidth="0.75"
            strokeOpacity="0.6"
          />
          {/* Base Pedestal */}
          <polygon
            points="174,229 226,229 230,238 170,238"
            fill="#641E16"
            stroke="#D4AF37"
            strokeWidth="0.75"
            strokeOpacity="0.65"
          />
          {/* Subtle Sacred Swastika / Tilak Mark on Kund */}
          <circle cx="200" cy="209" r="2.2" fill={isBaglamukhi ? '#FEF08A' : '#FFD699'} />
        </svg>
      </div>

      {/* Interactive Planetary & Agni Harmony Readout */}
      <div
        className={`mt-3 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-xs border ${
          isBaglamukhi
            ? 'bg-[#3D1D0D]/90 border-[#FACC15]/40 text-[#FEF9C3]'
            : 'bg-[#362E29]/90 border-[#D4AF37]/35 text-[#FFF9EF]'
        }`}
      >
        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`inline-block w-2.5 h-2.5 rounded-full ${
              isBaglamukhi ? 'bg-[#FACC15]' : 'bg-[#FF9933]'
            }`}
          />
          <span className="font-display text-sm font-bold text-[#FFD699]">
            {activePlanet.sanskrit} ({activePlanet.planet})
          </span>
        </div>
        <div className="text-[11px] leading-snug text-[#E8DAC3]">
          {isBaglamukhi ? activePlanet.hawanRoleBaglamukhi : activePlanet.hawanRoleVedic}
        </div>
      </div>
    </div>
  );
};
