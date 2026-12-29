import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { cn } from '../lib/utils';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Scroll-triggered entrance wrapper with subtle blur-to-sharp GPU reveal.
 */
interface RevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  direction?: 'up' | 'left' | 'right' | 'zoom' | 'none';
}

export function Reveal({
  children,
  className,
  delayMs = 0,
  direction = 'up',
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(() => prefersReducedMotion());

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  const hiddenClass =
    direction === 'up'
      ? 'opacity-0 translate-y-9 scale-[0.97] blur-[3px]'
      : direction === 'left'
        ? 'opacity-0 -translate-x-10 scale-[0.98] blur-[2px]'
        : direction === 'right'
          ? 'opacity-0 translate-x-10 scale-[0.98] blur-[2px]'
          : direction === 'zoom'
            ? 'opacity-0 scale-[0.93] blur-[3px]'
            : 'opacity-0';

  const style: CSSProperties = { transitionDelay: `${delayMs}ms` };

  return (
    <div
      ref={ref}
      style={style}
      className={cn(
        'transition-[opacity,transform,filter] duration-[720ms] ease-[cubic-bezier(0.2,0,0,1)] will-change-transform',
        visible ? 'opacity-100 translate-x-0 translate-y-0 scale-100 blur-0' : hiddenClass,
        className
      )}
    >
      {children}
    </div>
  );
}

/**
 * Interactive 3D perspective tilt card with ambient cursor spotlight.
 */
interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTiltDeg?: number;
  glow?: boolean;
  liftPx?: number;
}

export function TiltCard({
  children,
  className,
  maxTiltDeg = 5.5,
  glow = true,
  liftPx = 6,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [style, setStyle] = useState<CSSProperties>({});
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50, active: false });

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    if (prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * maxTiltDeg * 2;
    const ry = (px - 0.5) * maxTiltDeg * 2;
    setStyle({
      transform: `perspective(920px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-${liftPx}px)`,
      transition: 'transform 120ms ease-out',
    });
    if (glow) setGlowPos({ x: px * 100, y: py * 100, active: true });
  }

  function handleLeave() {
    setStyle({
      transform: 'perspective(920px) rotateX(0deg) rotateY(0deg) translateY(0px)',
      transition: 'transform 420ms cubic-bezier(0.2, 0, 0, 1)',
    });
    setGlowPos((prev) => ({ ...prev, active: false }));
  }

  return (
    <div
      ref={ref}
      style={style}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={cn('relative will-change-transform', className)}
    >
      {glow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-10"
          style={{
            opacity: glowPos.active ? 1 : 0,
            background: `radial-gradient(380px circle at ${glowPos.x}% ${glowPos.y}%, rgba(244, 81, 38, 0.2), transparent 65%)`,
          }}
        />
      )}
      {children}
    </div>
  );
}

/**
 * Subtle magnetic cursor-pull wrapper for CTAs & social icons.
 */
interface MagneticProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

export function Magnetic({
  children,
  className,
  strength = 0.24,
}: MagneticProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [hovering, setHovering] = useState(false);

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    if (prefersReducedMotion()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    setHovering(true);
    setOffset({ x: dx * strength, y: dy * strength });
  }

  function handleLeave() {
    setHovering(false);
    setOffset({ x: 0, y: 0 });
  }

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`,
        transition: hovering
          ? 'transform 110ms ease-out'
          : 'transform 380ms cubic-bezier(0.2, 0, 0, 1)',
      }}
      className={cn('inline-flex will-change-transform', className)}
    >
      {children}
    </div>
  );
}

/**
 * Top hairline burnt-orange scroll progress indicator.
 */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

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

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-[60] pointer-events-none bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-burnt-orange via-bright-orange to-orange-glow origin-left shadow-[0_0_12px_rgba(244,81,38,0.85)]"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}

/**
 * Drifting ambient burnt-orange orb placed subtly inside dark sections.
 */
interface AmbientOrbProps {
  className?: string;
  alt?: boolean;
}

export function AmbientOrb({ className, alt = false }: AmbientOrbProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute rounded-full blur-[110px] bg-burnt-orange/15',
        alt ? 'animate-orb-wander-alt' : 'animate-orb-wander',
        className
      )}
    />
  );
}

/**
 * Smooth count-up numeric display for academic SGPA/CGPA (initial value is
 * always the real verified number for SEO, SSR, and tests).
 */
interface AnimatedScoreProps {
  value: number;
  decimals?: number;
  suffix?: string;
  className?: string;
}

export function AnimatedScore({
  value,
  decimals = 2,
  suffix = '',
  className,
}: AnimatedScoreProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(() => value.toFixed(decimals));
  const animatedRef = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !animatedRef.current) {
          animatedRef.current = true;
          observer.disconnect();
          const start = performance.now();
          const duration = 950;
          const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            setDisplay((value * eased).toFixed(decimals));
            if (t < 1) window.requestAnimationFrame(tick);
            else setDisplay(value.toFixed(decimals));
          };
          window.requestAnimationFrame(tick);
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value, decimals]);

  return (
    <span ref={ref} className={className}>
      {display}
      {suffix}
    </span>
  );
}
