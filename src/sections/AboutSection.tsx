import { ArrowDown, Code2, Cpu, HeartPulse, Layers, RotateCw } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  About3DBackdrop,
  AboutHoloPortrait,
  AboutMetrics3D,
  AboutPillar3D,
  AboutWireframeCube,
  type PillarBackMeta,
} from '../components/About3DEffects';
import { AmbientOrb, Magnetic, Reveal } from '../components/Motion';
import { PROFILE } from '../data/profile';
import { FLAGSHIP_PROJECTS } from '../data/projects';

const PILLAR_ICONS: Record<string, ReactNode> = {
  '01': <Layers className="w-[18px] h-[18px]" aria-hidden="true" />,
  '02': <Cpu className="w-[18px] h-[18px]" aria-hidden="true" />,
  '03': <HeartPulse className="w-[18px] h-[18px]" aria-hidden="true" />,
  '04': <Code2 className="w-[18px] h-[18px]" aria-hidden="true" />,
};

const PILLAR_BACK_META: Record<string, PillarBackMeta> = {
  '01': {
    eyebrow: 'Stack',
    summary: 'End-to-end interfaces, API layers, and modular full-stack builds.',
    tags: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Express'],
  },
  '02': {
    eyebrow: 'Patterns',
    summary: 'Structured relational schemas, role access, and resilient boundaries.',
    tags: ['PostgreSQL', 'Redis', 'RBAC', 'Audit Chains', 'REST & SSE'],
  },
  '03': {
    eyebrow: 'Flagships',
    summary: 'Multi-workspace healthcare flows and goal-protected finance systems.',
    tags: ['SvasthNexis', 'Sure Savings'],
    links: [
      { label: '01 SvasthNexis', to: '/projects/svasthnexis' },
      { label: '02 Sure Savings', to: '/projects/sure-savings' },
    ],
  },
  '04': {
    eyebrow: 'Foundations',
    summary: 'Core CS fundamentals and structured algorithmic problem solving.',
    tags: ['C', 'Java', 'DSA', 'OOP', 'DBMS'],
    links: [
      { label: 'LeetCode Profile', to: PROFILE.socials.leetcode, external: true },
    ],
  },
};

