import { AboutWireframeCube } from '../components/About3DEffects';
import { DeploymentStatusPill } from '../components/DeploymentStatusPill';
import { AmbientOrb, Reveal } from '../components/Motion';
import { RisingEmbers } from '../components/RocketEffects';
import { FlagshipCard3D } from '../components/Showcase3DEffects';
import { FLAGSHIP_PROJECTS } from '../data/projects';
import { cn } from '../lib/utils';
import { Link } from 'react-router-dom';

export function FlagshipProjectsSection() {
  return (
    <section
      id="projects"
      className="relative overflow-hidden bg-dark-surface py-section-sm lg:py-section-lg px-page-margin-mobile lg:px-page-margin-desktop border-t border-dark-border"
    >
      {/* Top laser hairline seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-dark-border beam-line z-20"
      />

      {/* Receding subtle dark 3D floor grid */}
      <div aria-hidden="true" className="about-perspective-grid z-0 opacity-35" />

      <AmbientOrb className="top-40 -right-28 w-[420px] h-[420px] bg-burnt-orange/14" />
      <AmbientOrb alt className="bottom-28 -left-28 w-[380px] h-[380px] bg-burnt-orange/12" />
      <RisingEmbers />

      {/* Subtle flanking 3D wireframe cubes */}
      <AboutWireframeCube
        size={44}
        className="hidden xl:block absolute right-[3.8%] top-[5%] z-[4] opacity-85"
      />
      <AboutWireframeCube
        size={36}
        reverse
        className="hidden xl:block absolute left-[2.8%] bottom-[4%] z-[4] opacity-80"
      />

      <div className="relative z-10 portfolio-container flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        <Reveal>
          <div className="flex flex-col gap-gutter-xs">
            <span className="inline-flex w-fit items-center gap-2 font-body text-label-sm uppercase text-burnt-orange">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-burnt-orange opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-burnt-orange" />
              </span>
              Selected Work
            </span>
            <h2 className="font-headline text-display-lg-mobile lg:text-display-lg uppercase text-dark-on-surface about-headline-3d">
              <span className="lg:hidden">Featured Projects.</span>
              <span className="hidden lg:inline">Flagship Systems &amp; Products.</span>
            </h2>
            <p className="hidden lg:block font-body text-body-lg text-dark-on-surface-variant max-w-prose">
              Some of the digital systems and products I have worked on. Visuals
              below are conceptual interface visualizations.
            </p>
          </div>
        </Reveal>

        {/* Mobile Stacked Cards — faithful Stitch layout with subtle 3D frame polish */}
        <div className="lg:hidden flex flex-col gap-gutter-lg">
          {FLAGSHIP_PROJECTS.map((project) => {
            const isIvory = project.theme === 'ivory';
            return (
              <article
                key={project.slug}
                className={cn(
                  'relative rounded-lg p-gutter-md flex flex-col gap-gutter-md border overflow-hidden shadow-xl',
                  isIvory
                    ? 'bg-warm-ivory text-light-on-surface border-light-outline-variant'
                    : 'bg-dark-surface-container text-dark-on-surface border-dark-border'
                )}
              >
                <div className="relative overflow-hidden rounded-sm">
                  <img
                    src={project.image}
                    alt={project.imageAlt}
                    className="w-full h-44 object-cover rounded-sm"
                  />
                  <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-deep-black/80 text-soft-white font-mono text-[9px] uppercase tracking-wider backdrop-blur-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-burnt-orange" aria-hidden="true" />
                    {project.number}
                  </span>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-14 about-scanline opacity-35"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span
                    className={cn(
                      'font-body text-label-sm uppercase',
                      isIvory ? 'text-light-primary' : 'text-burnt-orange'
                    )}
                  >
                    {project.mobileEyebrow}
                  </span>
                  <h3 className="font-headline text-headline-lg-mobile uppercase">
                    {project.name}
                  </h3>
                  <p
                    className={cn(
                      'font-body text-body-md',
                      isIvory
                        ? 'text-light-on-surface-variant'
                        : 'text-dark-on-surface-variant'
                    )}
                  >
                    {project.mobileDescription}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <Link
                    to={project.route}
                    className={cn(
                      'w-full py-gutter-sm rounded-full font-body text-label-lg uppercase text-center transition-colors duration-state-change',
                      isIvory
                        ? 'bg-light-primary text-light-on-primary hover:bg-deep-black'
                        : 'bg-burnt-orange text-on-burnt-orange hover:bg-bright-orange'
                    )}
                  >
                    View Case Study
                  </Link>
                  <DeploymentStatusPill
                    theme={project.theme}
                    githubUrl={project.githubUrl}
                    projectSlug={project.slug}
                    compact
                  />
                </div>
              </article>
            );
          })}
        </div>

        {/* Desktop Three Distinct Signature 3D Showcase Cards (01 -> 02 -> 03 locked order) */}
        <div className="hidden lg:flex flex-col gap-gutter-xl">
          {FLAGSHIP_PROJECTS.map((project, idx) => (
            <Reveal
              key={project.slug}
              direction={idx % 2 === 0 ? 'left' : 'right'}
              delayMs={idx * 80}
            >
              <FlagshipCard3D project={project} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
