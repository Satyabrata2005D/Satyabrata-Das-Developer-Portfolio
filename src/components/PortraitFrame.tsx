import { useState } from 'react';
import { PROFILE } from '../data/profile';
import { cn } from '../lib/utils';

interface PortraitFrameProps {
  alt: string;
  className?: string;
  objectPositionClass?: string;
}

/**
 * Renders Satyabrata Das's actual suit-and-tie photograph with WebP delivery
 * and JPG fallback, preserving likeness and framing.
 */
export function PortraitFrame({
  alt,
  className,
  objectPositionClass = 'object-[50%_15%]',
}: PortraitFrameProps) {
  const [src, setSrc] = useState<string>(PROFILE.portraitPath);

  return (
    <div className="relative w-full h-full bg-deep-black overflow-hidden">
      <img
        src={src}
        alt={alt}
        loading="eager"
        className={cn(
          'w-full h-full object-cover transition-transform duration-surface-enter ease-surface-enter',
          objectPositionClass,
          className
        )}
        onError={() => {
          if (src !== PROFILE.portraitFallbackPath) {
            setSrc(PROFILE.portraitFallbackPath);
          }
        }}
      />
      {/* Subtle warm vignette matching the burnt-orange & dark editorial identity */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-deep-black/35 via-transparent to-burnt-orange/5"
      />
    </div>
  );
}
