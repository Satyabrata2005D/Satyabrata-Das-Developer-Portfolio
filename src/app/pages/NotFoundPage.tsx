import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Footer } from '../../components/Footer';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-deep-black text-dark-on-surface">
      <main className="flex-1 flex flex-col items-center justify-center text-center px-page-margin-mobile gap-gutter-md">
        <span className="font-body text-label-sm uppercase text-burnt-orange">
          404 • Route Not Found
        </span>
        <h1 className="font-headline text-display-lg uppercase text-dark-on-surface">
          Page Not Found.
        </h1>
        <p className="font-body text-body-lg text-dark-on-surface-variant max-w-md">
          The route you requested does not exist inside Satyabrata Das&apos;s
          portfolio.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-burnt-orange text-on-burnt-orange font-body text-label-lg uppercase hover:bg-bright-orange transition-colors duration-state-change mt-2"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </main>
      <Footer variant="case-study" caseStudyLabel="PORTFOLIO" />
    </div>
  );
}
