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
import { AnimatedScore } from './Motion';
import { PortraitFrame } from './PortraitFrame';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Node3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  bright: boolean;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function rotateVec(p: Vec3, ax: number, ay: number, az: number): Vec3 {
  const y1 = p.y * Math.cos(ax) - p.z * Math.sin(ax);
  const z1 = p.y * Math.sin(ax) + p.z * Math.cos(ax);
  const x2 = p.x * Math.cos(ay) + z1 * Math.sin(ay);
  const z2 = -p.x * Math.sin(ay) + z1 * Math.cos(ay);
  const x3 = x2 * Math.cos(az) - y1 * Math.sin(az);
  const y3 = x2 * Math.sin(az) + y1 * Math.cos(az);
  return { x: x3, y: y3, z: z2 };
}

function buildIcosahedron(radius: number): { verts: Vec3[]; edges: [number, number][] } {
  const phi = (1 + Math.sqrt(5)) / 2;
  const raw: Vec3[] = [
    { x: -1, y: phi, z: 0 }, { x: 1, y: phi, z: 0 }, { x: -1, y: -phi, z: 0 }, { x: 1, y: -phi, z: 0 },
    { x: 0, y: -1, z: phi }, { x: 0, y: 1, z: phi }, { x: 0, y: -1, z: -phi }, { x: 0, y: 1, z: -phi },
    { x: phi, y: 0, z: -1 }, { x: phi, y: 0, z: 1 }, { x: -phi, y: 0, z: -1 }, { x: -phi, y: 0, z: 1 },
  ];
  const verts = raw.map((v) => {
    const len = Math.hypot(v.x, v.y, v.z);
    return { x: (v.x / len) * radius, y: (v.y / len) * radius, z: (v.z / len) * radius };
  });
  const edges: [number, number][] = [];
  for (let i = 0; i < verts.length; i++) {
    for (let j = i + 1; j < verts.length; j++) {
      const d = Math.hypot(
        verts[i].x - verts[j].x,
        verts[i].y - verts[j].y,
        verts[i].z - verts[j].z
      );
      if (d < radius * 1.15) edges.push([i, j]);
    }
  }
  return { verts, edges };
}

function buildOctahedron(radius: number): { verts: Vec3[]; edges: [number, number][] } {
  const verts: Vec3[] = [
    { x: 0, y: radius, z: 0 },
    { x: 0, y: -radius, z: 0 },
    { x: radius, y: 0, z: 0 },
    { x: -radius, y: 0, z: 0 },
    { x: 0, y: 0, z: radius },
    { x: 0, y: 0, z: -radius },
  ];
  const edges: [number, number][] = [
    [0, 2], [0, 3], [0, 4], [0, 5],
    [1, 2], [1, 3], [1, 4], [1, 5],
    [2, 4], [4, 3], [3, 5], [5, 2],
  ];
  return { verts, edges };
}

/**
 * Cinema-grade 3D Canvas Stage for the dark About Me section:
 * - Rotating 3D wireframe icosahedron + glowing vertices + dual orbital arcs
 * - Secondary floating 3D octahedron wireframe
 * - Drifting 3D depth-field lattice nodes + rising bokeh embers
 */
