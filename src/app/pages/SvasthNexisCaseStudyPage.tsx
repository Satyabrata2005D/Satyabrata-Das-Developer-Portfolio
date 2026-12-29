import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CursorGlow } from '../../components/CursorGlow';
import { DeploymentStatusPill } from '../../components/DeploymentStatusPill';
import { FloatingNavbar } from '../../components/FloatingNavbar';
import { Footer } from '../../components/Footer';
import { MobileHeaderDrawer } from '../../components/MobileHeaderDrawer';
import { Reveal, ScrollProgressBar, TiltCard } from '../../components/Motion';
import { FLAGSHIP_PROJECTS, SVASTHNEXIS_WORKSPACES } from '../../data/projects';

const project = FLAGSHIP_PROJECTS[0];

export function SvasthNexisCaseStudyPage() {
  useEffect(() => {
    document.title = 'Case Study — SvasthNexis | SATYABRATA';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-warm-ivory text-light-on-surface">
      <ScrollProgressBar />
      <CursorGlow />
      <FloatingNavbar variant="case-study" githubUrl={project.githubUrl} />
      <MobileHeaderDrawer variant="case-study" githubUrl={project.githubUrl} />

      <main className="pt-8 lg:pt-32 pb-section-lg px-page-margin-mobile lg:px-page-margin-desktop portfolio-container flex-1 flex flex-col gap-gutter-xl">
        <Link
          to="/#projects"
          className="inline-flex items-center gap-gutter-xs font-body text-label-sm uppercase text-light-primary hover:text-deep-black transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Selected Work</span>
        </Link>

        {/* Hero Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
          <div className="lg:col-span-5 min-w-0 flex flex-col gap-gutter-md">
            <span className="font-body text-label-sm uppercase text-light-primary">
              Project 01 • HealthTech | Full-Stack | System Architecture
            </span>
            <h1 className="font-headline text-[56px] leading-[54px] lg:text-display-xl uppercase text-light-on-surface">
              {project.titleDisplay}
            </h1>
            <p className="font-body text-title-lg text-light-primary uppercase">
              {project.subtitle}
            </p>
            <p className="font-body text-body-lg text-light-on-surface font-semibold">
              {project.tagline}
            </p>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              {project.caseStudyIntro}
            </p>
            <div className="flex flex-col gap-2.5 pt-1">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-deep-black text-soft-white font-body text-label-sm uppercase hover:bg-light-primary transition-colors"
              >
                <span>View GitHub</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <DeploymentStatusPill
                theme="ivory"
                githubUrl={project.githubUrl}
                projectSlug="svasthnexis"
              />
            </div>
          </div>
          <div className="lg:col-span-7 flex flex-col gap-gutter-xs">
            <div className="rounded-xl overflow-hidden border border-light-outline-variant bg-soft-white animate-float-soft shadow-xl">
              <img
                src={project.image}
                alt={project.imageAlt}
                className="w-full h-64 sm:h-80 lg:h-96 object-cover"
              />
            </div>
            <span className="font-body text-label-sm text-light-on-surface-variant">
              {project.caseStudyCaption}
            </span>
          </div>
        </section>

        {/* Six Connected User Workspaces */}
        <section className="rounded-xl bg-soft-white border border-light-outline-variant p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
          <div>
            <span className="font-body text-label-sm uppercase text-light-primary">
              Multi-Workspace Architecture
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              Six Connected User Workspaces
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {SVASTHNEXIS_WORKSPACES.map((ws, idx) => (
              <Reveal key={ws.title} delayMs={idx * 65} className="h-full">
                <TiltCard glow={false} maxTiltDeg={4} className="h-full rounded-md">
                  <div className="h-full rounded-md bg-warm-ivory border border-light-outline-variant p-gutter-md hover:border-light-primary/60 transition-colors">
                    <h3 className="font-body text-title-md text-light-on-surface">
                      {ws.title}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                      {ws.description}
                    </p>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Tech Stack & Prototype Limitations */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          <article className="rounded-lg bg-soft-white border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Technology Stack
            </h2>
            <div className="flex flex-wrap gap-gutter-sm">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="px-gutter-md py-gutter-xs rounded-sm bg-warm-ivory border border-light-outline-variant font-body text-label-sm text-light-on-surface"
                >
                  {tech}
                </span>
              ))}
            </div>
          </article>
          <article className="rounded-lg bg-soft-white border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Prototype Limitations
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              SvasthNexis is a development demonstration, not a production
              healthcare system. Seeded people and facilities are fictional, and
              the current API uses an in-memory domain store, hard-coded demo
              sessions, and simulated payment events. Do not enter real patient
              data.
            </p>
          </article>
        </section>

        {/* Case Study Sequence Navigation */}
        <nav
          aria-label="Project Sequence"
          className="border-t border-light-outline-variant pt-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <Link
            to="/#projects"
            className="font-body text-label-sm uppercase text-light-on-surface-variant hover:text-light-primary transition-colors"
          >
            All Projects
          </Link>
          <Link
            to="/projects/sure-savings"
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-body text-label-sm uppercase hover:bg-deep-black transition-colors duration-state-change"
          >
            <span>Next: Project 02 — Sure Savings</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </nav>
      </main>

      <Footer variant="case-study" caseStudyLabel="SVASTHNEXIS CASE STUDY" />
    </div>
  );
}
