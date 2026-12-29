import { useEffect, useState } from 'react';
import { cn } from '../lib/utils';

/**
 * Custom aerospace SVG rocket styled strictly in the SATYABRATA. palette:
 * Soft White fuselage (#FBFAF8), Burnt Orange nose/fins (#F45126),
 * Deep Black porthole (#080808), and Bright Orange / Glow plasma exhaust.
 */
export function RocketSvg({
  className,
  flameActive = true,
  orientation = 'up',
}: {
  className?: string;
  flameActive?: boolean;
  orientation?: 'up' | 'diagonal' | 'down';
}) {
  const rotClass =
    orientation === 'diagonal'
      ? 'rotate-45'
      : orientation === 'down'
        ? 'rotate-180'
        : '';

  return (
    <svg
      viewBox="0 0 64 112"
      fill="none"
      aria-hidden="true"
      className={cn(rotClass, className)}
    >
      {/* Dynamic Exhaust Plasma Flame */}
      {flameActive && (
        <g className="rocket-flame-group" style={{ transformOrigin: '32px 76px' }}>
          <path
            d="M23 76C22 90 27 104 32 110C37 104 42 90 41 76H23Z"
            fill="#F45126"
            opacity="0.92"
          />
          <path
            d="M26 76C26 86 29 96 32 101C35 96 38 86 38 76H26Z"
            fill="#FF9B72"
          />
          <path
            d="M29 76C29 82 30.5 89 32 92C33.5 89 35 82 35 76H29Z"
            fill="#FBFAF8"
          />
        </g>
      )}

      {/* Left & Right Booster Fins */}
      <path d="M21 56L8 74L21 71V56Z" fill="#F45126" stroke="#080808" strokeWidth="1.6" />
      <path d="M43 56L56 74L43 71V56Z" fill="#F45126" stroke="#080808" strokeWidth="1.6" />
      {/* Center Fin */}
      <path d="M32 58L28 73H36L32 58Z" fill="#B32A00" />

      {/* Main Fuselage */}
      <path
        d="M32 6C22 18 19 36 19 56V73H45V56C45 36 42 18 32 6Z"
        fill="#FBFAF8"
        stroke="#080808"
        strokeWidth="1.8"
      />
      {/* Nose Cone */}
      <path
        d="M32 6C26 14 23 22 21.5 29H42.5C41 22 38 14 32 6Z"
        fill="#F45126"
      />
      {/* Accent Stripe */}
      <rect x="20" y="64" width="24" height="4.5" fill="#F45126" />
      {/* Nozzle */}
      <path d="M25 73H39L41 78H23L25 73Z" fill="#302823" stroke="#080808" strokeWidth="1.4" />
      {/* Porthole Window */}
      <circle cx="32" cy="42" r="7.5" fill="#080808" stroke="#F45126" strokeWidth="2.2" />
      <circle cx="29.5" cy="39.5" r="2.2" fill="#FF9B72" opacity="0.85" />
    </svg>
  );
}

/**
 * Right-edge interactive scroll-linked rocket altitude rail.
 * Tracks vertical scroll progress as altitude (0 → 400 KM) and lets visitors
 * click the rocket to blast smoothly back to the top.
 */
export function RocketFlightHud() {
  const [progress, setProgress] = useState(0);
  const [boosting, setBoosting] = useState(false);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const altitudeKm = Math.round(progress * 400);

  function launchToTop() {
    setBoosting(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => setBoosting(false), 950);
  }

  return (
    <aside
      aria-label="Orbital scroll progress"
      className="hidden xl:flex fixed right-3 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-2 pointer-events-none select-none"
    >
      <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-orange-glow/90 bg-dark-surface/85 border border-dark-border rounded px-1.5 py-0.5 tabular-nums">
        {String(altitudeKm).padStart(3, '0')}KM
      </span>

      <div className="relative w-8 h-48 flex items-center justify-center">
        {/* Track Line */}
        <div className="absolute top-0 bottom-0 w-[2px] rounded-full bg-dark-border/90 overflow-hidden">
          <div
            className="w-full h-full bg-gradient-to-t from-burnt-orange via-bright-orange to-soft-white origin-bottom transition-transform duration-100"
            style={{ transform: `scaleY(${Math.max(0.04, progress)})` }}
          />
        </div>

        {/* Moving Rocket */}
        <button
          type="button"
          onClick={launchToTop}
          title="Launch back to top"
          aria-label="Launch rocket back to top"
          style={{
            bottom: `calc(${(progress * 82).toFixed(1)}% - 8px)`,
          }}
          className={cn(
            'pointer-events-auto absolute transition-[bottom,transform] duration-150 ease-out hover:scale-125 focus-visible:outline-orange-glow',
            boosting && 'scale-125 drop-shadow-[0_0_16px_rgba(244,81,38,0.95)]'
          )}
        >
          <RocketSvg className="w-6 h-10 drop-shadow-[0_0_10px_rgba(244,81,38,0.55)]" />
        </button>
      </div>

      <span className="font-mono text-[8px] uppercase tracking-widest text-muted-grey">
        TOP
      </span>
    </aside>
  );
}

/**
 * Subtle rising launch-pad embers for cinematic dark sections.
 */
const EMBERS = [
  { left: '6%', delay: '0s', dur: '9s', size: 3 },
  { left: '16%', delay: '-3s', dur: '11s', size: 2 },
  { left: '28%', delay: '-6s', dur: '10s', size: 4 },
  { left: '42%', delay: '-1.5s', dur: '13s', size: 2.5 },
  { left: '57%', delay: '-5s', dur: '9.5s', size: 3 },
  { left: '69%', delay: '-7.5s', dur: '12s', size: 2 },
  { left: '81%', delay: '-2s', dur: '10.5s', size: 3.5 },
  { left: '92%', delay: '-4.2s', dur: '11.5s', size: 2.5 },
];

export function RisingEmbers({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden z-0',
        className
      )}
    >
      {EMBERS.map((e, i) => (
        <span
          key={i}
          style={{
            left: e.left,
            width: `${e.size}px`,
            height: `${e.size}px`,
            animationDelay: e.delay,
            animationDuration: e.dur,
          }}
          className="absolute -bottom-3 rounded-full bg-orange-glow/80 shadow-[0_0_8px_rgba(244,81,38,0.9)] animate-ember-rise"
        />
      ))}
    </div>
  );
}
