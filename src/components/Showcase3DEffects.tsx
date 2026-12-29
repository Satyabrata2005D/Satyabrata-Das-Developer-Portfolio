import { ArrowUpRight, RotateCw } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import type { FlagshipProject } from '../types/portfolio';
import { DeploymentStatusPill } from './DeploymentStatusPill';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const PROJECT_TELEMETRY: Record<string, { badge: string; label: string }> = {
  svasthnexis: { badge: '6 WORKSPACES', label: 'PROTOTYPE' },
  'sure-savings': { badge: '52 TABLES • RLS', label: 'SANDBOX' },
  orbinetra: { badge: '3D GLOBE • SSE', label: 'LIVE FEEDS' },
};

/**
 * Multi-layer preserve-3d flagship showcase card preserving each project's
 * distinct Stitch visual identity (01 ivory, 02 charcoal, 03 espresso).
 */
export function FlagshipCard3D({ project }: { project: FlagshipProject }) {
  const isIvory = project.theme === 'ivory';
  const isCharcoal = project.theme === 'charcoal';
  const imageFirst = isCharcoal;
  const telemetry = PROJECT_TELEMETRY[project.slug] || {
    badge: project.number,
    label: 'FLAGSHIP',
  };

  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 50, py: 50, active: false });

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    if (prefersReducedMotion()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 4.4,
      ry: (px - 0.5) * 5.0,
      px: px * 100,
      py: py * 100,
      active: true,
    });
  }

  function handleLeave() {
    setTilt({ rx: 0, ry: 0, px: 50, py: 50, active: false });
  }

  return (
    <div
      className="relative"
      style={{ perspective: '1400px' }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <article
        className="relative rounded-xl p-gutter-xl grid grid-cols-12 gap-gutter-xl items-center will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          transform: tilt.active
            ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-4px)`
            : 'rotateX(0deg) rotateY(0deg) translateY(0px)',
          transition: tilt.active
            ? 'transform 120ms ease-out'
            : 'transform 520ms cubic-bezier(0.2, 0, 0, 1)',
        }}
      >
        {/* Dedicated recessed backing plane with animated conic rim glow (translateZ(-18px)) */}
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 rounded-xl p-[1.5px] overflow-hidden transition-shadow duration-300',
            tilt.active
              ? isIvory
                ? 'shadow-[0_36px_80px_-14px_rgba(244,81,38,0.28)]'
                : 'shadow-[0_36px_80px_-14px_rgba(244,81,38,0.34)]'
              : 'shadow-[0_24px_56px_-18px_rgba(0,0,0,0.58)]'
          )}
          style={{ transform: 'translateZ(-18px)' }}
        >
          <div
            className={cn(
              'absolute -inset-[55%] transition-opacity duration-300',
              isIvory
                ? tilt.active
                  ? 'hero-conic-ivory-rim opacity-90'
                  : 'bg-light-outline-variant opacity-90'
                : tilt.active
                  ? 'about-conic-ring-fast opacity-100'
                  : 'about-conic-ring opacity-45'
            )}
          />
          <div
            className={cn(
              'absolute inset-[1.5px] rounded-[11px] overflow-hidden',
              isIvory && 'bg-warm-ivory',
              isCharcoal && 'bg-dark-surface-container',
              project.theme === 'espresso' && 'bg-dark-surface-container-low'
            )}
          >
            <div className="shimmer-surface w-full h-full">
              {/* Cursor-tracking ambient spotlight */}
              <div
                className="absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: tilt.active ? 1 : 0.25,
                  background: isIvory
                    ? `radial-gradient(520px circle at ${tilt.px}% ${tilt.py}%, rgba(244, 81, 38, 0.14), transparent 65%)`
                    : `radial-gradient(520px circle at ${tilt.px}% ${tilt.py}%, rgba(244, 81, 38, 0.2), transparent 65%)`,
                }}
              />
              {/* Oversized watermark numeral inside backing plane */}
              <span
                className={cn(
                  'font-headline text-[190px] leading-none absolute -bottom-10 select-none pointer-events-none',
                  imageFirst ? 'right-8' : 'left-8',
                  isIvory ? 'text-burnt-orange/[0.06]' : 'text-burnt-orange/[0.05]'
                )}
              >
                {project.number}
              </span>
            </div>
          </div>
        </div>

        {/* Animated HUD corner brackets floating above rim (translateZ(10px)) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ transform: 'translateZ(10px)' }}
        >
          <span
            className={cn(
              'absolute -top-0.5 -left-0.5 w-6 h-6 border-t-2 border-l-2 rounded-tl-xl animate-about-corner',
              isIvory ? 'border-light-primary/70' : 'border-burnt-orange/80'
            )}
          />
          <span
            className={cn(
              'absolute -top-0.5 -right-0.5 w-6 h-6 border-t-2 border-r-2 rounded-tr-xl animate-about-corner',
              isIvory ? 'border-light-primary/70' : 'border-burnt-orange/80'
            )}
          />
          <span
            className={cn(
              'absolute -bottom-0.5 -left-0.5 w-6 h-6 border-b-2 border-l-2 rounded-bl-xl animate-about-corner',
              isIvory ? 'border-light-primary/70' : 'border-burnt-orange/80'
            )}
          />
          <span
            className={cn(
              'absolute -bottom-0.5 -right-0.5 w-6 h-6 border-b-2 border-r-2 rounded-br-xl animate-about-corner',
              isIvory ? 'border-light-primary/70' : 'border-burnt-orange/80'
            )}
          />
        </div>

        {/* Text Column (elevated at translateZ(24px)) */}
        <div
          className={cn(
            'col-span-5 min-w-0 flex flex-col gap-gutter-md relative z-10',
            imageFirst && 'order-2'
          )}
          style={{ transform: 'translateZ(24px)' }}
        >
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={cn(
                  'font-headline text-display-lg leading-none inline-block w-fit animate-float-soft',
                  isIvory
                    ? 'text-light-primary drop-shadow-[0_6px_14px_rgba(179,42,0,0.2)]'
                    : 'text-burnt-orange drop-shadow-[0_6px_18px_rgba(244,81,38,0.35)]'
                )}
              >
                {project.number}
              </span>
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[10px] uppercase tracking-wider',
                  isIvory
                    ? 'bg-soft-white border-light-outline-variant text-light-primary'
                    : 'bg-deep-black/75 border-burnt-orange/45 text-orange-glow'
                )}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-burnt-orange animate-pulse" aria-hidden="true" />
                {telemetry.label}
              </span>
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[10px] uppercase tracking-wider',
                  isIvory
                    ? 'bg-amber-500/10 border-amber-700/35 text-amber-900'
                    : 'bg-amber-500/10 border-amber-400/40 text-amber-200'
                )}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" aria-hidden="true" />
                Live Link Soon
              </span>
            </div>

            <span
              className={cn(
                'font-body text-label-sm uppercase mt-2',
                isIvory
                  ? 'text-light-on-surface-variant'
                  : 'text-dark-on-surface-variant'
              )}
            >
              {project.eyebrow}
            </span>
            <h3
              className={cn(
                'font-headline text-headline-lg uppercase',
                isIvory ? 'text-light-on-surface' : 'text-dark-on-surface'
              )}
            >
              {project.titleDisplay}
            </h3>
          </div>

          <p
            className={cn(
              'font-body text-title-md uppercase',
              isIvory ? 'text-light-primary' : 'text-burnt-orange'
            )}
          >
            {project.subtitle}
          </p>

          <p
            className={cn(
              'font-body text-body-md text-pretty',
              isIvory
                ? 'text-light-on-surface-variant'
                : 'text-dark-on-surface-variant'
            )}
          >
            {project.tagline} {project.shortDescription}
          </p>

          <div className="flex flex-wrap gap-gutter-xs">
            {project.techStack.slice(0, 5).map((tech) => (
              <span
                key={tech}
                className={cn(
                  'px-gutter-sm py-gutter-xs rounded-sm font-body text-label-sm border transition-transform duration-200 hover:-translate-y-0.5',
                  isIvory
                    ? 'bg-soft-white border-light-outline-variant text-light-on-surface'
                    : 'bg-dark-surface border-dark-border text-dark-on-surface hover:border-burnt-orange/60'
                )}
              >
                {tech}
              </span>
            ))}
          </div>

          <ul
            className={cn(
              'grid grid-cols-2 gap-gutter-xs font-body text-body-md',
              isIvory
                ? 'text-light-on-surface-variant'
                : 'text-dark-on-surface-variant'
            )}
          >
            {project.highlights.map((item) => (
              <li key={item} className="flex items-start gap-1.5">
                <span
                  className={cn(
                    'w-1.5 h-1.5 rounded-full mt-2 shrink-0',
                    isIvory ? 'bg-light-primary' : 'bg-burnt-orange'
                  )}
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-2.5 pt-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-md">
              <Link
                to={project.route}
                className={cn(
                  'group relative inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full font-body text-label-lg uppercase transition-all duration-state-change hover:-translate-y-0.5 shadow-lg',
                  isIvory
                    ? 'bg-light-primary text-light-on-primary hover:bg-deep-black hover:shadow-[0_12px_28px_-8px_rgba(179,42,0,0.45)]'
                    : 'bg-burnt-orange text-on-burnt-orange hover:bg-bright-orange hover:shadow-[0_12px_28px_-8px_rgba(244,81,38,0.55)]'
                )}
              >
                <span>View Case Study</span>
                <ArrowUpRight
                  className="w-[18px] h-[18px] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                  aria-hidden="true"
                />
              </Link>
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  'inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full border font-body text-label-lg uppercase transition-all duration-state-change hover:-translate-y-0.5',
                  isIvory
                    ? 'border-light-on-surface text-light-on-surface hover:bg-light-on-surface hover:text-warm-ivory'
                    : 'border-dark-border text-dark-on-surface hover:border-burnt-orange hover:text-bright-orange'
                )}
              >
                <span>View GitHub</span>
                <ArrowUpRight className="w-[18px] h-[18px]" aria-hidden="true" />
              </a>
            </div>
            <DeploymentStatusPill
              theme={project.theme}
              githubUrl={project.githubUrl}
              projectSlug={project.slug}
            />
          </div>
        </div>

        {/* Elevated Holographic Image Column (translateZ(38px)) */}
        <div
          className={cn(
            'col-span-7 min-w-0 flex flex-col gap-gutter-xs relative z-10',
            imageFirst && 'order-1'
          )}
          style={{
            transform: `translate3d(${((tilt.px - 50) * 0.14).toFixed(1)}px, ${((tilt.py - 50) * 0.1).toFixed(1)}px, 38px)`,
            transition: tilt.active ? 'transform 120ms ease-out' : 'transform 460ms ease-out',
          }}
        >
          <div
            className={cn(
              'relative rounded-md overflow-hidden border group shadow-[0_28px_56px_-14px_rgba(0,0,0,0.62)]',
              project.slug === 'sure-savings' ? 'animate-float-delayed' : 'animate-float-soft',
              isIvory
                ? 'border-light-outline-variant bg-soft-white'
                : 'border-dark-border bg-deep-black'
            )}
          >
            <img
              src={project.image}
              alt={project.imageAlt}
              className="w-full h-[360px] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
            />

            {/* Subtle telemetry chip positioned clear of mockup typography */}
            <span
              className={cn(
                'absolute inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full backdrop-blur-md border text-soft-white font-mono text-[10px] uppercase tracking-wider shadow-lg',
                isIvory
                  ? 'bottom-3 left-3 bg-deep-black/90 border-deep-black/80'
                  : 'top-3 left-3 bg-deep-black/80 border-soft-white/20'
              )}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-burnt-orange animate-pulse" aria-hidden="true" />
              {telemetry.badge}
            </span>

            {/* Soft vertical scanline sweep & cursor glare sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-20 about-scanline opacity-40"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300 mix-blend-screen"
              style={{
                opacity: tilt.active ? 0.38 : 0,
                background: `radial-gradient(360px circle at ${tilt.px}% ${tilt.py}%, rgba(255, 200, 175, 0.55), transparent 65%)`,
              }}
            />

            {/* Subtle bottom glowing accent bar */}
            <div
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-x-0 bottom-0 h-[2px] beam-line',
                isIvory ? 'bg-light-outline-variant' : 'bg-dark-border'
              )}
            />
          </div>

          <span
            className={cn(
              'font-body text-label-sm',
              isIvory
                ? 'text-light-on-surface-variant'
                : 'text-dark-on-surface-variant'
            )}
          >
            {project.imageCaption}
          </span>
        </div>
      </article>
    </div>
  );
}

/**
 * Interactive 3D Process Step Card for "How I Turn Ideas Into Systems" (01-04).
 * Supports double-sided flip on click/Enter/Space + active wave glow + conic rim.
 */
interface ApproachCard3DProps {
  number: string;
  title: string;
  description: string;
  icon: ReactNode;
  deliverables: readonly string[];
  isActiveWave: boolean;
  flipped: boolean;
  onToggleFlip: () => void;
  onHoverChange?: (hovering: boolean) => void;
}

export function ApproachCard3D({
  number,
  title,
  description,
  icon,
  deliverables,
  isActiveWave,
  flipped,
  onToggleFlip,
  onHoverChange,
}: ApproachCard3DProps) {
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

  const lit = state.hovered || isActiveWave || flipped;

  return (
    <div
      className="h-full min-h-[224px] cursor-pointer select-none rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-glow"
      style={{ perspective: '1050px' }}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={`${number} ${title} — click to ${flipped ? 'show summary' : 'flip for deliverables'}`}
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
            : !flipped && isActiveWave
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
                    opacity: state.hovered ? 1 : isActiveWave ? 0.55 : 0,
                    background: state.hovered
                      ? `radial-gradient(260px circle at ${state.px}% ${state.py}%, rgba(244, 81, 38, 0.25), transparent 65%)`
                      : 'radial-gradient(220px circle at 80% 15%, rgba(244, 81, 38, 0.18), transparent 68%)',
                  }}
                />
                <span className="font-headline text-[96px] leading-none text-burnt-orange/[0.06] absolute -bottom-3 right-2">
                  {number}
                </span>
              </div>
            </div>

            <div className="relative flex items-start justify-between gap-2" style={{ transformStyle: 'preserve-3d' }}>
              <span
                className={cn(
                  'font-headline text-headline-lg leading-none transition-colors',
                  lit ? 'text-bright-orange' : 'text-burnt-orange'
                )}
                style={{ transform: 'translateZ(24px)' }}
              >
                {number}
              </span>
              <div className="relative" style={{ transform: 'translateZ(32px)' }}>
                {lit && (
                  <span
                    aria-hidden="true"
                    className="absolute -inset-1.5 rounded-lg border border-burnt-orange/45 animate-pulse-ring pointer-events-none"
                  />
                )}
                <div
                  className={cn(
                    'w-9 h-9 rounded-md flex items-center justify-center border transition-all duration-300',
                    lit
                      ? 'bg-burnt-orange text-on-burnt-orange border-bright-orange shadow-[0_0_20px_rgba(244,81,38,0.55)]'
                      : 'bg-dark-espresso text-burnt-orange border-dark-border'
                  )}
                >
                  {icon}
                </div>
              </div>
            </div>

            <div className="relative flex flex-col gap-gutter-xs" style={{ transform: 'translateZ(20px)' }}>
              <h3 className="font-headline text-headline-md text-dark-on-surface">
                {title}
              </h3>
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
              <span className={cn('inline-flex items-center gap-1 font-mono text-[10px] uppercase', lit ? 'text-bright-orange' : 'text-dark-on-surface-variant/80')}>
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
                <span className="font-mono text-[10px] uppercase tracking-wider text-bright-orange">
                  {number} // Outputs
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-dark-on-surface-variant">
                  Back
                  <RotateCw className="w-3 h-3" aria-hidden="true" />
                </span>
              </div>

              <h4 className="font-headline text-headline-md text-dark-on-surface">
                {title}
              </h4>

              <ul className="flex flex-col gap-1.5">
                {deliverables.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 px-2.5 py-1 rounded-sm bg-deep-black/70 border border-burnt-orange/35 font-mono text-[11px] text-orange-glow"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-burnt-orange shrink-0" aria-hidden="true" />
                    {item}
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

/**
 * Lightweight 3D floating geometric node field for More Experiments section.
 */
export function ExperimentsMiniCanvas() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const r = parent.getBoundingClientRect();
      w = Math.max(1, Math.floor(r.width));
      h = Math.max(1, Math.floor(r.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pts = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0004,
      vy: (Math.random() - 0.5) * 0.0004,
      r: 1.4 + (i % 3) * 0.8,
    }));

    let raf = 0;
    let visible = false;
    const draw = () => {
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > 1) p.vx *= -1;
        if (p.y < 0 || p.y > 1) p.vy *= -1;
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot((pts[i].x - pts[j].x) * w, (pts[i].y - pts[j].y) * h);
          if (d < 130) {
            ctx.beginPath();
            ctx.moveTo(pts[i].x * w, pts[i].y * h);
            ctx.lineTo(pts[j].x * w, pts[j].y * h);
            ctx.strokeStyle = `rgba(244, 81, 38, ${((1 - d / 130) * 0.16).toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
        ctx.beginPath();
        ctx.arc(pts[i].x * w, pts[i].y * h, pts[i].r, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 113, 59, 0.55)' : 'rgba(251, 250, 248, 0.2)';
        ctx.fill();
      }
      raf = window.requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible && !raf) raf = window.requestAnimationFrame(draw);
        if (!visible && raf) {
          window.cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0.04 }
    );
    io.observe(parent);
    window.addEventListener('resize', resize, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 z-0 opacity-90"
    />
  );
}
