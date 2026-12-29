import { ArrowUpRight, FileText, RotateCw, ShieldCheck } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { cn } from '../lib/utils';
import type { SemesterRecord, SubjectMarkRow } from '../types/portfolio';
import { AnimatedScore } from './Motion';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Light-mode 3D ambient backdrop canvas for the warm-ivory Academic Performance
 * archive: rotating terracotta/graphite octahedron + orbital rings + subtle
 * drifting constellation lattice nodes. Respects reduced motion & visibility.
 */
export function Academic3DBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let visible = true;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const nodes = Array.from({ length: 18 }, (_, i) => ({
      x: (i * 0.6180339) % 1,
      y: ((i * 0.3719) + 0.12) % 1,
      vx: (i % 2 === 0 ? 1 : -1) * (0.00018 + (i % 4) * 0.00004),
      vy: (i % 3 === 0 ? -1 : 1) * (0.00012 + (i % 5) * 0.00003),
      r: 1.5 + (i % 3) * 0.8,
    }));

    const octaVerts = [
      { x: 0, y: 1, z: 0 },
      { x: 0, y: -1, z: 0 },
      { x: 1, y: 0, z: 0 },
      { x: -1, y: 0, z: 0 },
      { x: 0, y: 0, z: 1 },
      { x: 0, y: 0, z: -1 },
    ];
    const octaEdges: [number, number][] = [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 4], [4, 3], [3, 5], [5, 2],
    ];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      w = parent.clientWidth;
      h = parent.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let t = 0;
    const draw = () => {
      if (!visible || w === 0 || h === 0) return;
      t += 1;
      ctx.clearRect(0, 0, w, h);

      // Subtle floating terracotta lattice
      for (const n of nodes) {
        n.x = (n.x + n.vx + 1) % 1;
        n.y = (n.y + n.vy + 1) % 1;
      }
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = (nodes[i].x - nodes[j].x) * w;
          const dy = (nodes[i].y - nodes[j].y) * h;
          const d = Math.hypot(dx, dy);
          if (d < 175) {
            ctx.beginPath();
            ctx.moveTo(nodes[i].x * w, nodes[i].y * h);
            ctx.lineTo(nodes[j].x * w, nodes[j].y * h);
            ctx.strokeStyle = `rgba(179, 42, 0, ${(0.08 * (1 - d / 175)).toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
        ctx.beginPath();
        ctx.arc(nodes[i].x * w, nodes[i].y * h, nodes[i].r, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(244, 81, 38, 0.28)' : 'rgba(8, 8, 8, 0.14)';
        ctx.fill();
      }

      // Left-flank translucent wireframe octahedron + orbital rings (tucked clear of header subtitle)
      if (w >= 1024) {
        const cx = 46;
        const cy = 225;
        const rad = 42;
        const ax = t * 0.0045;
        const ay = t * 0.0072;
        const rot = (v: { x: number; y: number; z: number }) => {
          const y1 = v.y * Math.cos(ax) - v.z * Math.sin(ax);
          let z1 = v.y * Math.sin(ax) + v.z * Math.cos(ax);
          const x2 = v.x * Math.cos(ay) + z1 * Math.sin(ay);
          z1 = -v.x * Math.sin(ay) + z1 * Math.cos(ay);
          const s = 260 / (260 + z1 * rad + 90);
          return { x: cx + x2 * rad * s, y: cy + y1 * rad * s, z: z1 };
        };

        // Faint orbital ring
        ctx.beginPath();
        for (let i = 0; i <= 54; i++) {
          const a = (i / 54) * Math.PI * 2;
          const p = rot({
            x: Math.cos(a) * 1.45,
            y: Math.sin(a) * 0.48,
            z: Math.sin(a) * 1.2,
          });
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = 'rgba(244, 81, 38, 0.17)';
        ctx.lineWidth = 1;
        ctx.stroke();

        const proj = octaVerts.map(rot);
        for (const [a, b] of octaEdges) {
          ctx.beginPath();
          ctx.moveTo(proj[a].x, proj[a].y);
          ctx.lineTo(proj[b].x, proj[b].y);
          ctx.strokeStyle = 'rgba(179, 42, 0, 0.17)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        for (const p of proj) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(244, 81, 38, 0.65)';
          ctx.fill();
        }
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
      { threshold: 0.05 }
    );
    io.observe(canvas);
    window.addEventListener('resize', resize);
    raf = window.requestAnimationFrame(draw);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 opacity-90"
    />
  );
}

/**
 * Frosted warm-ivory & burnt-orange 6-faced 3D CSS tumbling cube accent
 * with an inner glowing core diamond.
 */
export function IvoryCube3D({
  size = 42,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  const half = size / 2;
  const face = (transform: string) => ({
    width: `${size}px`,
    height: `${size}px`,
    transform,
  });

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ perspective: '620px' }}
    >
      <div
        className="relative animate-cube-spin-slow"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          transformStyle: 'preserve-3d',
        }}
      >
        <span
          className="absolute inset-0 rounded-[4px] border border-light-primary/45 bg-soft-white/55 backdrop-blur-[2px]"
          style={face(`translateZ(${half}px)`)}
        />
        <span
          className="absolute inset-0 rounded-[4px] border border-light-primary/25 bg-warm-ivory/35"
          style={face(`rotateY(180deg) translateZ(${half}px)`)}
        />
        <span
          className="absolute inset-0 rounded-[4px] border border-deep-black/20 bg-soft-white/40"
          style={face(`rotateY(90deg) translateZ(${half}px)`)}
        />
        <span
          className="absolute inset-0 rounded-[4px] border border-light-primary/35 bg-burnt-orange/[0.08]"
          style={face(`rotateY(-90deg) translateZ(${half}px)`)}
        />
        <span
          className="absolute inset-0 rounded-[4px] border border-light-primary/50 bg-soft-white/65"
          style={face(`rotateX(90deg) translateZ(${half}px)`)}
        />
        <span
          className="absolute inset-0 rounded-[4px] border border-deep-black/15 bg-light-surface-container-high/55"
          style={face(`rotateX(-90deg) translateZ(${half}px)`)}
        />
        <span
          className="absolute left-1/2 top-1/2 rounded-[2px] bg-burnt-orange/85 shadow-[0_0_12px_rgba(244,81,38,0.65)]"
          style={{
            width: `${Math.max(5, Math.round(size * 0.24))}px`,
            height: `${Math.max(5, Math.round(size * 0.24))}px`,
            transform: 'translate(-50%, -50%) rotateX(45deg) rotateY(45deg)',
          }}
        />
      </div>
    </div>
  );
}

/**
 * Circular SVG arc ring calibrated to 0-100 percent for light-mode cards.
 */
export function MiniGaugeRing({
  percent,
  size = 42,
  stroke = 3.5,
  highlight = false,
  centerText,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  highlight?: boolean;
  centerText?: ReactNode;
}) {
  const r = (size - stroke * 2) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.max(0, Math.min(1, percent / 100)));

  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        className="-rotate-90"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(216, 207, 194, 0.75)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={highlight ? '#F45126' : '#080808'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      {centerText && (
        <span className="absolute font-mono text-[9px] font-bold text-light-on-surface tabular-nums">
          {centerText}
        </span>
      )}
    </div>
  );
}

/**
 * Full-width interactive 3D Isometric SGPA Trajectory Stage.
 * Eliminates empty white dead space by spanning 3D extruded prism pillars,
 * an SVG glowing trendline connecting verified Sem 1-4 SGPAs, live active
 * semester telemetry, and exact verified totals (credits & credit points).
 */
export function SgpaBarChart3D({
  records,
  activeIdx,
  onSelectBar,
}: {
  records: SemesterRecord[];
  activeIdx: number;
  onSelectBar: (idx: number) => void;
}) {
  const [stageTilt, setStageTilt] = useState({ rx: 0, ry: 0, hovered: false });

  const verifiedRecords = records.filter((r) => r.status === 'verified');
  const totalCredits = verifiedRecords.reduce(
    (sum, r) => sum + (r.credits ? parseFloat(r.credits) : 0),
    0
  );
  const totalPoints = verifiedRecords.reduce(
    (sum, r) => sum + (r.creditPoints ? parseFloat(r.creditPoints) : 0),
    0
  );
  const activeRec = records[activeIdx] ?? verifiedRecords[0];
  const activeVal = activeRec.sgpa ? parseFloat(activeRec.sgpa) : null;

  // Compute SVG trendline coordinates matching 5 evenly spaced bar centers (viewBox 500x100)
  const heightPct = (val: number) => Math.max(20, Math.min(88, ((val - 6.5) / 2.6) * 82));
  const trendPts = verifiedRecords.map((rec, idx) => {
    const val = rec.sgpa ? parseFloat(rec.sgpa) : 7.0;
    const x = 50 + idx * 100;
    const y = 96 - heightPct(val) * 0.88;
    return { x, y, val, idx };
  });

  const trendPath = trendPts
    .map((pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = trendPts[i - 1];
      const cx = (prev.x + pt.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    })
    .join(' ');

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    if (prefersReducedMotion()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setStageTilt({
      rx: (0.5 - py) * 4,
      ry: (px - 0.5) * 4.5,
      hovered: true,
    });
  }

  return (
    <div style={{ perspective: '1300px' }}>
      <div
        onMouseMove={handleMove}
        onMouseLeave={() => setStageTilt({ rx: 0, ry: 0, hovered: false })}
        className="relative rounded-xl p-[1.5px] overflow-hidden shadow-[0_20px_48px_-20px_rgba(179,42,0,0.22)] will-change-transform"
        style={{
          transform: stageTilt.hovered
            ? `rotateX(${stageTilt.rx.toFixed(2)}deg) rotateY(${stageTilt.ry.toFixed(2)}deg)`
            : 'rotateX(0deg) rotateY(0deg)',
          transition: stageTilt.hovered
            ? 'transform 120ms ease-out'
            : 'transform 450ms cubic-bezier(0.2, 0, 0, 1)',
        }}
      >
        <div
          aria-hidden="true"
          className="ivory-conic-rim absolute -inset-[45%] opacity-90"
        />

        <div className="relative rounded-[11px] bg-soft-white p-4 lg:p-5 overflow-hidden">
          {/* Top laser beam hugging trajectory console */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-light-outline-variant/60 beam-line"
          />

          {/* HUD corner brackets */}
          <span aria-hidden="true" className="pointer-events-none absolute left-2 top-2 w-3.5 h-3.5 border-l-2 border-t-2 border-burnt-orange/70 rounded-tl-[2px]" />
          <span aria-hidden="true" className="pointer-events-none absolute right-2 top-2 w-3.5 h-3.5 border-r-2 border-t-2 border-burnt-orange/70 rounded-tr-[2px]" />
          <span aria-hidden="true" className="pointer-events-none absolute left-2 bottom-2 w-3.5 h-3.5 border-l-2 border-b-2 border-burnt-orange/70 rounded-bl-[2px]" />
          <span aria-hidden="true" className="pointer-events-none absolute right-2 bottom-2 w-3.5 h-3.5 border-r-2 border-b-2 border-burnt-orange/70 rounded-br-[2px]" />

          {/* Subtle architectural dot backdrop inside trajectory console */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hero-ivory-blueprint opacity-45"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
            {/* LEFT: Live Selected Semester Readout */}
            <div className="lg:col-span-3 flex flex-col gap-1.5 lg:border-r lg:border-light-outline-variant/70 lg:pr-5">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-burnt-orange animate-pulse" aria-hidden="true" />
                <span className="font-mono text-[10px] uppercase tracking-wider text-light-primary font-bold">
                  SGPA Trajectory • 3D Stage
                </span>
              </div>

              <div className="flex items-baseline gap-2.5 mt-0.5">
                <span className="font-headline text-[34px] leading-none text-light-on-surface tabular-nums">
                  {activeVal !== null ? activeVal.toFixed(2) : '—'}
                </span>
                <span
                  className={cn(
                    'font-mono text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border',
                    activeRec.highlight
                      ? 'bg-burnt-orange/10 border-burnt-orange/45 text-light-primary'
                      : 'bg-warm-ivory border-light-outline-variant text-light-on-surface-variant'
                  )}
                >
                  {activeRec.label}
                  {activeRec.highlight ? ' • Peak' : ''}
                </span>
              </div>

              <p className="font-body text-xs text-light-on-surface-variant tabular-nums">
                {activeRec.credits
                  ? `${activeRec.credits} cr • ${activeRec.creditPoints} pts`
                  : 'Pending official Sem 5 PDF'}
              </p>
              {activeRec.publishedDate && (
                <p className="font-mono text-[10px] text-light-on-surface-variant/80">
                  Published: {activeRec.publishedDate}
                </p>
              )}
            </div>

            {/* CENTER: True 3D Isometric Extruded Prism Pillars + Glowing Trend Curve */}
            <div className="lg:col-span-6 relative h-[116px] lg:h-[126px] pt-4 pb-6 px-2">
              {/* Horizontal reference guidelines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-5 bottom-7 flex flex-col justify-between"
              >
                {['9.0', '8.0', '7.0'].map((mark) => (
                  <div key={mark} className="flex items-center gap-2">
                    <span className="hidden sm:inline font-mono text-[9px] text-light-on-surface-variant/55 w-5 tabular-nums">
                      {mark}
                    </span>
                    <span className="flex-1 border-b border-dashed border-light-outline-variant/65" />
                  </div>
                ))}
              </div>

              {/* Smooth SVG glowing Bezier trendline linking Sem 01–04 */}
              <svg
                viewBox="0 0 500 100"
                preserveAspectRatio="none"
                className="pointer-events-none hidden sm:block absolute left-7 right-2 top-3 bottom-7 w-[calc(100%-36px)] h-[calc(100%-40px)] z-10 overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="sgpaLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#080808" stopOpacity="0.45" />
                    <stop offset="55%" stopColor="#F45126" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#FF713B" stopOpacity="0.85" />
                  </linearGradient>
                </defs>
                <path
                  d={trendPath}
                  fill="none"
                  stroke="url(#sgpaLineGrad)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d={trendPath}
                  fill="none"
                  stroke="#FBFAF8"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="ivory-trend-pulse opacity-85"
                />
                {trendPts.map((pt) => {
                  const isSpot = pt.idx === activeIdx;
                  return (
                    <g key={pt.idx}>
                      {isSpot && (
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="7"
                          fill="rgba(244, 81, 38, 0.22)"
                        />
                      )}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isSpot ? 4 : 2.8}
                        fill={isSpot ? '#F45126' : '#080808'}
                        stroke="#FBFAF8"
                        strokeWidth="1.5"
                      />
                    </g>
                  );
                })}
              </svg>

              {/* 5 3D Extruded Isometric Bar Pillars */}
              <div className="relative z-20 sm:pl-7 grid grid-cols-5 gap-2 sm:gap-4 h-full items-end">
                {records.map((rec, idx) => {
                  const val = rec.sgpa ? parseFloat(rec.sgpa) : 0;
                  const isPending = rec.status !== 'verified';
                  const pct = isPending ? 32 : heightPct(val);
                  const isActive = idx === activeIdx;

                  return (
                    <button
                      key={rec.label}
                      type="button"
                      onClick={() => onSelectBar(idx)}
                      onMouseEnter={() => onSelectBar(idx)}
                      onFocus={() => onSelectBar(idx)}
                      aria-label={
                        isPending
                          ? `${rec.label} pending verification`
                          : `${rec.label} ${rec.sgpa}`
                      }
                      className="group relative flex flex-col items-center justify-end h-full focus:outline-none"
                    >
                      {/* Value tag (with inline glowing peak pip so it never overlaps text) */}
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 font-mono text-[9px] sm:text-[10px] tabular-nums mb-2 transition-all duration-300',
                          isActive && !isPending
                            ? 'text-light-primary font-bold -translate-y-0.5 scale-105'
                            : 'text-light-on-surface-variant'
                        )}
                      >
                        {rec.highlight && (
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rounded-full bg-burnt-orange shadow-[0_0_8px_#F45126] animate-pulse shrink-0"
                          />
                        )}
                        <span>{isPending ? '—' : val.toFixed(2)}</span>
                      </span>

                      {/* True 3D Isometric Prism Pillar */}
                      <div
                        className="relative w-7 sm:w-10 transition-all duration-300"
                        style={{
                          height: `${pct}%`,
                          transform:
                            isActive && !isPending
                              ? 'translateY(-4px) scale(1.04)'
                              : 'translateY(0px) scale(1)',
                        }}
                      >
                        {isPending ? (
                          <div className="w-full h-full rounded-t-[3px] border border-dashed border-light-outline-variant bg-light-surface-container-high/80 flex items-center justify-center">
                            <span className="font-mono text-[8px] uppercase text-light-on-surface-variant/75">
                              ?
                            </span>
                          </div>
                        ) : (
                          <>
                            {/* Ground shadow */}
                            <span
                              aria-hidden="true"
                              className={cn(
                                'absolute -bottom-1 left-1 right-0 h-2 rounded-full blur-sm transition-opacity',
                                rec.highlight || isActive
                                  ? 'bg-burnt-orange/45 opacity-95'
                                  : 'bg-deep-black/25 opacity-60'
                              )}
                            />
                            {/* Front Face */}
                            <span
                              className={cn(
                                'absolute inset-0 rounded-t-[2px] border border-soft-white/20 transition-colors',
                                rec.highlight
                                  ? 'bg-gradient-to-t from-light-primary via-burnt-orange to-bright-orange shadow-[0_0_20px_rgba(244,81,38,0.42)]'
                                  : isActive
                                    ? 'bg-gradient-to-t from-burnt-orange to-orange-glow shadow-[0_0_16px_rgba(244,81,38,0.28)]'
                                    : 'bg-gradient-to-t from-deep-black to-charcoal-surface group-hover:from-light-primary group-hover:to-burnt-orange'
                              )}
                            />
                            {/* 3D Isometric Top Cap */}
                            <span
                              aria-hidden="true"
                              className={cn(
                                'absolute left-[3px] -top-[6px] right-[-3px] h-[6px]',
                                rec.highlight
                                  ? 'bg-orange-glow'
                                  : isActive
                                    ? 'bg-[#ff9b72]'
                                    : 'bg-muted-grey/70 group-hover:bg-orange-glow'
                              )}
                              style={{ transform: 'skewX(-45deg)' }}
                            />
                            {/* 3D Isometric Right Shaded Side Face */}
                            <span
                              aria-hidden="true"
                              className={cn(
                                'absolute top-[-3px] -right-[6px] bottom-[3px] w-[6px]',
                                rec.highlight
                                  ? 'bg-[#9E2400]'
                                  : isActive
                                    ? 'bg-light-primary'
                                    : 'bg-deep-black/95 group-hover:bg-[#9E2400]'
                              )}
                              style={{ transform: 'skewY(-45deg)' }}
                            />
                          </>
                        )}
                      </div>

                      {/* Axis Label */}
                      <span
                        className={cn(
                          'font-mono text-[9px] mt-2 transition-colors',
                          isActive && !isPending
                            ? 'text-light-primary font-bold'
                            : 'text-light-on-surface-variant'
                        )}
                      >
                        S0{idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: Exact Verified Totals (no competing calculated CGPA) */}
            <div className="lg:col-span-3 grid grid-cols-3 lg:grid-cols-1 gap-2 lg:border-l lg:border-light-outline-variant/70 lg:pl-5">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between rounded-lg bg-warm-ivory/80 border border-light-outline-variant/65 px-2.5 py-1.5">
                <span className="font-mono text-[9px] uppercase tracking-wider text-light-on-surface-variant">
                  Credits
                </span>
                <span className="font-headline text-[20px] leading-none text-light-on-surface tabular-nums">
                  <AnimatedScore value={totalCredits} decimals={1} />
                </span>
              </div>
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between rounded-lg bg-warm-ivory/80 border border-light-outline-variant/65 px-2.5 py-1.5">
                <span className="font-mono text-[9px] uppercase tracking-wider text-light-on-surface-variant">
                  Points
                </span>
                <span className="font-headline text-[20px] leading-none text-light-primary tabular-nums">
                  <AnimatedScore value={totalPoints} decimals={1} />
                </span>
              </div>
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between rounded-lg bg-warm-ivory/80 border border-light-outline-variant/65 px-2.5 py-1.5">
                <span className="font-mono text-[9px] uppercase tracking-wider text-light-on-surface-variant">
                  Verified
                </span>
                <span className="font-headline text-[20px] leading-none text-light-on-surface tabular-nums">
                  {verifiedRecords.length} / 8
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Shared verified subject rows displayed on the flipped obsidian 3D back face.
 */
function VerifiedSubjectMiniTable({
  subjects,
  compact = false,
}: {
  subjects: SubjectMarkRow[];
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        'academic-flip-scroll overflow-y-auto pr-1 flex flex-col gap-1',
        compact ? 'max-h-[126px]' : 'max-h-[138px]'
      )}
    >
      {subjects.map((sub) => {
        const isTop =
          sub.grade.startsWith('O') ||
          sub.grade.startsWith('E') ||
          sub.grade === 'A+';
        return (
          <div
            key={sub.code}
            className="flex items-center justify-between gap-2 rounded-[5px] bg-white/[0.04] border border-white/[0.08] px-2 py-1"
          >
            <div className="min-w-0">
              <p className="font-body text-[10px] leading-tight text-soft-white truncate">
                {sub.name}
              </p>
              <span className="font-mono text-[8px] text-muted-grey">
                {sub.code}
              </span>
            </div>
            <span
              className={cn(
                'font-mono text-[9px] font-bold shrink-0 px-1.5 py-0.5 rounded-[4px] tabular-nums',
                isTop
                  ? 'bg-burnt-orange/20 text-orange-glow border border-burnt-orange/40'
                  : 'bg-white/[0.07] text-soft-white/90'
              )}
            >
              {sub.grade}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Double-sided preserve-3d interactive Semester Card.
 * Front: warm-ivory porcelain grade summary + MiniGaugeRing.
 * Back: obsidian verified subject-by-subject breakdown directly from PDF.
 * Sem 05 remains strictly non-fabricated dashed card.
 */
interface SemesterCard3DProps {
  label: string;
  sgpa?: string;
  subtitle: string;
  credits?: string;
  creditPoints?: string;
  publishedDate?: string;
  subjects?: SubjectMarkRow[];
  highlight?: boolean;
  pending?: boolean;
  index: number;
  isActiveWave: boolean;
  isFlipped: boolean;
  onToggleFlip: () => void;
  onOpen?: () => void;
  onHoverChange?: (hovering: boolean) => void;
}

export function SemesterCard3D({
  label,
  sgpa,
  subtitle,
  credits,
  creditPoints,
  publishedDate,
  subjects,
  highlight = false,
  pending = false,
  index,
  isActiveWave,
  isFlipped,
  onToggleFlip,
  onOpen,
  onHoverChange,
}: SemesterCard3DProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 50, py: 50, hovered: false });

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    if (prefersReducedMotion()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 9,
      ry: (px - 0.5) * 10,
      px: px * 100,
      py: py * 100,
      hovered: true,
    });
  }

  const lit = tilt.hovered || isActiveWave || highlight;
  const numVal = sgpa ? parseFloat(sgpa) : 0;

  const transform =
    isFlipped && !pending
      ? `rotateY(180deg) rotateX(${tilt.hovered ? (tilt.rx * 0.5).toFixed(2) : 0}deg)`
      : tilt.hovered
        ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-7px)`
        : isActiveWave && !pending
          ? 'translateY(-3px)'
          : 'translateY(0px)';

  return (
    <div
      className="h-full min-h-[268px]"
      style={{ perspective: '1050px' }}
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
        className="relative h-full min-h-[268px] rounded-lg will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          transform,
          transition: tilt.hovered
            ? 'transform 130ms ease-out'
            : 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* ===== FRONT FACE ===== */}
        <div
          className={cn(
            'about-flip-face relative h-full min-h-[268px] rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-sm',
            isFlipped && !pending ? 'pointer-events-none' : 'pointer-events-auto'
          )}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Recessed porcelain backing shell */}
          <div
            aria-hidden="true"
            className={cn(
              'about-flip-face pointer-events-none absolute inset-0 rounded-lg overflow-hidden transition-shadow duration-300',
              pending
                ? 'bg-light-surface-container-high border border-dashed border-light-outline-variant shadow-[0_8px_20px_-14px_rgba(8,8,8,0.12)]'
                : 'p-[1.5px]',
              !pending &&
              (lit
                ? 'shadow-[0_24px_46px_-14px_rgba(179,42,0,0.3)]'
                : 'shadow-[0_10px_24px_-14px_rgba(8,8,8,0.14)]')
            )}
            style={{ transform: 'translateZ(-12px)' }}
          >
            {!pending && (
              <>
                <div
                  className={cn(
                    'absolute -inset-[60%] transition-opacity duration-300',
                    lit ? 'ivory-conic-rim opacity-95' : 'bg-light-outline-variant opacity-95'
                  )}
                />
                <div className="absolute inset-[1.5px] rounded-[7px] bg-soft-white overflow-hidden">
                  <div
                    className="absolute inset-0 transition-opacity duration-300"
                    style={{
                      opacity: tilt.hovered ? 1 : highlight ? 0.55 : 0,
                      background: tilt.hovered
                        ? `radial-gradient(240px circle at ${tilt.px}% ${tilt.py}%, rgba(244, 81, 38, 0.16), transparent 65%)`
                        : 'radial-gradient(220px circle at 85% 15%, rgba(244, 81, 38, 0.12), transparent 65%)',
                    }}
                  />
                  {(tilt.hovered || highlight) && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-14 ivory-scanline"
                    />
                  )}
                  <span className="font-headline text-[82px] leading-none text-burnt-orange/[0.06] absolute -bottom-3 right-2 select-none tabular-nums">
                    0{index + 1}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Front header & stats */}
          <div className="relative flex flex-col gap-gutter-xs" style={{ transformStyle: 'preserve-3d' }}>
            <div className="flex items-start justify-between gap-2" style={{ transform: 'translateZ(20px)' }}>
              <div>
                <span
                  className={cn(
                    'font-body text-label-sm uppercase block',
                    pending || highlight ? 'text-light-primary' : 'text-light-on-surface-variant'
                  )}
                >
                  {label}
                </span>
                {highlight && (
                  <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-burnt-orange/10 border border-burnt-orange/45 font-mono text-[9px] uppercase font-bold text-light-primary">
                    <span className="w-1.5 h-1.5 rounded-full bg-burnt-orange animate-pulse" aria-hidden="true" />
                    Peak
                  </span>
                )}
              </div>

              {!pending ? (
                <MiniGaugeRing
                  percent={numVal * 10}
                  size={40}
                  stroke={3.5}
                  highlight={highlight || lit}
                  centerText={`${Math.round(numVal * 10)}%`}
                />
              ) : (
                <div className="relative flex items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border border-burnt-orange/50 ivory-radar-ring"
                  />
                  <span className="relative w-8 h-8 rounded-full border border-dashed border-light-primary/60 bg-warm-ivory flex items-center justify-center text-light-primary">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              )}
            </div>

            {!pending ? (
              <div style={{ transform: 'translateZ(16px)' }}>
                <p
                  className={cn(
                    'font-headline text-headline-lg tabular-nums mt-1',
                    highlight ? 'text-light-primary' : 'text-light-on-surface'
                  )}
                >
                  {sgpa && (
                    <AnimatedScore value={numVal} decimals={2} suffix=" SGPA" />
                  )}
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {subtitle}
                </p>
                {credits && (
                  <p className="font-mono text-[11px] text-light-on-surface-variant/85 mt-1 tabular-nums">
                    {credits} cr • {creditPoints} pts
                  </p>
                )}
                {publishedDate && (
                  <p className="font-mono text-[9px] text-light-on-surface-variant/75 mt-0.5 tabular-nums">
                    {subjects?.length ?? 0} subjects • {publishedDate}
                  </p>
                )}
              </div>
            ) : (
              <div style={{ transform: 'translateZ(14px)' }}>
                <p className="font-body text-title-md text-light-on-surface mt-2">
                  Pending Verification
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                  {subtitle}
                </p>
              </div>
            )}
          </div>

          {/* Front actions */}
          <div className="relative flex flex-col gap-1.5" style={{ transform: 'translateZ(18px)' }}>
            {!pending ? (
              <>
                <button
                  type="button"
                  onClick={onOpen}
                  className="group w-full py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-sm uppercase hover:bg-deep-black transition-all duration-state-change shadow-md inline-flex items-center justify-center gap-1"
                >
                  <span>View Grade Card</span>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </button>
                {subjects && subjects.length > 0 && (
                  <button
                    type="button"
                    onClick={onToggleFlip}
                    className="w-full py-1 rounded-full border border-light-outline-variant bg-warm-ivory/60 hover:bg-deep-black hover:text-soft-white hover:border-deep-black font-mono text-[9px] uppercase font-bold text-light-on-surface-variant transition-colors inline-flex items-center justify-center gap-1"
                  >
                    <RotateCw className="w-3 h-3" aria-hidden="true" />
                    <span>Flip for {subjects.length} Subjects</span>
                  </button>
                )}
              </>
            ) : (
              <span className="inline-flex w-fit items-center gap-1.5 px-2.5 py-1 rounded-full bg-warm-ivory border border-light-outline-variant font-mono text-[10px] uppercase font-bold text-light-on-surface-variant">
                Not Fabricated
              </span>
            )}
          </div>
        </div>

        {/* ===== BACK FACE (Obsidian Verified Subject Breakdown) ===== */}
        {!pending && subjects && subjects.length > 0 && (
          <div
            className={cn(
              'about-flip-back absolute inset-0 rounded-lg p-[1.5px] overflow-hidden shadow-[0_24px_50px_-14px_rgba(8,8,8,0.42)]',
              isFlipped ? 'pointer-events-auto' : 'pointer-events-none'
            )}
          >
            <div aria-hidden="true" className="ivory-conic-dark-rim absolute -inset-[65%]" />
            <div className="relative h-full w-full rounded-[7px] bg-deep-black p-3 flex flex-col justify-between gap-2 text-soft-white">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-orange-glow font-bold block">
                    {label}
                  </span>
                  <span className="font-headline text-[18px] leading-none tabular-nums">
                    {sgpa}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onToggleFlip}
                  aria-label={`Flip ${label} back to summary`}
                  className="w-7 h-7 rounded-full border border-dark-border hover:border-burnt-orange hover:text-orange-glow flex items-center justify-center transition-colors shrink-0"
                >
                  <RotateCw className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>

              <VerifiedSubjectMiniTable subjects={subjects} compact />

              <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-white/10">
                <button
                  type="button"
                  onClick={onOpen}
                  className="flex-1 py-1 rounded-full bg-burnt-orange text-deep-black font-mono text-[9px] font-bold uppercase hover:bg-bright-orange transition-colors inline-flex items-center justify-center gap-1"
                >
                  <span>Full PDF</span>
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}
      </article>
    </div>
  );
}

