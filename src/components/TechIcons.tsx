import { Layers } from 'lucide-react';
import { useId } from 'react';
import { GitHubIcon } from './SocialIcons';
import { cn } from '../lib/utils';

function NextJsLogo({ className }: { className: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const diagId = `nx-diag-${uid}`;
  const barId = `nx-bar-${uid}`;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={diagId} x1="10" y1="9" x2="18.5" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={barId} x1="15.8" y1="7" x2="15.8" y2="15.8" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10.2" fill="#0A0A0A" stroke="#FFFFFF" strokeWidth="1.5" />
      <path d="M8.6 16.4V7.6l9.6 12.1" fill="none" stroke={`url(#${diagId})`} strokeWidth="2.05" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="7.6" y="7.4" width="2" height="9.2" fill="#FFFFFF" />
      <rect x="14.7" y="7.4" width="1.9" height="7.4" fill={`url(#${barId})`} />
    </svg>
  );
}

function ViteLogo({ className }: { className: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const bgId = `vite-bg-${uid}`;
  const boltId = `vite-bolt-${uid}`;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={bgId} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#41D1FF" />
          <stop offset="100%" stopColor="#BD34FE" />
        </linearGradient>
        <linearGradient id={boltId} x1="12" y1="2" x2="12" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFEA83" />
          <stop offset="55%" stopColor="#FFDD35" />
          <stop offset="100%" stopColor="#FFA800" />
        </linearGradient>
      </defs>
      <path d="M2.5 5.2 12 21.8 21.5 5.2l-9.5 1.8L2.5 5.2z" fill={`url(#${bgId})`} />
      <path
        d="M15.4 2.4 9.5 3.6l-.5 6.4 3-.7-.7 3.8 1.9-.6-.6 4.7 4.7-7.8-2.9.6 1-7.6z"
        fill={`url(#${boltId})`}
      />
    </svg>
  );
}

type IconSize = 'xs' | 'sm' | 'md';

const SIZE_CLASSES: Record<IconSize, string> = {
  xs: 'w-3.5 h-3.5',
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
};

/**
 * Resolve any display label or internal key from `skills.ts` / marquee / 3D sphere
 * into a canonical logo key.
 */
function resolveTechIconKey(nameOrKey: string): string {
  const k = nameOrKey.trim().toLowerCase();
  switch (k) {
    case 'c':
      return 'c';
    case 'java':
      return 'java';
    case 'js':
    case 'javascript':
      return 'js';
    case 'ts':
    case 'typescript':
      return 'ts';
    case 'html':
    case 'html5':
      return 'html';
    case 'css':
    case 'css3':
      return 'css';
    case 'react':
    case 'react.js':
    case 'reactjs':
      return 'react';
    case 'dbms':
    case 'database':
      return 'dbms';
    case 'ds':
    case 'data structure':
    case 'data structures':
      return 'ds';
    case 'algo':
    case 'algorithm':
    case 'algorithms':
      return 'algo';
    case 'dsa':
    case 'data structures & algorithms':
      return 'dsa';
    case 'git':
      return 'git';
    case 'github':
      return 'github';
    case 'git & github':
    case 'git-github':
      return 'git-github';
    case 'next.js':
    case 'nextjs':
    case 'next':
      return 'nextjs';
    case 'postgresql':
    case 'postgres':
      return 'postgresql';
    case 'mongodb':
    case 'mongo':
      return 'mongodb';
    case 'node.js':
    case 'nodejs':
    case 'node':
      return 'nodejs';
    case 'express':
    case 'express.js':
      return 'express';
    case 'redis':
      return 'redis';
    case 'three.js':
    case 'threejs':
      return 'threejs';
    case 'vite':
      return 'vite';
    case 'tailwind css':
    case 'tailwindcss':
    case 'tailwind':
      return 'tailwind';
    case 'vitest':
      return 'vitest';
    case 'playwright':
      return 'playwright';
    default:
      return k;
  }
}

interface TechLogoProps {
  iconKey: string;
  size?: IconSize;
  className?: string;
}

/**
 * Brand-colored inline SVG logos for the entire technology stack.
 * Inline SVGs keep zero external network calls (strict CSP compliant) and crisp retina rendering.
 */
