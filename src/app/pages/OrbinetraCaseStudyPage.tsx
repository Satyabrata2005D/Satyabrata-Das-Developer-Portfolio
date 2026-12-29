import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CursorGlow } from '../../components/CursorGlow';
import { DeploymentStatusPill } from '../../components/DeploymentStatusPill';
import { FloatingNavbar } from '../../components/FloatingNavbar';
import { Footer } from '../../components/Footer';
import { MobileHeaderDrawer } from '../../components/MobileHeaderDrawer';
import { AmbientOrb, Reveal, ScrollProgressBar, TiltCard } from '../../components/Motion';
import { RisingEmbers, RocketFlightHud } from '../../components/RocketEffects';
import { FLAGSHIP_PROJECTS, ORBINETRA_MODULES } from '../../data/projects';

const project = FLAGSHIP_PROJECTS[2];

export function OrbinetraCaseStudyPage() {
  useEffect(() => {
    document.title = 'Case Study — Orbinetra | SATYABRATA';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <div className="relative overflow-hidden min-h-screen flex flex-col bg-deep-black text-dark-on-surface">
      <ScrollProgressBar />
      <CursorGlow />
      <RocketFlightHud />
      <AmbientOrb className="top-24 -right-24 w-96 h-96 bg-burnt-orange/14" />
      <RisingEmbers />
      <FloatingNavbar variant="case-study" githubUrl={project.githubUrl} />
      <MobileHeaderDrawer variant="case-study" githubUrl={project.githubUrl} />

      <main className="pt-8 lg:pt-32 pb-section-lg px-page-margin-mobile lg:px-page-margin-desktop portfolio-container flex-1 flex flex-col gap-gutter-xl">
        <Link
          to="/#projects"
          className="inline-flex items-center gap-gutter-xs font-body text-label-sm uppercase text-burnt-orange hover:text-bright-orange transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Selected Work</span>
        </Link>

        {/* Dramatic Globe Hero Panel */}
        <section className="rounded-2xl bg-dark-espresso border border-dark-border p-gutter-md lg:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-xl items-center">
          <div className="lg:col-span-5 min-w-0 flex flex-col gap-gutter-md">
            <span className="font-body text-label-sm uppercase text-burnt-orange">
              Project 03 • Global News Intelligence | 3D Web | MERN Stack
            </span>
            <h1 className="font-headline text-[56px] leading-[54px] lg:text-display-xl uppercase text-dark-on-surface">
              {project.titleDisplay}
            </h1>
            <p className="font-body text-title-lg text-burnt-orange uppercase">
              {project.subtitle}
            </p>
            <p className="font-body text-body-lg text-dark-on-surface font-semibold">
              {project.tagline}
            </p>
            <p className="font-body text-body-lg text-dark-on-surface-variant text-pretty">
              {project.caseStudyIntro}
            </p>
            <div className="flex flex-col gap-2.5 pt-1">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-burnt-orange text-on-burnt-orange font-body text-label-sm uppercase hover:bg-bright-orange transition-colors"
              >
                <span>View GitHub</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <DeploymentStatusPill
                theme="espresso"
                githubUrl={project.githubUrl}
                projectSlug="orbinetra"
              />
            </div>
          </div>
          <div className="lg:col-span-7 flex flex-col gap-gutter-xs">
            <div className="rounded-xl overflow-hidden border border-dark-border bg-deep-black animate-float-slow shadow-2xl">
              <img
                src={project.image}
                alt={project.imageAlt}
                className="w-full h-64 sm:h-80 lg:h-96 object-cover"
              />
            </div>
            <span className="font-body text-label-sm text-dark-on-surface-variant">
              {project.caseStudyCaption}
            </span>
          </div>
        </section>

        {/* Core Modules */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          {ORBINETRA_MODULES.map((mod, idx) => (
            <Reveal key={mod.title} delayMs={idx * 90} className="h-full">
              <TiltCard className="h-full rounded-lg">
                <article className="h-full shimmer-surface rounded-lg bg-dark-surface-container border border-dark-border p-gutter-lg flex flex-col gap-gutter-sm hover:border-burnt-orange/70 transition-colors">
                  <span className="font-headline text-headline-md text-burnt-orange">
                    {mod.title}
                  </span>
                  <p className="font-body text-body-md text-dark-on-surface-variant">
                    {mod.description}
                  </p>
                </article>
              </TiltCard>
            </Reveal>
          ))}
        </section>

        {/* Technology Stack */}
        <section className="rounded-lg bg-dark-surface-container border border-dark-border p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-dark-on-surface">
            Technology Stack
          </h2>
          <div className="flex flex-wrap gap-gutter-sm">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="px-gutter-md py-gutter-xs rounded-sm bg-dark-surface border border-dark-border font-body text-label-sm"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>

        {/* Case Study Sequence Navigation */}
        <nav
          aria-label="Project Sequence"
          className="border-t border-dark-border pt-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <Link
            to="/projects/sure-savings"
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full border border-dark-border text-dark-on-surface font-body text-label-sm uppercase hover:border-burnt-orange transition-colors duration-state-change"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Prev: Project 02 — Sure Savings</span>
          </Link>
          <Link
            to="/#projects"
            className="font-body text-label-sm uppercase text-burnt-orange hover:text-bright-orange transition-colors"
          >
            Back to All Projects
          </Link>
        </nav>
      </main>

      <Footer variant="case-study" caseStudyLabel="ORBINETRA CASE STUDY" />
    </div>
  );
}
