import { Code2, Compass, Layers, RotateCw, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AboutWireframeCube } from '../components/About3DEffects';
import { AmbientOrb, Magnetic, Reveal } from '../components/Motion';
import { ApproachCard3D } from '../components/Showcase3DEffects';
import { PROFILE } from '../data/profile';
import { cn } from '../lib/utils';

const STEP_META: Record<string, { icon: ReactNode; deliverables: readonly string[] }> = {
  '01': {
    icon: <Compass className="w-[18px] h-[18px]" aria-hidden="true" />,
    deliverables: ['Problem Framing', 'User Roles & Flows', 'Scope Boundaries'],
  },
  '02': {
    icon: <Layers className="w-[18px] h-[18px]" aria-hidden="true" />,
    deliverables: ['Data Schemas', 'API Contracts', 'Modular Boundaries'],
  },
  '03': {
    icon: <Code2 className="w-[18px] h-[18px]" aria-hidden="true" />,
    deliverables: ['Reusable Components', 'Typed Interfaces', 'Git Branching'],
  },
  '04': {
    icon: <ShieldCheck className="w-[18px] h-[18px]" aria-hidden="true" />,
    deliverables: ['Unit & E2E Tests', 'Edge-Case Review', 'Responsive QA'],
  },
};

export function ApproachSection() {
  const [activeWaveIndex, setActiveWaveIndex] = useState(0);
  const [isWavePaused, setIsWavePaused] = useState(false);
  const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});
  const dominoRef = useRef<number[]>([]);

  const allFlipped = PROFILE.approachSteps.every((s) => flippedMap[s.number]);

  useEffect(() => {
    const timers = dominoRef.current;
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  useEffect(() => {
    if (isWavePaused || allFlipped) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActiveWaveIndex((prev) => (prev + 1) % PROFILE.approachSteps.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [isWavePaused, allFlipped]);

  function toggleCard(number: string) {
    setFlippedMap((prev) => ({ ...prev, [number]: !prev[number] }));
  }

  function triggerDominoFlip() {
    dominoRef.current.forEach((t) => window.clearTimeout(t));
    dominoRef.current = [];
    const target = !allFlipped;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setFlippedMap(
        Object.fromEntries(PROFILE.approachSteps.map((s) => [s.number, target]))
      );
      return;
    }
    PROFILE.approachSteps.forEach((step, idx) => {
      const id = window.setTimeout(() => {
        setFlippedMap((prev) => ({ ...prev, [step.number]: target }));
      }, idx * 110);
      dominoRef.current.push(id);
    });
  }

  return (
    <section
      id="approach"
      className="relative overflow-hidden bg-dark-surface py-section-sm lg:py-20 px-page-margin-mobile lg:px-page-margin-desktop border-t border-dark-border"
    >
      {/* Top laser seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-dark-border beam-line z-20"
      />

      {/* Receding dark 3D floor grid */}
      <div aria-hidden="true" className="about-perspective-grid z-0 opacity-45" />

      <AmbientOrb className="top-16 -right-28 w-80 h-80 bg-burnt-orange/14" />
      <AmbientOrb alt className="-bottom-24 left-8 w-80 h-80 bg-burnt-orange/10" />
      <AboutWireframeCube
        size={40}
        reverse
        className="hidden xl:block absolute right-[4.2%] top-[14%] z-[4] opacity-85"
      />

      <div className="relative z-10 portfolio-container flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div>
              <span className="inline-flex items-center gap-2 font-body text-label-sm uppercase text-burnt-orange">
                <span className="w-1.5 h-1.5 rounded-full bg-burnt-orange animate-pulse" aria-hidden="true" />
                Methodology
              </span>
              <h2 className="font-headline text-display-lg-mobile lg:text-display-lg uppercase text-dark-on-surface about-headline-3d">
                How I Turn Ideas Into Systems.
              </h2>
            </div>

            <Magnetic strength={0.14}>
              <button
                type="button"
                onClick={triggerDominoFlip}
                className="inline-flex w-fit items-center gap-2 px-4 py-2 rounded-full border border-dark-border bg-dark-surface-container text-dark-on-surface font-mono text-[10px] uppercase tracking-wider hover:border-burnt-orange hover:text-bright-orange transition-colors"
              >
                <RotateCw
                  className={cn(
                    'w-3.5 h-3.5 transition-transform duration-500 text-burnt-orange',
                    allFlipped && 'rotate-180 text-bright-orange'
                  )}
                  aria-hidden="true"
                />
                <span>{allFlipped ? 'Flip All Front' : 'Flip Pipeline 3D'}</span>
              </button>
            </Magnetic>
          </div>
        </Reveal>

        {/* Continuous horizontal energy pipeline rail behind desktop cards */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="hidden md:block pointer-events-none absolute left-8 right-8 top-1/2 -translate-y-1/2 h-[2px] bg-dark-border/80 beam-line z-0 rounded-full"
          />
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-gutter-md lg:gap-gutter-lg items-stretch">
            {PROFILE.approachSteps.map((step, idx) => (
              <Reveal key={step.number} delayMs={idx * 85} className="h-full">
                <ApproachCard3D
                  number={step.number}
                  title={step.title}
                  description={step.description}
                  icon={STEP_META[step.number].icon}
                  deliverables={STEP_META[step.number].deliverables}
                  isActiveWave={idx === activeWaveIndex}
                  flipped={!!flippedMap[step.number]}
                  onToggleFlip={() => toggleCard(step.number)}
                  onHoverChange={(hovering) => {
                    setIsWavePaused(hovering);
                    if (hovering) setActiveWaveIndex(idx);
                  }}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
