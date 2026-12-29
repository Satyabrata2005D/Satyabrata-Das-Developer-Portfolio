import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';
import { CASE_STUDY_NAV_ITEMS, MOBILE_DRAWER_ITEMS } from '../data/navigation';

interface MobileHeaderDrawerProps {
  variant: 'home' | 'case-study';
  githubUrl?: string;
}

export function MobileHeaderDrawer({
  variant,
  githubUrl,
}: MobileHeaderDrawerProps) {
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <>
      <header className="lg:hidden sticky top-0 z-50 bg-[#0A090C]/[0.94] backdrop-blur-xl border-b border-white/[0.08] px-page-margin-mobile py-3 flex items-center justify-between shadow-[0_10px_28px_rgba(0,0,0,0.45)] overflow-hidden">
        {/* Live scroll telemetry progress line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/[0.06]"
        >
          <div
            className="h-full bg-gradient-to-r from-burnt-orange via-bright-orange to-soft-white transition-all duration-150 ease-out"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
        {variant === 'home' ? (
          <a href="#home" className="flex items-center">
            <BrandLogo compact />
          </a>
        ) : (
          <Link to="/#home" className="flex items-center">
            <BrandLogo compact />
          </Link>
        )}
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={open}
          className="w-10 h-10 rounded-full bg-white/[0.05] border border-white/[0.14] flex items-center justify-center text-soft-white hover:border-burnt-orange hover:bg-burnt-orange/20 transition-all duration-state-change shadow-inner"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>
      </header>

      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setOpen(false);
        }}
        className="rounded-xl bg-dark-surface border border-dark-border text-dark-on-surface p-0 w-[calc(100%-32px)] max-w-sm shadow-2xl"
      >
        <div className="p-gutter-lg">
          <div className="flex items-center justify-between pb-gutter-md border-b border-dark-border">
            <BrandLogo compact />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close navigation menu"
              className="w-9 h-9 rounded-full border border-dark-border flex items-center justify-center text-dark-on-surface hover:border-burnt-orange transition-colors duration-state-change"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
          <nav
            aria-label="Mobile Navigation"
            className="py-gutter-md flex flex-col gap-gutter-md"
          >
            {variant === 'home'
              ? MOBILE_DRAWER_ITEMS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={
                      item.accent
                        ? 'font-body text-title-md text-burnt-orange hover:text-bright-orange transition-colors'
                        : 'font-body text-title-md text-dark-on-surface hover:text-burnt-orange transition-colors'
                    }
                  >
                    {item.label}
                  </a>
                ))
              : CASE_STUDY_NAV_ITEMS.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className={
                      item.active
                        ? 'font-body text-title-md text-burnt-orange'
                        : 'font-body text-title-md text-dark-on-surface hover:text-burnt-orange'
                    }
                  >
                    {item.label}
                  </Link>
                ))}
            {variant === 'case-study' && githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="mt-gutter-sm inline-flex items-center justify-center py-gutter-sm px-gutter-md rounded-full bg-burnt-orange text-on-burnt-orange font-body text-label-sm uppercase"
              >
                View GitHub
              </a>
            )}
          </nav>
        </div>
      </dialog>
    </>
  );
}
