import { ArrowUpRight, Award, BadgeCheck, Download, Eye, Trophy } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { cn } from '../lib/utils';
import type { CertificateRecord } from '../types/portfolio';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function CertIcon({
  iconKey,
  lit,
}: {
  iconKey: 'award' | 'verified' | 'trophy';
  lit: boolean;
}) {
  const cls = cn(
    'w-[18px] h-[18px] shrink-0 transition-colors',
    lit ? 'text-on-burnt-orange' : 'text-burnt-orange'
  );
  switch (iconKey) {
    case 'award':
      return <Award className={cls} aria-hidden="true" />;
    case 'verified':
      return <BadgeCheck className={cls} aria-hidden="true" />;
    default:
      return <Trophy className={cls} aria-hidden="true" />;
  }
}

/**
 * Multi-layer preserve-3d holographic certificate frame with:
 * - Rotating conic perimeter rim (always active on highlighted NPTEL Elite card)
 * - Floating real PDF preview window with foil glare sheen + scanline sweep
 * - Pulsing HUD corner brackets, floating icon cube, and elevated action pills
 */
export function CertificateCard3D({
  cert,
  index,
  isActiveWave,
  onOpen,
  onHoverChange,
}: {
  cert: CertificateRecord;
  index: number;
  isActiveWave: boolean;
  onOpen: () => void;
  onHoverChange?: (hovering: boolean) => void;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 50, py: 50, hovered: false });

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    if (prefersReducedMotion()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 8.5,
      ry: (px - 0.5) * 9.5,
      px: px * 100,
      py: py * 100,
      hovered: true,
    });
  }

  const lit = tilt.hovered || isActiveWave || !!cert.highlighted;

  // 91% circular SVG ring specifically for NPTEL Elite card
  const r = 16;
  const c = 2 * Math.PI * r;
  const nptelOffset = c * (1 - 0.91);

  return (
    <div
      className="h-full"
      style={{ perspective: '1150px' }}
      onMouseMove={handleMove}
      onMouseEnter={() => {
        onHoverChange?.(true);
        setTilt((prev) => ({ ...prev, hovered: true }));
      }}
      onMouseLeave={() => {
        onHoverChange?.(false);
        setTilt({ rx: 0, ry: 0, px: 50, py: 50, hovered: false });
      }}
    >
      <article
        className="relative h-full rounded-xl p-[14px] flex flex-col justify-between gap-gutter-md will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          transform: tilt.hovered
            ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-8px)`
            : isActiveWave || cert.highlighted
              ? 'translateY(-4px)'
              : 'translateY(0px)',
          transition: tilt.hovered
            ? 'transform 110ms ease-out'
            : 'transform 460ms cubic-bezier(0.2, 0, 0, 1)',
        }}
      >
        {/* Recessed backing card plane with animated conic perimeter rim */}
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 rounded-xl p-[1.5px] overflow-hidden transition-shadow duration-300',
            lit
              ? 'shadow-[0_30px_64px_-14px_rgba(244,81,38,0.42)]'
              : 'shadow-[0_18px_40px_-16px_rgba(0,0,0,0.72)]'
          )}
          style={{ transform: 'translateZ(-14px)' }}
        >
          <div
            className={cn(
              'absolute -inset-[60%] transition-opacity duration-300',
              cert.highlighted || tilt.hovered
                ? 'about-conic-ring-fast opacity-100'
                : isActiveWave
                  ? 'about-conic-ring opacity-85'
                  : 'bg-dark-border opacity-90'
            )}
          />
          <div className="absolute inset-[1.5px] rounded-[11px] bg-dark-surface-container overflow-hidden">
            <div className="shimmer-surface w-full h-full">
              <div
                className="absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: tilt.hovered ? 1 : isActiveWave || cert.highlighted ? 0.45 : 0,
                  background: tilt.hovered
                    ? `radial-gradient(340px circle at ${tilt.px}% ${tilt.py}%, rgba(244, 81, 38, 0.24), transparent 65%)`
                    : 'radial-gradient(260px circle at 50% 10%, rgba(244, 81, 38, 0.16), transparent 68%)',
                }}
              />
              <span className="font-headline text-[110px] leading-none text-burnt-orange/[0.04] absolute -bottom-4 right-3 select-none tabular-nums">
                0{index + 1}
              </span>
            </div>
          </div>
        </div>

        {/* Pulsing HUD corner brackets */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ transform: 'translateZ(8px)' }}
        >
          <span
            className={cn(
              'absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 rounded-tl-xl',
              lit ? 'border-burnt-orange animate-about-corner' : 'border-dark-border'
            )}
          />
          <span
            className={cn(
              'absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 rounded-tr-xl',
              lit ? 'border-burnt-orange animate-about-corner' : 'border-dark-border'
            )}
          />
          <span
            className={cn(
              'absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 rounded-bl-xl',
              lit ? 'border-burnt-orange animate-about-corner' : 'border-dark-border'
            )}
          />
          <span
            className={cn(
              'absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 rounded-br-xl',
              lit ? 'border-burnt-orange animate-about-corner' : 'border-dark-border'
            )}
          />
        </div>

        <div className="relative flex flex-col gap-gutter-md" style={{ transformStyle: 'preserve-3d' }}>
          {/* Elevated Certificate Preview Window (translateZ(28px)) */}
          <div style={{ transform: 'translateZ(28px)' }}>
            <button
              type="button"
              onClick={onOpen}
              className="relative w-full block rounded-md bg-soft-white border border-dark-border/80 overflow-hidden group shadow-[0_20px_38px_-12px_rgba(0,0,0,0.72)] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-glow"
              aria-label={`Open full preview of ${cert.title}`}
            >
              <img
                src={cert.thumbnailPath}
                alt={`${cert.title} certificate preview`}
                className="w-full h-44 object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.045]"
              />
              {/* Metallic holographic foil sheen gliding with mouse */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300 mix-blend-screen"
                style={{
                  opacity: tilt.hovered ? 0.52 : 0,
                  background: `radial-gradient(240px circle at ${tilt.px}% ${tilt.py}%, rgba(255, 210, 175, 0.72), transparent 65%)`,
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-14 about-scanline opacity-40"
              />
              <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-deep-black/85 text-soft-white font-mono text-[9px] uppercase tracking-wider backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <Eye className="w-3 h-3 text-bright-orange" aria-hidden="true" />
                Expand
              </span>
            </button>
          </div>

          {/* Info Section */}
          <div className="relative px-1 flex flex-col gap-gutter-xs" style={{ transformStyle: 'preserve-3d' }}>
            <div className="flex items-center justify-between gap-2" style={{ transform: 'translateZ(24px)' }}>
              {cert.badge ? (
                <div className="flex items-center gap-2">
                  {/* Live 91% SVG Ring beside NPTEL Elite badge */}
                  <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
                    <svg className="w-10 h-10 -rotate-90" viewBox="0 0 40 40" aria-hidden="true">
                      <circle
                        cx="20"
                        cy="20"
                        r={r}
                        fill="none"
                        stroke="rgba(48,40,35,0.9)"
                        strokeWidth="3"
                      />
                      <circle
                        cx="20"
                        cy="20"
                        r={r}
                        fill="none"
                        stroke="#FF713B"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={c}
                        strokeDashoffset={nptelOffset}
                        className="drop-shadow-[0_0_6px_rgba(244,81,38,0.75)]"
                      />
                    </svg>
                    <span className="absolute font-mono text-[9px] font-bold text-soft-white tabular-nums">
                      91%
                    </span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-burnt-orange text-on-burnt-orange font-body text-[11px] font-bold uppercase shadow-[0_0_18px_rgba(244,81,38,0.45)]">
                    {cert.badge}
                  </span>
                </div>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-body text-label-sm uppercase text-burnt-orange">
                  <span className="w-1.5 h-1.5 rounded-full bg-burnt-orange animate-pulse" aria-hidden="true" />
                  {cert.issuer}
                </span>
              )}

              <div className="relative shrink-0" style={{ transform: 'translateZ(34px)' }}>
                {lit && (
                  <span
                    aria-hidden="true"
                    className="absolute -inset-1 rounded-lg border border-burnt-orange/45 animate-pulse-ring pointer-events-none"
                  />
                )}
                <div
                  className={cn(
                    'w-9 h-9 rounded-md flex items-center justify-center border transition-all duration-300',
                    lit
                      ? 'bg-burnt-orange border-bright-orange shadow-[0_0_18px_rgba(244,81,38,0.55)]'
                      : 'bg-dark-espresso border-dark-border'
                  )}
                >
                  <CertIcon iconKey={cert.iconKey} lit={lit} />
                </div>
              </div>
            </div>

            <div style={{ transform: 'translateZ(20px)' }}>
              {cert.badge && (
                <span className="font-body text-label-sm uppercase text-dark-on-surface-variant block mt-2">
                  {cert.issuer}
                </span>
              )}
              <h3 className="font-headline text-headline-md text-dark-on-surface mt-1 leading-tight">
                {cert.title}
              </h3>
              <p className="font-body text-body-md text-dark-on-surface-variant mt-1">
                {cert.duration}
              </p>
              {cert.metaDetail && (
                <p className="font-mono text-[11px] text-muted-grey mt-1">
                  {cert.metaDetail}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Elevated Action Row */}
        <div
          className="relative px-1 pt-gutter-sm border-t border-dark-border flex flex-wrap gap-2"
          style={{ transform: 'translateZ(22px)' }}
        >
          <button
            type="button"
            onClick={onOpen}
            className={cn(
              'px-gutter-md py-gutter-xs rounded-full font-body text-label-sm uppercase transition-all duration-state-change shadow-md',
              cert.highlighted
                ? 'bg-burnt-orange text-on-burnt-orange hover:bg-bright-orange hover:shadow-[0_0_20px_rgba(244,81,38,0.5)]'
                : 'bg-deep-black border border-dark-border text-dark-on-surface hover:border-burnt-orange hover:text-bright-orange'
            )}
          >
            Preview
          </button>
          <a
            href={cert.localPath}
            download={cert.filename}
            className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full border border-dark-border bg-deep-black/50 text-dark-on-surface font-body text-label-sm uppercase hover:border-burnt-orange transition-colors duration-state-change"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>PDF</span>
          </a>
          <a
            href={cert.driveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full border border-dark-border bg-deep-black/50 text-muted-grey font-body text-label-sm uppercase hover:border-burnt-orange hover:text-dark-on-surface transition-colors duration-state-change"
          >
            <span>Drive</span>
            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </article>
    </div>
  );
}