/**
 * Double-sided preserve-3d Board / Transcript Card on warm ivory.
 * Back face shows verified Class 10 / Class 12 marks or combined PDF summary.
 */
interface BoardCard3DProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  buttonLabel: string;
  percent?: number;
  subjects?: SubjectMarkRow[];
  isFlipped: boolean;
  onToggleFlip: () => void;
  onOpen: () => void;
}

export function BoardCard3D({
  eyebrow,
  title,
  subtitle,
  buttonLabel,
  percent,
  subjects,
  isFlipped,
  onToggleFlip,
  onOpen,
}: BoardCard3DProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 50, py: 50, hovered: false });

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    if (prefersReducedMotion()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 8,
      px: px * 100,
      py: py * 100,
      hovered: true,
    });
  }

  const transform = isFlipped
    ? `rotateY(180deg) rotateX(${tilt.hovered ? (tilt.rx * 0.45).toFixed(2) : 0}deg)`
    : tilt.hovered
      ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-6px)`
      : 'rotateX(0deg) rotateY(0deg) translateY(0px)';

  return (
    <div
      className="h-full min-h-[218px]"
      style={{ perspective: '1050px' }}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0, px: 50, py: 50, hovered: false })}
    >
      <article
        className="relative h-full min-h-[218px] rounded-lg will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          transform,
          transition: tilt.hovered
            ? 'transform 130ms ease-out'
            : 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* ===== FRONT FACE ===== */}
        <div
          className={cn(
            'about-flip-face relative h-full min-h-[218px] rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md',
            isFlipped ? 'pointer-events-none' : 'pointer-events-auto'
          )}
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div
            aria-hidden="true"
            className={cn(
              'about-flip-face pointer-events-none absolute inset-0 rounded-lg p-[1.5px] overflow-hidden transition-shadow duration-300',
              tilt.hovered
                ? 'shadow-[0_24px_48px_-14px_rgba(179,42,0,0.26)]'
                : 'shadow-[0_12px_28px_-16px_rgba(8,8,8,0.14)]'
            )}
            style={{ transform: 'translateZ(-12px)' }}
          >
            <div
              className={cn(
                'absolute -inset-[60%] transition-opacity duration-300',
                tilt.hovered ? 'ivory-conic-rim opacity-95' : 'bg-light-outline-variant opacity-95'
              )}
            />
            <div className="absolute inset-[1.5px] rounded-[7px] bg-soft-white overflow-hidden">
              <div className="shimmer-surface w-full h-full">
                <div
                  className="absolute inset-0 transition-opacity duration-300"
                  style={{
                    opacity: tilt.hovered ? 1 : 0,
                    background: `radial-gradient(280px circle at ${tilt.px}% ${tilt.py}%, rgba(244, 81, 38, 0.14), transparent 65%)`,
                  }}
                />
                {tilt.hovered && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-14 ivory-scanline"
                  />
                )}
              </div>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="about-flip-face pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-light-outline-variant/60 beam-line rounded-t-lg overflow-hidden"
            style={{ transform: 'translateZ(2px)' }}
          />

          <div className="relative flex items-start justify-between gap-3" style={{ transformStyle: 'preserve-3d' }}>
            <div style={{ transform: 'translateZ(20px)' }}>
              <span className="font-body text-label-sm uppercase text-light-primary">
                {eyebrow}
              </span>
              <h3 className="font-headline text-headline-md text-light-on-surface mt-gutter-xs">
                {title}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                {subtitle}
              </p>
            </div>

            <div style={{ transform: 'translateZ(24px)' }}>
              {typeof percent === 'number' ? (
                <MiniGaugeRing
                  percent={percent}
                  size={48}
                  stroke={4}
                  highlight={tilt.hovered}
                  centerText={`${Math.round(percent)}%`}
                />
              ) : (
                <div className="w-11 h-11 rounded-md bg-deep-black text-soft-white flex items-center justify-center shadow-md">
                  <FileText className="w-5 h-5" aria-hidden="true" />
                </div>
              )}
            </div>
          </div>

          <div className="relative flex flex-wrap items-center gap-2" style={{ transform: 'translateZ(22px)' }}>
            <button
              type="button"
              onClick={onOpen}
              className="group w-fit inline-flex items-center gap-1.5 px-gutter-md py-gutter-xs rounded-full bg-deep-black text-soft-white font-body text-label-sm uppercase hover:bg-light-primary transition-all duration-state-change shadow-md"
            >
              <span>{buttonLabel}</span>
              <ArrowUpRight
                className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={onToggleFlip}
              className="inline-flex items-center gap-1 px-3 py-gutter-xs rounded-full border border-light-outline-variant bg-warm-ivory/65 hover:bg-deep-black hover:text-soft-white hover:border-deep-black font-mono text-[10px] font-bold uppercase text-light-on-surface-variant transition-colors"
            >
              <RotateCw className="w-3 h-3" aria-hidden="true" />
              <span>{subjects ? `${subjects.length} Marks` : 'Summary'}</span>
            </button>
          </div>
        </div>

        {/* ===== BACK FACE (Obsidian Marks Breakdown / Transcript Summary) ===== */}
        <div
          className={cn(
            'about-flip-back absolute inset-0 rounded-lg p-[1.5px] overflow-hidden shadow-[0_24px_50px_-14px_rgba(8,8,8,0.42)]',
            isFlipped ? 'pointer-events-auto' : 'pointer-events-none'
          )}
        >
          <div aria-hidden="true" className="ivory-conic-dark-rim absolute -inset-[65%]" />
          <div className="relative h-full w-full rounded-[7px] bg-deep-black p-4 flex flex-col justify-between gap-2 text-soft-white">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="font-mono text-[9px] uppercase tracking-wider text-orange-glow font-bold block">
                  {eyebrow}
                </span>
                <span className="font-headline text-[20px] leading-none truncate block">
                  {title}
                </span>
              </div>
              <button
                type="button"
                onClick={onToggleFlip}
                aria-label={`Flip ${title} back`}
                className="w-7 h-7 rounded-full border border-dark-border hover:border-burnt-orange hover:text-orange-glow flex items-center justify-center transition-colors shrink-0"
              >
                <RotateCw className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>

            {subjects && subjects.length > 0 ? (
              <VerifiedSubjectMiniTable subjects={subjects} />
            ) : (
              <div className="flex flex-col gap-1.5 text-xs font-body text-soft-white/90">
                <div className="flex justify-between border-b border-white/10 pb-1">
                  <span className="text-muted-grey">Included Cards</span>
                  <span className="font-mono text-orange-glow">Sem 01 – Sem 04</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-1">
                  <span className="text-muted-grey">Verified Credits</span>
                  <span className="font-mono tabular-nums">81.0 cr</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-grey">Sem 05 Status</span>
                  <span className="font-mono text-orange-glow">Pending PDF</span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={onOpen}
              className="w-full py-1.5 rounded-full bg-burnt-orange text-deep-black font-mono text-[10px] font-bold uppercase hover:bg-bright-orange transition-colors inline-flex items-center justify-center gap-1"
            >
              <span>{buttonLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
