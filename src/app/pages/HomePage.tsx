import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CursorGlow } from '../../components/CursorGlow';
import { DocumentModal } from '../../components/DocumentModal';
import { FloatingNavbar } from '../../components/FloatingNavbar';
import { Footer } from '../../components/Footer';
import { MobileHeaderDrawer } from '../../components/MobileHeaderDrawer';
import { ScrollProgressBar } from '../../components/Motion';
import { RocketFlightHud } from '../../components/RocketEffects';
import { HOME_NAV_ITEMS } from '../../data/navigation';
import { useActiveSection } from '../../hooks/useActiveSection';
import { useDocumentModal } from '../../hooks/useDocumentModal';
import { AboutSection } from '../../sections/AboutSection';
import { AcademicResultsSection } from '../../sections/AcademicResultsSection';
import { ApproachSection } from '../../sections/ApproachSection';
import { CertificatesSection } from '../../sections/CertificatesSection';
import { ContactSection } from '../../sections/ContactSection';
import { EducationSection } from '../../sections/EducationSection';
import { ExperimentsSection } from '../../sections/ExperimentsSection';
import { FlagshipProjectsSection } from '../../sections/FlagshipProjectsSection';
import { HeroSection } from '../../sections/HeroSection';
import { ResumeSection } from '../../sections/ResumeSection';
import { SkillsSection } from '../../sections/SkillsSection';

const SECTION_IDS = HOME_NAV_ITEMS.map((item) => item.id);

export function HomePage() {
  const activeSection = useActiveSection(SECTION_IDS);
  const { activeDocument, openDocumentById, closeDocument } =
    useDocumentModal();
  const { hash } = useLocation();

  useEffect(() => {
    document.title = 'SATYABRATA — Satyabrata Das | Developer Portfolio';
  }, []);

  useEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [hash]);

  return (
    <div className="min-h-screen flex flex-col bg-dark-surface text-dark-on-surface">
      <ScrollProgressBar />
      <CursorGlow />
      <RocketFlightHud />
      <FloatingNavbar variant="home" activeSection={activeSection} />
      <MobileHeaderDrawer variant="home" />

      <main className="flex flex-col flex-1">
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <FlagshipProjectsSection />
        <ExperimentsSection />
        <ApproachSection />
        <EducationSection />
        <AcademicResultsSection onOpenDocument={openDocumentById} />
        <CertificatesSection onOpenDocument={openDocumentById} />
        <ResumeSection onOpenDocument={openDocumentById} />
        <ContactSection />
      </main>

      <Footer variant="home" />
      <DocumentModal document={activeDocument} onClose={closeDocument} />
    </div>
  );
}
