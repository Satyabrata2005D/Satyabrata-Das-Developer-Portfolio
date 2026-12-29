import { ArrowRight, ArrowUpRight, FolderGit2, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AboutWireframeCube } from '../components/About3DEffects';
import { AmbientOrb, Magnetic, Reveal } from '../components/Motion';
import { ExperimentsMiniCanvas } from '../components/Showcase3DEffects';
import { PROFILE } from '../data/profile';
import { ADDITIONAL_GITHUB_REPOS } from '../data/projects';

export function ExperimentsSection() {
  return (
    <section
      id="more-projects"
      className="relative overflow-hidden bg-dark-surface-container-low py-section-sm lg:py-20 px-page-margin-mobile lg:px-page-margin-desktop border-t border-dark-border"
    >
      {/* Top animated laser seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-dark-border beam-line z-20"
      />

      <ExperimentsMiniCanvas />
      <AmbientOrb className="-top-20 right-16 w-80 h-80 bg-burnt-orange/12" />
      <AboutWireframeCube
        size={38}
        className="hidden xl:block absolute left-[3.5%] top-[18%] z-[4] opacity-80"
      />

      <div className="relative z-10 portfolio-container flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div>
              <span className="inline-flex items-center gap-2 font-body text-label-sm uppercase text-burnt-orange">
                <span className="w-1.5 h-1.5 rounded-full bg-burnt-orange animate-pulse" aria-hidden="true" />
                Open Source
              </span>
              <h2 className="font-headline text-display-lg-mobile lg:text-display-lg uppercase text-dark-on-surface skills-headline-3d">
                More Experiments. More Ideas.
              </h2>
              <p className="font-body text-body-md lg:text-body-lg text-dark-on-surface-variant">
                Additional repositories and coursework live on GitHub without
                duplicating the three flagship systems above.
              </p>
            </div>
            <Magnetic strength={0.16}>
              <a
                href={PROFILE.socials.githubRepos}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full border border-dark-border bg-dark-surface-container/80 text-dark-on-surface font-body text-label-lg uppercase hover:border-burnt-orange hover:text-bright-orange transition-all duration-state-change w-fit shrink-0"
              >
                <span>Explore All on GitHub</span>
                <ArrowUpRight className="w-[18px] h-[18px]" aria-hidden="true" />
              </a>
            </Magnetic>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          {/* Conic-rimmed 3D GitHub Repository Command Console */}
          <div className="relative rounded-xl p-[1.5px] overflow-hidden shadow-[0_30px_64px_-18px_rgba(0,0,0,0.75)]">
            <div aria-hidden="true" className="about-conic-ring absolute -inset-[55%] opacity-75" />
            <div className="relative rounded-[11px] bg-dark-surface-container p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[1.5px] bg-dark-border beam-line"
              />

              {/* Pulsing corner HUD brackets */}
              <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 w-4 h-4 border-t border-l border-burnt-orange/70 rounded-tl-md animate-about-corner" />
              <span aria-hidden="true" className="pointer-events-none absolute top-2 right-2 w-4 h-4 border-t border-r border-burnt-orange/70 rounded-tr-md animate-about-corner" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 w-4 h-4 border-b border-l border-burnt-orange/70 rounded-bl-md animate-about-corner" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 w-4 h-4 border-b border-r border-burnt-orange/70 rounded-br-md animate-about-corner" />

              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-gutter-lg">
                <div className="flex flex-col gap-gutter-sm max-w-2xl">
                  <span className="inline-flex w-fit items-center gap-1.5 font-body text-label-sm uppercase text-burnt-orange">
                    <FolderGit2 className="w-4 h-4" aria-hidden="true" />
                    GitHub Profile Directory
                  </span>
                  <h3 className="font-headline text-headline-md uppercase text-dark-on-surface">
                    Full Repository Index on GitHub
                  </h3>
                  <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                    Flagship projects (01 — SvasthNexis, 02 — Sure Savings, and 03 —
                    Orbinetra) are showcased in full above. Browse my remaining public
                    experiments, DSA practice, and academic utilities directly on GitHub.
                  </p>
                  <Link
                    to="/experiments"
                    className="group inline-flex items-center gap-1.5 font-body text-label-sm uppercase text-burnt-orange hover:text-bright-orange transition-colors w-fit mt-1"
                  >
                    <span>
                      Browse {ADDITIONAL_GITHUB_REPOS.length} Additional Repositories
                    </span>
                    <ArrowRight
                      className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                      aria-hidden="true"
                    />
                  </Link>
                </div>

                <Magnetic>
                  <a
                    href={PROFILE.socials.githubRepos}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="about-cta-sonar relative group shimmer-surface inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-burnt-orange text-on-burnt-orange font-body text-label-lg uppercase hover:bg-bright-orange hover:shadow-[0_0_28px_rgba(244,81,38,0.52)] transition-all duration-state-change shrink-0"
                  >
                    <span>Open GitHub Repositories</span>
                    <ArrowUpRight
                      className="w-[18px] h-[18px] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                      aria-hidden="true"
                    />
                  </a>
                </Magnetic>
              </div>

              {/* Compact 5-repo interactive mini-deck (verified non-duplicate public repos) */}
              <div className="pt-gutter-md border-t border-dark-border/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {ADDITIONAL_GITHUB_REPOS.map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col justify-between gap-2 p-3 rounded-md bg-deep-black/60 border border-dark-border/90 hover:-translate-y-1 hover:border-burnt-orange/70 hover:shadow-[0_14px_26px_-10px_rgba(244,81,38,0.35)] transition-all duration-200"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-mono text-[11px] font-bold text-dark-on-surface truncate group-hover:text-bright-orange transition-colors">
                        {repo.name}
                      </span>
                      <ArrowUpRight
                        className="w-3.5 h-3.5 text-dark-on-surface-variant group-hover:text-burnt-orange shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-dark-on-surface-variant">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-burnt-orange" aria-hidden="true" />
                        {repo.language}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3 h-3 text-orange-glow/80" aria-hidden="true" />
                        {repo.stars}
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
