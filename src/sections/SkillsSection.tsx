import { Code2, Database, Globe, Orbit, RotateCw, Rows3, Terminal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AboutWireframeCube } from '../components/About3DEffects';
import { AmbientOrb, Magnetic, Reveal } from '../components/Motion';
import {
  SkillCard3D,
  Skills3DBackdrop,
  TechSphere3D,
  type SkillCardBackMeta,
} from '../components/Skills3DEffects';
import { SkillItemIcon, TechLogo } from '../components/TechIcons';
import { PROFILE } from '../data/profile';
import { FEATURED_PROJECT_TECHNOLOGIES, SKILL_CATEGORIES } from '../data/skills';
import { cn } from '../lib/utils';

function CategoryIcon({ iconKey }: { iconKey: string }) {
  const cls = 'w-[18px] h-[18px] shrink-0';
  switch (iconKey) {
    case 'code':
      return <Code2 className={cls} aria-hidden="true" />;
    case 'web':
      return <Globe className={cls} aria-hidden="true" />;
    case 'database':
      return <Database className={cls} aria-hidden="true" />;
    default:
      return <Terminal className={cls} aria-hidden="true" />;
  }
}

const MARQUEE_ITEMS = [
  ...FEATURED_PROJECT_TECHNOLOGIES,
  'TypeScript',
  'React.js',
  'Java',
  'C',
  'DSA',
  'Git & GitHub',
];

const SKILL_BACK_META: Record<string, SkillCardBackMeta> = {
  '01': {
    eyebrow: 'Applied In',
    note: 'Primary languages powering flagship systems, APIs, and academic problem solving.',
    tags: ['SvasthNexis', 'Sure Savings', 'Orbinetra', 'Academic Labs'],
    link: { label: '01 SvasthNexis', to: '/projects/svasthnexis' },
  },
  '02': {
    eyebrow: 'Applied In',
    note: 'Component-driven responsive UIs, semantic accessibility, and design-token styling.',
    tags: ['React 18', 'Responsive Grid', 'Design Tokens', 'Case Studies'],
    link: { label: '02 Sure Savings', to: '/projects/sure-savings' },
  },
  '03': {
    eyebrow: 'Applied In',
    note: 'Relational modeling, double-entry ledger logic, and structured CS fundamentals.',
    tags: ['Schemas', 'Double-Entry', 'Algorithms', 'OOP'],
    link: { label: 'LeetCode Profile', to: PROFILE.socials.leetcode, external: true },
  },
  '04': {
    eyebrow: 'Applied In',
    note: 'Branch-based version control, clean README documentation, and public repo history.',
    tags: ['8 Public Repos', 'Git CLI', 'Documentation', 'Code Review'],
    link: { label: 'GitHub Repos', to: PROFILE.socials.githubRepos, external: true },
  },
};

