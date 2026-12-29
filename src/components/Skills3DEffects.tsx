import { ArrowUpRight, Layers, Pause, Play, Radio, RotateCw, Sparkles } from 'lucide-react';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Link } from 'react-router-dom';
import { TechLogo } from './TechIcons';
import { cn } from '../lib/utils';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function rotatePoint(p: Vec3, ax: number, ay: number, az: number): Vec3 {
  const y1 = p.y * Math.cos(ax) - p.z * Math.sin(ax);
  const z1 = p.y * Math.sin(ax) + p.z * Math.cos(ax);
  const x2 = p.x * Math.cos(ay) + z1 * Math.sin(ay);
  const z2 = -p.x * Math.sin(ay) + z1 * Math.cos(ay);
  const x3 = x2 * Math.cos(az) - y1 * Math.sin(az);
  const y3 = x2 * Math.sin(az) + y1 * Math.cos(az);
  return { x: x3, y: y3, z: z2 };
}

/**
 * Interactive dark-espresso 3D canvas backdrop for Technology Stack:
 * - Tilted atomic triple-ring orbital core with pulsing glowing nucleus
 * - Drifting perspective circuit nodes & traveling burnt-orange signal dots
 */
export function Skills3DBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const container = canvas.parentElement;
    if (!container) return;

    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const sparks = Array.from({ length: width < 768 ? 16 : 34 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00025,
      vy: (Math.random() - 0.5) * 0.00025,
      r: 1.2 + Math.random() * 2.1,
      bright: i % 3 === 0,
    }));

    // Floating wireframe cube vertices for subtle lower-left accent
    const cubeVerts: Vec3[] = [
      { x: -1, y: -1, z: -1 }, { x: 1, y: -1, z: -1 },
      { x: 1, y: 1, z: -1 }, { x: -1, y: 1, z: -1 },
      { x: -1, y: -1, z: 1 }, { x: 1, y: -1, z: 1 },
      { x: 1, y: 1, z: 1 }, { x: -1, y: 1, z: 1 },
    ].map((v) => ({ x: v.x * 34, y: v.y * 34, z: v.z * 34 }));
    const cubeEdges: [number, number][] = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];

    const pointer = { tx: 0, ty: 0, cx: 0, cy: 0 };
    let t = 0;
    let raf = 0;
    let visible = false;

    const draw = () => {
      if (!visible) return;
      t += 1;
      pointer.cx += (pointer.tx - pointer.cx) * 0.045;
      pointer.cy += (pointer.ty - pointer.cy) * 0.045;

      ctx.clearRect(0, 0, width, height);

      // Subtle rising & drifting 3D sparks with connecting orthogonal circuit lines
      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < 0 || s.x > 1) s.vx *= -1;
        if (s.y < 0 || s.y > 1) s.vy *= -1;
      }

      const maxD = width < 768 ? 95 : 140;
      for (let i = 0; i < sparks.length; i++) {
        const ax = sparks[i].x * width + pointer.cx * 16;
        const ay = sparks[i].y * height + pointer.cy * 12;
        for (let j = i + 1; j < sparks.length; j++) {
          const bx = sparks[j].x * width + pointer.cx * 16;
          const by = sparks[j].y * height + pointer.cy * 12;
          const d = Math.hypot(ax - bx, ay - by);
          if (d < maxD) {
            const alpha = (1 - d / maxD) * 0.14;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, ay);
            ctx.lineTo(bx, by);
            ctx.strokeStyle = `rgba(244, 81, 38, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }
        ctx.beginPath();
        ctx.arc(ax, ay, sparks[i].r, 0, Math.PI * 2);
        ctx.fillStyle = sparks[i].bright
          ? 'rgba(255, 113, 59, 0.58)'
          : 'rgba(251, 250, 248, 0.22)';
        ctx.fill();
      }

      // Desktop upper-right 3D atomic tech reactor (triple tilted orbital rings + nucleus)
      if (width >= 1024) {
        const cx = width * 0.88 + pointer.cx * 22;
        const cy = height * 0.17 + pointer.cy * 14;

        const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 128);
        glow.addColorStop(0, 'rgba(255, 113, 59, 0.34)');
        glow.addColorStop(0.45, 'rgba(244, 81, 38, 0.12)');
        glow.addColorStop(1, 'rgba(244, 81, 38, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, 128, 0, Math.PI * 2);
        ctx.fill();

        const rings = [
          { r: 86, tiltX: 1.15, tiltZ: 0.25, speed: 0.018, color: 'rgba(255, 113, 59, 0.58)', dot: '#FF713B' },
          { r: 96, tiltX: 1.15, tiltZ: 1.32, speed: -0.015, color: 'rgba(251, 250, 248, 0.35)', dot: '#FBFAF8' },
          { r: 106, tiltX: 1.15, tiltZ: 2.38, speed: 0.013, color: 'rgba(255, 155, 114, 0.42)', dot: '#FF9B72' },
        ];

        for (const ring of rings) {
          ctx.beginPath();
          for (let i = 0; i <= 60; i++) {
            const a = (i / 60) * Math.PI * 2;
            const rp = rotatePoint(
              { x: Math.cos(a) * ring.r, y: Math.sin(a) * ring.r, z: 0 },
              ring.tiltX + pointer.cy * 0.25,
              t * 0.002 + pointer.cx * 0.32,
              ring.tiltZ
            );
            const s = 420 / (420 + rp.z + 180);
            const px = cx + rp.x * s;
            const py = cy + rp.y * s;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = ring.color;
          ctx.lineWidth = 1.25;
          ctx.stroke();

          // Orbiting electron
          const ea = t * ring.speed;
          const ep = rotatePoint(
            { x: Math.cos(ea) * ring.r, y: Math.sin(ea) * ring.r, z: 0 },
            ring.tiltX + pointer.cy * 0.25,
            t * 0.002 + pointer.cx * 0.32,
            ring.tiltZ
          );
          const es = 420 / (420 + ep.z + 180);
          ctx.beginPath();
          ctx.arc(cx + ep.x * es, cy + ep.y * es, 7.5 * es, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 113, 59, 0.28)';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(cx + ep.x * es, cy + ep.y * es, 3.1 * es, 0, Math.PI * 2);
          ctx.fillStyle = ring.dot;
          ctx.fill();
        }

        // Pulsing core nucleus
        const pulse = 8 + Math.sin(t * 0.05) * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
        ctx.fillStyle = '#FBFAF8';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, pulse * 2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(244, 81, 38, 0.32)';
        ctx.fill();

        // Subtle rotating 3D cube wireframe on far lower-left
        const lcx = width * 0.045 - pointer.cx * 14;
        const lcy = height * 0.78 - pointer.cy * 10;
        const proj = cubeVerts.map((v) => {
          const rv = rotatePoint(v, t * 0.007, t * 0.011, 0.2);
          const s = 340 / (340 + rv.z + 140);
          return { x: lcx + rv.x * s, y: lcy + rv.y * s };
        });
        for (const [a, b] of cubeEdges) {
          ctx.beginPath();
          ctx.moveTo(proj[a].x, proj[a].y);
          ctx.lineTo(proj[b].x, proj[b].y);
          ctx.strokeStyle = 'rgba(244, 81, 38, 0.32)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      raf = window.requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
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

    io.observe(container);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 z-0 opacity-95"
    />
  );
}

export interface SkillCardBackMeta {
  eyebrow: string;
  note: string;
  tags: string[];
  link?: { label: string; to: string; external?: boolean };
}

interface SkillCard3DProps {
  number: string;
  label: string;
  title: string;
  icon: ReactNode;
  items: { name: string; icon: ReactNode }[];
  backMeta: SkillCardBackMeta;
  isHighlighted: boolean;
  isDimmed: boolean;
  flipped: boolean;
  onToggleFlip: () => void;
  onHoverChange?: (hovering: boolean) => void;
}

/**
 * Multi-layer preserve-3d double-sided Technology Stack category card:
 * - Conic rotating burnt-orange border rim when active/hovered
 * - Cursor-tracking tilt & spotlight on front
 * - Tactile elevated skill chip plates
 * - Click/Enter/Space flips 180deg to show verified real-world application
 */
export function SkillCard3D({
  number,
  label,
  title,
  icon,
  items,
  backMeta,
  isHighlighted,
  isDimmed,
  flipped,
  onToggleFlip,
  onHoverChange,
}: SkillCard3DProps) {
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

  function handleEnter() {
    onHoverChange?.(true);
    setState((prev) => ({ ...prev, hovered: true }));
  }

  function handleLeave() {
    onHoverChange?.(false);
    setState({ rx: 0, ry: 0, px: 50, py: 50, hovered: false });
  }

  function handleClick(e: MouseEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest('a')) return;
    onToggleFlip();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onToggleFlip();
    }
  }

  const lit = state.hovered || isHighlighted || flipped;

  return (
    <div
      className={cn(
        'h-full min-h-[296px] cursor-pointer select-none rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-glow transition-opacity duration-300',
        isDimmed && !state.hovered && !flipped ? 'opacity-45' : 'opacity-100'
      )}
      style={{ perspective: '1150px' }}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={`${title} — click to ${flipped ? 'show skills' : 'flip for applied context'}`}
      onMouseMove={handleMove}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <div
        className="relative h-full w-full will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          transform: !flipped && state.hovered
            ? `rotateX(${state.rx.toFixed(2)}deg) rotateY(${state.ry.toFixed(2)}deg) translateY(-8px)`
            : !flipped && isHighlighted
              ? 'translateY(-4px)'
              : 'translateY(0px)',
          transition: !flipped && state.hovered
            ? 'transform 110ms ease-out'
            : 'transform 420ms cubic-bezier(0.2, 0, 0, 1)',
        }}
      >
        {/* Inner 3D flip rotator */}
        <div
          className="relative h-full w-full transition-transform duration-[640ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
        >
          {/* FRONT FACE */}
          <article
            aria-hidden={flipped}
            className={cn(
              'about-flip-face relative h-full w-full rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md transition-opacity duration-300',
              flipped ? 'opacity-0 pointer-events-none' : 'opacity-100'
            )}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Recessed backing plane with animated conic perimeter rim */}
            <div
              aria-hidden="true"
              className={cn(
                'about-flip-face pointer-events-none absolute inset-0 rounded-lg p-[1.5px] overflow-hidden transition-shadow duration-300',
                lit
                  ? 'shadow-[0_26px_52px_-12px_rgba(244,81,38,0.42)]'
                  : 'shadow-[0_14px_32px_-16px_rgba(0,0,0,0.72)]'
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
                      ? `radial-gradient(280px circle at ${state.px}% ${state.py}%, rgba(244, 81, 38, 0.28), transparent 65%)`
                      : 'radial-gradient(240px circle at 80% 12%, rgba(244, 81, 38, 0.2), transparent 70%)',
                  }}
                />
                <span className="font-headline text-[104px] leading-none text-burnt-orange/[0.05] absolute -bottom-4 right-2">
                  {number}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-md" style={{ transformStyle: 'preserve-3d' }}>
              {/* Top Header Row */}
              <div
                className="relative flex items-center justify-between gap-2"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 font-body text-label-sm uppercase transition-colors duration-300',
                    lit ? 'text-bright-orange' : 'text-burnt-orange'
                  )}
                  style={{ transform: 'translateZ(24px)' }}
                >
                  <span
                    className={cn(
                      'w-1.5 h-1.5 rounded-full',
                      lit ? 'bg-bright-orange animate-pulse' : 'bg-burnt-orange/70'
                    )}
                    aria-hidden="true"
                  />
                  {label}
                </span>

                <div className="relative" style={{ transform: 'translateZ(34px)' }}>
                  {lit && (
                    <span
                      aria-hidden="true"
                      className="absolute -inset-1.5 rounded-lg border border-burnt-orange/50 animate-pulse-ring pointer-events-none"
                    />
                  )}
                  <div
                    className={cn(
                      'w-10 h-10 rounded-md flex items-center justify-center border transition-all duration-300',
                      lit
                        ? 'bg-burnt-orange text-on-burnt-orange border-bright-orange shadow-[0_0_22px_rgba(244,81,38,0.58)] scale-105'
                        : 'bg-dark-espresso/90 text-burnt-orange border-dark-border'
                    )}
                  >
                    {icon}
                  </div>
                </div>
              </div>

              <h3
                className="relative font-body text-title-lg text-dark-on-surface"
                style={{ transform: 'translateZ(22px)' }}
              >
                {title}
              </h3>

              {/* Tactile 3D Skill Pill Plates */}
              <ul
                className="relative flex flex-col gap-2 font-body text-body-md"
                style={{ transform: 'translateZ(18px)' }}
              >
                {items.map((item) => (
                  <li
                    key={item.name}
                    className={cn(
                      'flex items-center gap-gutter-sm px-2.5 py-1.5 rounded-md border text-dark-on-surface transition-all duration-200',
                      lit
                        ? 'bg-deep-black/80 border-burnt-orange/40'
                        : 'bg-deep-black/50 border-dark-border/80'
                    )}
                  >
                    <span
                      className={cn(
                        'w-7 h-7 rounded-md shrink-0 flex items-center justify-center border transition-colors duration-200',
                        lit
                          ? 'bg-[#141414] border-burnt-orange/45 shadow-[0_0_12px_-3px_rgba(244,81,38,0.45)]'
                          : 'bg-[#111111] border-dark-border/80'
                      )}
                    >
                      {item.icon}
                    </span>
                    <span className="leading-snug font-medium">{item.name}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Bottom Energy Bar + Item Count + Flip Cue */}
            <div
              className="relative flex items-center gap-2.5 pt-2"
              style={{ transform: 'translateZ(14px)' }}
            >
              <div
                aria-hidden="true"
                className="flex-1 h-[2px] rounded-full bg-dark-border overflow-hidden"
              >
                <div
                  className={cn(
                    'h-full rounded-full bg-gradient-to-r from-burnt-orange via-bright-orange to-orange-glow transition-transform duration-500 origin-left',
                    lit ? 'scale-x-100' : 'scale-x-[0.22]'
                  )}
                />
              </div>
              <span
                className={cn(
                  'inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider shrink-0 transition-colors',
                  lit ? 'text-bright-orange' : 'text-dark-on-surface-variant/80'
                )}
              >
                <span>{items.length}</span>
                <RotateCw className="w-3 h-3" aria-hidden="true" />
              </span>
            </div>
          </article>

          {/* BACK FACE (verified application context — zero mirrored artifacts) */}
          <div
            aria-hidden={!flipped}
            className={cn(
              'about-flip-back absolute inset-0 h-full w-full rounded-lg p-[1.5px] overflow-hidden shadow-[0_28px_56px_-12px_rgba(244,81,38,0.45)]',
              flipped ? 'pointer-events-auto' : 'pointer-events-none'
            )}
          >
            <div className="about-conic-ring-fast absolute -inset-[65%]" />
            <div className="relative h-full w-full rounded-[7px] bg-dark-espresso p-gutter-lg flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-bright-orange">
                  {number} // {backMeta.eyebrow}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-dark-on-surface-variant">
                  Back
                  <RotateCw className="w-3 h-3" aria-hidden="true" />
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <h4 className="font-body text-title-md text-dark-on-surface">
                  {title}
                </h4>
                <p className="font-body text-body-md text-dark-on-surface-variant text-pretty leading-snug">
                  {backMeta.note}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {backMeta.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-sm bg-deep-black/75 border border-burnt-orange/45 font-mono text-[10px] text-orange-glow"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {backMeta.link && (
                <div className="pt-2 border-t border-dark-border/80">
                  {backMeta.link.external ? (
                    <a
                      href={backMeta.link.to}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={flipped ? 0 : -1}
                      className="inline-flex items-center gap-1 font-body text-[11px] font-semibold uppercase text-soft-white hover:text-burnt-orange transition-colors"
                    >
                      <span>{backMeta.link.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      to={backMeta.link.to}
                      tabIndex={flipped ? 0 : -1}
                      className="inline-flex items-center gap-1 font-body text-[11px] font-semibold uppercase text-soft-white hover:text-burnt-orange transition-colors"
                    >
                      <span>{backMeta.link.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface OrbitNodeMeta {
  name: string;
  role: string;
  appliedIn: string;
}

interface OrbitRingConfig {
  id: 'ring-1' | 'ring-2' | 'ring-3';
  shortLabel: string;
  ringTitle: string;
  trackLabel: string;
  subtitle: string;
  radiusPct: number;
  svgRadius: number;
  labelRadius: number;
  direction: 'cw' | 'ccw';
  durationSec: number;
  accentHex: string;
  accentTextClass: string;
  ringBorderClass: string;
  dotClass: string;
  badgeClass: string;
  orbSizeClass: string;
  nodes: OrbitNodeMeta[];
}

const ORBIT_RINGS: OrbitRingConfig[] = [
  {
    id: 'ring-1',
    shortLabel: '01 Core & CS',
    ringTitle: 'Languages & CS Core',
    trackLabel: '01 • CORE & CS • CW',
    subtitle: 'Core programming languages & foundational computer science.',
    radiusPct: 19,
    svgRadius: 95,
    labelRadius: 62,
    direction: 'cw',
    durationSec: 34,
    accentHex: '#FF713B',
    accentTextClass: 'text-bright-orange',
    ringBorderClass: 'border-bright-orange/45',
    dotClass: 'bg-bright-orange',
    badgeClass: 'bg-bright-orange/15 border-bright-orange/45 text-bright-orange',
    orbSizeClass: 'w-7 h-7 sm:w-9 sm:h-9',
    nodes: [
      { name: 'C', role: 'Systems Language', appliedIn: 'CS Foundations & Labs' },
      { name: 'Java', role: 'OOP Language', appliedIn: 'OOP & Problem Solving' },
      { name: 'JavaScript', role: 'Web Language', appliedIn: 'Frontend & Node APIs' },
      { name: 'TypeScript', role: 'Typed Language', appliedIn: 'SvasthNexis & Sure Savings' },
      { name: 'Data Structures', role: 'CS Core', appliedIn: 'LeetCode & Core Labs' },
      { name: 'Algorithms', role: 'CS Core', appliedIn: 'LeetCode & Optimization' },
    ],
  },
  {
    id: 'ring-2',
    shortLabel: '02 UI & 3D',
    ringTitle: 'Frontend & 3D Interfaces',
    trackLabel: '02 • FRONTEND & 3D UI • CCW',
    subtitle: 'Responsive web interfaces, styling systems, and 3D graphics.',
    radiusPct: 31,
    svgRadius: 155,
    labelRadius: 124,
    direction: 'ccw',
    durationSec: 48,
    accentHex: '#F4F0E8',
    accentTextClass: 'text-warm-ivory',
    ringBorderClass: 'border-warm-ivory/35',
    dotClass: 'bg-warm-ivory',
    badgeClass: 'bg-warm-ivory/10 border-warm-ivory/35 text-warm-ivory',
    orbSizeClass: 'w-8 h-8 sm:w-10 sm:h-10',
    nodes: [
      { name: 'HTML5', role: 'Markup Standard', appliedIn: 'Semantic Web UIs' },
      { name: 'CSS3', role: 'Styling Standard', appliedIn: 'Responsive Layouts' },
      { name: 'React.js', role: 'UI Library', appliedIn: 'SvasthNexis & Orbinetra' },
      { name: 'Next.js', role: 'React Framework', appliedIn: 'Sure Savings' },
      { name: 'Tailwind CSS', role: 'Utility Styling', appliedIn: 'All Flagship UIs' },
      { name: 'Three.js', role: '3D WebGL Engine', appliedIn: 'Orbinetra 3D Globe' },
      { name: 'Vite', role: 'Build Tooling', appliedIn: 'SvasthNexis & Orbinetra' },
    ],
  },
  {
    id: 'ring-3',
    shortLabel: '03 Data & QA',
    ringTitle: 'Backend, Data & Quality',
    trackLabel: '03 • BACKEND, DATA & QA • CW',
    subtitle: 'APIs, database modeling, caching, testing, and version control.',
    radiusPct: 43.5,
    svgRadius: 217.5,
    labelRadius: 186,
    direction: 'cw',
    durationSec: 64,
    accentHex: '#FF9B72',
    accentTextClass: 'text-orange-glow',
    ringBorderClass: 'border-orange-glow/40',
    dotClass: 'bg-orange-glow',
    badgeClass: 'bg-orange-glow/12 border-orange-glow/40 text-orange-glow',
    orbSizeClass: 'w-8 h-8 sm:w-10 sm:h-10',
    nodes: [
      { name: 'Node.js', role: 'Runtime', appliedIn: 'SvasthNexis & Orbinetra' },
      { name: 'Express', role: 'API Framework', appliedIn: 'SvasthNexis & Orbinetra' },
      { name: 'DBMS', role: 'CS & Modeling', appliedIn: 'Relational Schemas' },
      { name: 'PostgreSQL', role: 'Relational DB', appliedIn: 'Sure Savings & SvasthNexis' },
      { name: 'MongoDB', role: 'Document DB', appliedIn: 'Orbinetra Archives' },
      { name: 'Redis', role: 'Cache / Store', appliedIn: 'SvasthNexis Architecture' },
      { name: 'Vitest', role: 'Unit Testing', appliedIn: 'Sure Savings & Portfolio' },
      { name: 'Playwright', role: 'E2E Testing', appliedIn: 'Sure Savings QA' },
      { name: 'Git & GitHub', role: 'Version Control', appliedIn: 'All Public Repos' },
    ],
  },
];

const TOTAL_ORBIT_TECHS = ORBIT_RINGS.reduce((sum, r) => sum + r.nodes.length, 0);

interface ProjectOrbitFilter {
  id: 'svasthnexis' | 'sure-savings' | 'orbinetra';
  shortLabel: string;
  coreCode: string;
  title: string;
  route: string;
  techs: readonly string[];
}

const PROJECT_ORBIT_FILTERS: ProjectOrbitFilter[] = [
  {
    id: 'svasthnexis',
    shortLabel: '01 SvasthNexis',
    coreCode: '01',
    title: 'SvasthNexis',
    route: '/projects/svasthnexis',
    techs: ['TypeScript', 'React.js', 'Tailwind CSS', 'Vite', 'Node.js', 'Express', 'PostgreSQL', 'Redis', 'Vitest', 'Git & GitHub'],
  },
  {
    id: 'sure-savings',
    shortLabel: '02 Sure Savings',
    coreCode: '02',
    title: 'Sure Savings',
    route: '/projects/sure-savings',
    techs: ['TypeScript', 'React.js', 'Next.js', 'Tailwind CSS', 'PostgreSQL', 'Vitest', 'Playwright', 'Git & GitHub'],
  },
  {
    id: 'orbinetra',
    shortLabel: '03 Orbinetra',
    coreCode: '03',
    title: 'Orbinetra',
    route: '/projects/orbinetra',
    techs: ['React.js', 'Vite', 'Three.js', 'Node.js', 'Express', 'MongoDB', 'Git & GitHub'],
  },
];

const COMPASS_TICKS = Array.from({ length: 36 }, (_, i) => i * 10);
const SPEED_OPTIONS = [
  { label: '0.5×', multiplier: 2 },
  { label: '1×', multiplier: 1 },
  { label: '2×', multiplier: 0.5 },
] as const;

/**
 * Professional 3-Ring Concentric Orbital Tech Stack Architecture Radar.
 * Pure CSS GPU rotation + synchronized counter-rotation keeps every logo
 * upright with zero overlap, explicit curved ring labels, compass bezel,
 * comet pulses, project laser connection rays, speed/auto-tour controls,
 * Pause/Play toggle, and a live telemetry inspector panel.
 */
export function TechSphere3D() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [selectedRingId, setSelectedRingId] = useState<'ALL' | OrbitRingConfig['id']>('ALL');
  const [selectedProjectId, setSelectedProjectId] = useState<'NONE' | ProjectOrbitFilter['id']>('NONE');
  const [activeNode, setActiveNode] = useState<{ ringId: OrbitRingConfig['id']; name: string } | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [autoCycle, setAutoCycle] = useState(false);
  const [speedIdx, setSpeedIdx] = useState<0 | 1 | 2>(1);
  const [stageTilt, setStageTilt] = useState({ rx: 0, ry: 0 });

  const reduced = prefersReducedMotion();
  const speed = SPEED_OPTIONS[speedIdx];
  const selectedProject =
    selectedProjectId !== 'NONE'
      ? PROJECT_ORBIT_FILTERS.find((p) => p.id === selectedProjectId) ?? null
      : null;

  // Optional auto-tour cycles Ring 01 -> Ring 02 -> Ring 03 when user enables it
  useEffect(() => {
    if (!autoCycle || reduced || isPaused || activeNode || selectedProject) return;
    const ids: OrbitRingConfig['id'][] = ['ring-1', 'ring-2', 'ring-3'];
    const timer = window.setInterval(() => {
      setSelectedRingId((prev) => {
        const idx = ids.indexOf(prev as OrbitRingConfig['id']);
        return ids[(idx + 1) % ids.length];
      });
    }, 3600);
    return () => window.clearInterval(timer);
  }, [autoCycle, reduced, isPaused, activeNode, selectedProject]);

  const focusedRing =
    (activeNode && ORBIT_RINGS.find((r) => r.id === activeNode.ringId)) ||
    (selectedRingId !== 'ALL' ? ORBIT_RINGS.find((r) => r.id === selectedRingId) : null) ||
    null;

  const focusedNodeMeta =
    activeNode && focusedRing
      ? focusedRing.nodes.find((n) => n.name === activeNode.name) ?? null
      : null;

  const orbitPaused = isPaused || reduced || Boolean(activeNode);

  function handleStageMove(e: MouseEvent<HTMLDivElement>) {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setStageTilt({ rx: -py * 8, ry: px * 9 });
  }

  function isNodeMatched(ringId: OrbitRingConfig['id'], nodeName: string) {
    if (activeNode) return activeNode.ringId === ringId && activeNode.name === nodeName;
    if (selectedProject) return selectedProject.techs.includes(nodeName);
    if (selectedRingId !== 'ALL') return selectedRingId === ringId;
    return true;
  }

  function showNodeLabel(ringId: OrbitRingConfig['id'], nodeName: string) {
    if (activeNode?.ringId === ringId && activeNode?.name === nodeName) return true;
    if (selectedProject && selectedProject.techs.includes(nodeName)) return true;
    if (!selectedProject && selectedRingId === ringId) return true;
    return false;
  }

  const statusText = activeNode && focusedRing
    ? `INSPECTING: ${activeNode.name.toUpperCase()} • ${focusedRing.shortLabel.toUpperCase()} • ${focusedRing.direction === 'cw' ? '↻ CW' : '↺ CCW'}`
    : selectedProject
      ? `PROJECT MAP: ${selectedProject.title.toUpperCase()} • ${selectedProject.techs.length} CONNECTED ORBS`
      : focusedRing
        ? `ACTIVE: ${focusedRing.shortLabel.toUpperCase()} — ${focusedRing.ringTitle.toUpperCase()} • ${focusedRing.direction === 'cw' ? '↻ CW' : '↺ CCW'} • ${focusedRing.nodes.length} TECHS`
        : `ALL 3 RINGS CIRCLING • ${TOTAL_ORBIT_TECHS} TECHS • ${speed.label} SPEED`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center">
      {/* LEFT: Aerospace 3-Ring Concentric Orbital Radar with Bezel, Comets & Live Rays */}
      <div className="lg:col-span-6 flex flex-col items-center gap-3">
        <div
          className="w-full max-w-[332px] sm:max-w-[448px] lg:max-w-[492px]"
          style={{ perspective: '1100px' }}
          onMouseMove={handleStageMove}
          onMouseLeave={() => {
            setStageTilt({ rx: 0, ry: 0 });
            setActiveNode(null);
          }}
        >
          <div
            className="relative w-full aspect-square rounded-2xl bg-[radial-gradient(circle_at_center,rgba(244,81,38,0.14)_0%,rgba(13,10,9,0.96)_62%,#070707_100%)] border border-dark-border/90 overflow-hidden shadow-[inset_0_0_70px_rgba(0,0,0,0.72),0_26px_60px_-24px_rgba(244,81,38,0.35)] will-change-transform"
            style={{
              transform: `rotateX(${stageTilt.rx.toFixed(2)}deg) rotateY(${stageTilt.ry.toFixed(2)}deg)`,
              transition: stageTilt.rx === 0 && stageTilt.ry === 0 ? 'transform 420ms cubic-bezier(0.2,0,0,1)' : 'transform 120ms ease-out',
            }}
          >
            {/* Corner aerospace brackets */}
            <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 w-4 h-4 border-t-2 border-l-2 border-burnt-orange/70 rounded-tl-sm" />
            <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-2.5 w-4 h-4 border-t-2 border-r-2 border-burnt-orange/70 rounded-tr-sm" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 w-4 h-4 border-b-2 border-l-2 border-burnt-orange/70 rounded-bl-sm" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 w-4 h-4 border-b-2 border-r-2 border-burnt-orange/70 rounded-br-sm" />

            {/* Subtle HUD crosshair + radar sweep wedge */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-dark-border/55" />
              <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-dark-border/55" />
              <div
                className="absolute inset-6 rounded-full tech-radar-sweep opacity-55"
                style={{
                  animationDuration: `${(11 * speed.multiplier).toFixed(1)}s`,
                  animationPlayState: orbitPaused ? 'paused' : 'running',
                }}
              />
            </div>

            {/* Aerospace compass bezel, SVG tracks, curved annular lane labels & comet sparks */}
            <svg
              viewBox="0 0 500 500"
              className="pointer-events-none absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              <defs>
                {ORBIT_RINGS.map((ring) => (
                  <path
                    key={ring.id}
                    id={`${uid}-${ring.id}-arc`}
                    d={`M ${250 - ring.labelRadius},250 A ${ring.labelRadius},${ring.labelRadius} 0 1,1 ${250 + ring.labelRadius},250`}
                    fill="none"
                  />
                ))}
              </defs>

              {/* Outer 360° telemetry ticks */}
              <g opacity="0.42">
                {COMPASS_TICKS.map((deg) => {
                  const major = deg % 90 === 0;
                  const rad = (deg * Math.PI) / 180;
                  const r1 = major ? 236 : 240;
                  const r2 = 245;
                  return (
                    <line
                      key={deg}
                      x1={(250 + Math.cos(rad) * r1).toFixed(1)}
                      y1={(250 + Math.sin(rad) * r1).toFixed(1)}
                      x2={(250 + Math.cos(rad) * r2).toFixed(1)}
                      y2={(250 + Math.sin(rad) * r2).toFixed(1)}
                      stroke={major ? '#FF713B' : 'rgba(251,250,248,0.4)'}
                      strokeWidth={major ? 1.5 : 0.8}
                    />
                  );
                })}
                <text x="250" y="13" textAnchor="middle" fill="#FF9B72" fontSize="6.5" fontFamily="ui-monospace, monospace" fontWeight="700">000°</text>
                <text x="490" y="252" textAnchor="middle" fill="#FF9B72" fontSize="6.5" fontFamily="ui-monospace, monospace" fontWeight="700">090°</text>
                <text x="250" y="494" textAnchor="middle" fill="#FF9B72" fontSize="6.5" fontFamily="ui-monospace, monospace" fontWeight="700">180°</text>
                <text x="11" y="252" textAnchor="middle" fill="#FF9B72" fontSize="6.5" fontFamily="ui-monospace, monospace" fontWeight="700">270°</text>
              </g>

              {ORBIT_RINGS.map((ring) => {
                const isDim =
                  !selectedProject &&
                  selectedRingId !== 'ALL' &&
                  selectedRingId !== ring.id &&
                  activeNode?.ringId !== ring.id;
                const isActive =
                  focusedRing?.id === ring.id ||
                  Boolean(selectedProject && ring.nodes.some((n) => selectedProject.techs.includes(n.name)));
                return (
                  <g
                    key={ring.id}
                    style={{
                      opacity: isDim ? 0.2 : isActive ? 1 : 0.78,
                      transition: 'opacity 240ms ease',
                    }}
                  >
                    <circle
                      cx="250"
                      cy="250"
                      r={ring.svgRadius}
                      fill="none"
                      stroke={ring.accentHex}
                      strokeWidth={isActive ? 1.85 : 1.05}
                      strokeDasharray={ring.id === 'ring-2' ? '4 6' : 'none'}
                      strokeOpacity={isActive ? 0.92 : 0.36}
                    />
                    <text
                      fill={isActive ? ring.accentHex : 'rgba(251,250,248,0.62)'}
                      fontSize={ring.id === 'ring-1' ? '7.5' : '9'}
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      fontWeight="700"
                      letterSpacing="0.14em"
                    >
                      <textPath
                        href={`#${uid}-${ring.id}-arc`}
                        startOffset="50%"
                        textAnchor="middle"
                      >
                        {ring.trackLabel}
                      </textPath>
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Fast traveling photon comet dots along each ring */}
            {ORBIT_RINGS.map((ring, idx) => (
              <div
                key={`comet-${ring.id}`}
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute inset-0',
                  ring.direction === 'cw' ? 'tech-comet-ring' : 'tech-orbit-ccw'
                )}
                style={{
                  animationDuration: `${((10 + idx * 5) * speed.multiplier).toFixed(1)}s`,
                  animationPlayState: orbitPaused ? 'paused' : 'running',
                }}
              >
                <span
                  style={{
                    left: '50%',
                    top: `${50 - ring.radiusPct}%`,
                    backgroundColor: ring.accentHex,
                    boxShadow: `0 0 12px 2px ${ring.accentHex}`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full opacity-90"
                />
              </div>
            ))}

            {/* Orbiting Concentric Rings with Locked Radial Connection Rays + Upright Logo Orbs */}
            {ORBIT_RINGS.map((ring) => {
              const isRingDim =
                !selectedProject &&
                selectedRingId !== 'ALL' &&
                selectedRingId !== ring.id &&
                activeNode?.ringId !== ring.id;
              const ringAnimClass =
                ring.direction === 'cw' ? 'tech-orbit-cw' : 'tech-orbit-ccw';
              const counterAnimClass =
                ring.direction === 'cw' ? 'tech-orbit-ccw' : 'tech-orbit-cw';
              const dur = `${(ring.durationSec * speed.multiplier).toFixed(1)}s`;

              return (
                <div
                  key={ring.id}
                  className={cn(
                    'pointer-events-none absolute inset-0 transition-opacity duration-300',
                    ringAnimClass,
                    isRingDim ? 'opacity-20' : 'opacity-100'
                  )}
                  style={{
                    animationDuration: dur,
                    animationPlayState: orbitPaused ? 'paused' : 'running',
                  }}
                >
                  {ring.nodes.map((node, idx) => {
                    const angleDeg = (idx * 360) / ring.nodes.length - 90;
                    const rad = (angleDeg * Math.PI) / 180;
                    const leftPct = 50 + Math.cos(rad) * ring.radiusPct;
                    const topPct = 50 + Math.sin(rad) * ring.radiusPct;
                    const matched = isNodeMatched(ring.id, node.name);
                    const isNodeActive =
                      activeNode?.ringId === ring.id && activeNode?.name === node.name;
                    const showRay = isNodeActive || (Boolean(selectedProject) && matched);
                    const showLabel = showNodeLabel(ring.id, node.name);

                    return (
                      <div key={node.name}>
                        {/* Pure-CSS radial laser ray locked directly between Center Core and orb */}
                        {showRay && (
                          <span
                            aria-hidden="true"
                            style={{
                              width: `${ring.radiusPct}%`,
                              transform: `translateY(-50%) rotate(${angleDeg}deg)`,
                              transformOrigin: '0% 50%',
                            }}
                            className="pointer-events-none absolute left-1/2 top-1/2 h-[1.5px] bg-gradient-to-r from-burnt-orange via-bright-orange/80 to-orange-glow/30 shadow-[0_0_8px_rgba(244,81,38,0.8)]"
                          />
                        )}

                        <div
                          style={{ left: `${leftPct.toFixed(3)}%`, top: `${topPct.toFixed(3)}%` }}
                          className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2"
                        >
                          <div
                            className={cn(
                              'flex flex-col items-center',
                              counterAnimClass
                            )}
                            style={{
                              animationDuration: dur,
                              animationPlayState: orbitPaused ? 'paused' : 'running',
                            }}
                          >
                            <button
                              type="button"
                              aria-label={`${node.name} — ${ring.shortLabel}`}
                              onMouseEnter={() =>
                                setActiveNode({ ringId: ring.id, name: node.name })
                              }
                              onFocus={() =>
                                setActiveNode({ ringId: ring.id, name: node.name })
                              }
                              onClick={() =>
                                setActiveNode((prev) =>
                                  prev?.name === node.name ? null : { ringId: ring.id, name: node.name }
                                )
                              }
                              className={cn(
                                'group relative rounded-full border flex items-center justify-center transition-[transform,border-color,box-shadow,opacity,background-color] duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-bright-orange',
                                ring.orbSizeClass,
                                isNodeActive
                                  ? 'bg-deep-black border-bright-orange scale-125 shadow-[0_0_24px_rgba(244,81,38,0.9)] z-30 opacity-100'
                                  : !matched
                                    ? 'bg-[#0D0C0C]/90 border-dark-border/60 opacity-20 scale-90 z-0'
                                    : selectedProject
                                      ? 'bg-deep-black border-bright-orange/80 shadow-[0_0_16px_rgba(244,81,38,0.55)] hover:scale-110 z-20 opacity-100'
                                      : focusedRing?.id === ring.id
                                        ? cn('bg-[#141210] shadow-[0_6px_18px_rgba(0,0,0,0.75)] hover:scale-110 z-20 opacity-100', ring.ringBorderClass)
                                        : 'bg-[#111010]/95 border-dark-border/90 hover:border-burnt-orange hover:scale-110 shadow-[0_6px_14px_rgba(0,0,0,0.65)] z-10 opacity-100'
                              )}
                            >
                              <TechLogo iconKey={node.name} size="sm" />
                            </button>

                            {showLabel && (
                              <span className="mt-1 px-1.5 py-[1px] rounded bg-deep-black/95 border border-burnt-orange/50 font-mono text-[8px] font-bold text-soft-white whitespace-nowrap shadow-md pointer-events-none">
                                {node.name}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}

            {/* Central Core Hub Readout */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center justify-center text-center w-[72px] h-[72px] sm:w-[86px] sm:h-[86px] rounded-full bg-deep-black/95 border border-burnt-orange/75 shadow-[0_0_34px_rgba(244,81,38,0.45)] px-1">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-1.5 rounded-full border border-dashed border-burnt-orange/45 tech-orbit-cw"
                style={{
                  animationDuration: '18s',
                  animationPlayState: orbitPaused ? 'paused' : 'running',
                }}
              />
              {focusedNodeMeta ? (
                <>
                  <TechLogo iconKey={focusedNodeMeta.name} size="md" />
                  <span className="mt-0.5 font-mono text-[7px] sm:text-[8px] font-bold uppercase tracking-wider text-soft-white truncate max-w-[64px]">
                    {focusedNodeMeta.name}
                  </span>
                </>
              ) : selectedProject ? (
                <>
                  <span className="font-headline text-[19px] sm:text-[22px] leading-none text-bright-orange">
                    {selectedProject.coreCode}
                  </span>
                  <span className="font-mono text-[7px] font-bold uppercase tracking-wider text-soft-white leading-tight mt-0.5 truncate max-w-[68px]">
                    {selectedProject.title}
                  </span>
                  <span className="font-mono text-[6.5px] uppercase text-orange-glow">
                    {selectedProject.techs.length} Links
                  </span>
                </>
              ) : focusedRing ? (
                <>
                  <span className={cn('font-headline text-[18px] sm:text-[22px] leading-none', focusedRing.accentTextClass)}>
                    {focusedRing.shortLabel.slice(0, 2)}
                  </span>
                  <span className="font-mono text-[7px] sm:text-[8px] font-bold uppercase tracking-wider text-muted-grey leading-tight mt-0.5">
                    {focusedRing.nodes.length} Tech
                  </span>
                </>
              ) : (
                <>
                  <Layers className="w-4 h-4 text-burnt-orange mb-0.5" aria-hidden="true" />
                  <span className="font-mono text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-soft-white leading-tight">
                    Stack
                  </span>
                  <span className="font-mono text-[7px] uppercase text-orange-glow">
                    {TOTAL_ORBIT_TECHS} Items
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Live Telemetry Readout Banner directly under the Circle */}
        <div
          role="status"
          aria-live="polite"
          className="w-full max-w-[332px] sm:max-w-[448px] lg:max-w-[492px] rounded-lg bg-deep-black/90 border border-dark-border px-3 py-2 flex items-center justify-center gap-2 text-center"
        >
          <Radio
            className={cn(
              'w-3.5 h-3.5 shrink-0',
              orbitPaused ? 'text-amber-400' : 'text-emerald-400 animate-pulse'
            )}
            aria-hidden="true"
          />
          <span className="font-mono text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-soft-white truncate">
            {statusText}
          </span>
        </div>
      </div>

      {/* RIGHT: Executive Layer Inspector, Project Connector & Orbit Controls */}
      <div className="lg:col-span-6 flex flex-col gap-3">
        {/* Live Orbit Telemetry + Speed / Auto Tour / Pause Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-dark-border/80">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-wider">
            <span
              className={cn(
                'w-2 h-2 rounded-full',
                orbitPaused ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'
              )}
              aria-hidden="true"
            />
            <span className="text-soft-white">
              {orbitPaused ? 'Paused' : 'Live Orbit • 3 Rings'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Orbit Speed Switcher */}
            <div className="inline-flex items-center p-0.5 rounded-full bg-deep-black/80 border border-dark-border" role="group" aria-label="Orbit speed">
              {SPEED_OPTIONS.map((opt, idx) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setSpeedIdx(idx as 0 | 1 | 2)}
                  className={cn(
                    'px-2 py-0.5 rounded-full font-mono text-[9.5px] font-bold transition-colors',
                    speedIdx === idx
                      ? 'bg-burnt-orange text-on-burnt-orange'
                      : 'text-muted-grey hover:text-soft-white'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedProjectId('NONE');
                setAutoCycle((prev) => !prev);
              }}
              aria-pressed={autoCycle}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-mono text-[9.5px] font-bold uppercase tracking-wider transition-colors',
                autoCycle
                  ? 'bg-burnt-orange/20 border-burnt-orange text-bright-orange'
                  : 'bg-deep-black/80 border-dark-border text-dark-on-surface-variant hover:border-burnt-orange/60 hover:text-soft-white'
              )}
            >
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>Auto</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-pressed={isPaused}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-deep-black/80 border border-dark-border hover:border-burnt-orange text-dark-on-surface hover:text-bright-orange font-mono text-[9.5px] font-bold uppercase tracking-wider transition-colors"
            >
              {isPaused ? (
                <>
                  <Play className="w-3 h-3 text-burnt-orange" aria-hidden="true" />
                  <span>Play</span>
                </>
              ) : (
                <>
                  <Pause className="w-3 h-3 text-burnt-orange" aria-hidden="true" />
                  <span>Pause</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Ring Focus Filter Tabs */}
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter orbital ring layer">
            <button
              type="button"
              onClick={() => {
                setSelectedRingId('ALL');
                setSelectedProjectId('NONE');
                setActiveNode(null);
                setAutoCycle(false);
              }}
              className={cn(
                'px-2.5 py-1 rounded-full border font-mono text-[10px] font-bold uppercase tracking-wider transition-colors whitespace-nowrap',
                selectedRingId === 'ALL' && !selectedProject
                  ? 'bg-burnt-orange border-bright-orange text-on-burnt-orange'
                  : 'bg-deep-black/65 border-dark-border text-dark-on-surface-variant hover:border-burnt-orange/60 hover:text-soft-white'
              )}
            >
              All Rings
            </button>
            {ORBIT_RINGS.map((ring) => (
              <button
                key={ring.id}
                type="button"
                onClick={() => {
                  setSelectedProjectId('NONE');
                  setSelectedRingId((prev) => (prev === ring.id ? 'ALL' : ring.id));
                  setActiveNode(null);
                  setAutoCycle(false);
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[10px] font-bold uppercase tracking-wider transition-colors whitespace-nowrap',
                  !selectedProject && selectedRingId === ring.id
                    ? 'bg-burnt-orange border-bright-orange text-on-burnt-orange'
                    : 'bg-deep-black/65 border-dark-border text-dark-on-surface-variant hover:border-burnt-orange/60 hover:text-soft-white'
                )}
              >
                <span className={cn('w-1.5 h-1.5 rounded-full', !selectedProject && selectedRingId === ring.id ? 'bg-deep-black' : ring.dotClass)} aria-hidden="true" />
                <span>{ring.shortLabel}</span>
              </button>
            ))}
          </div>

          {/* Flagship Project Ray-Connector Filter Row */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Highlight technologies used by flagship project">
            <span className="font-mono text-[9px] uppercase tracking-wider text-muted-grey pr-0.5">
              Connect Project:
            </span>
            {PROJECT_ORBIT_FILTERS.map((proj) => {
              const active = selectedProjectId === proj.id;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => {
                    setSelectedRingId('ALL');
                    setAutoCycle(false);
                    setActiveNode(null);
                    setSelectedProjectId((prev) => (prev === proj.id ? 'NONE' : proj.id));
                  }}
                  className={cn(
                    'px-2.5 py-0.5 rounded-full border font-mono text-[9.5px] font-bold uppercase tracking-wider transition-colors whitespace-nowrap',
                    active
                      ? 'bg-warm-ivory text-deep-black border-soft-white shadow-[0_0_14px_rgba(244,240,232,0.35)]'
                      : 'bg-dark-surface/80 border-dark-border text-dark-on-surface-variant hover:border-burnt-orange/60 hover:text-soft-white'
                  )}
                >
                  {proj.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Node OR Selected Project Inspector Banner */}
        {focusedNodeMeta && focusedRing ? (
          <div className="rounded-lg bg-deep-black/90 border border-burnt-orange/65 border-l-4 border-l-burnt-orange px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-lg bg-dark-surface border border-dark-border flex items-center justify-center shrink-0">
                <TechLogo iconKey={focusedNodeMeta.name} size="md" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-body text-sm font-bold text-soft-white">
                    {focusedNodeMeta.name}
                  </span>
                  <span className={cn('px-1.5 py-0.5 rounded-full border font-mono text-[9px] uppercase font-bold whitespace-nowrap', focusedRing.badgeClass)}>
                    {focusedRing.shortLabel}
                  </span>
                </div>
                <p className="font-mono text-[10px] text-dark-on-surface-variant truncate">
                  {focusedNodeMeta.role} &bull; {focusedNodeMeta.appliedIn}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveNode(null)}
              className="font-mono text-[10px] uppercase text-muted-grey hover:text-soft-white shrink-0"
            >
              Clear
            </button>
          </div>
        ) : selectedProject ? (
          <div className="rounded-lg bg-deep-black/90 border border-warm-ivory/45 border-l-4 border-l-burnt-orange px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[9px] uppercase tracking-wider text-orange-glow font-bold block">
                Connected Architecture • {selectedProject.techs.length} Active Orbs
              </span>
              <p className="font-body text-xs text-soft-white font-semibold">
                {selectedProject.shortLabel} — radial beams link every stack item used.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to={selectedProject.route}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-burnt-orange text-on-burnt-orange font-mono text-[9.5px] font-bold uppercase hover:bg-bright-orange transition-colors"
              >
                <span>Case Study</span>
                <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={() => setSelectedProjectId('NONE')}
                className="font-mono text-[10px] uppercase text-muted-grey hover:text-soft-white"
              >
                Reset
              </button>
            </div>
          </div>
        ) : null}

        {/* Clear Ring-by-Ring Breakdown Legend */}
        <div className="flex flex-col gap-2.5">
          {ORBIT_RINGS.map((ring) => {
            const isDim = !selectedProject && selectedRingId !== 'ALL' && selectedRingId !== ring.id;
            const isActive =
              focusedRing?.id === ring.id ||
              Boolean(selectedProject && ring.nodes.some((n) => selectedProject.techs.includes(n.name)));
            return (
              <div
                key={ring.id}
                className={cn(
                  'rounded-lg border p-3 transition-all duration-200 flex flex-col gap-2',
                  isActive
                    ? 'bg-deep-black/90 border-burnt-orange/70 shadow-[0_10px_28px_-14px_rgba(244,81,38,0.45)]'
                    : 'bg-deep-black/50 border-dark-border/85',
                  isDim ? 'opacity-40' : 'opacity-100'
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProjectId('NONE');
                        setAutoCycle(false);
                        setSelectedRingId((prev) => (prev === ring.id ? 'ALL' : ring.id));
                      }}
                      className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-left focus:outline-none group"
                    >
                      <span className={cn('w-2 h-2 rounded-full shrink-0', ring.dotClass)} aria-hidden="true" />
                      <span className={cn('font-mono text-[10px] font-bold uppercase tracking-wider group-hover:text-bright-orange transition-colors whitespace-nowrap', ring.accentTextClass)}>
                        {ring.shortLabel}
                      </span>
                      <span className="font-body text-xs font-bold text-soft-white">
                        — {ring.ringTitle}
                      </span>
                    </button>
                    <p className="font-body text-[11px] text-dark-on-surface-variant mt-0.5">
                      {ring.subtitle}
                    </p>
                  </div>
                  <span className="font-mono text-[9px] uppercase text-muted-grey whitespace-nowrap px-2 py-0.5 rounded-full bg-dark-surface border border-dark-border/80 shrink-0">
                    {ring.direction === 'cw' ? '↻ CW' : '↺ CCW'} &bull; {ring.nodes.length}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {ring.nodes.map((node) => {
                    const isNodeActive =
                      activeNode?.ringId === ring.id && activeNode?.name === node.name;
                    const projMatch = selectedProject
                      ? selectedProject.techs.includes(node.name)
                      : true;
                    return (
                      <button
                        key={node.name}
                        type="button"
                        onMouseEnter={() =>
                          setActiveNode({ ringId: ring.id, name: node.name })
                        }
                        onMouseLeave={() => setActiveNode(null)}
                        onClick={() =>
                          setActiveNode((prev) =>
                            prev?.name === node.name ? null : { ringId: ring.id, name: node.name }
                          )
                        }
                        className={cn(
                          'inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full border font-body text-[11px] transition-all',
                          isNodeActive
                            ? 'bg-burnt-orange border-bright-orange text-on-burnt-orange font-bold'
                            : !projMatch
                              ? 'bg-dark-surface/40 border-dark-border/50 text-muted-grey/60 opacity-45'
                              : selectedProject
                                ? 'bg-deep-black border-burnt-orange/75 text-soft-white shadow-[0_0_10px_-4px_rgba(244,81,38,0.65)]'
                                : 'bg-dark-surface/90 border-dark-border/85 text-dark-on-surface hover:border-burnt-orange/70'
                        )}
                      >
                        <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-deep-black/90 shrink-0">
                          <TechLogo iconKey={node.name} size="xs" />
                        </span>
                        <span>{node.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
