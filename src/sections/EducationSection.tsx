import { BookOpen, Cpu, GraduationCap, Rocket, RotateCw } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AboutWireframeCube } from '../components/About3DEffects';
import {
  InstitutionCard3D,
  TimelineCard3D,
  type TimelineBackMeta,
} from '../components/Education3DEffects';
import { AmbientOrb, Magnetic, Reveal } from '../components/Motion';
import { ExperimentsMiniCanvas } from '../components/Showcase3DEffects';
import { ACADEMIC_TIMELINE } from '../data/education';
import { PROFILE } from '../data/profile';
import { cn } from '../lib/utils';

const TIMELINE_META: Record<string, { icon: ReactNode; back: TimelineBackMeta }> = {
  '2024': {
    icon: <Rocket className="w-[18px] h-[18px]" aria-hidden="true" />,
    back: {
      statusLabel: 'Completed',
      eyebrow: 'Foundation',
      metricLabel: 'Sem 01 SGPA',
      metricValue: '7.48',
      highlights: [
        '22.0 credits • Published 20/02/2025',
        'Programming for Problem Solving (C)',
        'Engg. Math I, Physics & Basic EE',
      ],
    },
  },
  '2025': {
    icon: <BookOpen className="w-[18px] h-[18px]" aria-hidden="true" />,
    back: {
      statusLabel: 'Completed',
      eyebrow: 'Core CS',
      metricLabel: 'Peak SGPA (Sem 03)',
      metricValue: '8.56',
      highlights: [
        'Sem 02: 7.61 SGPA • DSA & Comm.',
        'Sem 03: 8.56 SGPA • Java OOP & COA',
        'Digital Electronics & Circuits Lab',
      ],
    },
  },
  '2026': {
    icon: <Cpu className="w-[18px] h-[18px]" aria-hidden="true" />,
    back: {
      statusLabel: 'Current',
      eyebrow: 'Systems Year',
      metricLabel: 'Sem 04 SGPA',
      metricValue: '7.74',
      highlights: [
        'OS, DBMS, Microprocessors & Python Lab',
        'Sem 05 grade card pending upload',
        'Flagship FinTech, HealthTech & 3D builds',
      ],
    },
  },
  '2028': {
    icon: <GraduationCap className="w-[18px] h-[18px]" aria-hidden="true" />,
    back: {
      statusLabel: 'Target',
      eyebrow: 'Graduation',
      metricLabel: 'Target Session',
      metricValue: '2024–28',
      highlights: [
        'B.Tech Electronics & Computer Science',
        'Narula Institute of Technology',
        'Autonomous • MAKAUT Affiliated',
      ],
    },
  },
};

