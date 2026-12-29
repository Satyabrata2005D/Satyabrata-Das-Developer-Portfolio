import { useEffect, useRef } from 'react';

/**
 * Silky spring-interpolated burnt-orange cursor aura & delicate follower ring
 * on desktop pointer devices. Never intercepts clicks.
 */
export function CursorGlow() {
  const auraRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia?.('(hover: hover) and (pointer: fine)').matches
    ) {
      return;
    }

    const aura = auraRef.current;
    const ring = ringRef.current;
    if (!aura || !ring) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const auraPos = { x: target.x, y: target.y };
    const ringPos = { x: target.x, y: target.y };
    let visible = false;
    let raf = 0;

    const animate = () => {
      auraPos.x += (target.x - auraPos.x) * 0.08;
      auraPos.y += (target.y - auraPos.y) * 0.08;
      ringPos.x += (target.x - ringPos.x) * 0.22;
      ringPos.y += (target.y - ringPos.y) * 0.22;

      aura.style.transform = `translate3d(${(auraPos.x - 200).toFixed(1)}px, ${(auraPos.y - 200).toFixed(1)}px, 0)`;
      ring.style.transform = `translate3d(${(ringPos.x - 16).toFixed(1)}px, ${(ringPos.y - 16).toFixed(1)}px, 0)`;
      raf = window.requestAnimationFrame(animate);
    };

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!visible) {
        visible = true;
        aura.style.opacity = '1';
        ring.style.opacity = '1';
      }
    };

    const onLeave = () => {
      visible = false;
      aura.style.opacity = '0';
      ring.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    raf = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={auraRef}
        aria-hidden="true"
        style={{
          opacity: 0,
          background:
            'radial-gradient(circle, rgba(244, 81, 38, 0.14) 0%, rgba(255, 113, 59, 0.05) 42%, transparent 72%)',
        }}
        className="hidden lg:block fixed top-0 left-0 w-[400px] h-[400px] rounded-full pointer-events-none z-[45] transition-opacity duration-500 will-change-transform"
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="hidden lg:block fixed top-0 left-0 w-8 h-8 rounded-full border border-orange-glow/55 pointer-events-none z-[46] transition-opacity duration-300 will-change-transform"
      />
    </>
  );
}
