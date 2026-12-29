import { ArrowLeft, ArrowUpRight, ExternalLink, Search, Star } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FloatingNavbar } from '../../components/FloatingNavbar';
import { Footer } from '../../components/Footer';
import { MobileHeaderDrawer } from '../../components/MobileHeaderDrawer';
import { PROFILE } from '../../data/profile';
import { ADDITIONAL_GITHUB_REPOS } from '../../data/projects';
import { cn } from '../../lib/utils';

const LANGUAGES = ['All', 'TypeScript', 'Python', 'HTML'] as const;
type SortMode = 'recent' | 'stars' | 'name';

export function ExperimentsPage() {
  const [selectedLanguage, setSelectedLanguage] =
    useState<(typeof LANGUAGES)[number]>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('recent');

  useEffect(() => {
    document.title = 'Additional GitHub Repositories | SATYABRATA';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const filteredRepos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = ADDITIONAL_GITHUB_REPOS.filter((repo) => {
      const langOk =
        selectedLanguage === 'All' || repo.language === selectedLanguage;
      const queryOk =
        !q ||
        repo.name.toLowerCase().includes(q) ||
        (repo.description ?? '').toLowerCase().includes(q) ||
        repo.language.toLowerCase().includes(q);
      return langOk && queryOk;
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'stars') return b.stars - a.stars || a.name.localeCompare(b.name);
      if (sortMode === 'name') return a.name.localeCompare(b.name);
      return b.pushedAt.localeCompare(a.pushedAt);
    });
  }, [searchQuery, selectedLanguage, sortMode]);

  return (
    <div className="min-h-screen flex flex-col bg-deep-black text-dark-on-surface">
      <FloatingNavbar
        variant="case-study"
        githubUrl={PROFILE.socials.githubRepos}
      />
      <MobileHeaderDrawer
        variant="case-study"
        githubUrl={PROFILE.socials.githubRepos}
      />

      <main className="pt-8 lg:pt-32 pb-section-lg px-page-margin-mobile lg:px-page-margin-desktop portfolio-container flex-1 flex flex-col gap-gutter-xl">
        <Link
          to="/#more-projects"
          className="inline-flex items-center gap-gutter-xs font-body text-label-sm uppercase text-burnt-orange hover:text-bright-orange transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Portfolio</span>
        </Link>

        <section className="flex flex-col gap-gutter-md">
          <span className="font-body text-label-sm uppercase text-burnt-orange">
            Open Source Index • Non-Duplicate Public Repositories
          </span>
          <h1 className="font-headline text-[48px] leading-[46px] lg:text-display-lg uppercase text-dark-on-surface">
            More Experiments. More Ideas.
          </h1>
          <p className="font-body text-body-lg text-dark-on-surface-variant max-w-prose">
            Remaining original public repositories verified from{' '}
            <a
              href={PROFILE.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-burnt-orange hover:underline"
            >
              github.com/Satyabrata2005D
            </a>
            . The three flagship projects (01 — SvasthNexis, 02 — Sure Savings,
            03 — Orbinetra) have dedicated case-study routes.
          </p>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md pt-2">
            <div
              className="flex flex-wrap gap-gutter-sm"
              role="group"
              aria-label="Filter repositories by language"
            >
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  aria-pressed={selectedLanguage === lang}
                  onClick={() => setSelectedLanguage(lang)}
                  className={cn(
                    'px-gutter-md py-gutter-xs rounded-full font-body text-label-sm uppercase border transition-colors duration-state-change',
                    selectedLanguage === lang
                      ? 'bg-burnt-orange border-burnt-orange text-on-burnt-orange'
                      : 'bg-dark-surface-container border-dark-border text-dark-on-surface hover:border-burnt-orange'
                  )}
                >
                  {lang}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <label className="relative">
                <Search
                  className="w-4 h-4 text-muted-grey absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search repositories..."
                  aria-label="Search repositories"
                  className="pl-9 pr-3 py-2 rounded-full bg-dark-surface-container border border-dark-border text-body-md text-dark-on-surface placeholder:text-muted-grey/60 focus:border-burnt-orange focus:outline-none w-52 sm:w-60"
                />
              </label>

              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label="Sort repositories"
                className="px-3 py-2 rounded-full bg-dark-surface-container border border-dark-border text-body-md text-dark-on-surface focus:border-burnt-orange focus:outline-none"
              >
                <option value="recent">Recently Updated</option>
                <option value="stars">Most Stars</option>
                <option value="name">Name (A–Z)</option>
              </select>
            </div>
          </div>
        </section>

        {filteredRepos.length === 0 ? (
          <div className="rounded-xl border border-dark-border bg-dark-surface-container p-gutter-xl text-center">
            <p className="font-body text-body-lg text-dark-on-surface-variant">
              No repositories match your search filter.
            </p>
          </div>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {filteredRepos.map((repo) => (
              <article
                key={repo.name}
                className="rounded-xl bg-dark-surface-container border border-dark-border p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-burnt-orange transition-colors duration-state-change"
              >
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-label-sm uppercase text-burnt-orange">
                      {repo.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-sm bg-dark-surface border border-dark-border font-body text-[11px] font-bold text-dark-on-surface">
                      {repo.language}
                    </span>
                  </div>
                  <h2 className="font-headline text-headline-md text-dark-on-surface mt-1 break-words">
                    {repo.name}
                  </h2>
                  <p className="font-body text-body-md text-dark-on-surface-variant">
                    {repo.description}
                  </p>
                  {repo.readmeSummary && (
                    <p className="font-body text-xs text-muted-grey mt-1">
                      {repo.readmeSummary}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-muted-grey tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-burnt-orange" aria-hidden="true" />
                      {repo.stars}
                    </span>
                    <span>Updated {repo.pushedAt}</span>
                    <span className="px-2 py-0.5 rounded-full bg-dark-surface border border-dark-border text-[10px] uppercase font-bold text-dark-on-surface-variant">
                      {repo.status}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-between px-gutter-md py-gutter-sm rounded-full border border-dark-border text-dark-on-surface font-body text-label-sm uppercase hover:border-burnt-orange transition-colors duration-state-change"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  {repo.homepage && (
                    <a
                      href={repo.homepage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full bg-burnt-orange text-on-burnt-orange font-body text-label-sm uppercase hover:bg-bright-orange transition-colors duration-state-change"
                    >
                      <span>Live</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}
      </main>

      <Footer
        variant="case-study"
        caseStudyLabel="GITHUB EXPERIMENTS DIRECTORY"
      />
    </div>
  );
}
