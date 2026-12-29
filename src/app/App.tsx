import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { ExperimentsPage } from './pages/ExperimentsPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { OrbinetraCaseStudyPage } from './pages/OrbinetraCaseStudyPage';
import { SureSavingsCaseStudyPage } from './pages/SureSavingsCaseStudyPage';
import { SvasthNexisCaseStudyPage } from './pages/SvasthNexisCaseStudyPage';

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/projects/svasthnexis"
            element={<SvasthNexisCaseStudyPage />}
          />
          <Route
            path="/projects/sure-savings"
            element={<SureSavingsCaseStudyPage />}
          />
          <Route
            path="/projects/orbinetra"
            element={<OrbinetraCaseStudyPage />}
          />
          <Route path="/experiments" element={<ExperimentsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