export function AboutSection() {
  const [activeWaveIndex, setActiveWaveIndex] = useState(0);
  const [isWavePaused, setIsWavePaused] = useState(false);
  const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});
  const dominoTimersRef = useRef<number[]>([]);

  const allFlipped = PROFILE.interestCards.every((c) => flippedMap[c.number]);

  useEffect(() => {
    const timers = dominoTimersRef.current;
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  useEffect(() => {
    if (isWavePaused || allFlipped) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setInterval(() => {
      setActiveWaveIndex((prev) => (prev + 1) % PROFILE.interestCards.length);
    }, 2800);

    return () => window.clearInterval(timer);
  }, [isWavePaused, allFlipped]);

  function toggleCard(number: string) {
    setFlippedMap((prev) => ({ ...prev, [number]: !prev[number] }));
  }

  function triggerDominoFlip() {
    dominoTimersRef.current.forEach((t) => window.clearTimeout(t));
    dominoTimersRef.current = [];
    const target = !allFlipped;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setFlippedMap(
        Object.fromEntries(PROFILE.interestCards.map((c) => [c.number, target]))
      );
      return;
    }
    PROFILE.interestCards.forEach((card, idx) => {
      const id = window.setTimeout(() => {
        setFlippedMap((prev) => ({ ...prev, [card.number]: target }));
      }, idx * 120);
      dominoTimersRef.current.push(id);
    });
  }

  return (
    <section
      id="about"
      className="relative overflow-hidden bg-dark-surface py-section-sm lg:py-16 lg:pt-24 px-page-margin-mobile lg:px-page-margin-desktop border-t border-dark-border"
    >
      {/* Animated burnt-orange laser hairline along top section seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-dark-border beam-line z-20"
      />

      {/* Receding dark-mode 3D perspective floor grid */}
      <div aria-hidden="true" className="about-perspective-grid z-0 opacity-70" />

      {/* Cinema 3D wireframe polyhedra + lattice + rising embers backdrop */}
      <About3DBackdrop />

      {/* Ambient depth orbs */}
      <AmbientOrb className="-top-24 -right-24 w-96 h-96" />
      <AmbientOrb alt className="-bottom-28 -left-24 w-80 h-80 bg-burnt-orange/12" />

      {/* Dual floating 3D dark-obsidian wireframe cubes */}
      <AboutWireframeCube
        size={46}
        className="hidden xl:block absolute right-[4.5%] top-[9%] z-[5] opacity-95"
      />
      <AboutWireframeCube
        size={34}
        reverse
        className="hidden xl:block absolute left-[46%] bottom-[6.5%] z-[5] opacity-85"
      />

      {/* Mobile About — compact 2x2 grid with tap-to-flip & verified metrics */}
      <div className="lg:hidden relative z-10 flex flex-col gap-gutter-lg">
        <div>
          <span className="inline-flex items-center gap-2 font-body text-label-sm uppercase text-burnt-orange">
            <span className="w-1.5 h-1.5 rounded-full bg-burnt-orange animate-pulse" aria-hidden="true" />
            About Me
          </span>
          <h2 className="font-headline text-display-lg-mobile uppercase text-dark-on-surface about-headline-3d mt-gutter-xs">
            More Than Just Code.
          </h2>
          <p className="font-body text-body-md text-dark-on-surface-variant mt-gutter-sm">
            {PROFILE.aboutMobileSummary}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-gutter-sm">
          {PROFILE.interestCards.map((card, idx) => {
            const lit = idx === activeWaveIndex || !!flippedMap[card.number];
            const isFlipped = !!flippedMap[card.number];
            const meta = PILLAR_BACK_META[card.number];
            return (
              <button
                key={card.number}
                type="button"
                aria-pressed={isFlipped}
                onClick={() => toggleCard(card.number)}
                className={`text-left relative rounded-md bg-dark-surface-container/95 border p-gutter-md overflow-hidden transition-[border-color,transform,box-shadow] duration-300 ${
                  lit
                    ? 'border-burnt-orange/75 -translate-y-0.5 shadow-[0_12px_24px_-10px_rgba(244,81,38,0.34)]'
                    : 'border-dark-border'
                }`}
              >
                {!isFlipped ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-headline text-headline-md text-burnt-orange">
                        {card.number}
                      </span>
                      <span
                        className={`w-7 h-7 rounded-sm flex items-center justify-center border transition-colors duration-300 ${
                          lit
                            ? 'bg-burnt-orange text-on-burnt-orange border-bright-orange'
                            : 'bg-dark-espresso/90 text-burnt-orange border-dark-border'
                        }`}
                      >
                        {PILLAR_ICONS[card.number]}
                      </span>
                    </div>
                    <p className="font-body text-label-lg text-dark-on-surface mt-1.5">
                      {card.mobileTitle}
                    </p>
                    <div className="mt-2 h-[2px] w-full rounded-full bg-dark-border overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r from-burnt-orange to-orange-glow transition-transform duration-500 origin-left ${
                          lit ? 'scale-x-100' : 'scale-x-[0.2]'
                        }`}
                      />
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    <span className="font-mono text-[10px] uppercase text-bright-orange">
                      {card.number} // {meta.eyebrow}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {meta.tags.slice(0, 4).map((t) => (
                        <span
                          key={t}
                          className="px-1.5 py-0.5 rounded-sm bg-deep-black/75 border border-burnt-orange/40 font-mono text-[9px] text-orange-glow"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <AboutMetrics3D flagshipCount={FLAGSHIP_PROJECTS.length} />
      </div>

      {/* Desktop About — ultra-rich 3D editorial showcase */}
      <div className="hidden lg:grid relative z-10 portfolio-container grid-cols-12 gap-gutter-xl items-start">
        <Reveal direction="left" className="col-span-5 flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <span className="inline-flex w-fit items-center gap-2 font-body text-label-sm uppercase text-burnt-orange">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-burnt-orange opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-burnt-orange" />
              </span>
              Get To Know Me
            </span>
            <h2 className="font-headline text-display-lg uppercase text-dark-on-surface about-headline-3d">
              More Than Just Code.
              <br />
              About Me.
            </h2>
          </div>

          <AboutHoloPortrait
            name={PROFILE.name}
            philosophy={PROFILE.philosophy}
            locationLabel="Kolkata, India"
            sessionLabel={PROFILE.academicStatus.session}
          />

          <AboutMetrics3D flagshipCount={FLAGSHIP_PROJECTS.length} />
        </Reveal>

        <Reveal direction="right" delayMs={100} className="col-span-7 flex flex-col gap-gutter-lg pt-1">
          {/* Intro bio with animated vertical progress rail */}
          <div className="relative pl-5 flex flex-col gap-gutter-md">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-1 bottom-1 w-[2px] rounded-full bg-dark-border overflow-hidden"
            >
              <span className="block w-full h-10 bg-gradient-to-b from-transparent via-bright-orange to-transparent about-rail-pulse" />
            </div>
            <p className="font-body text-body-lg text-dark-on-surface text-pretty max-w-prose">
              {PROFILE.aboutParagraphs[0]}
            </p>
            <p className="font-body text-body-lg text-dark-on-surface-variant text-pretty max-w-prose">
              {PROFILE.aboutParagraphs[1]}
            </p>
            <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
              {PROFILE.domainTags.map((tag) => (
                <Magnetic key={tag.label} strength={0.14}>
                  <span
                    className={
                      tag.highlighted
                        ? 'inline-flex items-center gap-1.5 px-gutter-md py-gutter-xs rounded-sm bg-dark-surface-container/95 border border-burnt-orange/50 font-body text-label-sm uppercase text-burnt-orange shadow-[0_8px_22px_-8px_rgba(244,81,38,0.4)] hover:-translate-y-0.5 hover:border-bright-orange transition-all duration-state-change cursor-default'
                        : 'inline-flex items-center gap-1.5 px-gutter-md py-gutter-xs rounded-sm bg-dark-surface-container/95 border border-dark-border font-body text-label-sm uppercase text-dark-on-surface hover:-translate-y-0.5 hover:border-burnt-orange/50 transition-all duration-state-change cursor-default'
                    }
                  >
                    {tag.highlighted && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-burnt-orange animate-pulse"
                        aria-hidden="true"
                      />
                    )}
                    {tag.label}
                  </span>
                </Magnetic>
              ))}
            </div>
          </div>

          {/* 3D Double-Sided Flippable Pillar Cards */}
          <div className="grid grid-cols-2 gap-gutter-md items-stretch">
            {PROFILE.interestCards.map((card, idx) => (
              <Reveal key={card.number} delayMs={idx * 75} className="h-full">
                <AboutPillar3D
                  number={card.number}
                  title={card.title}
                  description={card.description}
                  icon={PILLAR_ICONS[card.number]}
                  backMeta={PILLAR_BACK_META[card.number]}
                  isActiveWave={idx === activeWaveIndex}
                  flipped={!!flippedMap[card.number]}
                  onToggleFlip={() => toggleCard(card.number)}
                  onHoverChange={(hovering) => {
                    setIsWavePaused(hovering);
                    if (hovering) setActiveWaveIndex(idx);
                  }}
                />
              </Reveal>
            ))}
          </div>

          {/* Action Row: Sonar-halo Explore CTA + Interactive Domino Flip All toggle */}
          <div className="flex flex-wrap items-center gap-gutter-md">
            <Magnetic>
              <a
                href="#projects"
                className="about-cta-sonar relative group shimmer-surface inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-burnt-orange text-on-burnt-orange font-body text-label-lg uppercase hover:bg-bright-orange hover:shadow-[0_0_32px_rgba(244,81,38,0.58)] transition-all duration-state-change shadow-lg"
              >
                <span>Explore My Work</span>
                <ArrowDown
                  className="w-[18px] h-[18px] group-hover:translate-y-1 transition-transform duration-state-change"
                  aria-hidden="true"
                />
              </a>
            </Magnetic>
            <Magnetic strength={0.16}>
              <button
                type="button"
                onClick={triggerDominoFlip}
                className="group inline-flex items-center gap-2 px-gutter-md py-gutter-md rounded-full border border-dark-border bg-dark-surface-container/90 text-dark-on-surface font-body text-label-sm uppercase hover:border-burnt-orange/70 hover:text-bright-orange transition-all duration-state-change"
              >
                <RotateCw
                  className={`w-4 h-4 transition-transform duration-500 ${
                    allFlipped ? 'rotate-180 text-bright-orange' : 'group-hover:rotate-90 text-burnt-orange'
                  }`}
                  aria-hidden="true"
                />
                <span>{allFlipped ? 'Flip All Front' : 'Flip All 3D'}</span>
              </button>
            </Magnetic>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
