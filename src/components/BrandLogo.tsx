import { useId } from 'react';
import { cn } from '../lib/utils';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

/**
 * Showpiece 3D animated "S" monogram crest + metallic wordmark (no trailing period).
 * Features a gently gyroscopic 3D squircle housing, outer orbital ring with a
 * glowing satellite spark, multi-layer beveled extruded "S", animated SVG energy
 * trace, glass reflection, and a full 360-degree metallic spin on hover.
 */
export function BrandLogo({ compact = false, className }: BrandLogoProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradId = `sFront-${compact ? 'c' : 'f'}-${uid}`;
  const boxSize = compact ? 'w-9 h-9' : 'w-11 h-11';
  const orbitSize = compact ? 'w-[44px] h-[44px]' : 'w-[54px] h-[54px]';
  const svgSize = compact ? 26 : 32;

  return (
    <span
      className={cn(
        'group/brand inline-flex items-center select-none',
        compact ? 'gap-2.5' : 'gap-3.5',
        className
      )}
    >
      {/* 3D Emblem Stage */}
      <span
        className={cn('relative inline-flex items-center justify-center shrink-0', boxSize)}
        style={{ perspective: '420px' }}
        aria-hidden="true"
      >
        {/* Ambient radial ember halo */}
        <span className="pointer-events-none absolute -inset-1.5 rounded-full bg-burnt-orange/[0.35] blur-md opacity-70 group-hover/brand:opacity-100 group-hover/brand:scale-110 transition-all duration-300" />

        {/* Tilted counter-orbiting glowing ring & micro satellite */}
        <span
          className={cn(
            'pointer-events-none absolute rounded-full border border-orange-glow/[0.55] brand-s-orbit',
            orbitSize
          )}
        >
          <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-soft-white shadow-[0_0_10px_#FF713B,0_0_4px_#FBFAF8]" />
        </span>

        {/* 3D Gyroscopic Squircle Crest */}
        <span
          className={cn(
            'relative inline-flex items-center justify-center rounded-xl brand-s-cube',
            boxSize
          )}
        >
          {/* Extruded rear 3D depth plate */}
          <span
            className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#9E2400] via-[#4A1103] to-deep-black border border-bright-orange/40"
            style={{ transform: 'translateZ(-5px)' }}
          />
          {/* Mid metallic plate */}
          <span
            className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#23110B] via-[#120A07] to-[#08080A] border border-burnt-orange/[0.65] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_8px_18px_-4px_rgba(244,81,38,0.5)]"
            style={{ transform: 'translateZ(-2px)' }}
          />
          {/* Front crystal-lit housing */}
          <span
            className="relative w-full h-full rounded-xl overflow-hidden bg-gradient-to-br from-[#FF713B] via-[#F45126] to-[#9E2400] p-[1.5px] shadow-[0_0_16px_-2px_rgba(244,81,38,0.65)]"
            style={{ transform: 'translateZ(2px)' }}
          >
            <span className="relative flex w-full h-full items-center justify-center rounded-[10px] bg-gradient-to-br from-[#1C120E] via-[#0B0908] to-[#060607] overflow-hidden">
              {/* Top crystal specular glaze */}
              <span className="pointer-events-none absolute inset-x-0 top-0 h-[48%] bg-gradient-to-b from-white/30 via-white/10 to-transparent" />
              {/* Inner bottom ember bounce light */}
              <span className="pointer-events-none absolute -bottom-3 inset-x-0 h-6 bg-burnt-orange/[0.55] blur-md" />

              {/* Multi-layer beveled 3D S monogram with animated energy trace */}
              <svg
                width={svgSize}
                height={svgSize}
                viewBox="0 0 32 32"
                fill="none"
                className="relative z-10 overflow-visible"
              >
                <defs>
                  <linearGradient id={gradId} x1="6" y1="6" x2="26" y2="26" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FBFAF8" />
                    <stop offset="48%" stopColor="#FFD7C4" />
                    <stop offset="100%" stopColor="#FF713B" />
                  </linearGradient>
                </defs>
                {/* 3D deep cast shadow layer */}
                <path
                  d="M21.2 10.6C21.2 9.1 20 8 18.4 8H12.6C10.6 8 9 9.55 9 11.45C9 13.35 10.6 14.95 12.6 14.95H19.4C21.4 14.95 23 16.55 23 18.5C23 20.45 21.4 22 19.4 22H10.8"
                  stroke="#7A1800"
                  strokeWidth="4.6"
                  strokeLinecap="round"
                  transform="translate(1.2, 1.8)"
                />
                {/* Beveled mid-extrusion metallic orange layer */}
                <path
                  d="M21.2 10.6C21.2 9.1 20 8 18.4 8H12.6C10.6 8 9 9.55 9 11.45C9 13.35 10.6 14.95 12.6 14.95H19.4C21.4 14.95 23 16.55 23 18.5C23 20.45 21.4 22 19.4 22H10.8"
                  stroke="#F45126"
                  strokeWidth="4"
                  strokeLinecap="round"
                  transform="translate(0.5, 0.8)"
                />
                {/* Luminous front chrome-ivory S stroke */}
                <path
                  d="M21.2 10.6C21.2 9.1 20 8 18.4 8H12.6C10.6 8 9 9.55 9 11.45C9 13.35 10.6 14.95 12.6 14.95H19.4C21.4 14.95 23 16.55 23 18.5C23 20.45 21.4 22 19.4 22H10.8"
                  stroke={`url(#${gradId})`}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                {/* Live traveling energy beam tracing the S curve */}
                <path
                  d="M21.2 10.6C21.2 9.1 20 8 18.4 8H12.6C10.6 8 9 9.55 9 11.45C9 13.35 10.6 14.95 12.6 14.95H19.4C21.4 14.95 23 16.55 23 18.5C23 20.45 21.4 22 19.4 22H10.8"
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  className="brand-s-trace"
                />
              </svg>
            </span>
          </span>
        </span>
      </span>

      {/* Shimmering wordmark with ZERO trailing full stop */}
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-headline tracking-[0.09em] brand-wordmark-shimmer drop-shadow-[0_2px_10px_rgba(244,81,38,0.28)]',
            compact ? 'text-[24px]' : 'text-[28px]'
          )}
        >
          {compact ? 'SATYA' : 'SATYABRATA'}
        </span>
        {!compact && (
          <span className="font-mono text-[8px] uppercase tracking-[0.26em] text-orange-glow/80 -mt-0.5">
            Portfolio • ECS
          </span>
        )}
      </span>
    </span>
  );
}