export function TechLogo({ iconKey, size = 'md', className }: TechLogoProps) {
  const key = resolveTechIconKey(iconKey);
  const svgClass = cn(SIZE_CLASSES[size], 'shrink-0 select-none', className);

  switch (key) {
    case 'c':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          <path d="M12 1.8 20.8 6.9v10.2L12 22.2 3.2 17.1V6.9L12 1.8z" fill="#00599C" />
          <path d="M12 1.8 20.8 6.9 12 12 3.2 6.9 12 1.8z" fill="#659AD2" />
          <path d="M20.8 6.9v10.2L12 22.2V12l8.8-5.1z" fill="#004482" />
          <path
            d="M15.4 9.2A4.4 4.4 0 1 0 15.4 14.8"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="butt"
          />
        </svg>
      );

    case 'java':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          {/* Rising orange steam */}
          <path
            d="M9.6 8.2c-.6-1.1.9-1.9.3-3.1M13 7.8c-.5-1.2 1.1-2.2.3-3.6"
            fill="none"
            stroke="#F89820"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Blue coffee cup */}
          <path
            d="M5.5 10.4h10.2v3.7a4.6 4.6 0 0 1-4.6 4.6h-1a4.6 4.6 0 0 1-4.6-4.6v-3.7z"
            fill="#5382A1"
          />
          <path
            d="M15.7 11.4h1.6a2 2 0 0 1 0 4h-1.6"
            fill="none"
            stroke="#5382A1"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Cup highlight */}
          <path d="M7.2 12.1h6.6" stroke="#93C5FD" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
          {/* Saucer */}
          <ellipse cx="10.8" cy="20.4" rx="6.8" ry="1.35" fill="#E76F00" />
        </svg>
      );

    case 'js':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          <rect x="1.5" y="1.5" width="21" height="21" rx="3.2" fill="#F7DF1E" />
          <path
            d="M11 10.7v5.4c0 1.4-.9 2.2-2.2 2.2-.8 0-1.5-.3-1.9-.9"
            fill="none"
            stroke="#18181B"
            strokeWidth="2.15"
            strokeLinecap="round"
          />
          <path
            d="M18.6 11.9c-.3-.8-1-1.2-2-1.2-1.2 0-2 .6-2 1.5 0 .9.6 1.3 2 1.6 1.3.3 2.1.8 2.1 2 0 1.3-.9 2.3-2.5 2.3-1.3 0-2.2-.5-2.6-1.4"
            fill="none"
            stroke="#18181B"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'ts':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          <rect x="1.5" y="1.5" width="21" height="21" rx="3.2" fill="#3178C6" />
          <path
            d="M5.6 11h5.6M8.4 11v7.1"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.15"
            strokeLinecap="round"
          />
          <path
            d="M18.7 12c-.3-.8-1-1.2-1.9-1.2-1.2 0-2 .6-2 1.5 0 .9.6 1.2 1.9 1.6 1.3.3 2.1.8 2.1 2 0 1.2-.9 2.2-2.4 2.2-1.2 0-2.1-.5-2.5-1.4"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.05"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'html':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          <path d="M3 2h18l-1.65 18L12 22l-7.35-2L3 2z" fill="#E34F26" />
          <path d="M12 3.6v16.75l5.95-1.62L19.35 3.6H12z" fill="#EF652A" />
          <path
            d="M6.8 6.4h10.4l-.24 2.3H9.2l.2 2.2h7.36l-.56 5.9L12 18.05l-4.2-1.25-.28-3.05h2.25l.14 1.55L12 15.85l2.08-.55.22-2.2H7.42L6.8 6.4z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'css':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          <path d="M3 2h18l-1.65 18L12 22l-7.35-2L3 2z" fill="#1572B6" />
          <path d="M12 3.6v16.75l5.95-1.62L19.35 3.6H12z" fill="#33A9DC" />
          <path d="M6.9 6.4h10.2l-.22 2.25H7.12L6.9 6.4z" fill="#FFFFFF" />
          <path d="M14.55 8.55h2.3l-.25 2.35h-2.3l.25-2.35z" fill="#FFFFFF" />
          <path
            d="M7.35 10.9h9.2l-.55 5.9L12 18.05l-4.15-1.25-.27-3.05h2.22l.14 1.55 2.06.55 2.06-.55.22-2.2H7.56l-.21-2.2z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'react':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          <circle cx="12" cy="12" r="2.2" fill="#61DAFB" />
          <g fill="none" stroke="#61DAFB" strokeWidth="1.55">
            <ellipse cx="12" cy="12" rx="10" ry="3.9" />
            <ellipse cx="12" cy="12" rx="10" ry="3.9" transform="rotate(60 12 12)" />
            <ellipse cx="12" cy="12" rx="10" ry="3.9" transform="rotate(120 12 12)" />
          </g>
        </svg>
      );

    case 'dbms':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          {/* Bottom tier */}
          <path
            d="M4 14.2v3.7C4 19.6 7.6 21 12 21s8-1.4 8-3.1v-3.7c0 1.7-3.6 3.1-8 3.1s-8-1.4-8-3.1z"
            fill="#0369A1"
          />
          {/* Middle tier */}
          <path
            d="M4 9.7v3.6c0 1.7 3.6 3.1 8 3.1s8-1.4 8-3.1V9.7c0 1.7-3.6 3.1-8 3.1S4 11.4 4 9.7z"
            fill="#0284C7"
          />
          {/* Top barrel */}
          <path
            d="M4 5.8v3.1c0 1.7 3.6 3.1 8 3.1s8-1.4 8-3.1V5.8H4z"
            fill="#0EA5E9"
          />
          {/* Top lid */}
          <ellipse cx="12" cy="5.8" rx="8" ry="2.9" fill="#7DD3FC" />
          <ellipse cx="12" cy="5.8" rx="5.2" ry="1.45" fill="#0369A1" opacity="0.35" />
          {/* Active LED indicators */}
          <circle cx="7.4" cy="10.1" r="1" fill="#FF713B" />
          <circle cx="7.4" cy="14.5" r="1" fill="#34D399" />
          <circle cx="7.4" cy="18.7" r="1" fill="#FBBF24" />
          {/* Subtle relational bar highlights */}
          <path d="M10.4 10.3h5.4M10.4 14.7h5.4M10.4 18.9h5.4" stroke="#E0F2FE" strokeWidth="1.2" strokeLinecap="round" opacity="0.78" />
        </svg>
      );

    case 'ds':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          {/* Connecting edges */}
          <path
            d="M12 5.4 6.6 12.2M12 5.4l5.4 6.8M6.6 12.2 3.8 18.6M6.6 12.2l2.8 6.4M17.4 12.2l-2.8 6.4M17.4 12.2l2.8 6.4"
            stroke="#94A3B8"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Root node */}
          <circle cx="12" cy="5" r="2.7" fill="#FF713B" stroke="#FBFAF8" strokeWidth="1" />
          {/* Level 2 nodes */}
          <circle cx="6.6" cy="12.2" r="2.35" fill="#34D399" />
          <circle cx="17.4" cy="12.2" r="2.35" fill="#38BDF8" />
          {/* Leaf nodes */}
          <circle cx="3.8" cy="18.8" r="2" fill="#FBBF24" />
          <circle cx="9.4" cy="18.8" r="2" fill="#FBBF24" />
          <circle cx="14.6" cy="18.8" r="2" fill="#A78BFA" />
          <circle cx="20.2" cy="18.8" r="2" fill="#A78BFA" />
        </svg>
      );

    case 'algo':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          {/* Connecting flow arrows */}
          <path
            d="M12 5.5v2.3M8.2 11.4H5.3v4.4M15.8 11.4h2.9v4.4M12 14.8v1.4"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Start pill */}
          <rect x="8.2" y="2.2" width="7.6" height="3.5" rx="1.75" fill="#38BDF8" />
          {/* Central decision diamond */}
          <path d="M12 7.5 16.2 11.4 12 15.3 7.8 11.4 12 7.5z" fill="#FF713B" stroke="#FBFAF8" strokeWidth="0.9" />
          {/* Output nodes */}
          <rect x="2.6" y="16" width="5.4" height="5" rx="1.3" fill="#34D399" />
          <rect x="9.8" y="16.4" width="4.4" height="4.4" rx="2.2" fill="#FBBF24" />
          <rect x="16" y="16" width="5.4" height="5" rx="1.3" fill="#A78BFA" />
        </svg>
      );

    case 'dsa':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          <path
            d="M12 6.8 5.8 14.2M12 6.8l6.2 7.4M12 6.8v11.6M5.8 16.4l6.2 3M18.2 16.4l-6.2 3"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path d="M12 2.4 15.6 6 12 9.6 8.4 6 12 2.4z" fill="#FF713B" stroke="#FBFAF8" strokeWidth="0.8" />
          <circle cx="5.4" cy="15.2" r="2.4" fill="#34D399" />
          <circle cx="18.6" cy="15.2" r="2.4" fill="#38BDF8" />
          <circle cx="12" cy="19.6" r="2.2" fill="#FBBF24" />
        </svg>
      );

    case 'git':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          <rect
            x="4.2"
            y="4.2"
            width="15.6"
            height="15.6"
            rx="2.4"
            transform="rotate(45 12 12)"
            fill="#F05032"
          />
          <path
            d="M9.6 6.8 12.1 9.3m0 0v6.6m0-6.6 3.1 3.1"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <circle cx="12.1" cy="9.3" r="1.55" fill="#FFFFFF" />
          <circle cx="12.1" cy="15.9" r="1.55" fill="#FFFFFF" />
          <circle cx="15.2" cy="12.4" r="1.55" fill="#FFFFFF" />
        </svg>
      );

    case 'github':
      return <GitHubIcon className={cn(svgClass, 'fill-[#F8FAFC]')} />;

    case 'git-github':
      return (
        <svg viewBox="0 0 28 24" className={cn(size === 'xs' ? 'w-4 h-3.5' : size === 'sm' ? 'w-[18px] h-4' : 'w-6 h-5', 'shrink-0')} aria-hidden="true">
          <rect
            x="2.6"
            y="6"
            width="11.2"
            height="11.2"
            rx="1.8"
            transform="rotate(45 8.2 11.6)"
            fill="#F05032"
          />
          <circle cx="8.2" cy="9.4" r="1.15" fill="#FFFFFF" />
          <circle cx="8.2" cy="14" r="1.15" fill="#FFFFFF" />
          <path d="M8.2 9.4v4.6" stroke="#FFFFFF" strokeWidth="1.2" />
          <circle cx="19.2" cy="12" r="7.4" fill="#111827" stroke="#E2E8F0" strokeWidth="1" />
          <path
            fill="#F8FAFC"
            d="M19.2 6.8a5.2 5.2 0 0 0-1.64 10.13c.26.05.35-.11.35-.25v-.88c-1.44.31-1.75-.69-1.75-.69-.24-.6-.58-.76-.58-.76-.47-.32.04-.32.04-.32.52.04.8.54.8.54.46.8 1.22.57 1.52.43.05-.34.18-.57.33-.7-1.15-.13-2.36-.58-2.36-2.56 0-.57.2-1.03.53-1.4-.05-.13-.23-.66.05-1.38 0 0 .44-.14 1.43.53a4.9 4.9 0 0 1 2.6 0c.99-.67 1.43-.53 1.43-.53.28.72.1 1.25.05 1.38.33.37.53.83.53 1.4 0 1.99-1.21 2.43-2.37 2.56.19.16.35.48.35.97v1.43c0 .14.09.3.36.25A5.2 5.2 0 0 0 19.2 6.8z"
          />
        </svg>
      );

    case 'nextjs':
      return <NextJsLogo className={svgClass} />;

    case 'postgresql':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          <circle cx="12" cy="12" r="10.2" fill="#336791" />
          {/* Elephant head / ears / trunk silhouette */}
          <path
            d="M7.2 13.6c-.9-2.8.1-6.2 3.1-6.9 1.6-.4 2.7.2 3.4.9.7-.7 1.9-1.1 3.2-.6 2 .8 2.4 3.4 1.3 5.4-.5 1-1.3 1.6-2.2 1.8v2.9c0 1.4-1.1 2.4-2.2 2.4-.9 0-1.5-.6-1.5-1.5v-1.7h-.7c-1.8 0-3.6-.8-4.4-2.7z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="10.6" cy="10.7" r="0.9" fill="#FFFFFF" />
          <path d="M12.6 13.5c.8.6 2 .5 2.7-.2" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M14.1 14.3c0 1.8.8 3.2 2 3.4" fill="none" stroke="#BAE6FD" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );

    case 'mongodb':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          <path
            d="M12 2.1c.55 3.3 5.35 5.65 5.35 11.15 0 3.65-2.6 6.35-4.7 7.6v1.95h-1.3v-1.95c-2.1-1.25-4.7-3.95-4.7-7.6 0-5.5 4.8-7.85 5.35-11.15z"
            fill="#47A248"
          />
          <path
            d="M12 2.1c.55 3.3 5.35 5.65 5.35 11.15 0 3.65-2.6 6.35-4.7 7.6V2.1z"
            fill="#59B552"
          />
          <path d="M12 6.8v14" stroke="#E8F5E9" strokeWidth="0.95" strokeLinecap="round" />
        </svg>
      );

    case 'nodejs':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          <path d="M12 1.9 20.7 6.9v10.2L12 22.1 3.3 17.1V6.9L12 1.9z" fill="#539E43" />
          <path d="M12 1.9 20.7 6.9 12 12 3.3 6.9 12 1.9z" fill="#77B95D" />
          <path
            d="M8.6 15.6V8.5l6.8 7.1V8.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'express':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          <rect x="1.6" y="3.2" width="20.8" height="17.6" rx="4" fill="#18181B" stroke="#D4D4D8" strokeWidth="1.2" />
          <path
            d="M10.7 13.7a2.9 2.9 0 0 1-2.55 1.4c-1.7 0-2.9-1.2-2.9-3.05s1.2-3.05 2.8-3.05c1.65 0 2.75 1.15 2.75 2.95H5.4"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13.5 9.2 18.4 15M18.4 9.2 13.5 15"
            fill="none"
            stroke="#FF713B"
            strokeWidth="1.55"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'redis':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          <path d="M12 14.5 21 10.6v4.6L12 19.3 3 15.2v-4.6l9 3.9z" fill="#A41E11" />
          <path d="M12 11.4 21 7.6v3.7L12 15.2 3 11.3V7.6l9 3.8z" fill="#C92A2A" />
          <path d="M12 3.8 21 7.6 12 11.5 3 7.6 12 3.8z" fill="#EF4444" />
          {/* Iconic Redis white surface marks */}
          <path d="m12 5.4.8 1.1 1.4.2-1 .8.3 1.2-1.5-.7-1.5.7.3-1.2-1-.8 1.4-.2z" fill="#FFFFFF" />
          <ellipse cx="16.4" cy="7.6" rx="1.4" ry="0.65" fill="#FFFFFF" />
          <path d="M6.4 7.7h2.4L7.6 8.8 6.4 7.7z" fill="#FFFFFF" />
        </svg>
      );

    case 'threejs':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          <path
            d="M4.2 4.2 19.8 8.7 8.8 20.2 4.2 4.2z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.55"
            strokeLinejoin="round"
          />
          <path
            d="M12 6.45 6.5 12.2l7.8 2.25L12 6.45zM6.5 12.2l11-3.5M14.3 14.45l-2.3 3.5"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <circle cx="4.2" cy="4.2" r="1.4" fill="#FF713B" />
          <circle cx="19.8" cy="8.7" r="1.4" fill="#FFFFFF" />
          <circle cx="8.8" cy="20.2" r="1.4" fill="#38BDF8" />
        </svg>
      );

    case 'vite':
      return <ViteLogo className={svgClass} />;

    case 'tailwind':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          <path
            d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.09 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.5 6 12 6zM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C8.39 16.85 9.5 18 12 18c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.5 12 7 12z"
            fill="#38BDF8"
          />
        </svg>
      );

    case 'vitest':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          <path d="M2.6 5.2 10.6 20.6l2.4-4.7L6.5 3.6 2.6 5.2z" fill="#6E9F18" />
          <path d="M10.6 20.6 21.4 4.2 17.5 3l-6.9 12.9v4.7z" fill="#8CE022" />
          <path d="M14.3 2.6 9.8 10.5h3.1l-1.4 5.8 5.2-8.2h-3l.6-5.5z" fill="#FCC72B" />
        </svg>
      );

    case 'playwright':
      return (
        <svg viewBox="0 0 24 24" className={svgClass} aria-hidden="true">
          {/* Crimson back mask */}
          <path
            d="M3.2 7.2c0-.9.7-1.7 1.6-1.9 2.3-.5 4.4-.5 6.4 0 .9.2 1.4 1 1.3 1.9l-.5 5.4c-.3 2.8-2.3 5.1-4.8 5.1S3.7 15.4 3.4 12.6L3.2 7.2z"
            fill="#D65348"
          />
          <path d="M5.5 10.4h1.9M8.9 10.4h1.4" stroke="#18181B" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M5.9 14.3c.7-.8 2-.8 2.7 0" fill="none" stroke="#18181B" strokeWidth="1.15" strokeLinecap="round" />
          {/* Emerald front mask */}
          <path
            d="M9.6 8.3c0-1 .7-1.8 1.7-2 2.9-.6 5.6-.6 8.3 0 1 .2 1.6 1 1.5 2l-.6 6c-.3 3.2-2.7 5.9-5.6 5.9s-5-2.7-5.3-5.9V8.3z"
            fill="#2EAD33"
            stroke="#0A0A0A"
            strokeWidth="0.9"
          />
          <circle cx="13.2" cy="11.8" r="1" fill="#18181B" />
          <circle cx="17.2" cy="11.8" r="1" fill="#18181B" />
          <path d="M12.5 14.9c1.2 1.7 4 1.7 5.2 0" fill="none" stroke="#18181B" strokeWidth="1.35" strokeLinecap="round" />
        </svg>
      );

    default:
      return <Layers className={cn(svgClass, 'text-burnt-orange')} aria-hidden="true" />;
  }
}

export function SkillItemIcon({ iconKey }: { iconKey: string }) {
  return <TechLogo iconKey={iconKey} size="md" />;
}
