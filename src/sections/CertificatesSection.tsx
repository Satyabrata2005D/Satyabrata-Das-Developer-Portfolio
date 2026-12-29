import { Award, Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AboutWireframeCube } from '../components/About3DEffects';
import { CertificateCard3D } from '../components/Certificates3DEffects';
import { AmbientOrb, Reveal } from '../components/Motion';
import { ExperimentsMiniCanvas } from '../components/Showcase3DEffects';
import { CERTIFICATES } from '../data/documents';
import { cn } from '../lib/utils';

interface CertificatesSectionProps {
  onOpenDocument: (documentId: string) => void;
}

export function CertificatesSection({
  onOpenDocument,
}: CertificatesSectionProps) {
  const [activeWaveIndex, setActiveWaveIndex] = useState(0);
  const [isWavePaused, setIsWavePaused] = useState(false);

  useEffect(() => {
    if (isWavePaused) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActiveWaveIndex((prev) => (prev + 1) % CERTIFICATES.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [isWavePaused]);

  return (
    <section
      id="certificates"
      className="relative overflow-hidden bg-dark-surface py-section-sm lg:py-20 px-page-margin-mobile lg:px-page-margin-desktop border-t border-dark-border"
    >
      {/* Top animated laser hairline seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-dark-border beam-line z-20"
      />

      {/* Receding dark 3D perspective floor grid */}
      <div aria-hidden="true" className="about-perspective-grid z-0 opacity-45" />

      <ExperimentsMiniCanvas />
      <AmbientOrb className="-top-20 right-[12%] w-96 h-96 bg-burnt-orange/16" />
      <AmbientOrb alt className="-bottom-24 left-[6%] w-80 h-80 bg-burnt-orange/10" />
      <AboutWireframeCube
        size={40}
        className="hidden xl:block absolute right-[4%] top-[10%] z-[4] opacity-85"
      />

      <div className="relative z-10 portfolio-container flex flex-col gap-gutter-md lg:gap-gutter-xl">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div>
              <span className="inline-flex items-center gap-2 font-body text-label-sm uppercase text-burnt-orange">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-burnt-orange opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-burnt-orange" />
                </span>
                <span className="lg:hidden">Certifications</span>
                <span className="hidden lg:inline">Credentials</span>
              </span>
              <h2 className="hidden lg:block font-headline text-display-lg uppercase text-dark-on-surface about-headline-3d">
                Certifications &amp; Achievements.
              </h2>
              <h2 className="lg:hidden font-headline text-display-lg-mobile uppercase text-dark-on-surface about-headline-3d mt-gutter-xs">
                Certificates.
              </h2>
              <p className="hidden lg:block font-body text-body-lg text-dark-on-surface-variant">
                Verified certificates rendered directly from the original uploaded
                PDFs.
              </p>
            </div>

            <div className="hidden lg:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-dark-surface-container/90 border border-burnt-orange/45 shadow-[0_0_24px_-6px_rgba(244,81,38,0.35)] shrink-0">
              <Award className="w-4 h-4 text-bright-orange" aria-hidden="true" />
              <span className="font-mono text-[10px] uppercase tracking-wider text-dark-on-surface">
                {CERTIFICATES.length} Verified PDFs • NPTEL 91% Top 5%
              </span>
            </div>
          </div>
        </Reveal>

        {/* Mobile compact certificate cards matching Stitch mobile */}
        <div className="lg:hidden flex flex-col gap-gutter-md">
          {CERTIFICATES.map((cert) => (
            <article
              key={cert.id}
              className={cn(
                'relative rounded-lg bg-dark-surface-container overflow-hidden border shadow-xl',
                cert.highlighted
                  ? 'border-burnt-orange shadow-[0_14px_28px_-10px_rgba(244,81,38,0.38)]'
                  : 'border-dark-border'
              )}
            >
              <button
                type="button"
                onClick={() => onOpenDocument(cert.id)}
                className="relative w-full block bg-soft-white border-b border-dark-border overflow-hidden"
                aria-label={`Preview ${cert.title}`}
              >
                <img
                  src={cert.thumbnailPath}
                  alt={`${cert.title} certificate preview`}
                  className="w-full h-40 object-cover object-top"
                  loading="lazy"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-12 about-scanline opacity-35"
                />
              </button>
              <div className="p-gutter-md flex flex-col gap-gutter-xs">
                {cert.badge && (
                  <span className="inline-flex w-fit px-2.5 py-0.5 rounded-full bg-burnt-orange text-on-burnt-orange font-body text-[10px] font-bold uppercase">
                    {cert.badge}
                  </span>
                )}
                <h3 className="font-headline text-headline-md text-dark-on-surface">
                  {cert.mobileTitle}
                </h3>
                <div className="flex flex-wrap gap-gutter-sm pt-2">
                  <button
                    type="button"
                    onClick={() => onOpenDocument(cert.id)}
                    className={cn(
                      'px-gutter-md py-gutter-xs rounded-full font-body text-label-sm uppercase',
                      cert.highlighted
                        ? 'bg-burnt-orange text-on-burnt-orange'
                        : 'bg-dark-surface border border-dark-border text-dark-on-surface'
                    )}
                  >
                    View Certificate
                  </button>
                  <a
                    href={cert.localPath}
                    download={cert.filename}
                    className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full border border-dark-border text-dark-on-surface font-body text-label-sm uppercase"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>PDF</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Desktop 3-column 3D holographic certificate vault */}
        <div className="hidden lg:grid grid-cols-3 gap-gutter-lg items-stretch">
          {CERTIFICATES.map((cert, idx) => (
            <Reveal key={cert.id} delayMs={idx * 90} className="h-full">
              <CertificateCard3D
                cert={cert}
                index={idx}
                isActiveWave={idx === activeWaveIndex}
                onOpen={() => onOpenDocument(cert.id)}
                onHoverChange={(hovering) => {
                  setIsWavePaused(hovering);
                  if (hovering) setActiveWaveIndex(idx);
                }}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
