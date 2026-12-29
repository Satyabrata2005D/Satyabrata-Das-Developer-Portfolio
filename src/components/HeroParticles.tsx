import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  twinklePhase: number;
}

interface Meteor {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

/**
 * Interactive floating constellation + twinkling starfield + streaking meteors
 * for the burnt-orange Hero. Pauses off-screen and respects reduced motion.
 */
export function HeroParticles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let raf = 0;
    let visible = true;
    let frame = 0;
    const pointer = { x: -9999, y: -9999 };
    const particles: Particle[] = [];
    const meteors: Meteor[] = [];

    const spawnMeteor = () => {
      meteors.push({
        x: Math.random() * width * 0.9,
        y: -20,
        len: 55 + Math.random() * 65,
        speed: 4.5 + Math.random() * 3.5,
        alpha: 0.75,
      });
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      particles.length = 0;
      const count = width < 768 ? 26 : 56;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.35 - 0.14,
          r: 1.3 + Math.random() * 2.5,
          alpha: 0.25 + Math.random() * 0.55,
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }
    };

    const draw = () => {
      if (!visible) return;
      frame++;
      ctx.clearRect(0, 0, width, height);

      // Periodic subtle shooting star streaks
      if (frame % 130 === 0 && meteors.length < 3) {
        spawnMeteor();
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.speed * 0.85;
        m.y += m.speed;
        m.alpha -= 0.008;

        const grad = ctx.createLinearGradient(
          m.x,
          m.y,
          m.x - m.len * 0.85,
          m.y - m.len
        );
        grad.addColorStop(0, `rgba(251, 250, 248, ${Math.max(0, m.alpha)})`);
        grad.addColorStop(0.5, `rgba(255, 155, 114, ${Math.max(0, m.alpha * 0.55)})`);
        grad.addColorStop(1, 'rgba(251, 250, 248, 0)');

        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.len * 0.85, m.y - m.len);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.stroke();

        if (m.alpha <= 0 || m.y > height + 80 || m.x > width + 80) {
          meteors.splice(i, 1);
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.twinklePhase += 0.035;

        const dxp = p.x - pointer.x;
        const dyp = p.y - pointer.y;
        const distP = Math.hypot(dxp, dyp);
        if (distP > 0 && distP < 155) {
          const push = (1 - distP / 155) * 0.65;
          p.x += (dxp / distP) * push;
          p.y += (dyp / distP) * push;
        }

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        const twinkle = 0.68 + Math.sin(p.twinklePhase) * 0.32;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle =
          i % 4 === 0
            ? `rgba(8, 8, 8, ${p.alpha * 0.55 * twinkle})`
            : `rgba(251, 250, 248, ${p.alpha * twinkle})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(251, 250, 248, ${(1 - d / 130) * 0.22})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      raf = window.requestAnimationFrame(draw);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };
    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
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

    resize();
    spawnMeteor();
    io.observe(canvas);
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    raf = window.requestAnimationFrame(draw);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0"
    />
  );
}
