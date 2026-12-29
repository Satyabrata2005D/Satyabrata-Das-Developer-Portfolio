import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CursorGlow } from '../../components/CursorGlow';
import { DeploymentStatusPill } from '../../components/DeploymentStatusPill';
import { FloatingNavbar } from '../../components/FloatingNavbar';
import { Footer } from '../../components/Footer';
import { MobileHeaderDrawer } from '../../components/MobileHeaderDrawer';
import { AmbientOrb, Reveal, ScrollProgressBar, TiltCard } from '../../components/Motion';
import {
  FLAGSHIP_PROJECTS,
  SURE_SAVINGS_LEDGER_FLOW,
  SURE_SAVINGS_SIX_BALANCES,
} from '../../data/projects';

const project = FLAGSHIP_PROJECTS[1];
const caseStudyTech = project.techStack;

export function SureSavingsCaseStudyPage() {
  useEffect(() => {
    document.title = 'Case Study — Sure Savings | SATYABRATA';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <div className="relative overflow-hidden min-h-screen flex flex-col bg-dark-surface text-dark-on-surface">
      <ScrollProgressBar />
      <CursorGlow />
      <AmbientOrb className="top-24 -left-24 w-96 h-96 bg-burnt-orange/14" />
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

        {/* Hero Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
          <div className="lg:col-span-5 min-w-0 flex flex-col gap-gutter-md">
            <span className="font-body text-label-sm uppercase text-burnt-orange">
              Project 02 • FinTech | Financial Planning | Ledger Engineering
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
                theme="charcoal"
                githubUrl={project.githubUrl}
                projectSlug="sure-savings"
              />
            </div>
          </div>
          <div className="lg:col-span-7 flex flex-col gap-gutter-xs">
            <div className="rounded-xl overflow-hidden border border-dark-border bg-deep-black animate-float-soft shadow-2xl">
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

        {/* Problem & Solution */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          <article className="rounded-lg bg-dark-surface-container border border-dark-border p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-sm">
            <span className="font-body text-label-sm uppercase text-burnt-orange">
              Problem Statement
            </span>
            <h2 className="font-headline text-headline-md text-dark-on-surface">
              Income Volatility &amp; Static Budgets
            </h2>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Freelancers and gig-economy earners face unpredictable cash-flow
              cycles that break fixed monthly budgeting tools, leading to
              unplanned reserve depletion.
            </p>
          </article>
          <article className="rounded-lg bg-dark-surface-container border border-dark-border p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-sm">
            <span className="font-body text-label-sm uppercase text-burnt-orange">
              Proposed Solution
            </span>
            <h2 className="font-headline text-headline-md text-dark-on-surface">
              Double-Entry Ledger &amp; Six-Balance Separation
            </h2>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              A double-entry ledger architecture with six-balance separation,
              financial volatility analysis, emergency reserves, and read-only
              AI financial explanation.
            </p>
          </article>
        </section>

        {/* Financial Architecture Flow */}
        <section className="rounded-xl bg-dark-surface-container-low border border-dark-border p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface">
            Financial Architecture &amp; Ledger Flow
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-gutter-md">
            {SURE_SAVINGS_LEDGER_FLOW.map((item, idx) => (
              <Reveal key={item.step} delayMs={idx * 80} className="h-full">
                <TiltCard className="h-full rounded-md">
                  <div className="h-full rounded-md bg-dark-surface-container border border-dark-border p-gutter-md hover:border-burnt-orange/70 transition-colors">
                    <span className="font-headline text-headline-md text-burnt-orange">
                      {item.step}
                    </span>
                    <p className="font-body text-body-md text-dark-on-surface-variant mt-gutter-xs">
                      {item.description}
                    </p>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
          <div className="border-t border-dark-border pt-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-body text-label-sm uppercase text-burnt-orange">
              Six Isolated Ledger Balances (PostgreSQL • Double-Entry)
            </span>
            <div className="flex flex-wrap gap-2 mt-1">
              {SURE_SAVINGS_SIX_BALANCES.map((balance) => (
                <span
                  key={balance}
                  className="px-3 py-1 rounded-sm bg-dark-surface border border-dark-border font-body text-xs text-dark-on-surface"
                >
                  {balance}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Tech Stack & Development Status */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          <article className="rounded-lg bg-dark-surface-container border border-dark-border p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-dark-on-surface">
              Technology Stack
            </h2>
            <div className="flex flex-wrap gap-gutter-sm">
              {caseStudyTech.map((tech) => (
                <span
                  key={tech}
                  className="px-gutter-md py-gutter-xs rounded-sm bg-dark-surface border border-dark-border font-body text-label-sm"
                >
                  {tech}
                </span>
              ))}
            </div>
          </article>
          <article className="rounded-lg bg-dark-surface-container border border-dark-border p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-dark-on-surface">
              Development Status (Model A vs. Model B)
            </h2>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Model A is the active tracking and sandbox implementation (with
              Setu AA sandbox, Argon2id, Email OTP, and Force RLS). Model B
              (regulated custody and live movement of customer funds) is future
              scope requiring regulatory approvals.
            </p>
          </article>
        </section>

        {/* Case Study Sequence Navigation */}
        <nav
          aria-label="Project Sequence"
          className="border-t border-dark-border pt-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <Link
            to="/projects/svasthnexis"
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full border border-dark-border text-dark-on-surface font-body text-label-sm uppercase hover:border-burnt-orange transition-colors duration-state-change"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Prev: Project 01 — SvasthNexis</span>
          </Link>
          <Link
            to="/projects/orbinetra"
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-burnt-orange text-on-burnt-orange font-body text-label-sm uppercase hover:bg-bright-orange transition-colors duration-state-change"
          >
            <span>Next: Project 03 — Orbinetra</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </nav>
      </main>

      <Footer variant="case-study" caseStudyLabel="SURE SAVINGS CASE STUDY" />
    </div>
  );
}