export function EducationSection() {
  const s = PROFILE.academicStatus;
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [activeWaveIndex, setActiveWaveIndex] = useState(0);
  const [isWavePaused, setIsWavePaused] = useState(false);
  const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});
  const dominoRef = useRef<number[]>([]);

  const allFlipped = ACADEMIC_TIMELINE.every((e) => flippedMap[e.year]);

  useEffect(() => {
    const timers = dominoRef.current;
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  useEffect(() => {
    if (isWavePaused || selectedYear || allFlipped) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActiveWaveIndex((prev) => (prev + 1) % ACADEMIC_TIMELINE.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [isWavePaused, selectedYear, allFlipped]);

  function toggleCard(year: string) {
    setFlippedMap((prev) => ({ ...prev, [year]: !prev[year] }));
  }

  function triggerDominoFlip() {
    dominoRef.current.forEach((t) => window.clearTimeout(t));
    dominoRef.current = [];
    const target = !allFlipped;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setFlippedMap(Object.fromEntries(ACADEMIC_TIMELINE.map((e) => [e.year, target])));
      return;
    }
    ACADEMIC_TIMELINE.forEach((entry, idx) => {
      const id = window.setTimeout(() => {
        setFlippedMap((prev) => ({ ...prev, [entry.year]: target }));
      }, idx * 110);
      dominoRef.current.push(id);
    });
  }

  return (
    <section
      id="education"
      className="relative overflow-hidden bg-dark-surface-container-low py-section-sm lg:py-20 px-page-margin-mobile lg:px-page-margin-desktop border-t border-dark-border"
    >
      {/* Top animated laser hairline seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-dark-border beam-line z-20"
      />

      {/* Receding dark-espresso 3D perspective floor grid */}
      <div aria-hidden="true" className="skills-perspective-grid z-0 opacity-50" />

      {/* Subtle floating circuit-node canvas */}
      <ExperimentsMiniCanvas />

      <AmbientOrb className="top-12 -left-24 w-80 h-80 bg-burnt-orange/14" />
      <AmbientOrb alt className="-bottom-24 right-12 w-80 h-80 bg-burnt-orange/10" />
      <AboutWireframeCube
        size={40}
        className="hidden xl:block absolute right-[4%] top-[10%] z-[4] opacity-85"
      />

      <div className="relative z-10 portfolio-container flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div>
              <span className="inline-flex items-center gap-2 font-body text-label-sm uppercase text-burnt-orange">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-burnt-orange opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-burnt-orange" />
                </span>
                Education
              </span>
              <h2 className="font-headline text-display-lg-mobile lg:text-display-lg uppercase text-dark-on-surface skills-headline-3d">
                My Academic Journey.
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
                <span>{allFlipped ? 'Flip All Front' : 'Flip Timeline 3D'}</span>
              </button>
            </Magnetic>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
          {/* Left Holographic Institution Command Card */}
          <Reveal direction="left" className="lg:col-span-5">
            <InstitutionCard3D
              info={{
                institution: s.institution,
                affiliation: s.affiliation,
                location: s.location,
                degree: s.degree,
                branch: s.branch,
                session: s.session,
                yearSemester: s.yearSemester,
                cgpa: s.cgpa,
                logoUrl: PROFILE.collegeLogos.full,
              }}
            />
          </Reveal>

          {/* Right Interactive 3D Timeline Stage */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-md">
            {/* Connected Year Milestone Selector Track */}
            <div className="relative flex items-center justify-between px-3 py-2.5 rounded-full bg-dark-surface-container/90 border border-dark-border overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-10 right-10 top-1/2 -translate-y-1/2 h-[2px] bg-dark-border beam-line"
              />
              {ACADEMIC_TIMELINE.map((entry, idx) => {
                const active =
                  selectedYear === entry.year ||
                  (!selectedYear && idx === activeWaveIndex);
                return (
                  <button
                    key={entry.year}
                    type="button"
                    onClick={() =>
                      setSelectedYear((prev) =>
                        prev === entry.year ? null : entry.year
                      )
                    }
                    className={cn(
                      'relative z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11px] font-bold tabular-nums border transition-all duration-300',
                      active
                        ? 'bg-burnt-orange text-on-burnt-orange border-bright-orange shadow-[0_0_16px_rgba(244,81,38,0.55)] scale-105'
                        : 'bg-deep-black text-dark-on-surface-variant border-dark-border hover:border-burnt-orange/60 hover:text-dark-on-surface'
                    )}
                  >
                    <span
                      className={cn(
                        'w-1.5 h-1.5 rounded-full',
                        active ? 'bg-soft-white' : 'bg-burnt-orange/70'
                      )}
                      aria-hidden="true"
                    />
                    {entry.year}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-stretch">
              {ACADEMIC_TIMELINE.map((entry, idx) => {
                const isHighlighted =
                  selectedYear === entry.year ||
                  (!selectedYear && idx === activeWaveIndex);
                return (
                  <Reveal key={entry.year} delayMs={idx * 80} className="h-full">
                    <TimelineCard3D
                      year={entry.year}
                      title={entry.title}
                      description={entry.description}
                      icon={TIMELINE_META[entry.year].icon}
                      backMeta={TIMELINE_META[entry.year].back}
                      isHighlighted={isHighlighted}
                      flipped={!!flippedMap[entry.year]}
                      onToggleFlip={() => toggleCard(entry.year)}
                      onHoverChange={(hovering) => {
                        setIsWavePaused(hovering);
                        if (hovering && !selectedYear) setActiveWaveIndex(idx);
                      }}
                    />
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