export function About3DBackdrop() {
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

    const ico = buildIcosahedron(96);
    const oct = buildOctahedron(48);

    const count = width < 768 ? 22 : 48;
    const nodes: Node3D[] = Array.from({ length: count }, (_, i) => ({
      x: (Math.random() - 0.5) * 980,
      y: (Math.random() - 0.5) * 600,
      z: (Math.random() - 0.5) * 440,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.2,
      vz: (Math.random() - 0.5) * 0.22,
      size: 1.3 + Math.random() * 2.1,
      bright: i % 3 === 0,
    }));

    const embers = Array.from({ length: width < 768 ? 8 : 18 }, () => ({
      x: Math.random() * 1,
      y: Math.random() * 1,
      speed: 0.00045 + Math.random() * 0.0008,
      r: 1.2 + Math.random() * 2.4,
      alpha: 0.22 + Math.random() * 0.45,
      drift: Math.random() * Math.PI * 2,
    }));

    const pointer = { tx: 0, ty: 0, cx: 0, cy: 0 };
    let t = 0;
    let raf = 0;
    let visible = false;

    const drawPoly = (
      mesh: { verts: Vec3[]; edges: [number, number][] },
      cx: number,
      cy: number,
      ax: number,
      ay: number,
      az: number,
      fov: number,
      baseAlpha: number
    ) => {
      const proj = mesh.verts.map((v) => {
        const r = rotateVec(v, ax, ay, az);
        const s = fov / (fov + r.z + 240);
        return { x: cx + r.x * s, y: cy + r.y * s, z: r.z, s };
      });
      for (const [a, b] of mesh.edges) {
        const pa = proj[a];
        const pb = proj[b];
        const depth = Math.max(0.22, Math.min(1, 0.72 - (pa.z + pb.z) / 360));
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.strokeStyle = `rgba(255, 113, 59, ${(baseAlpha * depth).toFixed(3)})`;
        ctx.lineWidth = depth > 0.65 ? 1.25 : 0.75;
        ctx.stroke();
      }
      for (const p of proj) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2 * p.s, 0, Math.PI * 2);
        ctx.fillStyle = p.z < 0 ? 'rgba(251, 250, 248, 0.78)' : 'rgba(244, 81, 38, 0.42)';
        ctx.fill();
      }
    };

    const draw = () => {
      if (!visible) return;
      t += 1;
      pointer.cx += (pointer.tx - pointer.cx) * 0.045;
      pointer.cy += (pointer.ty - pointer.cy) * 0.045;

      ctx.clearRect(0, 0, width, height);

      // Rising 3D warm embers across entire backdrop
      for (const e of embers) {
        e.y -= e.speed;
        if (e.y < -0.05) {
          e.y = 1.05;
          e.x = Math.random();
        }
        const ex = e.x * width + Math.sin(t * 0.015 + e.drift) * 18 + pointer.cx * 14;
        const ey = e.y * height;
        const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, e.r * 3.5);
        g.addColorStop(0, `rgba(255, 155, 114, ${e.alpha})`);
        g.addColorStop(1, 'rgba(244, 81, 38, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ex, ey, e.r * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Desktop flagship 3D polyhedra + tilted gyroscope orbits
      if (width >= 1024) {
        const icoX = width * 0.87 + pointer.cx * 26;
        const icoY = height * 0.21 + pointer.cy * 18;

        // Core ambient orange glow behind icosahedron
        const aura = ctx.createRadialGradient(icoX, icoY, 10, icoX, icoY, 155);
        aura.addColorStop(0, 'rgba(244, 81, 38, 0.24)');
        aura.addColorStop(0.55, 'rgba(244, 81, 38, 0.08)');
        aura.addColorStop(1, 'rgba(244, 81, 38, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(icoX, icoY, 155, 0, Math.PI * 2);
        ctx.fill();

        // Outer tilted orbital rings around icosahedron
        for (let rIdx = 0; rIdx < 2; rIdx++) {
          const rad = 128 + rIdx * 36;
          ctx.beginPath();
          const steps = 64;
          for (let i = 0; i <= steps; i++) {
            const a = (i / steps) * Math.PI * 2;
            const rp = rotateVec(
              { x: Math.cos(a) * rad, y: Math.sin(a) * rad, z: 0 },
              rIdx === 0 ? 1.12 + pointer.cy * 0.2 : 0.72 - pointer.cy * 0.16,
              t * (rIdx === 0 ? 0.0025 : -0.002) + pointer.cx * 0.28,
              rIdx === 0 ? 0.42 : -0.68
            );
            const s = 480 / (480 + rp.z + 200);
            const px = icoX + rp.x * s;
            const py = icoY + rp.y * s;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle =
            rIdx === 0 ? 'rgba(244, 81, 38, 0.42)' : 'rgba(251, 250, 248, 0.2)';
          ctx.lineWidth = rIdx === 0 ? 1.25 : 0.9;
          ctx.stroke();

          // Orbiting glowing bead
          const sa = t * (rIdx === 0 ? 0.014 : -0.011);
          const sp = rotateVec(
            { x: Math.cos(sa) * rad, y: Math.sin(sa) * rad, z: 0 },
            rIdx === 0 ? 1.12 + pointer.cy * 0.2 : 0.72 - pointer.cy * 0.16,
            t * (rIdx === 0 ? 0.0025 : -0.002) + pointer.cx * 0.28,
            rIdx === 0 ? 0.42 : -0.68
          );
          const ss = 480 / (480 + sp.z + 200);
          ctx.beginPath();
          ctx.arc(icoX + sp.x * ss, icoY + sp.y * ss, 8 * ss, 0, Math.PI * 2);
          ctx.fillStyle = rIdx === 0 ? 'rgba(255, 113, 59, 0.34)' : 'rgba(251, 250, 248, 0.22)';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(icoX + sp.x * ss, icoY + sp.y * ss, 3 * ss, 0, Math.PI * 2);
          ctx.fillStyle = rIdx === 0 ? '#FF713B' : '#FBFAF8';
          ctx.fill();
        }

        drawPoly(
          ico,
          icoX,
          icoY,
          t * 0.0045 + pointer.cy * 0.45,
          t * 0.007 + pointer.cx * 0.55,
          Math.sin(t * 0.003) * 0.24,
          480,
          0.52
        );

        // Secondary 3D floating octahedron near bottom-right whitespace
        drawPoly(
          oct,
          width * 0.91 - pointer.cx * 18,
          height * 0.84 - pointer.cy * 14,
          -t * 0.006 + pointer.cy * 0.35,
          t * 0.0085 - pointer.cx * 0.45,
          0.4,
          420,
          0.48
        );
      }

      // Drifting 3D lattice nodes
      const fov = 560;
      const lcx = width * 0.5 + pointer.cx * 26;
      const lcy = height * 0.5 + pointer.cy * 18;
      const ay = t * 0.0014 + pointer.cx * 0.16;
      const ax = pointer.cy * 0.12 + Math.sin(t * 0.0012) * 0.06;
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);
      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);

      const projected = nodes.map((n) => {
        n.x += n.vx;
        n.y += n.vy;
        n.z += n.vz;
        if (n.x > 490 || n.x < -490) n.vx *= -1;
        if (n.y > 300 || n.y < -300) n.vy *= -1;
        if (n.z > 220 || n.z < -220) n.vz *= -1;

        const rx = n.x * cosY + n.z * sinY;
        const rz1 = -n.x * sinY + n.z * cosY;
        const ry = n.y * cosX - rz1 * sinX;
        const rz = n.y * sinX + rz1 * cosX;
        const scale = fov / (fov + rz + 320);
        return {
          x: lcx + rx * scale * (width / 860),
          y: lcy + ry * scale * (height / 540),
          scale,
          bright: n.bright,
          size: n.size,
        };
      });

      const linkDist = width < 768 ? 115 : 160;
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const d = Math.hypot(
            projected[i].x - projected[j].x,
            projected[i].y - projected[j].y
          );
          if (d < linkDist) {
            const alpha = (1 - d / linkDist) * 0.2;
            ctx.beginPath();
            ctx.moveTo(projected[i].x, projected[i].y);
            ctx.lineTo(projected[j].x, projected[j].y);
            ctx.strokeStyle = `rgba(244, 81, 38, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }
      }

      for (const p of projected) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.scale, 0, Math.PI * 2);
        ctx.fillStyle = p.bright
          ? `rgba(255, 113, 59, ${(0.42 + p.scale * 0.42).toFixed(3)})`
          : `rgba(251, 250, 248, ${(0.16 + p.scale * 0.28).toFixed(3)})`;
        ctx.fill();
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

/**
 * Dark-obsidian & burnt-orange 6-faced CSS 3D wireframe cube accent.
 */
export function AboutWireframeCube({
  size = 42,
  className = '',
  reverse = false,
}: {
  size?: number;
  className?: string;
  reverse?: boolean;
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
        className={`relative ${reverse ? 'animate-cube-spin' : 'animate-cube-spin-slow'}`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          transformStyle: 'preserve-3d',
        }}
      >
        <span
          className="absolute inset-0 rounded-[4px] border border-burnt-orange/60 bg-burnt-orange/[0.08] backdrop-blur-[1px]"
          style={face(`translateZ(${half}px)`)}
        />
        <span
          className="absolute inset-0 rounded-[4px] border border-soft-white/30 bg-soft-white/[0.03]"
          style={face(`rotateY(180deg) translateZ(${half}px)`)}
        />
        <span
          className="absolute inset-0 rounded-[4px] border border-burnt-orange/45 bg-burnt-orange/[0.05]"
          style={face(`rotateY(90deg) translateZ(${half}px)`)}
        />
        <span
          className="absolute inset-0 rounded-[4px] border border-orange-glow/45 bg-dark-espresso/45"
          style={face(`rotateY(-90deg) translateZ(${half}px)`)}
        />
        <span
          className="absolute inset-0 rounded-[4px] border border-soft-white/35 bg-burnt-orange/[0.09]"
          style={face(`rotateX(90deg) translateZ(${half}px)`)}
        />
        <span
          className="absolute inset-0 rounded-[4px] border border-burnt-orange/40 bg-deep-black/45"
          style={face(`rotateX(-90deg) translateZ(${half}px)`)}
        />
      </div>
    </div>
  );
}

/**
 * Multi-layer preserve-3d holographic portrait & philosophy card.
 * Includes rotating conic perimeter rim, dual counter-rotating orbital arcs,
 * subtle rim scanline sweep, cursor-tracked glare, and recessed backing plane.
 */
interface AboutHoloPortraitProps {
  name: string;
  philosophy: string;
  locationLabel: string;
  sessionLabel: string;
}

export function AboutHoloPortrait({
  name,
  philosophy,
  locationLabel,
  sessionLabel,
}: AboutHoloPortraitProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 50, py: 50, active: false });

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    if (prefersReducedMotion()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 8,
      ry: (px - 0.5) * 9,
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
      style={{ perspective: '1250px' }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {/* Dual 3D tilted counter-rotating orbital rings behind card */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute -top-14 -right-12 w-52 h-52 rounded-full border border-burnt-orange/45 animate-orbit-tilt z-0"
      >
        <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-bright-orange shadow-[0_0_16px_rgba(255,113,59,0.95)]" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute -bottom-10 -left-10 w-40 h-40 rounded-full border border-soft-white/20 animate-orbit-reverse z-0"
      >
        <span className="absolute top-3 left-4 w-2 h-2 rounded-full bg-soft-white/80 shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
      </div>

      {/* Interactive preserve-3d frame */}
      <div
        className="relative rounded-md p-[14px] will-change-transform z-10"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
          transition: tilt.active
            ? 'transform 100ms ease-out'
            : 'transform 460ms cubic-bezier(0.2, 0, 0, 1)',
        }}
      >
        {/* Recessed backing card plane with animated conic rim glow (translateZ(-16px)) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-md p-[1.5px] overflow-hidden shadow-[0_34px_75px_rgba(0,0,0,0.72)]"
          style={{ transform: 'translateZ(-16px)' }}
        >
          <div className="about-conic-ring absolute -inset-[45%] opacity-75" />
          <div className="absolute inset-[1.5px] rounded-[5px] bg-dark-surface-container-low overflow-hidden">
            <div className="shimmer-surface w-full h-full">
              <div
                className="absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: tilt.active ? 1 : 0.45,
                  background: `radial-gradient(420px circle at ${tilt.px}% ${tilt.py}%, rgba(244, 81, 38, 0.2), transparent 65%)`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Animated HUD corner brackets floating forward */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ transform: 'translateZ(10px)' }}
        >
          <span className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-burnt-orange rounded-tl-md animate-about-corner shadow-[-4px_-4px_14px_rgba(244,81,38,0.3)]" />
          <span className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-burnt-orange rounded-tr-md animate-about-corner shadow-[4px_-4px_14px_rgba(244,81,38,0.3)]" />
          <span className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-burnt-orange rounded-bl-md animate-about-corner shadow-[-4px_4px_14px_rgba(244,81,38,0.3)]" />
          <span className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-burnt-orange rounded-br-md animate-about-corner shadow-[4px_4px_14px_rgba(244,81,38,0.3)]" />
        </div>

        {/* Portrait layer (elevated at translateZ(28px), face completely unobstructed) */}
        <div
          className="relative transition-transform duration-300 ease-out"
          style={{ transform: 'translateZ(28px)' }}
        >
          <div className="relative h-[272px] xl:h-[296px] w-full rounded-sm overflow-hidden border border-dark-border/90 bg-deep-black shadow-[0_26px_50px_-14px_rgba(0,0,0,0.82)] animate-float-soft">
            <PortraitFrame
              alt={`${name} editorial portrait`}
              objectPositionClass="object-[50%_15%]"
            />
            {/* Subtle holographic vertical scanline sweep (low opacity, unobtrusive) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-20 about-scanline opacity-60"
            />
            {/* Cursor-tracking specular light sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300 mix-blend-screen"
              style={{
                opacity: tilt.active ? 0.52 : 0,
                background: `radial-gradient(290px circle at ${tilt.px}% ${tilt.py}%, rgba(255, 196, 170, 0.58), transparent 65%)`,
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-deep-black/55 to-transparent"
            />
          </div>
        </div>

        {/* Philosophy panel (elevated at translateZ(22px)) */}
        <div
          className="relative mt-[14px] transition-transform duration-300 ease-out"
          style={{ transform: 'translateZ(22px)' }}
        >
          <div className="relative rounded-sm border border-dark-border bg-dark-surface-container/95 p-gutter-lg overflow-hidden shadow-[0_18px_36px_-14px_rgba(0,0,0,0.68)]">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[1.5px] bg-dark-border beam-line"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none select-none font-headline text-[84px] leading-none text-burnt-orange/10 absolute -top-2 right-4"
            >
              &ldquo;
            </span>

            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-body text-label-sm uppercase text-burnt-orange">
                <span className="w-1.5 h-1.5 rounded-full bg-burnt-orange animate-pulse" aria-hidden="true" />
                My Philosophy
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-dark-on-surface-variant">
                {sessionLabel}
              </span>
            </div>

            <p className="relative z-10 font-body text-body-md text-dark-on-surface mt-gutter-xs text-pretty">
              {philosophy}
            </p>

            <div className="relative z-10 mt-gutter-sm pt-gutter-sm border-t border-dark-border/80 flex items-center justify-between gap-2 text-[11px] font-mono text-dark-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-bright-orange/80" aria-hidden="true" />
                {locationLabel}
              </span>
              <span className="text-burnt-orange/90">B.Tech ECS</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Verified 3D Metric Gauge Strip (no fabricated metrics):
 * - 7.8/10 CGPA with animated SVG circular arc (78%)
 * - 3 Flagships with 3 glowing orbital pips
 * - 2028 Graduation with 2024->2028 progress arc (Sem 6 of 8)
 */
export function AboutMetrics3D({ flagshipCount }: { flagshipCount: number }) {
  const cgpaCircumference = 2 * Math.PI * 19;
  const cgpaOffset = cgpaCircumference * (1 - 0.78);

  return (
    <div className="grid grid-cols-3 gap-gutter-sm pt-1">
      {/* CGPA Gauge */}
      <div className="group relative rounded-md bg-dark-surface-container/95 border border-dark-border px-gutter-sm py-gutter-sm flex flex-col items-center justify-center gap-1.5 hover:-translate-y-1 hover:border-burnt-orange/70 hover:shadow-[0_14px_28px_-10px_rgba(244,81,38,0.35)] transition-all duration-300 overflow-hidden">
        <div className="relative w-12 h-12 flex items-center justify-center">
          <svg className="w-12 h-12 -rotate-90" viewBox="0 0 46 46" aria-hidden="true">
            <circle
              cx="23"
              cy="23"
              r="19"
              fill="none"
              stroke="rgba(48,40,35,0.9)"
              strokeWidth="3.5"
            />
            <circle
              cx="23"
              cy="23"
              r="19"
              fill="none"
              stroke="#F45126"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={cgpaCircumference}
              strokeDashoffset={cgpaOffset}
              className="drop-shadow-[0_0_6px_rgba(244,81,38,0.7)]"
            />
          </svg>
          <span className="absolute font-headline text-[17px] leading-none text-burnt-orange">
            <AnimatedScore value={7.8} decimals={1} />
          </span>
        </div>
        <p className="font-body text-[10px] uppercase tracking-wider text-dark-on-surface-variant">
          CGPA / 10
        </p>
      </div>

      {/* Flagships */}
      <div className="group relative rounded-md bg-dark-surface-container/95 border border-dark-border px-gutter-sm py-gutter-sm flex flex-col items-center justify-center gap-1.5 hover:-translate-y-1 hover:border-burnt-orange/70 hover:shadow-[0_14px_28px_-10px_rgba(244,81,38,0.35)] transition-all duration-300 overflow-hidden">
        <div className="relative h-12 flex flex-col items-center justify-center gap-1.5">
          <p className="font-headline text-[28px] leading-none text-dark-on-surface">
            {flagshipCount}
          </p>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-burnt-orange animate-pulse shadow-[0_0_8px_rgba(244,81,38,0.9)]" />
            <span
              className="w-2 h-2 rounded-full bg-bright-orange animate-pulse shadow-[0_0_8px_rgba(255,113,59,0.9)]"
              style={{ animationDelay: '350ms' }}
            />
            <span
              className="w-2 h-2 rounded-full bg-soft-white animate-pulse shadow-[0_0_8px_rgba(255,255,255,0.8)]"
              style={{ animationDelay: '700ms' }}
            />
          </div>
        </div>
        <p className="font-body text-[10px] uppercase tracking-wider text-dark-on-surface-variant">
          Flagships
        </p>
      </div>

      {/* Graduation Timeline */}
      <div className="group relative rounded-md bg-dark-surface-container/95 border border-dark-border px-gutter-sm py-gutter-sm flex flex-col items-center justify-center gap-1.5 hover:-translate-y-1 hover:border-burnt-orange/70 hover:shadow-[0_14px_28px_-10px_rgba(244,81,38,0.35)] transition-all duration-300 overflow-hidden">
        <div className="relative h-12 w-full flex flex-col items-center justify-center gap-1.5 px-1">
          <p className="font-headline text-[26px] leading-none text-dark-on-surface">
            2028
          </p>
          <div className="w-full h-1.5 rounded-full bg-dark-border overflow-hidden">
            <div className="h-full w-[62.5%] rounded-full bg-gradient-to-r from-burnt-orange to-orange-glow shadow-[0_0_8px_rgba(244,81,38,0.75)]" />
          </div>
        </div>
        <p className="font-body text-[10px] uppercase tracking-wider text-dark-on-surface-variant">
          Sem 6 of 8
        </p>
      </div>
    </div>
  );
}

/**
 * Verified back-face metadata for each About pillar card.
 */
export interface PillarBackMeta {
  eyebrow: string;
  tags: string[];
  summary: string;
  links?: { label: string; to: string; external?: boolean }[];
}

interface AboutPillar3DProps {
  number: string;
  title: string;
  description: string;
  icon: ReactNode;
  backMeta: PillarBackMeta;
  isActiveWave: boolean;
  flipped: boolean;
  onToggleFlip: () => void;
  onHoverChange?: (hovering: boolean) => void;
}

export function AboutPillar3D({
  number,
  title,
  description,
  icon,
  backMeta,
  isActiveWave,
  flipped,
  onToggleFlip,
  onHoverChange,
}: AboutPillar3DProps) {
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

  function handleCardClick(e: MouseEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement;
    if (target.closest('a')) return;
    onToggleFlip();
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
      className="h-full min-h-[214px] cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-glow rounded-lg"
      style={{ perspective: '1100px' }}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={`${title} — click to ${flipped ? 'show overview' : 'flip for stack and links'}`}
      onMouseMove={handleMove}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
    >
      {/* Outer tilt wrapper separated from flip transform */}
      <div
        className="relative h-full w-full will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          transform: !flipped && state.hovered
            ? `rotateX(${state.rx.toFixed(2)}deg) rotateY(${state.ry.toFixed(2)}deg) translateY(-6px)`
            : !flipped && isActiveWave
              ? 'translateY(-3px)'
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
              'about-flip-face relative h-full w-full rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-sm transition-opacity duration-300',
              flipped ? 'opacity-0 pointer-events-none' : 'opacity-100'
            )}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Conic glowing perimeter border shell */}
            <div
              aria-hidden="true"
              className={cn(
                'about-flip-face pointer-events-none absolute inset-0 rounded-lg p-[1.5px] overflow-hidden transition-shadow duration-300',
                lit
                  ? 'shadow-[0_24px_48px_-14px_rgba(244,81,38,0.38)]'
                  : 'shadow-[0_14px_30px_-16px_rgba(0,0,0,0.68)]'
              )}
              style={{ transform: 'translateZ(-10px)' }}
            >
              <div
                className={cn(
                  'absolute -inset-[60%] transition-opacity duration-300',
                  lit ? 'about-conic-ring-fast opacity-100' : 'bg-dark-border opacity-90'
                )}
              />
              <div className="absolute inset-[1.5px] rounded-[7px] bg-dark-surface-container overflow-hidden">
                <div
                  className="absolute inset-0 transition-opacity duration-300"
                  style={{
                    opacity: state.hovered ? 1 : isActiveWave ? 0.55 : 0,
                    background: state.hovered
                      ? `radial-gradient(290px circle at ${state.px}% ${state.py}%, rgba(244, 81, 38, 0.28), transparent 65%)`
                      : 'radial-gradient(240px circle at 85% 15%, rgba(244, 81, 38, 0.18), transparent 68%)',
                  }}
                />
                <span className="font-headline text-[90px] leading-none text-burnt-orange/[0.06] absolute -bottom-3 right-3">
                  {number}
                </span>
              </div>
            </div>

            {/* Top row: elevated number + glowing floating icon cube */}
            <div
              className="relative flex items-start justify-between gap-2"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <span
                className={cn(
                  'font-headline text-headline-md transition-all duration-300',
                  lit ? 'text-bright-orange' : 'text-burnt-orange'
                )}
                style={{ transform: 'translateZ(24px)' }}
              >
                {number}
              </span>

              <div
                className="relative"
                style={{ transform: 'translateZ(32px)' }}
              >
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
                      ? 'bg-burnt-orange text-on-burnt-orange border-bright-orange shadow-[0_0_22px_rgba(244,81,38,0.58)] scale-105'
                      : 'bg-dark-espresso/90 text-burnt-orange border-dark-border'
                  )}
                >
                  {icon}
                </div>
              </div>
            </div>

            {/* Content layer */}
            <div
              className="relative flex flex-col gap-gutter-xs"
              style={{ transform: 'translateZ(20px)' }}
            >
              <h3 className="font-body text-title-md text-dark-on-surface">
                {title}
              </h3>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                {description}
              </p>
            </div>

            {/* Bottom energy bar + discoverable FLIP micro-cue */}
            <div
              className="relative flex items-center gap-3 pt-1"
              style={{ transform: 'translateZ(14px)' }}
            >
              <div
                aria-hidden="true"
                className="flex-1 h-[2px] rounded-full bg-dark-border/80 overflow-hidden"
              >
                <div
                  className={cn(
                    'h-full rounded-full bg-gradient-to-r from-burnt-orange via-bright-orange to-orange-glow transition-transform duration-500 origin-left',
                    lit ? 'scale-x-100' : 'scale-x-[0.2]'
                  )}
                />
              </div>
              <span
                className={cn(
                  'inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider transition-colors duration-300 shrink-0',
                  lit ? 'text-bright-orange' : 'text-dark-on-surface-variant/75'
                )}
              >
                <span>Flip</span>
                <RotateCw className="w-3 h-3" aria-hidden="true" />
              </span>
            </div>
          </article>

          {/* BACK FACE (verified stack tags & real links) */}
          <div
            aria-hidden={!flipped}
            className={cn(
              'about-flip-back absolute inset-0 h-full w-full rounded-lg p-[1.5px] overflow-hidden shadow-[0_26px_54px_-12px_rgba(244,81,38,0.42)]',
              flipped ? 'pointer-events-auto' : 'pointer-events-none'
            )}
          >
            <div className="about-conic-ring-fast absolute -inset-[60%]" />
            <div className="relative h-full w-full rounded-[7px] bg-dark-espresso p-gutter-lg flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-bright-orange">
                  {number} // {backMeta.eyebrow}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-dark-on-surface-variant">
                  Back
                  <RotateCw className="w-3 h-3" aria-hidden="true" />
                </span>
              </div>

              <p className="font-body text-body-md text-dark-on-surface text-pretty leading-snug">
                {backMeta.summary}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {backMeta.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-sm bg-deep-black/75 border border-burnt-orange/40 font-mono text-[10px] text-orange-glow"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {backMeta.links && backMeta.links.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-dark-border/80">
                  {backMeta.links.map((item) =>
                    item.external ? (
                      <a
                        key={item.to}
                        href={item.to}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={flipped ? 0 : -1}
                        className="inline-flex items-center gap-1 font-body text-[11px] font-semibold uppercase text-soft-white hover:text-burnt-orange transition-colors"
                      >
                        <span>{item.label}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        key={item.to}
                        to={item.to}
                        tabIndex={flipped ? 0 : -1}
                        className="inline-flex items-center gap-1 font-body text-[11px] font-semibold uppercase text-soft-white hover:text-burnt-orange transition-colors"
                      >
                        <span>{item.label}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    )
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
