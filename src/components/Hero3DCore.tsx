import { useEffect, useRef } from 'react';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function rotatePoint(p: Vec3, ax: number, ay: number, az: number): Vec3 {
  const y = p.y * Math.cos(ax) - p.z * Math.sin(ax);
  let z = p.y * Math.sin(ax) + p.z * Math.cos(ax);
  let x = p.x;
  const x2 = x * Math.cos(ay) + z * Math.sin(ay);
  z = -x * Math.sin(ay) + z * Math.cos(ay);
  x = x2;
  const x3 = x * Math.cos(az) - y * Math.sin(az);
  const y3 = x * Math.sin(az) + y * Math.cos(az);
  return { x: x3, y: y3, z };
}

/**
 * Hero centerpiece: true 3D perspective-projected geodesic wireframe sphere
 * + inner translucent core + connected icosahedral nodes + aerospace radar
 * reticle ticks + triple-axis gyroscope orbital rings with comet trails.
 */
export function Hero3DCore() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 410;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const fov = 420;
    const R = 78;

    const latRings: Vec3[][] = [];
    for (const latDeg of [-52, -26, 0, 26, 52]) {
      const lat = (latDeg * Math.PI) / 180;
      const ring: Vec3[] = [];
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const lon = (i / steps) * Math.PI * 2;
        ring.push({
          x: R * Math.cos(lat) * Math.cos(lon),
          y: R * Math.sin(lat),
          z: R * Math.cos(lat) * Math.sin(lon),
        });
      }
      latRings.push(ring);
    }

    const lonRings: Vec3[][] = [];
    for (let m = 0; m < 6; m++) {
      const lon = (m / 6) * Math.PI;
      const ring: Vec3[] = [];
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const lat = (i / steps) * Math.PI * 2;
        ring.push({
          x: R * Math.sin(lat) * Math.cos(lon),
          y: R * Math.cos(lat),
          z: R * Math.sin(lat) * Math.sin(lon),
        });
      }
      lonRings.push(ring);
    }

    const innerPts: Vec3[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < 20; i++) {
      const y = 1 - (i / 19) * 2;
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      innerPts.push({
        x: Math.cos(theta) * rad * 42,
        y: y * 42,
        z: Math.sin(theta) * rad * 42,
      });
    }

    // Outer nested wireframe octahedron cage counter-rotating around the sphere
    const cageR = 96;
    const cageVerts: Vec3[] = [
      { x: 0, y: cageR, z: 0 }, { x: 0, y: -cageR, z: 0 },
      { x: cageR, y: 0, z: 0 }, { x: -cageR, y: 0, z: 0 },
      { x: 0, y: 0, z: cageR }, { x: 0, y: 0, z: -cageR },
    ];
    const cageEdges: [number, number][] = [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 4], [4, 3], [3, 5], [5, 2],
    ];

    const orbits = [
      { radius: 112, tiltX: 1.12, tiltZ: 0.35, speed: 0.014, color: 'rgba(251,250,248,0.78)', satColor: '#FBFAF8', satSize: 5.0 },
      { radius: 136, tiltX: 0.65, tiltZ: -0.78, speed: -0.011, color: 'rgba(8,8,8,0.42)', satColor: '#080808', satSize: 4.4 },
      { radius: 158, tiltX: 1.42, tiltZ: 1.1, speed: 0.0085, color: 'rgba(255,215,196,0.62)', satColor: '#FBFAF8', satSize: 4.0 },
      { radius: 184, tiltX: 0.92, tiltZ: 0.14, speed: -0.0065, color: 'rgba(251,250,248,0.34)', satColor: '#FF9B72', satSize: 3.4 },
    ];

    const project = (p: Vec3) => {
      const scale = fov / (fov + p.z + 180);
      return { x: cx + p.x * scale, y: cy + p.y * scale, scale, z: p.z };
    };

    let t = 0;
    let raf = 0;
    let visible = true;
    const pointer = { tx: 0, ty: 0, cx: 0, cy: 0 };

    const drawRing = (pts: Vec3[], ax: number, ay: number, az: number, baseAlpha: number, isDark = false) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = rotatePoint(pts[i], ax, ay, az);
        const b = rotatePoint(pts[i + 1], ax, ay, az);
        const pa = project(a);
        const pb = project(b);
        const depthNorm = Math.max(0.18, Math.min(1, (1 - (a.z + b.z) / (2 * R * 1.4)) * 0.68));
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.strokeStyle = isDark
          ? `rgba(8, 8, 8, ${baseAlpha * depthNorm})`
          : `rgba(251, 250, 248, ${baseAlpha * depthNorm})`;
        ctx.lineWidth = depthNorm > 0.6 ? 1.35 : 0.72;
        ctx.stroke();
      }
    };

    const draw = () => {
      if (!visible) return;
      t += 1;
      pointer.cx += (pointer.tx - pointer.cx) * 0.055;
      pointer.cy += (pointer.ty - pointer.cy) * 0.055;

      ctx.clearRect(0, 0, size, size);

      // Pulsing core aura + expanding sonar shockwave rings
      const pulse = 1 + Math.sin(t * 0.03) * 0.06;
      const aura = ctx.createRadialGradient(cx, cy, 8, cx, cy, 148 * pulse);
      aura.addColorStop(0, 'rgba(251, 250, 248, 0.38)');
      aura.addColorStop(0.45, 'rgba(255, 190, 160, 0.17)');
      aura.addColorStop(1, 'rgba(255, 155, 114, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, 148 * pulse, 0, Math.PI * 2);
      ctx.fill();

      for (let w = 0; w < 2; w++) {
        const phase = ((t * 0.0055 + w * 0.5) % 1);
        const waveR = 54 + phase * 136;
        ctx.beginPath();
        ctx.arc(cx, cy, waveR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(251, 250, 248, ${((1 - phase) * 0.28).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      const ax = t * 0.0045 + pointer.cy * 0.55;
      const ay = t * 0.008 + pointer.cx * 0.78;
      const az = Math.sin(t * 0.0032) * 0.24;

      // Outer counter-rotating octahedron cage
      const cageProj = cageVerts.map((v) =>
        project(rotatePoint(v, -ax * 0.72, -ay * 0.85, az * 1.4))
      );
      for (const [a, b] of cageEdges) {
        const pa = cageProj[a];
        const pb = cageProj[b];
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = 'rgba(251, 250, 248, 0.24)';
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
      ctx.setLineDash([]);
      for (const p of cageProj) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2 * p.scale, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 224, 205, 0.75)';
        ctx.fill();
      }

      // Aerospace rotating degree reticle ticks around outer ring
      const tickCount = 48;
      const tickR = 178;
      const tickRot = t * 0.0028;
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < tickCount; i++) {
        const a = (i / tickCount) * Math.PI * 2 + tickRot;
        const major = i % 6 === 0;
        const r0 = major ? tickR - 8 : tickR - 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        ctx.lineTo(Math.cos(a) * tickR, Math.sin(a) * tickR);
        ctx.strokeStyle = major ? 'rgba(251, 250, 248, 0.5)' : 'rgba(8, 8, 8, 0.22)';
        ctx.lineWidth = major ? 1.5 : 0.9;
        ctx.stroke();
      }
      ctx.restore();

      // Translucent glass sphere inner shading
      const glass = ctx.createRadialGradient(cx - 20, cy - 22, 6, cx, cy, 56);
      glass.addColorStop(0, 'rgba(251, 250, 248, 0.34)');
      glass.addColorStop(0.65, 'rgba(255, 155, 114, 0.14)');
      glass.addColorStop(1, 'rgba(8, 8, 8, 0.12)');
      ctx.fillStyle = glass;
      ctx.beginPath();
      ctx.arc(cx, cy, 56, 0, Math.PI * 2);
      ctx.fill();

      // Geodesic wireframe sphere
      latRings.forEach((ring, idx) => drawRing(ring, ax, ay, az, idx === 2 ? 0.65 : 0.38));
      lonRings.forEach((ring, idx) => drawRing(ring, ax, ay, az, 0.36, idx % 3 === 0));

      // Connected neural/core inner vertices
      const projectedInner = innerPts.map((pt) => project(rotatePoint(pt, -ax * 1.35, ay * 1.55, az)));
      for (let i = 0; i < projectedInner.length; i++) {
        for (let j = i + 1; j < projectedInner.length; j++) {
          const d = Math.hypot(projectedInner[i].x - projectedInner[j].x, projectedInner[i].y - projectedInner[j].y);
          if (d < 46) {
            ctx.beginPath();
            ctx.moveTo(projectedInner[i].x, projectedInner[i].y);
            ctx.lineTo(projectedInner[j].x, projectedInner[j].y);
            ctx.strokeStyle = 'rgba(251, 250, 248, 0.42)';
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
        ctx.beginPath();
        ctx.arc(projectedInner[i].x, projectedInner[i].y, 2.3 * projectedInner[i].scale, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? '#080808' : '#FBFAF8';
        ctx.fill();
      }

      // Triple tilted gyroscope orbital rings + comet trails + glowing satellites
      for (const orb of orbits) {
        const segs = 76;
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          const pt = rotatePoint(
            { x: Math.cos(a) * orb.radius, y: Math.sin(a) * orb.radius, z: 0 },
            orb.tiltX + pointer.cy * 0.28,
            t * 0.0022 + pointer.cx * 0.38,
            orb.tiltZ
          );
          const pr = project(pt);
          if (i === 0) ctx.moveTo(pr.x, pr.y);
          else ctx.lineTo(pr.x, pr.y);
        }
        ctx.strokeStyle = orb.color;
        ctx.lineWidth = 1.3;
        ctx.stroke();

        // Trailing comet arc behind each satellite
        const sa = t * orb.speed * 1.45;
        const dir = orb.speed > 0 ? -1 : 1;
        for (let step = 1; step <= 8; step++) {
          const ta0 = sa + dir * (step - 1) * 0.09;
          const ta1 = sa + dir * step * 0.09;
          const p0 = project(
            rotatePoint(
              { x: Math.cos(ta0) * orb.radius, y: Math.sin(ta0) * orb.radius, z: 0 },
              orb.tiltX + pointer.cy * 0.28,
              t * 0.0022 + pointer.cx * 0.38,
              orb.tiltZ
            )
          );
          const p1 = project(
            rotatePoint(
              { x: Math.cos(ta1) * orb.radius, y: Math.sin(ta1) * orb.radius, z: 0 },
              orb.tiltX + pointer.cy * 0.28,
              t * 0.0022 + pointer.cx * 0.38,
              orb.tiltZ
            )
          );
          const alpha = (1 - step / 9) * 0.72;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = orb.satColor === '#080808'
            ? `rgba(8, 8, 8, ${alpha.toFixed(3)})`
            : `rgba(251, 250, 248, ${alpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(1, (1 - step / 9) * 3.6);
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        const satPt = rotatePoint(
          { x: Math.cos(sa) * orb.radius, y: Math.sin(sa) * orb.radius, z: 0 },
          orb.tiltX + pointer.cy * 0.28,
          t * 0.0022 + pointer.cx * 0.38,
          orb.tiltZ
        );
        const satP = project(satPt);

        ctx.beginPath();
        ctx.arc(satP.x, satP.y, orb.satSize * 2.4 * satP.scale, 0, Math.PI * 2);
        ctx.fillStyle = orb.satColor === '#080808' ? 'rgba(8,8,8,0.22)' : 'rgba(251,250,248,0.4)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(satP.x, satP.y, orb.satSize * satP.scale, 0, Math.PI * 2);
        ctx.fillStyle = orb.satColor;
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
      { threshold: 0.05 }
    );

    io.observe(canvas);
    window.addEventListener('pointermove', onMove, { passive: true });
    raf = window.requestAnimationFrame(draw);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none select-none"
    />
  );
}

/**
 * Floating 3D wireframe polyhedron satellite (octahedron or tetrahedron)
 * with tilted orbital ring to balance the outer Hero sky.
 */
export function HeroPolySatellite({
  variant = 'octahedron',
  size = 132,
  className = '',
}: {
  variant?: 'octahedron' | 'tetrahedron';
  size?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.27;

    const verts: Vec3[] =
      variant === 'octahedron'
        ? [
          { x: 0, y: r, z: 0 }, { x: 0, y: -r, z: 0 },
          { x: r, y: 0, z: 0 }, { x: -r, y: 0, z: 0 },
          { x: 0, y: 0, z: r }, { x: 0, y: 0, z: -r },
        ]
        : [
          { x: r, y: r, z: r }, { x: r, y: -r, z: -r },
          { x: -r, y: r, z: -r }, { x: -r, y: -r, z: r },
        ].map((v) => {
          const l = Math.hypot(v.x, v.y, v.z);
          return { x: (v.x / l) * r * 1.05, y: (v.y / l) * r * 1.05, z: (v.z / l) * r * 1.05 };
        });

    const edges: [number, number][] =
      variant === 'octahedron'
        ? [
          [0, 2], [0, 3], [0, 4], [0, 5],
          [1, 2], [1, 3], [1, 4], [1, 5],
          [2, 4], [4, 3], [3, 5], [5, 2],
        ]
        : [
          [0, 1], [0, 2], [0, 3],
          [1, 2], [2, 3], [3, 1],
        ];

    let t = variant === 'octahedron' ? 0 : 120;
    let raf = 0;
    let visible = true;

    const draw = () => {
      if (!visible) return;
      t += 1;
      ctx.clearRect(0, 0, size, size);

      const orbR = r * 1.48;
      ctx.beginPath();
      for (let i = 0; i <= 52; i++) {
        const a = (i / 52) * Math.PI * 2;
        const p = rotatePoint(
          { x: Math.cos(a) * orbR, y: Math.sin(a) * orbR, z: 0 },
          1.12,
          t * 0.004,
          variant === 'octahedron' ? 0.55 : -0.65
        );
        const s = 280 / (280 + p.z + 120);
        const px = cx + p.x * s;
        const py = cy + p.y * s;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(251, 250, 248, 0.34)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const ax = t * (variant === 'octahedron' ? 0.009 : -0.007);
      const ay = t * (variant === 'octahedron' ? 0.013 : 0.011);
      const proj = verts.map((v) => {
        const rv = rotatePoint(v, ax, ay, 0.28);
        const s = 280 / (280 + rv.z + 120);
        return { x: cx + rv.x * s, y: cy + rv.y * s, z: rv.z, s };
      });

      for (const [a, b] of edges) {
        const pa = proj[a];
        const pb = proj[b];
        const d = Math.max(0.28, Math.min(1, 0.72 - (pa.z + pb.z) / (r * 3)));
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.strokeStyle =
          variant === 'octahedron'
            ? `rgba(251, 250, 248, ${(d * 0.85).toFixed(3)})`
            : `rgba(8, 8, 8, ${(d * 0.58).toFixed(3)})`;
        ctx.lineWidth = d > 0.65 ? 1.5 : 0.9;
        ctx.stroke();
      }

      for (const p of proj) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5 * p.s, 0, Math.PI * 2);
        ctx.fillStyle = variant === 'octahedron' ? '#FBFAF8' : '#080808';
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
      { threshold: 0.05 }
    );
    io.observe(canvas);
    raf = window.requestAnimationFrame(draw);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [variant, size]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}

/**
 * True 6-faced CSS 3D tumbling translucent cube with subtle core pip.
 */
export function FloatingCube3D({
  size = 44,
  className = '',
  slow = false,
}: {
  size?: number;
  className?: string;
  slow?: boolean;
}) {
  const half = size / 2;
  const faceStyle = (transform: string) => ({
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
        className={`relative ${slow ? 'animate-cube-spin-slow' : 'animate-cube-spin'}`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          transformStyle: 'preserve-3d',
        }}
      >
        <span
          className="absolute inset-0 border border-soft-white/65 bg-soft-white/12 backdrop-blur-[2px] rounded-[4px]"
          style={faceStyle(`translateZ(${half}px)`)}
        />
        <span
          className="absolute inset-0 border border-soft-white/45 bg-soft-white/6 rounded-[4px]"
          style={faceStyle(`rotateY(180deg) translateZ(${half}px)`)}
        />
        <span
          className="absolute inset-0 border border-deep-black/30 bg-deep-black/12 rounded-[4px]"
          style={faceStyle(`rotateY(90deg) translateZ(${half}px)`)}
        />
        <span
          className="absolute inset-0 border border-soft-white/50 bg-soft-white/10 rounded-[4px]"
          style={faceStyle(`rotateY(-90deg) translateZ(${half}px)`)}
        />
        <span
          className="absolute inset-0 border border-soft-white/70 bg-soft-white/18 rounded-[4px]"
          style={faceStyle(`rotateX(90deg) translateZ(${half}px)`)}
        />
        <span
          className="absolute inset-0 border border-deep-black/35 bg-deep-black/18 rounded-[4px]"
          style={faceStyle(`rotateX(-90deg) translateZ(${half}px)`)}
        />
        {/* Inner glowing volumetric diamond core hovering inside the cube */}
        <span
          className="absolute left-1/2 top-1/2 rounded-[2px] bg-soft-white/90 shadow-[0_0_12px_rgba(255,255,255,0.9)]"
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
