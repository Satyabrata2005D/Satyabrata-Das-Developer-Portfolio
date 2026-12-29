import { RotateCw } from 'lucide-react';
import {
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { cn } from '../lib/utils';
import { AnimatedScore } from './Motion';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface InstitutionInfo {
  institution: string;
  affiliation: string;
  location: string;
  degree: string;
  branch: string;
  session: string;
  yearSemester: string;
  cgpa: string;
  logoUrl: string;
}

/**
 * Multi-layer preserve-3d holographic institution command card with
 * rotating conic rim, pulsing HUD corner brackets, floating emblem,
 * verified session progress bar, and animated CGPA count-up.
 */
export function InstitutionCard3D({ info }: { info: InstitutionInfo }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 50, py: 50, active: false });

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    if (prefersReducedMotion()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 6.5,
      ry: (px - 0.5) * 7.5,
      px: px * 100,
      py: py * 100,
      active: true,
    });
  }

  const rows = [
    { label: 'Degree', value: info.degree, mono: false, accent: false },
    { label: 'Branch', value: info.branch, mono: false, accent: false },
    { label: 'Session', value: info.session, mono: true, accent: false },
    { label: 'Status', value: info.yearSemester, mono: false, accent: false },
  ];

  return (
    <div
      className="relative"
      style={{ perspective: '1200px' }}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0, px: 50, py: 50, active: false })}
    >
      <article
        className="relative rounded-xl p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          transform: tilt.active
            ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-4px)`
            : 'rotateX(0deg) rotateY(0deg) translateY(0px)',
          transition: tilt.active
            ? 'transform 110ms ease-out'
            : 'transform 460ms cubic-bezier(0.2, 0, 0, 1)',
        }}
      >
        {/* Recessed backing card plane with animated conic rim glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-xl p-[1.5px] overflow-hidden shadow-[0_32px_68px_-16px_rgba(0,0,0,0.75)]"
          style={{ transform: 'translateZ(-14px)' }}
        >
          <div className={cn('absolute -inset-[55%] transition-opacity duration-300', tilt.active ? 'about-conic-ring-fast opacity-100' : 'about-conic-ring opacity-75')} />
          <div className="absolute inset-[1.5px] rounded-[11px] bg-dark-surface-container overflow-hidden">
            <div className="shimmer-surface w-full h-full">
              <div
                className="absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: tilt.active ? 1 : 0.35,
                  background: `radial-gradient(420px circle at ${tilt.px}% ${tilt.py}%, rgba(244, 81, 38, 0.2), transparent 65%)`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Pulsing HUD corner brackets */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ transform: 'translateZ(10px)' }}>
          <span className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-burnt-orange rounded-tl-xl animate-about-corner" />
          <span className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-burnt-orange rounded-tr-xl animate-about-corner" />
          <span className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-burnt-orange rounded-bl-xl animate-about-corner" />
          <span className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-burnt-orange rounded-br-xl animate-about-corner" />
        </div>

        {/* Header + Floating Elevated College Emblem */}
        <div className="relative flex items-start justify-between gap-3" style={{ transformStyle: 'preserve-3d' }}>
          <div style={{ transform: 'translateZ(22px)' }}>
            <span className="inline-flex items-center gap-1.5 font-body text-label-sm uppercase text-burnt-orange">
              <span className="w-1.5 h-1.5 rounded-full bg-burnt-orange animate-pulse" aria-hidden="true" />
              Current Institution
            </span>
            <h3 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface mt-1">
              {info.institution}
            </h3>
          </div>

          <div
            className="shrink-0"
            style={{ transform: 'translateZ(34px)' }}
          >
            <div className="bg-soft-white rounded-md p-1.5 border border-light-outline-variant animate-float-soft shadow-[0_14px_30px_-8px_rgba(244,81,38,0.35)]">
              <img
                src={info.logoUrl}
                alt="Narula Institute of Technology Emblem"
                className="h-12 w-auto object-contain"
              />
            </div>
          </div>
        </div>

        <p
          className="relative font-body text-body-md text-dark-on-surface-variant"
          style={{ transform: 'translateZ(16px)' }}
        >
          {info.affiliation}
          <br />
          {info.location}
        </p>

        {/* Tactile Info Mini-Plates */}
        <div
          className="relative border-t border-dark-border pt-gutter-md flex flex-col gap-2"
          style={{ transform: 'translateZ(18px)' }}
        >
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex justify-between items-center gap-4 px-3 py-2 rounded-md bg-deep-black/45 border border-dark-border/80 hover:border-burnt-orange/45 transition-colors"
            >
              <span className="text-dark-on-surface-variant text-body-md">
                {row.label}
              </span>
              <span
                className={cn(
                  'text-dark-on-surface text-body-md font-semibold text-right',
                  row.mono && 'tabular-nums'
                )}
              >
                {row.value}
              </span>
            </div>
          ))}

          {/* Highlighted Profile CGPA plate */}
          <div className="flex justify-between items-center gap-4 px-3 py-2 rounded-md bg-burnt-orange/10 border border-burnt-orange/45">
            <span className="text-dark-on-surface text-body-md font-semibold">
              Profile CGPA
            </span>
            <span className="text-bright-orange font-headline text-headline-md leading-none tabular-nums">
              <AnimatedScore value={7.8} decimals={1} />
              <span className="text-dark-on-surface-variant text-body-md font-body"> / 10</span>
            </span>
          </div>
        </div>

        {/* Live Degree Progress Bar (2024 -> 2028) */}
        <div
          className="relative pt-1 flex flex-col gap-1.5"
          style={{ transform: 'translateZ(20px)' }}
        >
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-dark-on-surface-variant">
            <span>2024</span>
            <span className="text-burnt-orange">Sem 6 of 8</span>
            <span>2028</span>
          </div>
          <div className="relative h-2 w-full rounded-full bg-deep-black/80 border border-dark-border overflow-hidden">
            <div className="h-full w-[62.5%] rounded-full bg-gradient-to-r from-burnt-orange via-bright-orange to-orange-glow shadow-[0_0_12px_rgba(244,81,38,0.8)]" />
          </div>
        </div>
      </article>
    </div>
  );
}

export interface TimelineBackMeta {
  statusLabel: string;
  eyebrow: string;
  highlights: readonly string[];
  metricLabel: string;
  metricValue: string;
}

interface TimelineCard3DProps {
  year: string;
  title: string;
  description: string;
  icon: ReactNode;
  backMeta: TimelineBackMeta;
  isHighlighted: boolean;
  flipped: boolean;
  onToggleFlip: () => void;
  onHoverChange?: (hovering: boolean) => void;
}

/**
 * Double-sided preserve-3d Academic Timeline Card with conic perimeter rim,
 * floating icon cube, watermark year, active wave highlight, and flip details.
 */
export function TimelineCard3D({
  year,
  title,
  description,
  icon,
  backMeta,
  isHighlighted,
  flipped,
  onToggleFlip,
  onHoverChange,
}: TimelineCard3DProps) {
  const [state, setState] = useState({ rx: 0, ry: 0, px: 50, py: 50, hovered: false });

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    if (prefersReducedMotion() || flipped) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setState({
      rx: (0.5 - py) * 11,
      ry: (px - 0.5) * 12,
      px: px * 100,
      py: py * 100,
      hovered: true,
    });
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onToggleFlip();
    }
  }

  const lit = state.hovered || isHighlighted || flipped;
  const isCurrent = backMeta.statusLabel === 'Current';

  return (
    <div
      className="h-full min-h-[218px] cursor-pointer select-none rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-glow"
      style={{ perspective: '1080px' }}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={`${year} ${title} — click to ${flipped ? 'show summary' : 'flip for verified highlights'}`}
      onMouseMove={handleMove}
      onMouseEnter={() => {
        onHoverChange?.(true);
        setState((prev) => ({ ...prev, hovered: true }));
      }}
      onMouseLeave={() => {
        onHoverChange?.(false);
        setState({ rx: 0, ry: 0, px: 50, py: 50, hovered: false });
      }}
      onClick={onToggleFlip}
      onKeyDown={handleKeyDown}
    >
      <div
        className="relative h-full w-full will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          transform: !flipped && state.hovered
            ? `rotateX(${state.rx.toFixed(2)}deg) rotateY(${state.ry.toFixed(2)}deg) translateY(-7px)`
            : !flipped && isHighlighted
              ? 'translateY(-4px)'
              : 'translateY(0px)',
          transition: !flipped && state.hovered
            ? 'transform 110ms ease-out'
            : 'transform 420ms cubic-bezier(0.2, 0, 0, 1)',
        }}
      >
        <div
          className="relative h-full w-full transition-transform duration-[640ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
        >
          {/* FRONT */}
          <article
            aria-hidden={flipped}
            className={cn(
              'about-flip-face relative h-full w-full rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-sm transition-opacity duration-300',
              flipped ? 'opacity-0 pointer-events-none' : 'opacity-100'
            )}
            style={{ transformStyle: 'preserve-3d' }}
          >
            <div
              aria-hidden="true"
              className={cn(
                'about-flip-face pointer-events-none absolute inset-0 rounded-lg p-[1.5px] overflow-hidden transition-shadow duration-300',
                lit
                  ? 'shadow-[0_24px_48px_-14px_rgba(244,81,38,0.4)]'
                  : 'shadow-[0_14px_30px_-16px_rgba(0,0,0,0.68)]'
              )}
              style={{ transform: 'translateZ(-12px)' }}
            >
              <div
                className={cn(
                  'absolute -inset-[65%] transition-opacity duration-300',
                  lit ? 'about-conic-ring-fast opacity-100' : 'bg-dark-border opacity-90'
                )}
              />
              <div className="absolute inset-[1.5px] rounded-[7px] bg-dark-surface-container overflow-hidden">
                <div
                  className="absolute inset-0 transition-opacity duration-300"
                  style={{
                    opacity: state.hovered ? 1 : isHighlighted ? 0.55 : 0,
                    background: state.hovered
                      ? `radial-gradient(260px circle at ${state.px}% ${state.py}%, rgba(244, 81, 38, 0.25), transparent 65%)`
                      : 'radial-gradient(220px circle at 80% 15%, rgba(244, 81, 38, 0.18), transparent 68%)',
                  }}
                />
                <span className="font-headline text-[94px] leading-none text-burnt-orange/[0.06] absolute -bottom-3 right-2 tabular-nums">
                  {year.slice(-2)}
                </span>
              </div>
            </div>

            <div className="relative flex items-start justify-between gap-2" style={{ transformStyle: 'preserve-3d' }}>
              <div className="flex flex-col gap-1" style={{ transform: 'translateZ(24px)' }}>
                <span
                  className={cn(
                    'font-headline text-headline-lg leading-none tabular-nums transition-colors',
                    lit ? 'text-bright-orange' : 'text-burnt-orange'
                  )}
                >
                  {year}
                </span>
                <span
                  className={cn(
                    'inline-flex w-fit items-center gap-1 px-2 py-0.5 rounded-full border font-mono text-[9px] uppercase tracking-wider',
                    isCurrent
                      ? 'bg-burnt-orange/15 border-burnt-orange/60 text-bright-orange'
                      : 'bg-deep-black/60 border-dark-border text-dark-on-surface-variant'
                  )}
                >
                  {isCurrent && (
                    <span className="w-1.5 h-1.5 rounded-full bg-bright-orange animate-pulse" aria-hidden="true" />
                  )}
                  {backMeta.statusLabel}
                </span>
              </div>

              <div className="relative" style={{ transform: 'translateZ(34px)' }}>
                {lit && (
                  <span
                    aria-hidden="true"
                    className="absolute -inset-1.5 rounded-lg border border-burnt-orange/45 animate-pulse-ring pointer-events-none"
                  />
                )}
                <div
                  className={cn(
                    'w-10 h-10 rounded-md flex items-center justify-center border transition-all duration-300',
                    lit
                      ? 'bg-burnt-orange text-on-burnt-orange border-bright-orange shadow-[0_0_20px_rgba(244,81,38,0.55)] scale-105'
                      : 'bg-dark-espresso text-burnt-orange border-dark-border'
                  )}
                >
                  {icon}
                </div>
              </div>
            </div>

            <div className="relative flex flex-col gap-gutter-xs" style={{ transform: 'translateZ(20px)' }}>
              <h4 className="font-body text-title-md text-dark-on-surface">
                {title}
              </h4>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                {description}
              </p>
            </div>

            <div className="relative flex items-center gap-2 pt-1" style={{ transform: 'translateZ(14px)' }}>
              <div aria-hidden="true" className="flex-1 h-[2px] rounded-full bg-dark-border overflow-hidden">
                <div
                  className={cn(
                    'h-full rounded-full bg-gradient-to-r from-burnt-orange via-bright-orange to-orange-glow transition-transform duration-500 origin-left',
                    lit ? 'scale-x-100' : 'scale-x-[0.22]'
                  )}
                />
              </div>
              <span
                className={cn(
                  'inline-flex items-center gap-1 font-mono text-[10px] uppercase shrink-0',
                  lit ? 'text-bright-orange' : 'text-dark-on-surface-variant/80'
                )}
              >
                Flip
                <RotateCw className="w-3 h-3" aria-hidden="true" />
              </span>
            </div>
          </article>

          {/* BACK */}
          <div
            aria-hidden={!flipped}
            className={cn(
              'about-flip-back absolute inset-0 h-full w-full rounded-lg p-[1.5px] overflow-hidden shadow-[0_26px_54px_-12px_rgba(244,81,38,0.42)]',
              flipped ? 'pointer-events-auto' : 'pointer-events-none'
            )}
          >
            <div className="about-conic-ring-fast absolute -inset-[65%]" />
            <div className="relative h-full w-full rounded-[7px] bg-dark-espresso p-gutter-lg flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-bright-orange tabular-nums">
                  {year} // {backMeta.eyebrow}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-dark-on-surface-variant">
                  Back
                  <RotateCw className="w-3 h-3" aria-hidden="true" />
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-2 px-3 py-1.5 rounded-md bg-deep-black/70 border border-burnt-orange/40">
                <span className="font-mono text-[10px] uppercase text-dark-on-surface-variant">
                  {backMeta.metricLabel}
                </span>
                <span className="font-headline text-headline-md leading-none text-bright-orange tabular-nums">
                  {backMeta.metricValue}
                </span>
              </div>

              <ul className="flex flex-col gap-1.5">
                {backMeta.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 font-body text-[12px] text-dark-on-surface leading-snug"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-burnt-orange shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
