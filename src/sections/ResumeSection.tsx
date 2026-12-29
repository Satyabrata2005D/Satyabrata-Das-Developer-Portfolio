import { ArrowUpRight, Download, FileText, Lock, Shield } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { AboutWireframeCube } from '../components/About3DEffects';
import { AmbientOrb, Magnetic, Reveal } from '../components/Motion';
import { RisingEmbers } from '../components/RocketEffects';
import { ExperimentsMiniCanvas } from '../components/Showcase3DEffects';
import { RESUME_DOCUMENT } from '../data/documents';

interface ResumeSectionProps {
  onOpenDocument: (documentId: string) => void;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function ResumeVaultCard3D() {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 50, py: 50, active: false });

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    if (prefersReducedMotion()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7.5,
      ry: (px - 0.5) * 8.5,
      px: px * 100,
      py: py * 100,
      active: true,
    });
  }

  return (
    <div
      className="relative"
      style={{ perspective: '1250px' }}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0, px: 50, py: 50, active: false })}
    >
      {/* Dual subtle counter-rotating orbital arcs behind vault */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute -top-12 -right-10 w-44 h-44 rounded-full border border-burnt-orange/40 animate-orbit-tilt z-0"
      >
        <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-bright-orange shadow-[0_0_14px_rgba(255,113,59,0.95)]" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute -bottom-10 -left-10 w-36 h-36 rounded-full border border-soft-white/20 animate-orbit-reverse z-0"
      >
        <span className="absolute top-3 left-4 w-2 h-2 rounded-full bg-soft-white/80" />
      </div>

      <div
        className="relative rounded-xl p-[12px] will-change-transform z-10"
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
        {/* Recessed backing card plane with animated conic perimeter rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-xl p-[1.5px] overflow-hidden shadow-[0_34px_76px_-16px_rgba(0,0,0,0.78)]"
          style={{ transform: 'translateZ(-14px)' }}
        >
          <div className="about-conic-ring-fast absolute -inset-[55%] opacity-90" />
          <div className="absolute inset-[1.5px] rounded-[11px] bg-dark-surface-container overflow-hidden">
            <div className="shimmer-surface w-full h-full">
              <div
                className="absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: tilt.active ? 1 : 0.4,
                  background: `radial-gradient(360px circle at ${tilt.px}% ${tilt.py}%, rgba(244, 81, 38, 0.22), transparent 65%)`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Pulsing HUD corner brackets */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ transform: 'translateZ(10px)' }}
        >
          <span className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-burnt-orange rounded-tl-xl animate-about-corner" />
          <span className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-burnt-orange rounded-tr-xl animate-about-corner" />
          <span className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-burnt-orange rounded-bl-xl animate-about-corner" />
          <span className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-burnt-orange rounded-br-xl animate-about-corner" />
        </div>

        {/* Inner vault card */}
        <div
          className="relative rounded-lg bg-dark-surface-container border border-dark-border/90 overflow-hidden"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[1.5px] bg-dark-border beam-line z-20"
          />

          <div
            className="p-gutter-lg flex flex-wrap items-center justify-between gap-2 border-b border-dark-border bg-dark-surface-container"
            style={{ transform: 'translateZ(20px)' }}
          >
            <div>
              <h3 className="font-headline text-headline-md text-dark-on-surface">
                SATYABRATA DAS
              </h3>
              <p className="font-body text-body-md text-dark-on-surface-variant flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-burnt-orange shrink-0" aria-hidden="true" />
                <span>{RESUME_DOCUMENT.filename}</span>
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-xs rounded-full bg-dark-surface border border-burnt-orange/45 font-mono text-[10px] uppercase text-burnt-orange">
              <span className="w-1.5 h-1.5 rounded-full bg-burnt-orange animate-pulse" aria-hidden="true" />
              PDF Document
            </span>
          </div>

          {/* Blurred preview chamber — ALWAYS stays blur-[8px] per user privacy requirement */}
          <div
            className="relative bg-soft-white overflow-hidden"
            style={{ transform: 'translateZ(26px)' }}
          >
            <img
              src={RESUME_DOCUMENT.thumbnailPath}
              alt="Blurred preview of Satyabrata Das Resume PDF — download to view"
              className="w-full h-56 sm:h-64 object-cover object-top blur-[8px] scale-105 select-none pointer-events-none"
              draggable={false}
            />
            <div className="absolute inset-0 bg-deep-black/65 backdrop-blur-[2px] flex flex-col items-center justify-center text-center gap-gutter-sm p-gutter-md">
              {/* Laser security scanline gliding softly across blurred veil */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-16 about-scanline opacity-65"
              />
              {/* Cursor-tracking specular glass sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300 mix-blend-screen"
                style={{
                  opacity: tilt.active ? 0.35 : 0,
                  background: `radial-gradient(260px circle at ${tilt.px}% ${tilt.py}%, rgba(255, 195, 165, 0.65), transparent 65%)`,
                }}
              />

              {/* Double sonar pulse around floating Lock medallion */}
              <div className="relative flex items-center justify-center">
                <span
                  aria-hidden="true"
                  className="absolute w-14 h-14 rounded-full border border-burnt-orange/70 animate-pulse-ring"
                />
                <span
                  aria-hidden="true"
                  className="absolute w-14 h-14 rounded-full border border-orange-glow/55 animate-pulse-ring"
                  style={{ animationDelay: '1.1s' }}
                />
                <div className="relative w-12 h-12 rounded-full bg-dark-surface/95 border-2 border-burnt-orange flex items-center justify-center text-bright-orange animate-float-soft shadow-[0_0_24px_rgba(244,81,38,0.55)]">
                  <Lock className="w-5 h-5" aria-hidden="true" />
                </div>
              </div>

              <p className="relative font-mono text-[11px] font-bold uppercase text-soft-white tracking-[1.6px] inline-flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-bright-orange" aria-hidden="true" />
                <span>Preview Blurred</span>
              </p>
              <p className="relative font-body text-body-md text-warm-ivory/90 max-w-xs">
                Download the PDF to view my complete resume.
              </p>
              <a
                href={RESUME_DOCUMENT.localPath}
                download={RESUME_DOCUMENT.filename}
                className="relative group shimmer-surface inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-burnt-orange text-on-burnt-orange font-body text-label-sm uppercase hover:bg-bright-orange hover:shadow-[0_0_22px_rgba(244,81,38,0.65)] transition-all duration-state-change mt-1 shadow-lg"
              >
                <Download className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" aria-hidden="true" />
                <span>Download Resume</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ResumeSection({ onOpenDocument }: ResumeSectionProps) {
  return (
    <section
      id="resume"
      className="relative overflow-hidden bg-dark-espresso py-section-sm lg:py-20 px-page-margin-mobile lg:px-page-margin-desktop border-t border-dark-border"
    >
      {/* Top animated laser hairline seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-dark-border beam-line z-20"
      />

      {/* Receding dark-espresso 3D perspective floor grid */}
      <div aria-hidden="true" className="skills-perspective-grid z-0 opacity-50" />

      <ExperimentsMiniCanvas />
      <AmbientOrb className="-bottom-24 right-10 w-80 h-80 bg-burnt-orange/16" />
      <AmbientOrb alt className="top-12 -left-24 w-80 h-80 bg-burnt-orange/10" />
      <RisingEmbers />
      <AboutWireframeCube
        size={40}
        className="hidden xl:block absolute left-[4.2%] top-[12%] z-[4] opacity-85"
      />

      <div className="relative z-10 portfolio-container grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
        <Reveal direction="left" className="lg:col-span-6 flex flex-col gap-gutter-md">
          <span className="inline-flex w-fit items-center gap-2 font-body text-label-sm uppercase text-burnt-orange">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-burnt-orange opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-burnt-orange" />
            </span>
            Curriculum Vitae
          </span>
          <h2 className="font-headline text-display-lg-mobile lg:text-display-lg uppercase text-dark-on-surface skills-headline-3d">
            My Resume.
          </h2>

          <div className="relative pl-4 max-w-prose">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-1 bottom-1 w-[2px] rounded-full bg-dark-border overflow-hidden"
            >
              <span className="block w-full h-8 bg-gradient-to-b from-transparent via-bright-orange to-transparent about-rail-pulse" />
            </div>
            <p className="font-body text-body-md lg:text-body-lg text-dark-on-surface-variant">
              A concise overview of my education, engineering interests, technical
              skills and projects.
            </p>
          </div>

          {/* Verified factual summary pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {["B.Tech ECS '28", '3 Flagship Systems', 'NPTEL 91% Top 5%'].map((item) => (
              <span
                key={item}
                className="px-3 py-1 rounded-full bg-dark-surface-container/90 border border-dark-border font-mono text-[10px] uppercase tracking-wider text-dark-on-surface hover:border-burnt-orange/60 transition-colors"
              >
                {item}
              </span>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-gutter-sm sm:gap-gutter-md pt-gutter-sm">
            <Magnetic>
              <a
                href={RESUME_DOCUMENT.localPath}
                download={RESUME_DOCUMENT.filename}
                className="about-cta-sonar relative group w-full sm:w-auto shimmer-surface inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-md rounded-full bg-burnt-orange text-on-burnt-orange font-body text-label-lg uppercase hover:bg-bright-orange hover:shadow-[0_0_28px_rgba(244,81,38,0.55)] transition-all duration-state-change shadow-lg"
              >
                <Download className="w-[18px] h-[18px] group-hover:translate-y-0.5 transition-transform" aria-hidden="true" />
                <span>
                  <span className="lg:hidden">Download Resume PDF</span>
                  <span className="hidden lg:inline">Download Resume</span>
                </span>
              </a>
            </Magnetic>
            <Magnetic strength={0.14}>
              <button
                type="button"
                onClick={() => onOpenDocument('resume')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-md rounded-full border border-dark-border bg-dark-surface-container/80 text-dark-on-surface font-body text-label-lg uppercase hover:border-burnt-orange hover:text-bright-orange transition-all duration-state-change"
              >
                <span>View Full Resume</span>
                <ArrowUpRight className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </Magnetic>
          </div>
        </Reveal>

        <Reveal direction="right" delayMs={100} className="lg:col-span-6">
          <ResumeVaultCard3D />
        </Reveal>
      </div>
    </section>
  );
}
