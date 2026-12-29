import { ChevronDown, ExternalLink, Rocket, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';

interface DeploymentStatusPillProps {
  theme: 'ivory' | 'charcoal' | 'espresso';
  githubUrl: string;
  projectSlug: 'svasthnexis' | 'sure-savings' | 'orbinetra';
  /** Compact inline variant for mobile stacked cards or case-study hero */
  compact?: boolean;
  className?: string;
}

const DEPLOYMENT_NOTES: Record<
  DeploymentStatusPillProps['projectSlug'],
  { stage: string; detail: string }
> = {
  svasthnexis: {
    stage: 'Deployment Phase • Prototype Demo',
    detail:
      'Core multi-workspace build is ready locally, and public deployment is currently in progress. The live demo URL will be linked here soon.',
  },
  'sure-savings': {
    stage: 'Deployment Phase • Sandbox Build',
    detail:
      'Core Model A tracking & ledger build is complete, and public deployment is currently in progress. The live URL will be added here soon.',
  },
  orbinetra: {
    stage: 'Deployment Phase • Global Build',
    detail:
      'Core 3D globe & news-intelligence build is complete, and public deployment is currently in progress. The live URL will be linked here soon.',
  },
};

/**
 * Honest, interactive deployment status pill for projects whose public live URL
 * is not deployed yet. Expands inline to explain deployment progress and link
 * visitors to the live GitHub repository without presenting a dead URL.
 */
export function DeploymentStatusPill({
  theme,
  githubUrl,
  projectSlug,
  compact = false,
  className,
}: DeploymentStatusPillProps) {
  const [open, setOpen] = useState(false);
  const isIvory = theme === 'ivory';
  const note = DEPLOYMENT_NOTES[projectSlug];

  return (
    <div className={cn('flex flex-col gap-2 w-full', className)}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={cn(
          'group w-fit inline-flex items-center gap-2 rounded-full border border-dashed font-mono uppercase tracking-wider transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400',
          compact ? 'px-3.5 py-2 text-[10px]' : 'px-4 py-2 text-[11px]',
          isIvory
            ? 'bg-amber-500/10 border-amber-700/45 text-amber-950 hover:bg-amber-500/20 hover:border-amber-700/75'
            : 'bg-amber-500/10 border-amber-400/50 text-amber-200 hover:bg-amber-500/20 hover:border-amber-300/80 shadow-[0_0_20px_-8px_rgba(245,158,11,0.5)]'
        )}
      >
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-80" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
        </span>
        <Rocket
          className={cn(
            'w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5',
            isIvory ? 'text-amber-700' : 'text-amber-300'
          )}
          aria-hidden="true"
        />
        <span className="font-bold">Live Link Coming Soon</span>
        <span
          className={cn(
            'hidden sm:inline px-1.5 py-0.5 rounded-full text-[9px] font-bold',
            isIvory
              ? 'bg-amber-700/10 text-amber-900'
              : 'bg-amber-400/15 text-amber-200'
          )}
        >
          Deploying
        </span>
        <ChevronDown
          className={cn(
            'w-3.5 h-3.5 shrink-0 transition-transform duration-200',
            open && 'rotate-180'
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="status"
          className={cn(
            'relative rounded-lg border p-3 text-left flex flex-col gap-1.5 transition-all duration-200',
            isIvory
              ? 'bg-soft-white border-amber-700/35 border-l-4 border-l-amber-600 text-light-on-surface shadow-sm'
              : 'bg-deep-black/90 border-amber-400/35 border-l-4 border-l-amber-400 text-dark-on-surface shadow-lg backdrop-blur-sm'
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <span
              className={cn(
                'font-mono text-[10px] font-bold uppercase tracking-wider',
                isIvory ? 'text-amber-800' : 'text-amber-300'
              )}
            >
              {note.stage}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Dismiss deployment notice"
              className={cn(
                'p-0.5 rounded-full transition-colors shrink-0',
                isIvory
                  ? 'text-light-on-surface-variant hover:text-deep-black'
                  : 'text-muted-grey hover:text-soft-white'
              )}
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <p
            className={cn(
              'font-body text-xs leading-relaxed',
              isIvory ? 'text-light-on-surface-variant' : 'text-dark-on-surface-variant'
            )}
          >
            {note.detail}
          </p>
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'inline-flex w-fit items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider underline-offset-2 hover:underline mt-0.5',
              isIvory ? 'text-light-primary' : 'text-orange-glow'
            )}
          >
            <span>Inspect Source on GitHub</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
}
