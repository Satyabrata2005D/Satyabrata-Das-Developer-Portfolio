import { ArrowUp } from 'lucide-react';
import { HOME_NAV_ITEMS } from '../data/navigation';
import { PROFILE } from '../data/profile';
import { cn } from '../lib/utils';
import { COLORFUL_SOCIALS } from './SocialIcons';

interface FooterProps {
  variant?: 'home' | 'case-study';
  caseStudyLabel?: string;
}

export function Footer({ variant = 'home', caseStudyLabel }: FooterProps) {
  if (variant === 'case-study') {
    return (
      <footer className="bg-deep-black text-dark-on-surface border-t border-burnt-orange/40 py-gutter-xl px-page-margin-mobile lg:px-page-margin-desktop text-center">
        <p className="font-body text-label-sm uppercase text-dark-on-surface-variant">
          © 2026 SATYABRATA DAS • {caseStudyLabel}
        </p>
      </footer>
    );
  }

  return (
    <footer className="relative overflow-hidden bg-deep-black border-t border-dark-border py-gutter-xl lg:py-section-sm px-page-margin-mobile lg:px-page-margin-desktop">
      {/* Top animated burnt-orange laser hairline seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-burnt-orange/40 beam-line z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 w-[540px] h-48 rounded-full bg-burnt-orange/10 blur-[100px]"
      />

      {/* Mobile compact footer with larger colorful 3D brand logo badges */}
      <div className="lg:hidden relative z-10 text-center flex flex-col gap-gutter-md">
        <span className="font-headline text-headline-lg text-dark-on-surface about-headline-3d">
          {PROFILE.brandFull}
        </span>
        <div className="flex flex-wrap justify-center gap-3 py-1">
          {COLORFUL_SOCIALS.map(({ label, href, Icon, badgeStyle, borderClass }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              style={badgeStyle}
              className={cn(
                'w-12 h-12 rounded-xl border border-soft-white/25 text-soft-white flex items-center justify-center transition-all duration-200 hover:-translate-y-1 hover:scale-105',
                borderClass
              )}
            >
              <Icon className="w-6 h-6 fill-current" />
            </a>
          ))}
        </div>
        <p className="font-body text-label-sm uppercase text-dark-on-surface-variant">
          © 2026 SATYABRATA DAS. DESIGNED WITH PURPOSE.
        </p>
      </div>

      {/* Desktop 3-column footer with larger highlighted colorful 3D brand logo badges */}
      <div className="hidden lg:flex relative z-10 portfolio-container flex-col gap-gutter-xl">
        <div className="grid grid-cols-12 gap-gutter-lg items-start">
          <div className="col-span-4">
            <span className="font-headline text-headline-lg text-dark-on-surface about-headline-3d">
              {PROFILE.brandFull}
            </span>
            <p className="font-body text-body-md text-dark-on-surface-variant mt-gutter-xs">
              Engineering ideas into digital experiences.
            </p>
          </div>

          <div className="col-span-4 flex flex-wrap gap-x-gutter-md gap-y-2.5 pt-1">
            {HOME_NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className="font-body text-label-sm uppercase text-dark-on-surface-variant hover:text-burnt-orange transition-colors duration-state-change"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="col-span-4 flex flex-col items-end gap-2.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-burnt-orange font-bold">
              Social Profiles
            </span>
            <div className="flex flex-wrap justify-end gap-2.5">
              {COLORFUL_SOCIALS.map(({ label, href, Icon, badgeStyle, borderClass }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  style={badgeStyle}
                  className={cn(
                    'group w-11 h-11 rounded-xl border border-soft-white/25 text-soft-white flex items-center justify-center transition-all duration-200 hover:-translate-y-1.5 hover:scale-110',
                    borderClass
                  )}
                >
                  <Icon className="w-[22px] h-[22px] fill-current transition-transform duration-200 group-hover:scale-105" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-dark-border pt-gutter-lg flex items-center justify-between gap-gutter-md">
          <p className="font-body text-label-sm uppercase text-dark-on-surface-variant">
            © 2026 SATYABRATA DAS. DESIGNED WITH PURPOSE.
          </p>
          <a
            href="#home"
            className="group inline-flex items-center gap-gutter-xs px-4 py-2 rounded-full bg-dark-surface-container border border-dark-border font-body text-label-sm uppercase text-burnt-orange hover:bg-burnt-orange hover:text-on-burnt-orange hover:border-bright-orange hover:-translate-y-0.5 hover:shadow-[0_0_20px_rgba(244,81,38,0.45)] transition-all duration-state-change"
          >
            <span>Back to Top</span>
            <ArrowUp
              className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
