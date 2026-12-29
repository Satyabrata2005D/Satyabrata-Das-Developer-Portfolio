import { ArrowUpRight, Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CASE_STUDY_NAV_ITEMS, HOME_NAV_ITEMS } from '../data/navigation';
import { cn } from '../lib/utils';
import { BrandLogo } from './BrandLogo';

interface FloatingNavbarProps {
  variant: 'home' | 'case-study';
  activeSection?: string;
  githubUrl?: string;
  onMobileMenuOpen?: () => void;
}

export function FloatingNavbar({
  variant,
  activeSection = 'home',
  githubUrl,
}: FloatingNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 60);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.max(0, Math.min(1, y / max)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <header
      id="global-header"
      className={cn(
        'hidden lg:block fixed left-0 right-0 z-50 px-page-margin-desktop pointer-events-none transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)]',
        scrolled ? 'top-2.5' : 'top-5'
      )}
    >
      {/* Outer rotating warm-conic light rim framing smoked obsidian glass */}
      <div
        className={cn(
          'portfolio-container pointer-events-auto relative rounded-full p-[1.5px] overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)]',
          scrolled
            ? 'shadow-[0_18px_48px_rgba(0,0,0,0.72),0_0_28px_rgba(244,81,38,0.28)]'
            : 'shadow-[0_22px_54px_rgba(0,0,0,0.58),0_0_20px_rgba(255,155,114,0.18)]'
        )}
      >
        <div
          aria-hidden="true"
          className="nav-conic-rim pointer-events-none absolute -inset-[120%] opacity-95"
        />

        {/* Smoked Obsidian Glass Interior */}
        <div
          className={cn(
            'relative rounded-full backdrop-blur-2xl px-4 xl:px-5 flex items-center justify-between gap-4 overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)]',
            scrolled
              ? 'bg-[#09090C]/[0.94] py-1.5'
              : 'bg-[#0B0A0D]/[0.90] py-2'
          )}
        >
          {/* Inner top specular glass highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-soft-white/35 to-transparent"
          />
          {/* Subtle ember glow behind left 3D S logo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-6 top-1/2 -translate-y-1/2 w-40 h-20 rounded-full bg-burnt-orange/20 blur-2xl"
          />

          {/* Live bottom reading-progress laser line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-6 right-6 bottom-0 h-[2px] bg-white/[0.06] rounded-full overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-burnt-orange via-bright-orange to-soft-white shadow-[0_0_10px_#FF713B] transition-all duration-150 ease-out"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>

          {/* 3D Animated S Logo + Wordmark (no period) */}
          {variant === 'home' ? (
            <a
              href="#home"
              className="relative z-10 flex items-center rounded-full pr-2 pl-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-bright-orange"
            >
              <BrandLogo />
            </a>
          ) : (
            <Link
              to="/#home"
              className="relative z-10 flex items-center rounded-full pr-2 pl-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-bright-orange"
            >
              <BrandLogo />
            </Link>
          )}

          {/* Frosted Glass Dock Tray housing elevated capsule nav links */}
          <nav
            aria-label={
              variant === 'home' ? 'Primary Navigation' : 'Case Study Navigation'
            }
            className="relative z-10 flex items-center gap-1 rounded-full bg-white/[0.045] border border-white/[0.09] px-1.5 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
          >
            {variant === 'home'
              ? HOME_NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      className={cn(
                        'relative inline-flex items-center gap-1.5 px-3 xl:px-3.5 py-1.5 rounded-full font-body text-[11px] font-bold tracking-[0.09em] uppercase transition-all duration-200 whitespace-nowrap',
                        isActive
                          ? 'bg-gradient-to-r from-burnt-orange/30 via-burnt-orange/25 to-bright-orange/20 text-soft-white border border-burnt-orange/70 shadow-[0_0_18px_-3px_rgba(244,81,38,0.55),inset_0_1px_0_rgba(255,255,255,0.2)]'
                          : 'border border-transparent text-warm-ivory/80 hover:text-soft-white hover:bg-white/[0.08]'
                      )}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-bright-orange shadow-[0_0_8px_#FF713B] animate-pulse shrink-0"
                        />
                      )}
                      <span>{item.label}</span>
                    </a>
                  );
                })
              : CASE_STUDY_NAV_ITEMS.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    className={cn(
                      'relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-body text-[11px] font-bold tracking-[0.09em] uppercase transition-all duration-200 whitespace-nowrap',
                      item.active
                        ? 'bg-gradient-to-r from-burnt-orange/30 via-burnt-orange/25 to-bright-orange/20 text-soft-white border border-burnt-orange/70 shadow-[0_0_18px_-3px_rgba(244,81,38,0.55),inset_0_1px_0_rgba(255,255,255,0.2)]'
                        : 'border border-transparent text-warm-ivory/80 hover:text-soft-white hover:bg-white/[0.08]'
                    )}
                  >
                    {item.active && (
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full bg-bright-orange shadow-[0_0_8px_#FF713B] animate-pulse shrink-0"
                      />
                    )}
                    <span>{item.label}</span>
                  </Link>
                ))}
          </nav>

          {/* Crisp Executive Warm-Ivory CTA with Glowing Burnt-Orange Orb */}
          <div className="relative z-10 flex items-center shrink-0">
            {variant === 'home' ? (
              <a
                href="#resume"
                className="group shimmer-surface inline-flex items-center gap-2 pl-2 pr-4 py-1.5 rounded-full bg-gradient-to-r from-soft-white via-warm-ivory to-soft-white text-deep-black font-body text-[11px] font-extrabold tracking-[0.08em] uppercase shadow-[0_8px_22px_-6px_rgba(251,250,248,0.42)] hover:shadow-[0_10px_28px_-4px_rgba(255,113,59,0.55)] hover:-translate-y-0.5 transition-all duration-200"
              >
                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-bright-orange to-burnt-orange text-soft-white flex items-center justify-center shadow-[0_0_12px_rgba(244,81,38,0.75)] group-hover:scale-110 transition-transform duration-200 shrink-0">
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span className="whitespace-nowrap">Download Resume</span>
              </a>
            ) : (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group shimmer-surface inline-flex items-center gap-2 pl-4 pr-2 py-1.5 rounded-full bg-gradient-to-r from-soft-white via-warm-ivory to-soft-white text-deep-black font-body text-[11px] font-extrabold tracking-[0.08em] uppercase shadow-[0_8px_22px_-6px_rgba(251,250,248,0.42)] hover:shadow-[0_10px_28px_-4px_rgba(255,113,59,0.55)] hover:-translate-y-0.5 transition-all duration-200"
              >
                <span className="whitespace-nowrap">View GitHub</span>
                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-bright-orange to-burnt-orange text-soft-white flex items-center justify-center shadow-[0_0_12px_rgba(244,81,38,0.75)] group-hover:scale-110 transition-transform duration-200 shrink-0">
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