export function SkillsSection() {
  const [selectedFilter, setSelectedFilter] = useState<string>('ALL');
  const [activeWaveIndex, setActiveWaveIndex] = useState(0);
  const [isWavePaused, setIsWavePaused] = useState(false);
  const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});
  const [consoleView, setConsoleView] = useState<'marquee' | 'orbit'>('orbit');
  const dominoRef = useRef<number[]>([]);

  const allFlipped = SKILL_CATEGORIES.every((c) => flippedMap[c.number]);

  useEffect(() => {
    const timers = dominoRef.current;
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  useEffect(() => {
    if (isWavePaused || selectedFilter !== 'ALL' || allFlipped) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActiveWaveIndex((prev) => (prev + 1) % SKILL_CATEGORIES.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [isWavePaused, selectedFilter, allFlipped]);

  function toggleCard(number: string) {
    setFlippedMap((prev) => ({ ...prev, [number]: !prev[number] }));
  }

  function triggerDominoFlip() {
    dominoRef.current.forEach((t) => window.clearTimeout(t));
    dominoRef.current = [];
    const target = !allFlipped;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setFlippedMap(Object.fromEntries(SKILL_CATEGORIES.map((c) => [c.number, target])));
      return;
    }
    SKILL_CATEGORIES.forEach((cat, idx) => {
      const id = window.setTimeout(() => {
        setFlippedMap((prev) => ({ ...prev, [cat.number]: target }));
      }, idx * 110);
      dominoRef.current.push(id);
    });
  }

  return (
    <section
      id="skills"
      className="relative overflow-hidden bg-dark-surface-container-low py-section-sm lg:py-20 px-page-margin-mobile lg:px-page-margin-desktop border-t border-dark-border"
    >
      {/* Top animated laser hairline seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-dark-border beam-line z-20"
      />

      {/* Receding dark-espresso 3D perspective floor grid */}
      <div aria-hidden="true" className="skills-perspective-grid z-0 opacity-65" />

      {/* Interactive 3D atomic orbital core + circuit lattice canvas */}
      <Skills3DBackdrop />

      {/* Ambient glow orbs */}
      <AmbientOrb className="top-12 -left-32 w-80 h-80 bg-burnt-orange/14" />
      <AmbientOrb alt className="-bottom-24 right-8 w-96 h-96 bg-burnt-orange/10" />

      {/* Floating 3D wireframe cube accents */}
      <AboutWireframeCube
        size={40}
        className="hidden xl:block absolute left-[4.2%] top-[10%] z-[4] opacity-85"
      />

      <div className="relative z-10 portfolio-container flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        {/* Header + Interactive Focus Filter & Domino Flip Controls */}
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="inline-flex w-fit items-center gap-2 font-body text-label-sm uppercase text-burnt-orange">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-burnt-orange opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-burnt-orange" />
                </span>
                Capabilities
              </span>
              <h2 className="font-headline text-display-lg-mobile lg:text-display-lg uppercase text-dark-on-surface skills-headline-3d">
                My Technology Stack.
              </h2>
              <p className="font-body text-body-md lg:text-body-lg text-dark-on-surface-variant max-w-prose">
                Technologies and concepts I explore while building software solutions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Highlight technology category">
              <button
                type="button"
                onClick={() => setSelectedFilter('ALL')}
                className={cn(
                  'px-3 py-1.5 rounded-full border font-mono text-[10px] uppercase tracking-wider transition-all duration-200',
                  selectedFilter === 'ALL'
                    ? 'bg-burnt-orange text-on-burnt-orange border-bright-orange shadow-[0_0_16px_rgba(244,81,38,0.45)]'
                    : 'bg-dark-surface-container/90 text-dark-on-surface-variant border-dark-border hover:border-burnt-orange/60 hover:text-dark-on-surface'
                )}
              >
                All (04)
              </button>
              {SKILL_CATEGORIES.map((cat) => (
                <button
                  key={cat.number}
                  type="button"
                  onClick={() =>
                    setSelectedFilter((prev) => (prev === cat.number ? 'ALL' : cat.number))
                  }
                  className={cn(
                    'px-3 py-1.5 rounded-full border font-mono text-[10px] uppercase tracking-wider transition-all duration-200',
                    selectedFilter === cat.number
                      ? 'bg-burnt-orange text-on-burnt-orange border-bright-orange shadow-[0_0_16px_rgba(244,81,38,0.45)]'
                      : 'bg-dark-surface-container/90 text-dark-on-surface-variant border-dark-border hover:border-burnt-orange/60 hover:text-dark-on-surface'
                  )}
                >
                  {cat.number} {cat.iconKey === 'code' ? 'Lang' : cat.iconKey === 'web' ? 'UI' : cat.iconKey === 'database' ? 'DB/CS' : 'Tools'}
                </button>
              ))}
              <Magnetic strength={0.14}>
                <button
                  type="button"
                  onClick={triggerDominoFlip}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-dark-border bg-dark-surface-container text-dark-on-surface font-mono text-[10px] uppercase tracking-wider hover:border-burnt-orange hover:text-bright-orange transition-colors"
                >
                  <RotateCw
                    className={cn(
                      'w-3 h-3 transition-transform duration-500 text-burnt-orange',
                      allFlipped && 'rotate-180 text-bright-orange'
                    )}
                    aria-hidden="true"
                  />
                  <span>{allFlipped ? 'Front' : 'Flip 3D'}</span>
                </button>
              </Magnetic>
            </div>
          </div>
        </Reveal>

        {/* 4-Column True 3D Flippable Category Matrix */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
          {SKILL_CATEGORIES.map((category, idx) => {
            const isHighlighted =
              selectedFilter === category.number ||
              (selectedFilter === 'ALL' && idx === activeWaveIndex);
            const isDimmed =
              selectedFilter !== 'ALL' && selectedFilter !== category.number;
            return (
              <Reveal key={category.number} delayMs={idx * 85} className="h-full">
                <SkillCard3D
                  number={category.number}
                  label={category.label}
                  title={category.title}
                  icon={<CategoryIcon iconKey={category.iconKey} />}
                  items={category.items.map((item) => ({
                    name: item.name,
                    icon: <SkillItemIcon iconKey={item.iconKey} />,
                  }))}
                  backMeta={SKILL_BACK_META[category.number]}
                  isHighlighted={isHighlighted}
                  isDimmed={isDimmed}
                  flipped={!!flippedMap[category.number]}
                  onToggleFlip={() => toggleCard(category.number)}
                  onHoverChange={(hovering) => {
                    setIsWavePaused(hovering);
                    if (hovering && selectedFilter === 'ALL') setActiveWaveIndex(idx);
                  }}
                />
              </Reveal>
            );
          })}
        </div>

        {/* 3D Console: Dual-Track Infinite Marquee <-> Interactive 3D Orbit Sphere */}
        <Reveal delayMs={150}>
          <div className="relative rounded-lg p-[1.5px] overflow-hidden shadow-[0_28px_64px_-18px_rgba(0,0,0,0.75)]">
            <div aria-hidden="true" className="about-conic-ring absolute -inset-[55%] opacity-60" />
            <div className="relative rounded-[7px] bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-md overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[1.5px] bg-dark-border beam-line"
              />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
                <div>
                  <h3 className="font-body text-title-md text-dark-on-surface flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-burnt-orange animate-pulse" aria-hidden="true" />
                    Technologies Used in Featured Projects
                  </h3>
                  <p className="font-body text-body-md text-dark-on-surface-variant mt-0.5">
                    {consoleView === 'marquee'
                      ? 'Hover marquee to pause • Applied across architectures'
                      : '3 labeled concentric rings by stack layer • Click a ring or logo to inspect'}
                  </p>
                </div>

                {/* Live View Switcher: Marquee <-> 3D Orbit Sphere */}
                <div
                  className="inline-flex w-fit items-center p-1 rounded-full bg-deep-black/70 border border-dark-border"
                  role="tablist"
                  aria-label="Featured technologies display mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={consoleView === 'marquee'}
                    onClick={() => setConsoleView('marquee')}
                    className={cn(
                      'inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[10px] uppercase tracking-wider transition-all duration-200',
                      consoleView === 'marquee'
                        ? 'bg-burnt-orange text-on-burnt-orange shadow-[0_0_14px_rgba(244,81,38,0.5)]'
                        : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                    )}
                  >
                    <Rows3 className="w-3 h-3" aria-hidden="true" />
                    <span>Marquee</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={consoleView === 'orbit'}
                    onClick={() => setConsoleView('orbit')}
                    className={cn(
                      'inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[10px] uppercase tracking-wider transition-all duration-200',
                      consoleView === 'orbit'
                        ? 'bg-burnt-orange text-on-burnt-orange shadow-[0_0_14px_rgba(244,81,38,0.5)]'
                        : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                    )}
                  >
                    <Orbit className="w-3 h-3" aria-hidden="true" />
                    <span>3D Orbit</span>
                  </button>
                </div>
              </div>

              {consoleView === 'marquee' ? (
                <div className="marquee-wrapper marquee-mask flex flex-col gap-2.5 overflow-hidden py-1">
                  <div className="marquee-track gap-2.5">
                    {[...FEATURED_PROJECT_TECHNOLOGIES, ...FEATURED_PROJECT_TECHNOLOGIES].map(
                      (tech, i) => (
                        <span
                          key={`${tech}-a-${i}`}
                          aria-hidden={i >= FEATURED_PROJECT_TECHNOLOGIES.length}
                          className="inline-flex items-center gap-2 pl-2.5 pr-3.5 py-1.5 rounded-full bg-dark-surface border border-dark-border font-body text-label-sm text-dark-on-surface hover:border-burnt-orange hover:text-bright-orange hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(244,81,38,0.45)] transition-all duration-200 whitespace-nowrap"
                        >
                          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-deep-black/85 border border-dark-border/80 shrink-0">
                            <TechLogo iconKey={tech} size="xs" />
                          </span>
                          <span>{tech}</span>
                        </span>
                      )
                    )}
                  </div>

                  <div className="marquee-track-reverse gap-2.5" aria-hidden="true">
                    {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((tech, i) => (
                      <span
                        key={`${tech}-b-${i}`}
                        className="inline-flex items-center gap-2 pl-2.5 pr-3.5 py-1.5 rounded-full bg-dark-surface/75 border border-dark-border/85 font-body text-label-sm text-dark-on-surface/90 whitespace-nowrap"
                      >
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-deep-black/80 border border-dark-border/75 shrink-0">
                          <TechLogo iconKey={tech} size="xs" />
                        </span>
                        <span>{tech}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <TechSphere3D />
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
