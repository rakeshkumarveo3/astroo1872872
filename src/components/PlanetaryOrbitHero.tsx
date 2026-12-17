import React, { useMemo, useState } from 'react';
import { RASHIS } from '../astrology/constants';

export interface OrbitTransitInput {
  planet: string;
  signName: string;
  signEnglish: string;
  degreeInSign: number;
  nakshatra: string;
  isRetrograde: boolean;
}

interface PlanetaryOrbitHeroProps {
  transits: OrbitTransitInput[];
  onPlanetClick?: () => void;
}

interface OrbitBodySpec {
  planet: string;
  sanskrit: string;
  abbr: string;
  radiusPct: number; // % from center (out of 50% max)
  sizePx: number;
  durationSec: number;
  startAngleDeg: number;
  reverse?: boolean;
  hasRing?: boolean;
  coreGradient: string;
  glowColor: string;
}

const ORBIT_BODIES: OrbitBodySpec[] = [
  {
    planet: 'Mercury',
    sanskrit: 'Budha',
    abbr: 'Me',
    radiusPct: 16.5,
    sizePx: 14,
    durationSec: 16,
    startAngleDeg: 28,
    coreGradient: 'radial-gradient(circle at 32% 30%, #A7F3D0, #10B981 55%, #065F46 100%)',
    glowColor: 'rgba(16, 185, 129, 0.55)',
  },
  {
    planet: 'Moon',
    sanskrit: 'Chandra',
    abbr: 'Mo',
    radiusPct: 22.5,
    sizePx: 16,
    durationSec: 21,
    startAngleDeg: 145,
    coreGradient: 'radial-gradient(circle at 32% 30%, #FFFFFF, #E5E7EB 55%, #9CA3AF 100%)',
    glowColor: 'rgba(255, 255, 255, 0.65)',
  },
  {
    planet: 'Venus',
    sanskrit: 'Shukra',
    abbr: 'Ve',
    radiusPct: 28,
    sizePx: 17,
    durationSec: 28,
    startAngleDeg: 245,
    coreGradient: 'radial-gradient(circle at 32% 30%, #FEF3C7, #F59E0B 55%, #B45309 100%)',
    glowColor: 'rgba(251, 191, 36, 0.55)',
  },
  {
    planet: 'Mars',
    sanskrit: 'Mangala',
    abbr: 'Ma',
    radiusPct: 33.5,
    sizePx: 16,
    durationSec: 36,
    startAngleDeg: 72,
    coreGradient: 'radial-gradient(circle at 32% 30%, #FCA5A5, #DC2626 55%, #7F1D1D 100%)',
    glowColor: 'rgba(239, 68, 68, 0.55)',
  },
  {
    planet: 'Jupiter',
    sanskrit: 'Brihaspati',
    abbr: 'Ju',
    radiusPct: 39,
    sizePx: 22,
    durationSec: 52,
    startAngleDeg: 310,
    coreGradient: 'radial-gradient(circle at 32% 30%, #FDE68A, #D97706 58%, #78350F 100%)',
    glowColor: 'rgba(245, 158, 11, 0.6)',
  },
  {
    planet: 'Saturn',
    sanskrit: 'Shani',
    abbr: 'Sa',
    radiusPct: 44.5,
    sizePx: 19,
    durationSec: 72,
    startAngleDeg: 198,
    hasRing: true,
    coreGradient: 'radial-gradient(circle at 32% 30%, #CBD5E1, #64748B 55%, #1E293B 100%)',
    glowColor: 'rgba(148, 163, 184, 0.5)',
  },
  {
    planet: 'Rahu',
    sanskrit: 'Rahu (Node)',
    abbr: 'Ra',
    radiusPct: 48,
    sizePx: 14,
    durationSec: 58,
    startAngleDeg: 45,
    reverse: true,
    coreGradient: 'radial-gradient(circle at 35% 35%, #A78BFA, #5B21B6 65%, #1E1B4B 100%)',
    glowColor: 'rgba(139, 92, 246, 0.55)',
  },
  {
    planet: 'Ketu',
    sanskrit: 'Ketu (Node)',
    abbr: 'Ke',
    radiusPct: 48,
    sizePx: 14,
    durationSec: 58,
    startAngleDeg: 225,
    reverse: true,
    coreGradient: 'radial-gradient(circle at 35% 35%, #FDBA74, #9A3412 65%, #431407 100%)',
    glowColor: 'rgba(234, 88, 12, 0.55)',
  },
];

export const PlanetaryOrbitHero: React.FC<PlanetaryOrbitHeroProps> = ({ transits, onPlanetClick }) => {
  const [selectedPlanet, setSelectedPlanet] = useState<string>('Jupiter');
  const [isHovered, setIsHovered] = useState(false);

  const transitByPlanet = useMemo(() => {
    const map = new Map<string, OrbitTransitInput>();
    for (const t of transits) map.set(t.planet, t);
    return map;
  }, [transits]);

  const activeSpec =
    ORBIT_BODIES.find((b) => b.planet === selectedPlanet) ??
    (selectedPlanet === 'Sun'
      ? {
          planet: 'Sun',
          sanskrit: 'Surya',
          abbr: 'Su',
          radiusPct: 0,
          sizePx: 42,
          durationSec: 0,
          startAngleDeg: 0,
          coreGradient: '',
          glowColor: '',
        }
      : ORBIT_BODIES[4]);

  const activeTransit = transitByPlanet.get(activeSpec.planet);

  // Subtle decorative star coordinates inside the cosmic backdrop
  const stars = useMemo(
    () => [
      [14, 18], [86, 14], [22, 82], [78, 84], [10, 52], [90, 48],
      [34, 12], [66, 9], [36, 89], [68, 91], [50, 7], [50, 93],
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
        {/* Cosmic Radial Halo */}
        <div
          className="absolute inset-4 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at center, rgba(255,153,51,0.20) 0%, rgba(212,175,55,0.08) 38%, rgba(41,35,31,0.0) 72%)',
          }}
        />

        {/* Rotating Outer 12-Rashi Zodiac & Nakshatra Ring (SVG) */}
        <svg
          viewBox="0 0 400 400"
          className="absolute inset-0 w-full h-full pointer-events-none orbit-ring"
          style={{ ['--orbit-duration' as string]: '130s', ['--orbit-start' as string]: '0deg' }}
          aria-hidden="true"
        >
          {/* Starfield dots */}
          {stars.map(([sx, sy], idx) => (
            <circle
              key={idx}
              cx={sx * 4}
              cy={sy * 4}
              r={idx % 2 === 0 ? 1.3 : 0.9}
              fill="#FFE4B5"
              opacity={0.55}
            />
          ))}

          {/* Outer Zodiac Rim */}
          <circle cx="200" cy="200" r="196" fill="none" stroke="#D4AF37" strokeWidth="1" strokeOpacity="0.45" />
          <circle cx="200" cy="200" r="176" fill="none" stroke="#FF9933" strokeWidth="0.7" strokeOpacity="0.35" strokeDasharray="3 5" />

          {/* 12 Rashi Sector Dividers & Symbols */}
          {RASHIS.map((r, idx) => {
            const angleDeg = idx * 30;
            const rad = (angleDeg * Math.PI) / 180;
            const x1 = 200 + 176 * Math.cos(rad);
            const y1 = 200 + 176 * Math.sin(rad);
            const x2 = 200 + 196 * Math.cos(rad);
            const y2 = 200 + 196 * Math.sin(rad);

            const midRad = ((angleDeg + 15) * Math.PI) / 180;
            const tx = 200 + 186 * Math.cos(midRad);
            const ty = 200 + 186 * Math.sin(midRad);

            return (
              <g key={r.index}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#D4AF37" strokeWidth="0.8" strokeOpacity="0.45" />
                <text
                  x={tx}
                  y={ty + 3}
                  textAnchor="middle"
                  fill="#FFD699"
                  fontSize="8.5"
                  fontWeight="600"
                  opacity="0.8"
                  transform={`rotate(${angleDeg + 105}, ${tx}, ${ty})`}
                >
                  {r.name.slice(0, 3).toUpperCase()}
                </text>
              </g>
            );
          })}

          {/* 27 Nakshatra subtle ticks on inner rim */}
          {Array.from({ length: 27 }, (_, i) => {
            const rad = (((i * 360) / 27) * Math.PI) / 180;
            const x1 = 200 + 169 * Math.cos(rad);
            const y1 = 200 + 169 * Math.sin(rad);
            const x2 = 200 + 174 * Math.cos(rad);
            const y2 = 200 + 174 * Math.sin(rad);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#FF9933" strokeWidth="0.7" strokeOpacity="0.4" />;
          })}
        </svg>

        {/* Static Sacred Geometric Mandala Backdrop */}
        <svg viewBox="0 0 400 400" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
          <circle cx="200" cy="200" r="34" fill="none" stroke="#FF9933" strokeWidth="0.8" strokeOpacity="0.4" />
          <polygon
            points="200,158 238,224 162,224"
            fill="none"
            stroke="#D4AF37"
            strokeWidth="0.7"
            strokeOpacity="0.3"
          />
          <polygon
            points="200,242 238,176 162,176"
            fill="none"
            stroke="#D4AF37"
            strokeWidth="0.7"
            strokeOpacity="0.3"
          />
        </svg>

        {/* Orbital Tracks + Revolving Planets */}
        {ORBIT_BODIES.map((body) => {
          const isSelected = selectedPlanet === body.planet;
          const isNode = body.planet === 'Rahu' || body.planet === 'Ketu';
          const diameterPct = body.radiusPct * 2 * 0.88; // keep cleanly inside zodiac ring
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
                  ? `1px dashed ${isSelected ? 'rgba(255,153,51,0.75)' : 'rgba(212,175,55,0.28)'}`
                  : `1px solid ${isSelected ? 'rgba(255,153,51,0.85)' : 'rgba(212,175,55,0.24)'}`,
                boxShadow: isSelected ? '0 0 18px rgba(255,153,51,0.25)' : 'none',
                ['--orbit-duration' as string]: `${body.durationSec}s`,
                ['--orbit-start' as string]: `${body.startAngleDeg}deg`,
              }}
            >
              {/* Planet Positioned at Top Center (12 o'clock) of its Rotating Ring */}
              <button
                type="button"
                onClick={() => {
                  setSelectedPlanet(body.planet);
                  onPlanetClick?.();
                }}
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
                {/* Saturn's tilted ring */}
                {body.hasRing && (
                  <span
                    className="absolute pointer-events-none rounded-full border border-[#FDE68A]/75"
                    style={{
                      width: `${body.sizePx + 13}px`,
                      height: `${Math.round((body.sizePx + 10) * 0.42)}px`,
                      transform: 'rotate(-22deg)',
                    }}
                  />
                )}
                {/* Glowing Planet Sphere */}
                <span
                  className="rounded-full flex items-center justify-center text-[8px] font-bold tracking-tight text-[#1E140E] border border-white/40"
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

        {/* Radiant Central Surya (Sun) Core */}
        <button
          type="button"
          onClick={() => setSelectedPlanet('Sun')}
          onMouseEnter={() => setSelectedPlanet('Sun')}
          aria-label="Surya (Sun) Center"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center focus:outline-none transition-transform hover:scale-110"
          style={{
            background: 'radial-gradient(circle at 35% 35%, #FFFBEB, #FBBF24 45%, #D35400 85%, #641E16 100%)',
            boxShadow: '0 0 28px rgba(255, 153, 51, 0.85), 0 0 56px rgba(211, 84, 0, 0.45)',
          }}
        >
          <span className="text-[11px] font-display font-bold text-[#4A140B] tracking-wide">सूर्य</span>
        </button>
      </div>

      {/* Live Ephemeris Planetary Readout Bar */}
      <div className="mt-3 bg-[#362E29]/90 border border-[#D4AF37]/35 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#FF9933]" />
          <span className="font-display text-sm font-bold text-[#FFD699]">
            {activeSpec.sanskrit} ({activeSpec.planet})
          </span>
        </div>
        {activeTransit ? (
          <div className="font-mono text-[11px] text-[#FFF9EF]">
            {activeTransit.signName} {activeTransit.degreeInSign.toFixed(1)}° · {activeTransit.nakshatra}
            {activeTransit.isRetrograde ? ' (R)' : ''}
          </div>
        ) : (
          <div className="text-[11px] text-[#E8DAC3]">
            Hover or tap any orbiting Graha · Live Lahiri Sky
          </div>
        )}
      </div>
    </div>
  );
};
